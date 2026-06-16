import React, { useRef, useState, useCallback } from "react";
import { Text, Pressable, StyleSheet, View, ScrollView, Image, Animated } from "react-native";
import { Feather } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { compatibility, teaser, glyph } from "../engine";
import { Glow, Bezel, Eyebrow, ART, C, R, SP, f } from "../theme";
import { Reveal, Spin, useCountUp, usePop, useFlash } from "../motion";
import { SparkBurst } from "../particles";
import { shareCard } from "../share";
import { tick, cheer, warn, tapMedium, tapLight } from "../haptics";
import { buildTeaserLink, randomRef, logEvent, pairKeyOf } from "../link";

const REDACT_W = ["78%", "62%", "84%"]; // varied widths read intentional, not templated

export default function Result({ navigation, route }) {
  const { name, sign, them, theirSign } = route.params;
  const insets = useSafeAreaInsets();
  const c = compatibility(sign, theirSign);
  const t = teaser(name, sign, them, theirSign);
  const tone = c.score >= 72 ? "warm" : c.tension ? "ember" : "dusk";
  const cardRef = useRef(null);

  const [popStyle, pop] = usePop();
  const [flashO, flash] = useFlash();
  const [burst, setBurst] = useState(false);
  const tc = useRef(0);

  const onLand = useCallback(() => {
    pop(); flash();
    if (c.score >= 72) { cheer(); setBurst(true); }
    else if (c.tension) warn();
    else tapMedium();
  }, [c.score, c.tension]);

  const count = useCountUp(c.score, {
    onTick: () => { if (tc.current++ % 4 === 0) tick(); },
    onComplete: onLand,
  });

  const shareText = `${name} 💘 ${them} = ${c.score}%\n${c.headline}\nwhat's YOUR score? → sparkmatch`;
  const onShare = () => {
    tapLight();
    const ref = randomRef();
    const link = buildTeaserLink({ name, sign, them, theirSign }, ref);
    logEvent("share_sent", { pairKey: pairKeyOf({ sign, theirSign }), ref });
    shareCard(cardRef, link ? `${shareText}\n${link}` : shareText);
  };
  const toPaywall = () => { tapLight(); navigation.navigate("Paywall", route.params); };
  const toForecast = () => { tapLight(); navigation.navigate("Forecast", route.params); };

  return (
    <Glow tone={tone}>
      <ScrollView contentContainerStyle={[st.wrap, { paddingTop: insets.top + 22, paddingBottom: insets.bottom + 40 }]}>
        <Reveal index={0}><Eyebrow color={C.softWarm}>COMPATIBILITY</Eyebrow></Reveal>

        {/* The Spark Card — what they see IS what they share */}
        <Reveal index={1}>
          <View ref={cardRef} collapsable={false} style={st.card}>
            <Glow tone={tone} style={st.cardGlow}>
              <View style={st.cardPad}>
                <Text style={st.title}>{name} <Text style={st.amp}>&amp;</Text> {them}</Text>
                <Text style={st.sub}>{glyph(sign)} {sign}   ·   {glyph(theirSign)} {theirSign}   ·   {c.aspect}</Text>

                <View style={st.scoreWrap}>
                  <Spin style={st.ringWrap}>
                    <View pointerEvents="none" style={st.ringCircle} />
                    {Array.from({ length: 12 }).map((_, i) => (
                      <View key={i} pointerEvents="none" style={[st.ringTick, { transform: [{ rotate: `${i * 30}deg` }, { translateY: -116 }] }]} />
                    ))}
                  </Spin>
                  <Animated.Text style={[st.score, popStyle]}>{count}<Text style={st.pct}>%</Text></Animated.Text>
                  <Animated.View pointerEvents="none" style={[st.flash, { opacity: flashO.interpolate({ inputRange: [0, 1], outputRange: [0, 0.42] }) }]} />
                  <SparkBurst trigger={burst} intensity={c.score >= 88 ? 1.4 : 1} originY={95} />
                </View>

                <Text style={st.headline}>{c.headline}</Text>
                <Text style={st.mark}>✦ sparkmatch  ·  find yours</Text>
              </View>
            </Glow>
          </View>
        </Reveal>

        <Reveal index={2}><Text style={st.blurb}>{t.blurb}</Text></Reveal>

        {/* Locked teasers — visible hook + a stable redaction bar for the hidden answer */}
        <Reveal index={3}>
          <Pressable onPress={toPaywall}>
            <Bezel style={{ marginTop: 4 }}>
              <Text style={st.lockHead}>What {them} isn't saying</Text>
              {t.locked.map((l, i) => (
                <View key={l} style={st.lockRow}>
                  <View style={st.lockTextCol}>
                    <Text style={st.lockLabel}>{l}</Text>
                    <View style={[st.redact, { width: REDACT_W[i % REDACT_W.length] }]} />
                  </View>
                  <Feather name="lock" size={15} color={C.softWarm} />
                </View>
              ))}
              <View style={st.lockCtaRow}>
                <Text style={st.lockCta}>Tap to unlock all three</Text>
                <Feather name="arrow-up-right" size={15} color={C.accent} />
              </View>
            </Bezel>
          </Pressable>
        </Reveal>

        <Reveal index={4}>
          <Pressable style={({ pressed }) => [st.cta, pressed && st.press]} onPress={toPaywall}>
            <Text style={st.ctaText}>Unlock the full read</Text>
            <View style={st.ctaIcon}><Feather name="arrow-up-right" size={17} color="#2a0a12" /></View>
          </Pressable>
          <Pressable style={st.share} onPress={onShare}>
            <Feather name="share-2" size={15} color={C.softWarm} />
            <Text style={st.shareText}>Share your spark card</Text>
          </Pressable>
          <Pressable style={st.share} onPress={toForecast}>
            <Feather name="sun" size={15} color={C.softWarm} />
            <Text style={st.shareText}>See today's forecast</Text>
          </Pressable>
        </Reveal>
      </ScrollView>
    </Glow>
  );
}

