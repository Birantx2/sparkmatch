// sparkmatch — web teaser (Deno / Supabase Edge Function).
// The cold-landing page a shared link opens. Stateless: reads the pair from the
// URL, so it can never 404 on an unknown pair. No LLM (instant + protects quota).
// Styled per DESIGN.md so a stranger feels the real product. This is the loop's
// conversion surface: its only job is to turn a shared link into an install.
//
// Link shape: /teaser?n1=Birant&d1=11-5&n2=Sarah&d2=7-10&ref=<sharerCode>
// Deploy: supabase functions deploy teaser --no-verify-jwt
import { compatibility, sunSign } from "../../../core/compatibility.mjs";
import { skyFor, skySummary } from "../../../core/sky.mjs";
import { createClient } from "npm:@supabase/supabase-js@2";

const APP_STORE_URL = "https://sparkmatch.app"; // TODO: real store listing / Branch link

const esc = (s: string) =>
  String(s).replace(/[<>&"]/g, (c) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", '"': "&quot;" }[c] || c));

function parseDM(s: string | null) { // "11-5" -> {month, day}
  const [m, d] = String(s || "").split("-").map(Number);
  return (m >= 1 && m <= 12 && d >= 1 && d <= 31) ? { month: m, day: d } : null;
}

const htmlResponse = (body: string) =>
  new Response(body, { status: 200, headers: { "content-type": "text/html; charset=utf-8", "cache-control": "public, max-age=300" } });

Deno.serve(async (req) => {
  const q = new URL(req.url).searchParams;
  const n1 = (q.get("n1") || "").trim().slice(0, 24);
  const n2 = (q.get("n2") || "").trim().slice(0, 24);
  const d1 = parseDM(q.get("d1"));
  const d2 = parseDM(q.get("d2"));
  const ref = q.get("ref");

  // Malformed link -> generic branded landing, still funnels to install. Never a 404.
  if (!n1 || !n2 || !d1 || !d2) return htmlResponse(renderGeneric());

  const signA = sunSign(d1.month, d1.day);
  const signB = sunSign(d2.month, d2.day);
  const c = compatibility(signA, signB);
  const sky = skyFor(new Date());

  // Fire-and-forget teaser_view event for the k-factor funnel. Never block the page.
  try {
    const supabase = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    await supabase.from("events").insert({
      type: "teaser_view", pair_key: `${d1.month}-${d1.day}|${d2.month}-${d2.day}`, ref_code: ref,
    });
  } catch (_) { /* logging must never break the funnel */ }

  return htmlResponse(renderTeaser({ n1, n2, signA, signB, c, sky, ref }));
});

// --- rendering -------------------------------------------------------------

function renderTeaser(v: any): string {
  const { n1, n2, signA, signB, c, sky, ref } = v;
  const free = c.harmony
    ? `${signA} and ${signB} flow with an easy, magnetic pull. But there is something ${esc(n1)} has not told you yet.`
    : c.tension
    ? `${signA} and ${signB} run hot. The fight pattern is already written, and so is the reason you cannot walk away.`
    : `${signA} and ${signB}: a slow burn worth watching. The real story starts the moment you stop playing it cool.`;

  const inner = `
    <div class="eyebrow">YOUR COMPATIBILITY</div>
    <div class="names">${esc(n1)} <span class="amp">&amp;</span> ${esc(n2)}</div>
    <div class="sub">${signA} &middot; ${signB} &middot; ${c.aspect}</div>
    <div class="score">${c.score}<span class="pct">%</span></div>
    <div class="headline">${esc(c.headline)}</div>
    <div class="signal">${esc(skySummary(sky))}</div>
    <p class="free">${free}</p>
    <div class="card"><div class="card-inner">
      <div class="lock-head">Unlock your daily spark</div>
      ${lockRow("Today's full forecast", "78%")}
      ${lockRow(`What ${esc(n1)} is not saying`, "62%")}
      ${lockRow("Your daily spark, every morning", "84%")}
    </div></div>
    <a class="cta" href="${APP_STORE_URL}${ref ? `?ref=${encodeURIComponent(ref)}` : ""}">See your full forecast &rarr;</a>
    <div class="mark">&#10022; SPARKMATCH</div>`;

  const tone = c.score >= 72 ? "warm" : c.tension ? "ember" : "dusk";
  return shell(inner, tone);
}

