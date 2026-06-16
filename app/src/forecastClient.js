// sparkmatch — daily forecast client. Calls the live forecast edge function for a
// pair's spark of the day. The function holds the model key, computes the real sky,
// caches one forecast per pair/day, and feeds the arc forward. If the network is
// unreachable we show a small local fallback (the function already has its own
// model->mock fallback server-side, so this only triggers when the device is offline).
import { sunSign, compatibility } from "./engine";

const FORECAST_URL = "https://xjurcsigxaflvltgawsy.supabase.co/functions/v1/forecast";

// pair: { a:{name,month,day}, b:{name,month,day} }
export async function getDailyForecast(pair) {
  try {
    const res = await fetch(FORECAST_URL, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ pair }),
    });
    if (res.ok) return await res.json();
    console.warn("[forecast] backend status", res.status);
  } catch (e) {
    console.warn("[forecast] offline, local fallback:", e?.message);
  }
  return localFallback(pair);
}

function localFallback(pair) {
  const c = compatibility(sunSign(pair.a.month, pair.a.day), sunSign(pair.b.month, pair.b.day));
  return {
    body: `The sky is quiet on our end right now. ${pair.a.name} and ${pair.b.name} are still a ${c.score}. Pull back in when you have signal.`,
    shareLine: c.score >= 72 ? "We were never going to be casual." : "Tell me you feel this too.",
    signal: "offline",
    score: c.score,
    source: "offline",
  };
}
