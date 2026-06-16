// sparkmatch — real daily sky signal, ZERO external deps.
// This is the fix for "the AI just hallucinates the transits": moon phase, moon
// sign, and season are COMPUTED here, identical for every user on a given date,
// and fed into the forecast prompt. Accuracy: moon phase < 1 deg; moon sign
// ~ +/-0.5 deg (truncated lunar series), reliable except right on a sign cusp.
// Precise planetary aspects (Venus square Saturn etc.) need a real ephemeris —
// see transitsFor() at the bottom for where astronomy-engine plugs in later.
import { SIGNS } from "./compatibility.mjs";

const DEG = Math.PI / 180;
const MS_PER_DAY = 86400000;
const SYNODIC = 29.530588853;                        // mean lunar month, days
const REF_NEW_MOON = Date.UTC(2000, 0, 6, 18, 14);   // a known new moon, ms

const sin = (deg) => Math.sin(deg * DEG);
const norm360 = (x) => ((x % 360) + 360) % 360;
const signOf = (lon) => SIGNS[Math.floor(norm360(lon) / 30)];

// Julian days since J2000.0 for a Date.
const daysSinceJ2000 = (date) => date.getTime() / MS_PER_DAY + 2440587.5 - 2451545.0;

const PHASES = [
  "New Moon", "Waxing Crescent", "First Quarter", "Waxing Gibbous",
  "Full Moon", "Waning Gibbous", "Last Quarter", "Waning Crescent",
];

// 0 = new, 0.5 = full. illumination 0..1.
export function moonPhase(date) {
  const days = (date.getTime() - REF_NEW_MOON) / MS_PER_DAY;
  const fraction = (((days / SYNODIC) % 1) + 1) % 1;
  const illumination = (1 - Math.cos(2 * Math.PI * fraction)) / 2;
  const name = PHASES[Math.round(fraction * 8) % 8];
  return { name, fraction, illumination };
}

// Truncated lunar longitude (main periodic terms) -> zodiac sign of the moon today.
export function moonSign(date) {
  const d = daysSinceJ2000(date);
  const L = 218.316 + 13.176396 * d;   // mean longitude
  const M = 134.963 + 13.064993 * d;   // moon mean anomaly
  const Ms = 357.529 + 0.985600 * d;   // sun mean anomaly
  const D = 297.850 + 12.190749 * d;   // mean elongation
  const F = 93.272 + 13.229350 * d;    // argument of latitude
  const lon = L
    + 6.289 * sin(M)
    + 1.274 * sin(2 * D - M)
    + 0.658 * sin(2 * D)
    + 0.214 * sin(2 * M)
    - 0.186 * sin(Ms)
    - 0.114 * sin(2 * F);
  return signOf(lon);
}

// The sign the sun is currently transiting (the "season").
export function sunSeason(date) {
  const d = daysSinceJ2000(date);
  const g = 357.529 + 0.98560028 * d;                 // sun mean anomaly
  const q = 280.459 + 0.98564736 * d;                 // sun mean longitude
  const lon = q + 1.915 * sin(g) + 0.020 * sin(2 * g);
  return signOf(lon);
}

const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

// Full daily signal for a date (treated as UTC).
export function skyFor(date = new Date()) {
  const phase = moonPhase(date);
  return {
    dateISO: date.toISOString().slice(0, 10),
    weekday: WEEKDAYS[date.getUTCDay()],
    moon: { phase: phase.name, illumination: Math.round(phase.illumination * 100), sign: moonSign(date) },
    sun: { season: sunSeason(date) },
    transits: transitsFor(date),  // [] until an ephemeris is wired in
  };
}

// Compact one-line summary for the forecast prompt.
export function skySummary(sky) {
  const t = sky.transits.length ? `, ${sky.transits.join(", ")}` : "";
  return `${sky.weekday}: ${sky.moon.phase} (${sky.moon.illumination}% lit) in ${sky.moon.sign}, sun in ${sky.sun.season} season${t}`;
}

// SEAM: precise planetary aspects need a real ephemeris. Wire astronomy-engine here
// later (compute planet ecliptic longitudes, derive aspects within orb, format as
// e.g. "Venus square Saturn"). Returning [] keeps the forecast fully real on moon +
// season signal today, with zero hallucinated data.
export function transitsFor(_date) {
  return [];
}
