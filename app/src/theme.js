// sparkmatch design system (taste-skill "soft" pass) — single source of truth.
// taste-skill §2: no Arial/Inter. Editorial serif for display, clean grotesk for UI.
// For production, drop the real WOFFs (see BRAND.md) via expo-font; system fallbacks below.
import React from "react";
import { View, Text, Image, StyleSheet } from "react-native";
import { LinearGradient } from "expo-linear-gradient";

const CONSTELLATION = require("../assets/images/constellation-overlay.png");
const ZODIAC_RING = require("../assets/images/zodiac-ring.png");
export const ART = { constellation: CONSTELLATION, zodiacRing: ZODIAC_RING };

export const C = {
  bg: "#0c0a1f",          // dusk base
  bgWarm: "#1a0a24",      // warm base (high-score surfaces)
  ink: "#fff6fb",         // near-white text
  soft: "#cdbff5",        // muted lavender text
  softWarm: "#ffd9e6",    // muted pink text
  pink: "#ff5d8f",        // primary accent / CTA
  amber: "#ffb86b",       // secondary glow
  violet: "#8b7bff",      // tertiary glow
  card: "rgba(255,255,255,0.05)",
  cardInner: "rgba(255,255,255,0.04)",
  hairline: "rgba(255,255,255,0.12)",
  highlight: "rgba(255,255,255,0.18)",
};

// Real fonts via @expo-google-fonts (loaded in App.js). Names ARE the family keys.
export const FONT = {
  display: "PlayfairDisplay_700Bold",          // editorial serif — big score/headings
  displayItalic: "PlayfairDisplay_600SemiBold_Italic", // names, the italic accent words
  ui: "PlusJakartaSans_500Medium",             // grotesk — body, labels, inputs
  uiBold: "PlusJakartaSans_800ExtraBold",      // CTAs, headlines, prices
};
export const FONTS_TO_LOAD = FONT; // App.js loads exactly these four
export const f = (kind) => FONT[kind] || FONT.ui;

export const R = { sm: 16, md: 24, lg: 32, xl: 44, pill: 999 };
export const SP = { x: 28 };   // screen horizontal padding (macro-whitespace)

// Glow background: layered gradients approximate the share-card's radial mesh.
// `tone`: "dusk" (neutral) | "warm" (high score) | "ember" (tension)
export function Glow({ tone = "dusk", children, style }) {
  const base = tone === "warm" ? C.bgWarm : tone === "ember" ? "#190812" : C.bg;
  const o1 = tone === "ember" ? "#ff3b6b" : C.pink;
  const o2 = tone === "warm" ? C.amber : tone === "ember" ? "#9b2d6f" : C.violet;
  return (
    <View style={[{ flex: 1, backgroundColor: base }, style]}>
      <LinearGradient colors={[o1 + "55", "transparent"]} start={{ x: 0.1, y: 0 }} end={{ x: 0.9, y: 0.7 }} style={StyleSheet.absoluteFill} />
      <LinearGradient colors={["transparent", o2 + "44"]} start={{ x: 0.2, y: 0.4 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} />
      <Image source={CONSTELLATION} resizeMode="cover" pointerEvents="none" style={[StyleSheet.absoluteFill, { opacity: 0.18 }]} />
      {children}
    </View>
  );
}

// Double-bezel card (taste-skill §4A): outer shell + inner core w/ inset highlight.
export function Bezel({ children, style, tone }) {
  return (
    <View style={[s.shell, style]}>
      <View style={s.core}>
        <View style={s.highlight} />
        {children}
      </View>
    </View>
  );
}

// Eyebrow tag (taste-skill §4C)
export function Eyebrow({ children, color = C.soft }) {
  return (
    <View style={s.eyebrow}>
      <Text style={{ color, fontSize: 11, letterSpacing: 4, fontFamily: f("ui") }}>{children}</Text>
    </View>
  );
}

const s = StyleSheet.create({
  shell: { backgroundColor: C.card, borderRadius: R.xl, borderWidth: 1, borderColor: C.hairline, padding: 6 },
  core: { backgroundColor: C.cardInner, borderRadius: R.xl - 6, borderWidth: 1, borderColor: "rgba(255,255,255,0.08)", padding: 22, overflow: "hidden" },
  highlight: { position: "absolute", top: 0, left: 0, right: 0, height: 2, backgroundColor: C.highlight },
  eyebrow: { alignSelf: "center", paddingHorizontal: 14, paddingVertical: 6, borderRadius: R.pill, backgroundColor: "rgba(255,255,255,0.07)", borderWidth: 1, borderColor: C.hairline },
});
