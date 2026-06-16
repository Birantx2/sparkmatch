// sparkmatch — share-link + loop event logging (the A-side of the viral loop).
// When someone shares their spark, we build a link to the web teaser carrying the
// pair, and log a share_sent event. The recipient's teaser_view and eventual
// install_attributed close the k-factor funnel.
//
// Set TEASER_BASE_URL once the teaser is hosted (Cloudflare Pages / Netlify / Vercel).
const TEASER_BASE_URL = ""; // e.g. "https://spark.yourdomain.com/teaser.html"
const EVENTS_URL = "https://xjurcsigxaflvltgawsy.supabase.co/functions/v1/log-event";

// Short random code that ties one share to the install it produces.
export function randomRef() {
  return Math.random().toString(36).slice(2, 10) + Math.random().toString(36).slice(2, 6);
}

// Result screen params: { name, sign, them, theirSign }. The teaser only needs the
// two signs (for the score) plus today's date (for the sky), so we pass signs, not
// birthdays — cleaner and keeps birthdays out of the shared URL.
export function buildTeaserLink({ name, sign, them, theirSign }, ref) {
  if (!TEASER_BASE_URL) return null;
  const q = new URLSearchParams({ n1: name, s1: sign, n2: them, s2: theirSign, ref });
  return `${TEASER_BASE_URL}?${q.toString()}`;
}

export const pairKeyOf = ({ sign, theirSign }) => `${sign}|${theirSign}`;

// Fire-and-forget. Never blocks the UI or throws into the caller.
export function logEvent(type, { pairKey, ref, device } = {}) {
  try {
    fetch(EVENTS_URL, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ type, pairKey, ref, device }),
    }).catch(() => {});
  } catch (_) { /* analytics is best-effort */ }
}
