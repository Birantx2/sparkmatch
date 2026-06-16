// sparkmatch — event logger (Deno / Supabase Edge Function, JSON API).
// One endpoint for the whole k-factor funnel. The app posts share_sent, the teaser
// page posts teaser_view, Branch/the app posts install_attributed. JSON only (no
// HTML), so the Supabase text/plain rule does not matter here.
//
// Deploy: supabase functions deploy log-event --no-verify-jwt
import { createClient } from "npm:@supabase/supabase-js@2";
import { rateLimit } from "../_shared/rateLimit.ts";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const ALLOWED = new Set(["share_sent", "teaser_view", "install_attributed", "forecast_served"]);
const json = (b: unknown, s = 200) =>
  new Response(JSON.stringify(b), { status: s, headers: { ...cors, "content-type": "application/json" } });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "POST only" }, 405);

  let b: any;
  try { b = await req.json(); } catch { return json({ error: "bad json" }, 400); }
  if (!ALLOWED.has(b?.type)) return json({ error: "unknown event type" }, 400);

  const supabase = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  // Public endpoint -> cap per IP (120/hour) so the k-factor funnel can't be flooded
  // with junk events. Fails open (analytics must never hard-fail the caller).
  if (!(await rateLimit(supabase, req, "log-event", 120, 3600))) {
    return json({ ok: false, error: "rate limited" }, 429);
  }

  try {
    await supabase.from("events").insert({
      type: b.type,
      pair_key: typeof b.pairKey === "string" ? b.pairKey.slice(0, 64) : null,
      ref_code: typeof b.ref === "string" ? b.ref.slice(0, 32) : null,
      device: typeof b.device === "string" ? b.device.slice(0, 64) : null,
    });
  } catch (e) {
    // analytics must never hard-fail the caller
    return json({ ok: false, error: String((e as any)?.message ?? e) }, 200);
  }
  return json({ ok: true });
});
