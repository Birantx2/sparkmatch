// sparkmatch — the daily spark forecast (the retention product).
// State-passing: today's forecast is built from (the pair) + (today's REAL sky) +
// (yesterday's forecast), so the story accumulates instead of resetting each day.
// Real Groq call when GROQ_API_KEY is set; deterministic sky-driven mock otherwise
// (runs keyless AND the mock already varies day to day because the sky does).
// Cache by pairKey+date -> one generation per pair per day.
//
// Groq is OpenAI-compatible, so switching providers later (OpenRouter, Cerebras,
// paid Gemini) means changing the URL + model + key, nothing else.
// NEVER ship the key in the app. This runs server-side (Supabase edge fn); the
// client calls the function, never the model directly.
import { skyFor, skySummary } from "./sky.mjs";
import { sunSign, compatibility } from "./compatibility.mjs";

const GROQ_MODEL = "llama-3.3-70b-versatile"; // free + fast; strong creative writer
const cache = new Map();                      // dev cache; prod caches in the DB

// Runtime-agnostic env read: works in Node (process.env) and Deno (Supabase edge fn).
const env = (k) =>
  (typeof process !== "undefined" && process.env && process.env[k]) ||
  (typeof Deno !== "undefined" && Deno.env && Deno.env.get(k)) ||
  undefined;

const pairKey = (p) => `${p.a.month}-${p.a.day}|${p.b.month}-${p.b.day}`;
const signsFor = (p) => ({ a: sunSign(p.a.month, p.a.day), b: sunSign(p.b.month, p.b.day) });

// Deterministic register rotation so consecutive days can't share a mood.
const REGISTERS = [
  "playful and teasing", "heavy and a little ominous", "tender and quiet",
  "wry, knowing, a little dark", "hopeful and warm", "restless and electric",
  "raw and confessional",
];
const registerFor = (date) => REGISTERS[Math.floor(date.getTime() / 86400000) % REGISTERS.length];

// Words the model overuses; banned so the prose stays fresh across many days.
const BANNED = ["gaze", "intense", "intensity", "illuminate", "illuminating", "shadows", "soul", "depths", "nurturing"];

// pair: { a:{name,month,day}, b:{name,month,day} }; recent: prior forecasts, most-recent-first.
export function buildForecastPrompt(pair, sky, recent, register) {
  const { a: signA, b: signB } = signsFor(pair);
  const c = compatibility(signA, signB);
  const history = (recent && recent.length)
    ? `THE STORY SO FAR (most recent first). Continue this thread, but do NOT reuse its words, images, or sentence openings:\n`
      + recent.map((r) => `- ${r.body} // ${r.shareLine}`).join("\n")
    : `This is day one of their story. Set the tone.`;
  return [
    `You write a daily "spark forecast" for two people in a compatibility app.`,
    `Tone: intimate, specific, a little eerie, like you know something about them. Never generic horoscope filler.`,
    ``,
    `PERSON A: ${pair.a.name} (${signA}). PERSON B: ${pair.b.name} (${signB}). Compatibility ${c.score}/100, aspect ${c.aspect}.`,
    `TODAY'S REAL SKY: ${skySummary(sky)}.`,
    `TODAY'S REGISTER: ${register}. Commit to this mood; do not default to the same mood as recent days.`,
    ``,
    history,
    ``,
    `Write today's forecast. Requirements:`,
    `- Hinge on today's real sky signal so the meaning changes, not as decoration.`,
    `- 35 to 55 words of body. Specific and a little eerie, never one bland sentence.`,
    `- Vary your language hard. Never describe ${pair.a.name} or ${pair.b.name} with an adjective you already used in the story so far. Do NOT use these worn words: ${BANNED.join(", ")}.`,
    `- If you nod to a past day, use a brand new image, never a repeated phrase.`,
    `- Then a final line exactly as: SPARK: <one striking line they would screenshot and send to the other person>`,
    `- Plain text only. No markdown, no asterisks. Plain punctuation, never em-dashes or en-dashes.`,
  ].join("\n");
}

async function callGroq(prompt) {
  const apiKey = env("GROQ_API_KEY");
  if (!apiKey) return null; // fall back to mock
  const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: { "content-type": "application/json", authorization: `Bearer ${apiKey}` },
    body: JSON.stringify({
      model: GROQ_MODEL,
      messages: [{ role: "user", content: prompt }],
      max_tokens: 220,
      temperature: 1.0,
    }),
  });
  if (!res.ok) throw new Error(`groq ${res.status}: ${(await res.text()).slice(0, 200)}`);
  const data = await res.json();
  return data?.choices?.[0]?.message?.content ?? null;
}

// Split body from the trailing SPARK share line, stripping any stray markdown.
function parseForecast(text) {
  const clean = (s) => (s ? s.replace(/[*_`]+/g, "").replace(/\s+/g, " ").trim() : s);
  const m = text.match(/SPARK:\s*(.+)\s*$/is);
  const shareLine = clean(m ? m[1] : null);
  const body = clean(m ? text.slice(0, m.index) : text);
  return { body, shareLine };
}

// Deterministic, sky-driven mock. Varies by day because the sky varies, so it proves
// the architecture keyless and is the safe fallback when the Groq call errors.
function mockForecast(pair, sky, c) {
  const lit = sky.moon.illumination;
  const mood = lit > 66 ? "everything is amplified tonight, nothing stays unsaid"
    : lit < 33 ? "the quiet between you is doing the talking"
    : "the pull is steady, patient, undeniable";
  const stance = c.score >= 72 ? "running hot" : c.tension ? "circling the same old charge" : "finding the rhythm";
  const body = `${sky.moon.phase} in ${sky.moon.sign}. ${mood}. ${pair.a.name} and ${pair.b.name} are ${stance}.`;
  const shareLine = c.score >= 72 ? "We were never going to be casual."
    : c.tension ? "You see the worst of me and you are still here."
    : "Tell me you feel this too.";
  return { body, shareLine };
}

// pair, an explicit date (the app/function passes it), and yesterday's forecast row.
export async function getForecast(pair, date = new Date(), recent = []) {
  const sky = skyFor(date);
  const k = `${pairKey(pair)}|${sky.dateISO}`;
  const hit = cache.get(k);
  if (hit) return { ...hit, source: "cache" };

  const { a: signA, b: signB } = signsFor(pair);
  const c = compatibility(signA, signB);
  const register = registerFor(date);

  let parsed = null;
  let source = "mock";
  try {
    const raw = await callGroq(buildForecastPrompt(pair, sky, recent, register));
    if (raw) {
      const p = parseForecast(raw);
      if (p.body) { parsed = p; source = "groq"; }
    }
  } catch (e) {
    console.error("[forecast] groq call failed:", e?.message); // name the failure, never swallow it
  }
  if (!parsed) parsed = mockForecast(pair, sky, c);

  const out = { dateISO: sky.dateISO, signal: skySummary(sky), score: c.score, ...parsed, source };
  if (source === "groq") cache.set(k, out); // only cache real generations (eng decision)
  return out;
}
