// sparkmatch — forecast endpoint (Deno / Supabase Edge Function).
// Holds the model key server-side, caches one forecast per pair per day in
// Postgres, feeds yesterday forward for the arc. The client calls THIS, never
// the model. The key NEVER ships in the app.
//
// Deploy:  supabase functions deploy forecast
// Secret:  supabase secrets set GROQ_API_KEY=xxx
// (SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are injected automatically.)
import { createClient } from "npm:@supabase/supabase-js@2";
import { getForecast } from "../../../core/forecast.mjs";
import { rateLimit } from "../_shared/rateLimit.ts";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, "content-type": "application/json" } });

// Validate at the boundary: never trust client input.
function validPerson(p: any): boolean {
  return !!p && typeof p.name === "string" && p.name.trim().length > 0
    && Number.isInteger(p.month) && p.month >= 1 && p.month <= 12
    && Number.isInteger(p.day) && p.day >= 1 && p.day <= 31;
}
const pairKey = (p: any) => `${p.a.month}-${p.a.day}|${p.b.month}-${p.b.day}`;
const isoDate = (d: Date) => d.toISOString().slice(0, 10);

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "POST only" }, 405);

  let body: any;
  try { body = await req.json(); } catch { return json({ error: "invalid json" }, 400); }

  const pair = body?.pair;
  if (!pair || !validPerson(pair.a) || !validPerson(pair.b)) {
    return json({ error: "pair.a and pair.b each need name, month (1-12), day (1-31)" }, 400);
  }
  const supabase = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
  );

  // Public endpoint -> cap requests per IP (40/hour) before any DB or model work.
  // Bounds Groq-quota and DB-write abuse from a single source. Fails open.
  if (!(await rateLimit(supabase, req, "forecast", 40, 3600))) {
    return json({ error: "too many requests, slow down" }, 429);
  }

  // Server clock ONLY. We deliberately ignore any client-supplied date: this function
  // is public (no JWT check), so honoring body.date would let anyone mint unlimited
  // forecasts (each a DB row + a Groq call) across arbitrary dates for a single pair,
  // blowing past the one-per-pair-per-day cache. The app never sends a date anyway.
  const date = new Date();
  const dateISO = isoDate(date);
  const key = pairKey(pair);

  // Cache hit -> serve stored forecast (no Gemini call, no cost).
  const { data: cached } = await supabase
    .from("forecasts").select("*").eq("pair_key", key).eq("date", dateISO).maybeSingle();
  if (cached) {
    return json({
      dateISO: cached.date, body: cached.body, shareLine: cached.share_line,
      signal: cached.signal, score: cached.score, source: "cache",
    });
  }

  // The last few days feed the arc forward AND let the model avoid repeating itself.
  const { data: recentRows } = await supabase
    .from("forecasts").select("date, body, share_line")
    .eq("pair_key", key).lt("date", dateISO)
    .order("date", { ascending: false }).limit(5);
  const recent = (recentRows ?? []).map((r: any) => ({ body: r.body, shareLine: r.share_line }));

  // Generate server-side (the key lives here, not in the app).
  const f = await getForecast(pair, date, recent);

  // Persist only real generations. A mock fallback (model errored) is returned but
  // NOT cached, so the next request retries instead of locking in filler.
  if (f.source === "groq") {
    await supabase.from("pairs").upsert(
      { pair_key: key, person_a: pair.a, person_b: pair.b }, { onConflict: "pair_key" });
    await supabase.from("forecasts").upsert({
      pair_key: key, date: f.dateISO, body: f.body, share_line: f.shareLine,
      signal: f.signal, score: f.score, source: f.source,
    }, { onConflict: "pair_key,date" });
  }

  return json(f);
});
