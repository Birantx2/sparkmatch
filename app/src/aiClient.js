// sparkmatch — deep-read client. NEVER call Anthropic directly from the app (the key
// would ship in the binary). Call YOUR backend (Supabase edge fn / Vercel) that holds
// ANTHROPIC_API_KEY and runs core/deepread.mjs server-side. Mock fallback for dev.
import { compatibility, buildReadingPrompt } from "./engine";

const BACKEND_URL = ""; // ← e.g. "https://<proj>.functions.supabase.co/deepread"

export async function getDeepRead(name, sign, them, theirSign) {
  if (BACKEND_URL) {
    try {
      const res = await fetch(BACKEND_URL, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ name, sign, them, theirSign }),
      });
      if (res.ok) return await res.json();
    } catch (e) {
      console.warn("[ai] backend failed, using mock", e?.message);
    }
  }
  return mock(name, sign, them, theirSign);
}

function mock(name, sign, them, theirSign) {
  const c = compatibility(sign, theirSign);
  const hot = c.score >= 72, cold = c.score < 40;
  return {
    score: c.score,
    source: "mock",
    spark: hot ? `${sign} and ${theirSign} light up fast — combustible.` : cold ? "The wires cross more than they connect." : "A real flicker, if you both stop playing it cool.",
    tension: c.tension ? "Two strong wills; the fight is who bends first." : `${sign} wants reassurance ${theirSign} forgets to give.`,
    secret: `${them} thinks about ${name} more than ${them} will ever admit.`,
    verdict: hot ? "Stay. This is rare." : cold ? "Run — lovingly." : "Worth a real shot.",
    _prompt: buildReadingPrompt(name, sign, them, theirSign), // what the backend would send
  };
}
