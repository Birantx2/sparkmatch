// sparkmatch — per-IP rate limiter for the PUBLIC edge functions.
// Both forecast and log-event run without JWT verification, so without this an
// attacker can hammer them: forecast burns Groq quota + writes DB rows, log-event
// floods the k-factor funnel with junk. This caps requests per IP per fixed window.
//
// Backed by the atomic Postgres RPC `rate_limit_hit` (see supabase/schema.sql): one
// upsert that increments the per-bucket counter and returns whether the request is
// allowed. FAIL-OPEN by design — if the RPC is missing or errors, we allow the
// request. A limiter bug must never take the product down for real users.
//
// IP comes from x-forwarded-for (Supabase sets it). If absent, everyone shares the
// "unknown" bucket, which is acceptable (worst case: a slightly stricter shared cap).

// deno-lint-ignore no-explicit-any
export async function rateLimit(
  supabase: any,
  req: Request,
  fn: string,
  limit: number,
  windowSeconds: number,
): Promise<boolean> {
  const ip = (req.headers.get("x-forwarded-for") || "").split(",")[0].trim() || "unknown";
  try {
    const { data, error } = await supabase.rpc("rate_limit_hit", {
      p_bucket: `${ip}|${fn}`,
      p_limit: limit,
      p_window_seconds: windowSeconds,
    });
    if (error) return true;   // fail open
    return data === true;     // RPC returns true when the request is allowed
  } catch {
    return true;              // fail open
  }
}
