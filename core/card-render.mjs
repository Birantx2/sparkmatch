// sparkmatch — share-card renderer (taste-skill "soft/editorial-luxury" pass)
// 1080x1920 TikTok/Reels/Shorts. Double-bezel nested card, radial mesh glow, soft
// diffused shadow, film grain, editorial display type, eyebrow tag. Convert SVG→PNG
// with @resvg/resvg-js or sharp. For production embed the real display font (see FONT).
import { compatibility } from "./compatibility.mjs";

const GLYPH = {Aries:"♈",Taurus:"♉",Gemini:"♊",Cancer:"♋",Leo:"♌",Virgo:"♍",Libra:"♎",Scorpio:"♏",Sagittarius:"♐",Capricorn:"♑",Aquarius:"♒",Pisces:"♓"};
const glyph = (s) => GLYPH[s] || "★";
// taste-skill §2: no Arial/Inter. Editorial serif for the big number + a clean grotesk.
// Embed these WOFFs for production; serif/system fallbacks keep it premium if missing.
const DISPLAY = "'PP Editorial New','Playfair Display',Georgia,serif";
const GROTESK = "'Clash Display','Plus Jakarta Sans','Segoe UI',sans-serif";

// Palettes per emotional state — warm dreamy, not flat.
const PAL = {
  sunset: { bg:"#1a0a24", o1:"#ff5d8f", o2:"#ffb86b", ink:"#fff6fb", soft:"#ffd9e6", line:"#ffffff" }, // high
  ember:  { bg:"#190812", o1:"#ff3b6b", o2:"#9b2d6f", ink:"#fff0f4", soft:"#f3b8cf", line:"#ffffff" }, // tension
  dusk:   { bg:"#0c0a1f", o1:"#8b7bff", o2:"#5ad0d8", ink:"#f3f0ff", soft:"#cdbff5", line:"#ffffff" }, // neutral
};
const esc = (s) => String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");

export function renderCardSVG(nameA, signA, nameB, signB) {
  const c = compatibility(signA, signB);
  const p = c.score >= 72 ? PAL.sunset : c.tension ? PAL.ember : PAL.dusk;
  const W = 1080, H = 1920, M = 84;            // macro-whitespace margins
  const cardX = M, cardY = 300, cardW = W - M*2, cardH = 1320, R = 64;
  const innR = R - 14;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <defs>
    <radialGradient id="mesh1" cx="28%" cy="22%" r="60%">
      <stop offset="0%" stop-color="${p.o1}" stop-opacity="0.85"/><stop offset="100%" stop-color="${p.o1}" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="mesh2" cx="82%" cy="78%" r="55%">
      <stop offset="0%" stop-color="${p.o2}" stop-opacity="0.7"/><stop offset="100%" stop-color="${p.o2}" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="core" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="0.10"/><stop offset="100%" stop-color="#ffffff" stop-opacity="0.02"/>
    </linearGradient>
    <filter id="soft" x="-40%" y="-40%" width="180%" height="180%">
      <feDropShadow dx="0" dy="40" stdDeviation="60" flood-color="${p.o1}" flood-opacity="0.35"/>
    </filter>
    <filter id="grain"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" stitchTiles="stitch"/>
      <feColorMatrix type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.04 0"/></filter>
  </defs>

  <rect width="${W}" height="${H}" fill="${p.bg}"/>
  <rect width="${W}" height="${H}" fill="url(#mesh1)"/>
  <rect width="${W}" height="${H}" fill="url(#mesh2)"/>

  <!-- eyebrow tag (taste-skill §4C) -->
  <g transform="translate(${W/2},170)">
    <rect x="-150" y="-30" width="300" height="60" rx="30" fill="#ffffff" fill-opacity="0.08" stroke="${p.line}" stroke-opacity="0.18"/>
    <text x="0" y="8" fill="${p.soft}" font-family="${GROTESK}" font-size="26" letter-spacing="10" text-anchor="middle">COMPATIBILITY</text>
  </g>

  <!-- double-bezel card: outer shell + inner core with inset highlight + soft diffused shadow -->
  <g filter="url(#soft)">
    <rect x="${cardX}" y="${cardY}" width="${cardW}" height="${cardH}" rx="${R}" fill="#ffffff" fill-opacity="0.05" stroke="${p.line}" stroke-opacity="0.12"/>
    <rect x="${cardX+14}" y="${cardY+14}" width="${cardW-28}" height="${cardH-28}" rx="${innR}" fill="url(#core)" stroke="${p.line}" stroke-opacity="0.10"/>
    <rect x="${cardX+14}" y="${cardY+15}" width="${cardW-28}" height="2" rx="1" fill="#ffffff" fill-opacity="0.18"/>
  </g>

  <!-- names -->
  <text x="${W/2}" y="${cardY+150}" fill="${p.ink}" font-family="${DISPLAY}" font-size="78" font-style="italic" text-anchor="middle">${esc(nameA)} <tspan fill="${p.o1}">&amp;</tspan> ${esc(nameB)}</text>
  <text x="${W/2}" y="${cardY+228}" fill="${p.soft}" font-family="${GROTESK}" font-size="40" letter-spacing="2" text-anchor="middle">${glyph(signA)} ${esc(signA)}   ·   ${glyph(signB)} ${esc(signB)}</text>

  <!-- the score: huge editorial number -->
  <text x="${W/2}" y="${cardY+660}" fill="${p.ink}" font-family="${DISPLAY}" font-size="420" font-weight="700" text-anchor="middle">${c.score}<tspan font-size="150" fill="${p.soft}">%</tspan></text>
  <text x="${W/2}" y="${cardY+800}" fill="${p.o1}" font-family="${GROTESK}" font-size="72" font-weight="700" text-anchor="middle">${esc(c.headline)}</text>
  <text x="${W/2}" y="${cardY+880}" fill="${p.soft}" font-family="${GROTESK}" font-size="34" letter-spacing="8" text-anchor="middle" opacity="0.8">${c.aspect.toUpperCase()}</text>

  <!-- island CTA pill with button-in-button arrow (taste-skill §4B) -->
  <g transform="translate(${W/2},${cardY+1130})">
    <rect x="-260" y="-46" width="520" height="92" rx="46" fill="${p.o1}"/>
    <text x="-26" y="14" fill="#1a0a14" font-family="${GROTESK}" font-size="38" font-weight="800" text-anchor="middle">find yours free</text>
    <circle cx="200" cy="0" r="30" fill="#1a0a14" fill-opacity="0.18"/>
    <text x="200" y="12" fill="#1a0a14" font-family="${GROTESK}" font-size="34" text-anchor="middle">↗</text>
  </g>

  <text x="${W/2}" y="${H-90}" fill="${p.soft}" font-family="${GROTESK}" font-size="34" letter-spacing="6" text-anchor="middle" opacity="0.7">sparkmatch</text>
  <rect width="${W}" height="${H}" filter="url(#grain)" opacity="0.5" style="mix-blend-mode:overlay"/>
</svg>`;
}
