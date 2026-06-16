// Golden tests for the real sky signal. Run: node --test core/
// No deps beyond Node's built-in test runner (node:test).
import { test } from "node:test";
import assert from "node:assert/strict";
import { moonPhase, moonSign, sunSeason, skyFor } from "./sky.mjs";
import { SIGNS } from "./compatibility.mjs";

test("new moon reference reads as nearly dark", () => {
  const p = moonPhase(new Date(Date.UTC(2000, 0, 6, 18, 14)));
  assert.ok(p.illumination < 0.02, `illum ${p.illumination}`);
  assert.equal(p.name, "New Moon");
});

test("known full moon (2000-01-21) reads as nearly full", () => {
  const p = moonPhase(new Date(Date.UTC(2000, 0, 21, 4, 40)));
  assert.ok(p.illumination > 0.97, `illum ${p.illumination}`);
  assert.equal(p.name, "Full Moon");
});

test("illumination stays within 0..1 across two months", () => {
  for (let i = 0; i < 60; i++) {
    const { illumination } = moonPhase(new Date(Date.UTC(2026, 0, 1 + i)));
    assert.ok(illumination >= 0 && illumination <= 1, `illum ${illumination}`);
  }
});

test("moonSign returns a valid sign and changes within ~3 days", () => {
  const d0 = new Date(Date.UTC(2026, 5, 16));
  const d3 = new Date(Date.UTC(2026, 5, 19));
  assert.ok(SIGNS.includes(moonSign(d0)));
  assert.notEqual(moonSign(d0), moonSign(d3)); // moon leaves a sign in ~2.3 days
});

test("moon visits many signs across a month (real motion, not static)", () => {
  const seen = new Set();
  for (let i = 0; i < 28; i++) seen.add(moonSign(new Date(Date.UTC(2026, 0, 1 + i))));
  assert.ok(seen.size >= 10, `only ${seen.size} distinct signs in 28 days`);
});

test("seasonal sun sign matches the tropical calendar mid-sign", () => {
  assert.equal(sunSeason(new Date(Date.UTC(2024, 0, 15))), "Capricorn");
  assert.equal(sunSeason(new Date(Date.UTC(2024, 3, 15))), "Aries");
  assert.equal(sunSeason(new Date(Date.UTC(2024, 6, 15))), "Cancer");
  assert.equal(sunSeason(new Date(Date.UTC(2024, 9, 15))), "Libra");
});

test("skyFor is fully populated and serializable", () => {
  const sky = skyFor(new Date(Date.UTC(2026, 5, 16)));
  assert.equal(sky.dateISO, "2026-06-16");
  assert.ok(sky.moon.phase && sky.moon.sign && sky.sun.season && sky.weekday);
  assert.ok(Array.isArray(sky.transits));
});
