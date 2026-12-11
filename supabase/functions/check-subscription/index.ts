import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import Stripe from "https://esm.sh/stripe@18.5.0";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { manualPremiumStatus } from "../_shared/manual-premium.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const logStep = (step: string, details?: any) => {
  const d = details ? ` - ${JSON.stringify(details)}` : "";
  console.log(`[CHECK-SUBSCRIPTION] ${step}${d}`);
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    logStep("Function started");

    const stripeKey = Deno.env.get("STRIPE_SECRET_KEY");
    if (!stripeKey) throw new Error("STRIPE_SECRET_KEY is not set");

    const supabaseClient = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
      { auth: { persistSession: false } }
    );

    const authHeader = req.headers.get("Authorization");
    if (!authHeader?.startsWith("Bearer ")) throw new Error("No authorization header");

    const token = authHeader.replace("Bearer ", "");
    
    const anonClient = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_ANON_KEY") ?? "",
      { global: { headers: { Authorization: authHeader } } }
    );
    
    const { data: claimsData, error: claimsError } = await anonClient.auth.getClaims(token);
    if (claimsError || !claimsData?.claims) throw new Error(`Auth error: ${claimsError?.message || "Invalid token"}`);
    
    const userId = claimsData.claims.sub as string;
    const userEmail = claimsData.claims.email as string;
    if (!userId || !userEmail) throw new Error("User not authenticated");
    logStep("User authenticated", { email: userEmail });

    // Check native mobile billing first (Android Google Play OR iOS App Store).
    // Both store rows in `play_billing_subscriptions`, distinguished by `platform` column.
    const { data: nativeSubs } = await supabaseClient
      .from("play_billing_subscriptions")
      .select("product_id, plan_id, expiry_time, is_active, platform")
      .eq("user_id", userId)
      .eq("is_active", true)
      .order("expiry_time", { ascending: false })
      .limit(1);

    const latestNative = nativeSubs?.[0];
    let playActive = false;
    let playEnd: string | null = null;
    let playProductId: string | null = null;
    let playPlatform: "android" | "ios" | null = null;
    if (latestNative) {
      const expiry = new Date(latestNative.expiry_time);
      if (expiry > new Date()) {
        playActive = true;
        playEnd = latestNative.expiry_time;
        playProductId = latestNative.product_id;
        playPlatform = (latestNative.platform === "ios" ? "ios" : "android");
        logStep("Active native subscription", { productId: playProductId, platform: playPlatform, end: playEnd });
      }
    }

    // Check coupon-based premium (latest active redemption)
    const { data: redemptions } = await supabaseClient
      .from("coupon_redemptions")
      .select("premium_until, coupon_type")
      .eq("user_id", userId)
      .order("premium_until", { ascending: false })
      .limit(1);

    const latestRedemption = redemptions?.[0];
    const now = new Date();
    let couponActive = false;
    let couponEnd: string | null = null;
    let couponExpired = false;
    let couponType: string | null = null;

    if (latestRedemption) {
      const premiumUntil = new Date(latestRedemption.premium_until);
      couponType = latestRedemption.coupon_type || "student";
      if (premiumUntil > now) {
        couponActive = true;
        couponEnd = latestRedemption.premium_until;
        logStep("Active coupon premium", { until: couponEnd, type: couponType });
      } else {
        couponExpired = true;
        logStep("Coupon premium expired", { expired_at: latestRedemption.premium_until, type: couponType });
      }
    }

    // Check Stripe subscription
    const stripe = new Stripe(stripeKey, { apiVersion: "2025-08-27.basil" });
    const customers = await stripe.customers.list({ email: userEmail, limit: 1 });

    let stripeActive = false;
    let subscriptionEnd: string | null = null;
    let productId: string | null = null;

    if (customers.data.length > 0) {
      const customerId = customers.data[0].id;
      const subscriptions = await stripe.subscriptions.list({
        customer: customerId,
        status: "active",
        limit: 10,
      });

      if (subscriptions.data.length > 0) {
        stripeActive = true;
        const sub = subscriptions.data[0];

        if (sub.items?.data?.[0]?.price?.product) {
          const prod = sub.items.data[0].price.product;
          productId = typeof prod === "string" ? prod : prod.id;
        }

        let periodEnd: number | null = null;
        if (typeof sub.current_period_end === "number") {
          periodEnd = sub.current_period_end;
        } else if (sub.items?.data?.[0] && typeof sub.items.data[0].current_period_end === "number") {
          periodEnd = sub.items.data[0].current_period_end;
        }

        subscriptionEnd = periodEnd
          ? new Date(periodEnd * 1000).toISOString()
          : null;

        logStep("Active Stripe subscription", {
          subscription_id: sub.id,
          end: subscriptionEnd,
          product_id: productId,
        });
      }
    }

    // Premium acordat manual din panoul de admin
    const { data: manualProfile } = await supabaseClient
      .from("profiles")
      .select("premium_manual, premium_manual_until, teacher_status")
      .eq("user_id", userId)
      .maybeSingle();

    const { active: manualActive, expired: manualExpired } = manualPremiumStatus(
      manualProfile, now.getTime(), stripeActive || couponActive || playActive
    );
    if (manualActive) logStep("Active manual admin premium", { until: manualProfile?.premium_manual_until });

    // Premium manual acordat unui profesor verificat = tier „Profesor AI”.
    const manualTeacherTier = manualActive && manualProfile?.teacher_status === "verified";

    // Oglindă server-side pentru abonamentele Stripe „Profesor AI” (folosită de is_ai_teacher în baza de date)
    try {
      const TEACHER_AI_PRODUCT_IDS = ["prod_UJyuT97MzPvyj8", "prod_UJyudq2JiikIbg"];
      if (stripeActive && productId && TEACHER_AI_PRODUCT_IDS.includes(productId)) {
        await supabaseClient.from("ai_teacher_entitlements").upsert({
          user_id: userId,
          valid_until: subscriptionEnd ?? new Date(Date.now() + 35 * 86400000).toISOString(),
          source: "stripe",
          updated_at: new Date().toISOString(),
        });
      } else {
        await supabaseClient.from("ai_teacher_entitlements").delete().eq("user_id", userId).eq("source", "stripe");
      }
    } catch (e) {
      logStep("AI entitlement mirror error", { message: String(e) });
    }

    const isPremium = stripeActive || couponActive || playActive || manualActive;

    const profileUpdate: Record<string, any> = { is_premium: isPremium };
    // (teacher coupon expiration logic preserved below)
    if (couponExpired && !stripeActive && !couponActive && !playActive && !manualActive) {
      if (couponType === "teacher") {
        const { data: profile } = await supabaseClient
          .from("profiles")
          .select("verification_method")
          .eq("user_id", userId)
          .single();
        if (profile?.verification_method === "coupon") {
          profileUpdate.is_teacher = false;
          profileUpdate.teacher_status = null;
          profileUpdate.verification_method = null;
        }
      }
    }
    await supabaseClient.from("profiles").update(profileUpdate).eq("user_id", userId);

    let couponDaysRemaining: number | null = null;
    if (couponActive && couponEnd) {
      couponDaysRemaining = Math.ceil((new Date(couponEnd).getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    }

    // Determine source priority: native (ios/android) > stripe > coupon > admin manual
    const nativeSource = playPlatform === "ios" ? "ios_iap" : "play_billing";
    const source = playActive ? nativeSource : stripeActive ? "stripe" : couponActive ? "coupon" : manualActive ? "admin" : null;
    const finalProductId = playActive ? playProductId : productId;
    const finalEnd = playActive
      ? playEnd
      : (subscriptionEnd || couponEnd ||
        (manualActive ? (manualProfile?.premium_manual_until ?? null) : null));
    const finalCouponType = (source === "admin" && manualTeacherTier) || manualExpired ? "teacher" : couponType;

    return new Response(JSON.stringify({
      subscribed: isPremium,
      subscription_end: finalEnd,
      source,
      coupon_expired: (couponExpired || manualExpired) && !stripeActive && !playActive && !manualActive && !couponActive,
      coupon_type: finalCouponType,
      coupon_days_remaining: couponDaysRemaining,
      product_id: finalProductId,
    }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error);
    logStep("ERROR", { message: msg });
    return new Response(JSON.stringify({ error: msg }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 500,
    });
  }
});
