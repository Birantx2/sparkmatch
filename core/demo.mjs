// sparkmatch — prove the core works end to end (run: node core/demo.mjs)
import { sunSign, compatibility, SIGNS } from "./compatibility.mjs";
import { teaser, shareCard, buildReadingPrompt } from "./reading.mjs";

console.log("=== sunSign from birth date ===");
console.log("Mar 28 ->", sunSign(3,28), "| Aug 5 ->", sunSign(8,5), "| Jan 2 ->", sunSign(1,2));

console.log("\n=== example match: Maya (Aries) x Deniz (Leo) ===");
const a=["Maya","Aries"], b=["Deniz","Leo"];
console.log("compatibility:", compatibility(a[1],b[1]));
console.log("\nFREE TEASER (no AI cost, what the user sees before paywall):");
console.log(teaser(a[0],a[1],b[0],b[1]));
console.log("\nSHARE CARD (renders to the TikTok-sized PNG):");
console.log(shareCard(a[0],a[1],b[0],b[1]));
console.log("\nAI READING PROMPT (sent to Claude/GPT for the paid deep read):");
console.log(buildReadingPrompt(a[0],a[1],b[0],b[1]));

console.log("\n=== sanity: full 12x12 score matrix (min/max should span the range) ===");
let lo=100, hi=0, sum=0, n=0;
for (const s1 of SIGNS) for (const s2 of SIGNS){ const v=compatibility(s1,s2).score; lo=Math.min(lo,v); hi=Math.max(hi,v); sum+=v; n++; }
console.log(`min=${lo} max=${hi} avg=${(sum/n).toFixed(1)} (good spread = the score feels real, not random)`);