const st = StyleSheet.create({
  wrap: { paddingHorizontal: SP.x },
  card: { marginTop: 14, minHeight: 400, borderRadius: R.xl, overflow: "hidden", borderWidth: 1, borderColor: C.hairline },
  cardGlow: { borderRadius: R.xl },
  cardPad: { paddingHorizontal: 26, paddingTop: 26, paddingBottom: 20, alignItems: "center" },
  title: { color: C.ink, fontSize: 36, fontFamily: f("displayItalic"), textAlign: "center", letterSpacing: -0.5 },
  amp: { color: C.accent },
  sub: { color: C.soft, fontSize: 13, textAlign: "center", marginTop: 8, fontFamily: f("ui") },
  scoreWrap: { width: "100%", height: 200, alignItems: "center", justifyContent: "center", marginTop: 4 },
  ringWrap: { position: "absolute", width: 240, height: 240, alignItems: "center", justifyContent: "center" },
  ringCircle: { position: "absolute", width: 232, height: 232, borderRadius: 116, borderWidth: 1, borderColor: "rgba(255,61,104,0.16)" },
  ringTick: { position: "absolute", width: 3, height: 8, borderRadius: 2, backgroundColor: "rgba(255,129,152,0.30)" },
  score: { color: C.ink, fontSize: 124, fontFamily: f("display"), textAlign: "center", letterSpacing: -2, fontVariant: ["tabular-nums"] },
  pct: { fontSize: 52, color: C.accentSoft },
  flash: { position: "absolute", width: 220, height: 220, borderRadius: 110, backgroundColor: C.accent },
  headline: { color: C.accent, fontSize: 25, textAlign: "center", fontFamily: f("uiBold"), marginTop: -6 },
  mark: { color: C.soft + "99", fontSize: 12, letterSpacing: 2, marginTop: 16, fontFamily: f("ui") },
  blurb: { color: C.ink, fontSize: 16, textAlign: "center", marginVertical: 18, lineHeight: 23, fontFamily: f("ui") },
  lockHead: { color: C.ink, fontSize: 15, fontFamily: f("uiBold"), marginBottom: 14 },
  lockRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 14, marginVertical: 8 },
  lockTextCol: { flex: 1 },
  lockLabel: { color: C.soft, fontSize: 15, fontFamily: f("ui") },
  redact: { height: 11, borderRadius: 6, marginTop: 8, backgroundColor: "rgba(255,61,104,0.16)", borderWidth: 1, borderColor: "rgba(255,61,104,0.10)" },
  lockCtaRow: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 7, marginTop: 14 },
  lockCta: { color: C.accent, fontSize: 13, fontFamily: f("uiBold"), letterSpacing: 0.3 },
  cta: { flexDirection: "row", alignItems: "center", justifyContent: "center", backgroundColor: C.accent, borderRadius: R.pill, paddingVertical: 18, marginTop: 20 },
  press: { transform: [{ scale: 0.98 }] },
  ctaText: { color: "#2a0a12", fontSize: 18, fontFamily: f("uiBold") },
  ctaIcon: { width: 30, height: 30, borderRadius: 15, backgroundColor: "rgba(0,0,0,0.18)", alignItems: "center", justifyContent: "center", marginLeft: 12 },
  share: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, padding: 16, marginTop: 6 },
  shareText: { color: C.softWarm, fontSize: 16, fontFamily: f("uiBold") },
});
