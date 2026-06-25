// sparkmatch — core compatibility engine (v1, runnable, no external deps)
// v1 teaser uses SUN SIGN (needs only birth DATE) + element/modality scoring.
// Full birth-chart synastry (moon/rising/venus/mars) goes behind the paywall and
// needs an ephemeris lib + birth time/place — stubbed at the bottom.

export const SIGNS = [
  "Aries","Taurus","Gemini","Cancer","Leo","Virgo",
  "Libra","Scorpio","Sagittarius","Capricorn","Aquarius","Pisces",
];

// element + modality per sign (the backbone of real astrological compatibility)
const ELEMENT = {
  Aries:"Fire", Leo:"Fire", Sagittarius:"Fire",
  Taurus:"Earth", Virgo:"Earth", Capricorn:"Earth",
  Gemini:"Air", Libra:"Air", Aquarius:"Air",
  Cancer:"Water", Scorpio:"Water", Pisces:"Water",
};
const MODALITY = {
  Aries:"Cardinal", Cancer:"Cardinal", Libra:"Cardinal", Capricorn:"Cardinal",
  Taurus:"Fixed", Leo:"Fixed", Scorpio:"Fixed", Aquarius:"Fixed",
  Gemini:"Mutable", Virgo:"Mutable", Sagittarius:"Mutable", Pisces:"Mutable",
};

// sun sign from a birth date (no time needed) — standard tropical cutoffs
export function sunSign(month, day) {
  const t = [
    [1,20,"Capricorn"],[2,19,"Aquarius"],[3,21,"Pisces"],[4,20,"Aries"],
    [5,21,"Taurus"],[6,21,"Gemini"],[7,23,"Cancer"],[8,23,"Leo"],
    [9,23,"Virgo"],[10,23,"Libra"],[11,22,"Scorpio"],[12,22,"Sagittarius"],[12,31,"Capricorn"],
  ];
  for (const [m,d,s] of t) if (month < m || (month === m && day <= d)) return s;
  return "Capricorn";
}

// element compatibility matrix (0..1) — the felt "do we click" axis
const ELEM_SCORE = {
  Fire:{Fire:.85,Air:.95,Earth:.45,Water:.40},
  Air:{Air:.80,Fire:.95,Water:.55,Earth:.50},
  Earth:{Earth:.85,Water:.95,Air:.50,Fire:.45},
  Water:{Water:.80,Earth:.95,Fire:.40,Air:.55},
};
// modality friction: same modality = power-struggle tension; complementary = smoother
const MOD_SCORE = { same:.55, diff:.80 };

// deterministic spark score 0..100 — WIDENED so dramatic lows/highs (the shareable
// 99% soulmate / 10% "Run") actually occur.
//
// ⚠️ CANONICAL SOURCE OF TRUTH for the scoring engine. The app cannot import this
// file directly (Metro does not resolve above app/), so app/src/engine.js is a
// hand-mirrored fork. This function AND headline() below must stay byte-for-byte
// identical to app/src/engine.js. Change scoring HERE first, then mirror it there.
export function compatibility(signA, signB) {
  const eA = ELEMENT[signA], eB = ELEMENT[signB];
  const mA = MODALITY[signA], mB = MODALITY[signB];
  const elem = ELEM_SCORE[eA][eB];
  const mod = mA === mB ? 0.45 : 0.85;
  // distance around the zodiac wheel — trine(120°)/sextile(60°) = harmony, square(90°)/opposition(180°) = charge
  const i = SIGNS.indexOf(signA), j = SIGNS.indexOf(signB);
  const dist = Math.min((i - j + 12) % 12, (j - i + 12) % 12); // 0..6
  const ASPECT = [1.0,.35,.70,.30,.95,.55,.62][dist]; // conj,semi,sextile,square,trine,quincunx,opp
  const raw = 0.45*elem + 0.15*mod + 0.40*ASPECT;
  const stretched = 0.5 + (raw - 0.6) * 1.7; // push toward the extremes
  const score = Math.round(Math.max(4, Math.min(99, stretched*100)));
  return {
    score,
    elements:[eA,eB],
    aspect:["conjunction","semisextile","sextile","square","trine","quincunx","opposition"][dist],
    sameElement: eA===eB,
    headline: headline(score),
    tension: dist===3 || dist===6,        // square or opposition = the spicy "charge"
    harmony: dist===2 || dist===4,        // sextile or trine = easy flow
  };
}

// headline bands — MUST match app/src/engine.js exactly (90/75/60/45/30).
function headline(s){
  if (s>=90) return "Soulmate-tier ⚡";
  if (s>=75) return "Strong spark 🔥";
  if (s>=60) return "Real potential ✨";
  if (s>=45) return "Complicated 🌪️";
  if (s>=30) return "Growth lesson 😬";
  return "Run 💀";
}

// --- paywall path (stub): full synastry needs moon/rising/venus/mars from an
// ephemeris (e.g. `circular-natal-horoscope-js` or Swiss Ephemeris) + birth time/place.
export function fullSynastryStub(){ return { locked:true, needs:["birthTime","birthPlace"], unlock:"premium" }; }
