// sparkmatch — AI reading + shareable card (the viral output)
import { compatibility } from "./compatibility.mjs";

// Builds the prompt sent to Claude/GPT. Keep readings SHORT, specific, screenshot-able,
// and worded to make people TAG the other person (that's the viral trigger).
export function buildReadingPrompt(nameA, signA, nameB, signB) {
  const c = compatibility(signA, signB);
  return `You are a sharp, slightly savage astrologer writing for a Gen-Z compatibility app.
${nameA} (${signA}) and ${nameB} (${signB}) scored ${c.score}/100 — ${c.headline}.
Aspect: ${c.aspect}. Elements: ${c.elements.join(" + ")}.
Write a result with EXACTLY these 4 labelled lines, each <=120 chars, punchy, specific, no hedging:
SPARK: one line on the chemistry.
TENSION: the one thing that'll start fights (be blunt).
SECRET: "what ${nameB} secretly thinks of ${nameA}" — make it a screenshot people send.
VERDICT: stay or run, one line.
Tone: addictive, a little mean, very shareable.`;
}

// Free teaser (no AI cost): deterministic, enough to hook + paywall the deep read.
export function teaser(nameA, signA, nameB, signB) {
  const c = compatibility(signA, signB);
  return {
    score: c.score,
    headline: c.headline,
    blurb: c.harmony
      ? `${signA} + ${signB} flow easy — but the app knows what ${nameB} isn't telling you.`
      : c.tension
      ? `${signA} + ${signB} run hot. The fight pattern is already written. Unlock it 👀`
      : `${signA} + ${signB}: a ${c.score}. The real story is behind the spark.`,
    locked: ["What they secretly think", "Your fight pattern", "Daily spark forecast"],
  };
}

// The data that renders onto the TikTok/Story-sized share card (server renders to PNG).
export function shareCard(nameA, signA, nameB, signB) {
  const c = compatibility(signA, signB);
  return {
    title: `${nameA} 💘 ${nameB}`,
    bigScore: `${c.score}%`,
    headline: c.headline,
    sub: `${signA} ${glyph(signA)}  ×  ${signB} ${glyph(signB)}`,
    aspect: c.aspect.toUpperCase(),
    cta: "find yours — sparkmatch",
    palette: c.score>=75 ? "sunset" : c.tension ? "ember" : "dusk",
  };
}

const GLYPH = {Aries:"♈",Taurus:"♉",Gemini:"♊",Cancer:"♋",Leo:"♌",Virgo:"♍",Libra:"♎",Scorpio:"♏",Sagittarius:"♐",Capricorn:"♑",Aquarius:"♒",Pisces:"♓"};
function glyph(s){ return GLYPH[s] || "★"; }
