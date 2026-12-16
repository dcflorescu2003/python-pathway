import Stripe from "https://esm.sh/stripe@18.5.0";
import { createClient } from "npm:@supabase/supabase-js@2";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { z } from "npm:zod@3";
import { planKind, summarize, type SubRow } from "./summary.ts";

const BodySchema = z.object({ days: z.number().int().min(1).max(365).default(30) });
const MAX_SUBSCRIPTIONS = 5000;

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader?.startsWith("Bearer ")) return json({ error: "Unauthorized" }, 401);

    const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
    const userClient = createClient(SUPABASE_URL, Deno.env.get("SUPABASE_ANON_KEY")!, {
      global: { headers: { Authorization: authHeader } },
    });
    const { data: claimsData, error: claimsError } = await userClient.auth.getClaims(
      authHeader.replace("Bearer ", ""),
    );
    const callerId = claimsData?.claims?.sub as string | undefined;
    if (claimsError || !callerId) return json({ error: "Unauthorized" }, 401);

    const admin = createClient(SUPABASE_URL, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, {
      auth: { persistSession: false },
    });
    const { data: roleRow } = await admin
      .from("user_roles")
      .select("role")
      .eq("user_id", callerId)
      .eq("role", "admin")
      .maybeSingle();
    if (!roleRow) return json({ error: "Forbidden" }, 403);

    const parsed = BodySchema.safeParse(await req.json().catch(() => ({})));
    if (!parsed.success) return json({ error: parsed.error.flatten().fieldErrors }, 400);
    const { days } = parsed.data;

    const stripeKey = Deno.env.get("STRIPE_SECRET_KEY");
    if (!stripeKey) throw new Error("STRIPE_SECRET_KEY is not set");
    const stripe = new Stripe(stripeKey, { apiVersion: "2025-08-27.basil" });

    const rows: SubRow[] = [];
    let truncated = false;
    let startingAfter: string | undefined;
    while (true) {
      const page = await stripe.subscriptions.list({
        status: "all",
        limit: 100,
        expand: ["data.customer"],
        ...(startingAfter ? { starting_after: startingAfter } : {}),
      });
      for (const sub of page.data) {
        const item = sub.items?.data?.[0];
        const price = item?.price;
        const prod = price?.product;
        const productId = typeof prod === "string" ? prod : prod?.id ?? null;
        const customer = typeof sub.customer === "string" || (sub.customer as any)?.deleted
          ? null
          : (sub.customer as Stripe.Customer);
        const interval = price?.recurring?.interval;
        const periodEnd = typeof (sub as any).current_period_end === "number"
          ? (sub as any).current_period_end
          : typeof (item as any)?.current_period_end === "number"
          ? (item as any).current_period_end
          : null;
        rows.push({
          id: sub.id,
          email: customer?.email ?? null,
          customer_name: customer?.name ?? null,
          status: sub.status,
          plan: planKind(productId),
          interval: interval === "month" || interval === "year" ? interval : "other",
          amount: (price?.unit_amount ?? 0) * (item?.quantity ?? 1),
          currency: (price?.currency ?? sub.currency ?? "ron").toLowerCase(),
          created: sub.created,
          current_period_end: periodEnd,
          cancel_at_period_end: !!sub.cancel_at_period_end,
          canceled_at: sub.canceled_at ?? null,
        });
      }
      if (!page.has_more || page.data.length === 0) break;
      if (rows.length >= MAX_SUBSCRIPTIONS) {
        truncated = true;
        break;
      }
      startingAfter = page.data[page.data.length - 1].id;
    }

    const today = new Date();
    today.setUTCHours(0, 0, 0, 0);
    const fromSec = Math.floor(today.getTime() / 1000) - (days - 1) * 86400;

    const listed = rows
      .filter((r) =>
        ["active", "trialing", "past_due"].includes(r.status) ||
        (r.status === "canceled" && (r.canceled_at ?? 0) >= fromSec)
      )
      .sort((a, b) => b.created - a.created);

    return json({ days, truncated, summary: summarize(rows, fromSec), subscriptions: listed });
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error);
    console.error("[ADMIN-STRIPE-STATS]", msg);
    return json({ error: msg }, 500);
  }
});