function renderGeneric(): string {
  const inner = `
    <div class="eyebrow">SPARKMATCH</div>
    <div class="names">Find your <span class="amp">spark</span></div>
    <p class="free">Two names, two birthdays, one number. See who you are really compatible with, and get a daily forecast that knows things.</p>
    <a class="cta" href="${APP_STORE_URL}">Get sparkmatch &rarr;</a>
    <div class="mark">&#10022; SPARKMATCH</div>`;
  return shell(inner, "dusk");
}

function lockRow(label: string, w: string): string {
  return `<div class="lock-row"><div class="col"><div class="lock-label">${label}</div>`
    + `<div class="redact" style="width:${w}"></div></div><div class="lock-ico">&#128274;</div></div>`;
}

function shell(inner: string, tone: string): string {
  const base = tone === "warm" ? "#170d11" : tone === "ember" ? "#130a0c" : "#100c0e";
  const bloom = tone === "warm" ? "4a" : tone === "ember" ? "2a" : "33"; // hex alpha on accent
  return `<!doctype html><html lang="en"><head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>sparkmatch</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,700;1,600&family=Plus+Jakarta+Sans:wght@500;800&display=swap" rel="stylesheet">
<style>
:root{--ink:#f6f0ed;--soft:#a59c98;--soft-warm:#f0c9cf;--accent:#ff3d68;--accent-soft:#ff8198;--hairline:rgba(255,255,255,.10)}
*{box-sizing:border-box;margin:0;padding:0}
html,body{min-height:100%}
body{background:${base};color:var(--ink);font-family:"Plus Jakarta Sans",system-ui,sans-serif;-webkit-font-smoothing:antialiased;min-height:100dvh;display:flex;justify-content:center;padding:0 24px calc(40px + env(safe-area-inset-bottom))}
body::before{content:"";position:fixed;inset:0;pointer-events:none;background:radial-gradient(120% 58% at 50% 0%,#ff3d68${bloom} 0%,transparent 52%)}
body::after{content:"";position:fixed;inset:0;pointer-events:none;background:linear-gradient(180deg,transparent 40%,rgba(0,0,0,.55) 100%)}
.wrap{position:relative;z-index:1;width:100%;max-width:460px;text-align:center;padding-top:clamp(40px,10vh,96px)}
.eyebrow{font-size:11px;letter-spacing:3.5px;color:var(--soft);text-transform:uppercase}
.names{font-family:"Playfair Display",serif;font-style:italic;font-weight:600;font-size:clamp(30px,8.5vw,42px);letter-spacing:-.5px;margin-top:12px;line-height:1.08}
.names .amp{color:var(--accent)}
.sub{font-size:13px;color:var(--soft);margin-top:10px}
.score{font-family:"Playfair Display",serif;font-weight:700;font-size:clamp(100px,34vw,150px);line-height:1;letter-spacing:-3px;margin-top:16px;font-variant-numeric:tabular-nums}
.score .pct{font-size:.42em;color:var(--accent-soft)}
.headline{font-weight:800;font-size:clamp(20px,6vw,25px);color:var(--accent);margin-top:2px}
.signal{font-size:12.5px;color:var(--soft);margin-top:16px;letter-spacing:.2px}
.free{font-size:16px;line-height:1.5;color:var(--ink);margin:22px auto 0;max-width:380px}
.card{margin-top:24px;text-align:left;background:rgba(255,255,255,.045);border:1px solid var(--hairline);border-radius:24px;padding:6px}
.card-inner{position:relative;overflow:hidden;background:rgba(255,255,255,.035);border:1px solid rgba(255,255,255,.07);border-radius:18px;padding:20px}
.card-inner::before{content:"";position:absolute;top:0;left:0;right:0;height:1.5px;background:rgba(255,255,255,.16)}
.lock-head{font-weight:800;font-size:14px;margin-bottom:8px}
.lock-row{display:flex;align-items:center;justify-content:space-between;gap:14px;margin:12px 0}
.lock-row .col{flex:1}
.lock-label{font-size:14.5px;color:var(--soft)}
.redact{height:11px;border-radius:6px;margin-top:8px;background:rgba(255,61,104,.16);border:1px solid rgba(255,61,104,.10)}
.lock-ico{font-size:13px;opacity:.7}
.cta{display:flex;align-items:center;justify-content:center;gap:10px;background:var(--accent);color:#2a0a12;font-weight:800;font-size:18px;text-decoration:none;border-radius:999px;padding:18px 24px;margin-top:26px;transition:transform .15s}
.cta:active{transform:scale(.98)}
.mark{font-size:12px;letter-spacing:2px;color:rgba(165,156,152,.55);margin-top:22px;text-align:center}
</style></head><body><div class="wrap">${inner}</div></body></html>`;
}
