// sparkmatch engine — RN-friendly (mirrors ../../core, single file for Metro)
//
// ⚠️ CANONICAL SOURCE OF TRUTH: ../../core/compatibility.mjs
// This file is a Metro-friendly fork because the default Expo bundler does not
// resolve imports above the app/ project root (no watchFolders / .mjs setup).
// The compatibility() math and the headline() bands below MUST stay byte-for-byte
// identical to core/compatibility.mjs. If you change scoring, change it THERE
// first, then mirror it here. Drift makes the same score show a different
// headline in-app vs. on the share card (core/card-render.mjs).
export const SIGNS = ["Aries","Taurus","Gemini","Cancer","Leo","Virgo","Libra","Scorpio","Sagittarius","Capricorn","Aquarius","Pisces"];
const ELEMENT = {Aries:"Fire",Leo:"Fire",Sagittarius:"Fire",Taurus:"Earth",Virgo:"Earth",Capricorn:"Earth",Gemini:"Air",Libra:"Air",Aquarius:"Air",Cancer:"Water",Scorpio:"Water",Pisces:"Water"};
const MODALITY = {Aries:"Cardinal",Cancer:"Cardinal",Libra:"Cardinal",Capricorn:"Cardinal",Taurus:"Fixed",Leo:"Fixed",Scorpio:"Fixed",Aquarius:"Fixed",Gemini:"Mutable",Virgo:"Mutable",Sagittarius:"Mutable",Pisces:"Mutable"};
const GLYPH = {Aries:"♈",Taurus:"♉",Gemini:"♊",Cancer:"♋",Leo:"♌",Virgo:"♍",Libra:"♎",Scorpio:"♏",Sagittarius:"♐",Capricorn:"♑",Aquarius:"♒",Pisces:"♓"};
export const glyph = (s) => GLYPH[s] || "★";

export function sunSign(month, day) {
  const t=[[1,20,"Capricorn"],[2,19,"Aquarius"],[3,21,"Pisces"],[4,20,"Aries"],[5,21,"Taurus"],[6,21,"Gemini"],[7,23,"Cancer"],[8,23,"Leo"],[9,23,"Virgo"],[10,23,"Libra"],[11,22,"Scorpio"],[12,22,"Sagittarius"],[12,31,"Capricorn"]];
  for (const [m,d,s] of t) if (month<m || (month===m && day<=d)) return s;
  return "Capricorn";
}
const ELEM_SCORE={Fire:{Fire:.85,Air:.95,Earth:.45,Water:.40},Air:{Air:.80,Fire:.95,Water:.55,Earth:.50},Earth:{Earth:.85,Water:.95,Air:.50,Fire:.45},Water:{Water:.80,Earth:.95,Fire:.40,Air:.55}};

// WIDENED spread vs core v1 so dramatic lows/highs exist (the shareable extremes).
export function compatibility(a,b){
  const eA=ELEMENT[a],eB=ELEMENT[b],mA=MODALITY[a],mB=MODALITY[b];
  const elem=ELEM_SCORE[eA][eB], mod=mA===mB?.45:.85;
  const i=SIGNS.indexOf(a),j=SIGNS.indexOf(b);
  const dist=Math.min((i-j+12)%12,(j-i+12)%12);
  const ASPECT=[1.0,.35,.70,.30,.95,.55,.62][dist];
  const raw=0.45*elem+0.15*mod+0.40*ASPECT;
  // stretch around the midpoint to push extremes
  const stretched=0.5+(raw-0.6)*1.7;
  const score=Math.round(Math.max(4,Math.min(99,stretched*100)));
  return {score,elements:[eA,eB],aspect:["conjunction","semisextile","sextile","square","trine","quincunx","opposition"][dist],sameElement:eA===eB,headline:headline(score),tension:dist===3||dist===6,harmony:dist===2||dist===4};
}
// headline bands — MUST match core/compatibility.mjs exactly (90/75/60/45/30).
function headline(s){if(s>=90)return"Soulmate-tier ⚡";if(s>=75)return"Strong spark 🔥";if(s>=60)return"Real potential ✨";if(s>=45)return"Complicated 🌪️";if(s>=30)return"Growth lesson 😬";return"Run 💀";}

export function teaser(nameA,signA,nameB,signB){
  const c=compatibility(signA,signB);
  return {score:c.score,headline:c.headline,blurb:c.harmony?`${signA} + ${signB} flow easy, but ${nameB} is hiding something.`:c.tension?`${signA} + ${signB} run hot. The fight pattern is already written 👀`:`${signA} + ${signB}: a ${c.score}. The real story is behind the spark.`,locked:["What "+nameB+" secretly thinks","Your fight pattern","Daily spark forecast"]};
}
export function buildReadingPrompt(nameA,signA,nameB,signB){
  const c=compatibility(signA,signB);
  return `You are a sharp, slightly savage astrologer for a Gen-Z compatibility app.\n${nameA} (${signA}) and ${nameB} (${signB}) scored ${c.score}/100: ${c.headline}. Aspect ${c.aspect}, elements ${c.elements.join(" + ")}.\nWrite EXACTLY 4 labelled lines, each <=120 chars, punchy, no hedging:\nSPARK: the chemistry.\nTENSION: the one thing that starts fights (blunt).\nSECRET: "what ${nameB} secretly thinks of ${nameA}", make it screenshot-worthy.\nVERDICT: stay or run.\nTone: addictive, a little mean, shareable. Use plain punctuation only, never em-dashes or en-dashes.`;
}
