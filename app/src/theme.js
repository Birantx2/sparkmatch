// sparkmatch design system — "midnight editorial" pass.
// Anti-slop redesign: killed the purple/violet AI-gradient mesh and the multi-accent
// palette. ONE accent (rose), one warm near-black base, one warm-gray text family,
// real depth via a single top bloom + bottom vignette. Co-Star-grade restraint.
import React from "react";
import { View, Text, Image, StyleSheet } from "react-native";
import { LinearGradient } from "expo-linear-gradient";

const CONSTELLATION = require("../assets/images/constellation-overlay.png");
const ZODIAC_RING = require("../assets/images/zodiac-ring.png");
export const ART = { constellation: CONSTELLATION, zodiacRing: ZODIAC_RING };

export const C = {
  bg: "#100c0e",          // warm near-black (NOT purple)
  bgWarm: "#170d11",      // lifted warm base (high-score surfaces)
  bgEmber: "#130a0c",     // deepest base (tension)
  ink: "#f6f0ed",         // warm bone text
  soft: "#a59c98",        // ONE warm-gray family for muted text
  softWarm: "#f0c9cf",    // faint rose for sub-accents
  accent: "#ff3d68",      // THE accent — confident rose
  accentSoft: "#ff8198",  // lighter rose (sub-emphasis, never a second hue)
  accentDeep: "#c8294a",  // deep rose (pressed/edges)
  // legacy aliases kept so screens compile; all collapse into the rose family
  pink: "#ff3d68",
  amber: "#ff8198",
  violet: "#ff3d68",
  card: "rgba(255,255,255,0.045)",
  cardInner: "rgba(255,255,255,0.035)",
  hairline: "rgba(255,255,255,0.10)",
  highlight: "rgba(255,255,255,0.16)",
};

// Real fonts via @expo-google-fonts (loaded in App.js). Names ARE the family keys.
export const FONT = {
  display: "PlayfairDisplay_700Bold",          // editorial serif — the hero number only
  displayItalic: "PlayfairDisplay_600SemiBold_Italic", // names + italic accent words
  ui: "PlusJakartaSans_500Medium",             // grotesk — body, labels, inputs
  uiBold: "PlusJakartaSans_800ExtraBold",      // CTAs, headlines, prices
};
export const FONTS_TO_LOAD = FONT;
export const f = (kind) => FONT[kind] || FONT.ui;

export const R = { sm: 14, md: 22, lg: 30, xl: 40, pill: 999 };
export const SP = { x: 28 };   // screen horizontal padding (macro-whitespace)

// Single-accent atmosphere: warm-black base, ONE rose bloom from the top (consistent
// light source), a bottom vignette for depth, and very faint stars as texture.
// `tone`: "dusk" (neutral) | "warm" (high score) | "ember" (tension)
export function Glow({ tone = "dusk", children, style }) {
  const base = tone === "warm" ? C.bgWarm : tone === "ember" ? C.bgEmber : C.bg;
  const bloom = tone === "warm" ? "4a" : tone === "ember" ? "2a" : "33"; // hex alpha
  return (
    <View style={[{ flex: 1, backgroundColor: base }, style]}>
      <LinearGradient
        colors={[C.accent + bloom, "transparent"]}
        start={{ x: 0.5, y: 0 }} end={{ x: 0.5, y: 0.52 }}
        style={StyleSheet.absoluteFill}
      />
      <LinearGradient
        colors={["transparent", "rgba(0,0,0,0.55)"]}
        start={{ x: 0.5, y: 0.4 }} end={{ x: 0.5, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      <Image source={CONSTELLATION} resizeMode="cover" pointerEvents="none" style={[StyleSheet.absoluteFill, { opacity: 0.05 }]} />
      {children}
    </View>
  );
}

// Double-bezel card: outer shell + inner core w/ inset highlight (single light source).
export function Bezel({ children, style }) {
  return (
    <View style={[s.shell, style]}>
      <View style={s.core}>
        <View style={s.highlight} />
        {children}
      </View>
    </View>
  );
}

// Eyebrow tag — used sparingly.
export function Eyebrow({ children, color = C.soft }) {
  return (
    <View style={s.eyebrow}>
      <Text style={{ color, fontSize: 11, letterSpacing: 3.5, fontFamily: f("ui") }}>{children}</Text>
    </View>
  );
}

const s = StyleSheet.create({
  shell: { backgroundColor: C.card, borderRadius: R.xl, borderWidth: 1, borderColor: C.hairline, padding: 6 },
  core: { backgroundColor: C.cardInner, borderRadius: R.xl - 6, borderWidth: 1, borderColor: "rgba(255,255,255,0.07)", padding: 22, overflow: "hidden" },
  highlight: { position: "absolute", top: 0, left: 0, right: 0, height: 1.5, backgroundColor: C.highlight },
  eyebrow: { alignSelf: "center", paddingHorizontal: 14, paddingVertical: 6, borderRadius: R.pill, backgroundColor: "rgba(255,255,255,0.06)", borderWidth: 1, borderColor: C.hairline },
});
