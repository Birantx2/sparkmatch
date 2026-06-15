// sparkmatch — AI deep-read (the PAID payoff: what $34.99/yr unlocks)
// Real Anthropic call when ANTHROPIC_API_KEY is set; deterministic mock otherwise so
// the app runs keyless in dev. Cache by sign-pair → cost ≈ $0 at scale.
import { buildReadingPrompt } from "./reading.mjs";
import { compatibility } from "./compatibility.mjs";

const cache = new Map();
const key = (sa, sb) => `${sa}|${sb}`;

// Parse the model's 4 labelled lines into structured fields the UI renders as cards.
function parseReading(text) {
  const pick = (label) => {
    const m = text.match(new RegExp(`${label}:\\s*(.+)`, "i"));
    return m ? m[1].trim() : null;
  };
  return { spark: pick("SPARK"), tension: pick("TENSION"), secret: pick("SECRET"), verdict: pick("VERDICT") };
}

async function callAnthropic(prompt) {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) return null; // fall back to mock
  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "content-type": "application/json", "x-api-key": apiKey, "anthropic-version": "2023-06-01" },
    body: JSON.stringify({
      model: "claude-haiku-4-5-20251001", // cheap + fast; the reading is short
      max_tokens: 300,
      messages: [{ role: "user", content: prompt }],
    }),
  });
  if (!res.ok) throw new Error(`anthropic ${res.status}`);
  const data = await res.json();
  return data?.content?.[0]?.text ?? null;
}

// Deterministic mock so the product is fully demoable without a key (and a safe fallback).
function mockReading(nameA, signA, nameB, signB) {
  const c = compatibility(signA, signB);
  const hot = c.score >= 72, cold = c.score < 40;
  return [
    `SPARK: ${hot ? `${signA} and ${signB} light up fast — this one's combustible.` : cold ? `The wires cross more than they connect.` : `A real flicker, if you both stop playing it cool.`}`,
    `TENSION: ${c.tension ? `Two strong wills; the fight is about who bends first.` : `${signA} wants reassurance ${signB} forgets to give.`}`,
    `SECRET: ${nameB} thinks about ${nameA} more than ${nameB} will ever admit.`,
    `VERDICT: ${hot ? "Stay. This is rare." : cold ? "Run — lovingly." : "Worth a real shot."}`,
  ].join("\n");
}

export async function getDeepRead(nameA, signA, nameB, signB) {
  const k = key(signA, signB);
  let raw = cache.get(k);
  let source = "cache";
  if (!raw) {
    try {
      raw = await callAnthropic(buildReadingPrompt(nameA, signA, nameB, signB));
      source = raw ? "anthropic" : "mock";
    } catch { source = "mock"; }
    if (!raw) raw = mockReading(nameA, signA, nameB, signB);
    cache.set(k, raw);
  }
  return { score: compatibility(signA, signB).score, source, ...parseReading(raw) };
}
