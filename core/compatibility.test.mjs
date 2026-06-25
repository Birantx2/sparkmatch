// Golden tests for the spark scoring engine. Run: node --test core/
// No deps beyond Node's built-in test runner (node:test).
//
// These lock the deterministic scoring + headline bands so the in-app fork
// (app/src/engine.js) and the share card (core/card-render.mjs) can never drift
// apart again without a red test.
import { test } from "node:test";
import assert from "node:assert/strict";
import { compatibility, sunSign, SIGNS } from "./compatibility.mjs";

test("identical signs land in the top soulmate band", () => {
  // Same sign = conjunction + same element + same modality: a guaranteed high.
  const c = compatibility("Leo", "Leo");
  assert.equal(c.score, 93);
  assert.equal(c.headline, "Soulmate-tier ⚡");
  assert.equal(c.aspect, "conjunction");
  assert.equal(c.sameElement, true);
});

test("the strongest possible pair maxes out at the 99 ceiling", () => {
  // Aries + Leo: Fire/Fire trine — the shareable near-perfect score.
  const c = compatibility("Aries", "Leo");
  assert.equal(c.score, 99);
  assert.equal(c.headline, "Soulmate-tier ⚡");
  assert.equal(c.aspect, "trine");
  assert.equal(c.harmony, true);
});

test("the weakest pair bottoms out at the 'Run' band", () => {
  // Aries + Cancer is the lowest pair on the wheel — the shareable "Run 💀".
  const c = compatibility("Aries", "Cancer");
  assert.equal(c.score, 10);
  assert.equal(c.headline, "Run 💀");
});

test("an opposition reads as charged tension", () => {
  const c = compatibility("Aries", "Libra");
  assert.equal(c.score, 74);
  assert.equal(c.headline, "Real potential ✨");
  assert.equal(c.aspect, "opposition");
  assert.equal(c.tension, true);
});

test("scoring is symmetric: order of the two people never matters", () => {
  for (const a of SIGNS) {
    for (const b of SIGNS) {
      assert.equal(compatibility(a, b).score, compatibility(b, a).score, `${a}/${b}`);
    }
  }
});

test("every pair stays within the 4..99 clamp and a valid headline band", () => {
  const bands = new Set([
    "Soulmate-tier ⚡", "Strong spark 🔥", "Real potential ✨",
    "Complicated 🌪️", "Growth lesson 😬", "Run 💀",
  ]);
  for (const a of SIGNS) {
    for (const b of SIGNS) {
      const c = compatibility(a, b);
      assert.ok(c.score >= 4 && c.score <= 99, `${a}/${b} score ${c.score} out of range`);
      assert.ok(bands.has(c.headline), `${a}/${b} unexpected headline ${c.headline}`);
    }
  }
});

test("headline bands match the canonical 90/75/60/45/30 thresholds", () => {
  // Guards against the historical drift where the app fork used 90/72/55/40/22.
  // headline() is private, so assert via known scores that land in each band.
  assert.equal(compatibility("Leo", "Leo").headline, "Soulmate-tier ⚡"); // 93 -> >=90
  assert.equal(compatibility("Aries", "Libra").headline, "Real potential ✨"); // 74 -> 60..74
  assert.equal(compatibility("Aries", "Cancer").headline, "Run 💀"); // 10 -> <30
});

test("sunSign maps known birth dates to the right tropical sign", () => {
  assert.equal(sunSign(7, 30), "Leo");
  assert.equal(sunSign(1, 1), "Capricorn");
  assert.equal(sunSign(3, 21), "Pisces"); // last day of Pisces (cutoff is <= 21)
  assert.equal(sunSign(3, 22), "Aries");
});
