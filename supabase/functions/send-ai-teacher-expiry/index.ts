import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { z } from "https://esm.sh/zod@3.25.76";

// The existing daily cleanup scheduler calls this; no recipient IDs or text from clients.
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  const respond = (value: unknown, status = 200) => new Response(JSON.stringify(value), {
    status, headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
  if (req.method !== "POST") return respond({ error: "Method not allowed" }, 405);
  const url = Deno.env.get("SUPABASE_URL");
  const key = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!url || !key) return respond({ error: "Missing server configuration" }, 500);
  const authorization = req.headers.get("Authorization");
  if (!authorization?.startsWith("Bearer ")) return respond({ error: "Unauthorized" }, 401);
  const token = authorization.slice(7);
  const admin = createClient(url, key, { auth: { persistSession: false } });
  try {
    const parsed = z.object({ action: z.enum(["expiry", "announce_tandem"]).default("expiry") }).strict().safeParse(await req.json().catch(() => null));
    if (!parsed.success) return respond({ error: "Invalid request" }, 400);
    if (token !== key) {
      const anon = Deno.env.get("SUPABASE_ANON_KEY");
      if (!anon) return respond({ error: "Missing auth configuration" }, 500);
      const caller = createClient(url, anon, { global: { headers: { Authorization: authorization } } });
      const { data, error } = await caller.auth.getClaims(token);
      const uid = data?.claims?.sub;
      if (error || typeof uid !== "string") return respond({ error: "Unauthorized" }, 401);
      const { data: isAdmin, error: roleError } = await admin.rpc("has_role", { _user_id: uid, _role: "admin" });
      if (roleError || !isAdmin) return respond({ error: "Forbidden" }, 403);
    }
    let reminders: Array<{ user_id: string; title: string; body: string }> = [];
    if (parsed.data.action === "announce_tandem") {
      const { data, error } = await admin.from("notifications").select("user_id,title,body")
        .eq("title", "🤝 Nou: codare în tandem la provocări!");
      if (error) throw error;
      reminders = data ?? [];
    } else {
      const { data, error } = await admin.rpc("notify_ai_teacher_expiry");
      if (error) throw error;
      reminders = data ?? [];
      const { error: cleanupError } = await admin.rpc("expire_manual_premium");
      if (cleanupError) throw cleanupError;
    }
    const groups = new Map<string, { title: string; body: string; ids: string[] }>();
    for (const row of reminders ?? []) {
      const key = `${row.title}\n${row.body}`;
      const group = groups.get(key) ?? { title: row.title, body: row.body, ids: [] };
      group.ids.push(row.user_id);
      groups.set(key, group);
    }
    let sent = 0;
    let failedGroups = 0;
    for (const group of groups.values()) {
      const { data: result, error: pushError } = await admin.functions.invoke("send-push", {
        body: { student_ids: group.ids, title: group.title, body: group.body, skip_in_app: true },
      });
      if (pushError) { failedGroups++; console.error("Expiry push failed", pushError.message); }
      else sent += result?.sent ?? 0;
    }
    return respond({ notified: reminders?.length ?? 0, sent, failed_groups: failedGroups });
  } catch (error) {
    console.error("AI expiry reminder failed", error instanceof Error ? error.message : "Unknown error");
    return respond({ error: "Expiry reminder failed" }, 500);
  }
});