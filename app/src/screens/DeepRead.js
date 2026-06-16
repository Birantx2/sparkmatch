import React, { useEffect, useState } from "react";
import { View, Text, Pressable, Share, StyleSheet, ScrollView } from "react-native";
import { Feather } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { getDeepRead } from "../aiClient";
import { compatibility, glyph } from "../engine";
import { Glow, Bezel, Eyebrow, C, R, SP, f } from "../theme";
import { Reveal, Pulse, useCountUp } from "../motion";
import { tick, cheer, tapLight } from "../haptics";

export default function DeepRead({ navigation, route }) {
  const { name, sign, them, theirSign } = route.params;
  const insets = useSafeAreaInsets();
  const [r, setR] = useState(null);
  const [beat, setBeat] = useState(0);
  const tone = (() => { const c = compatibility(sign, theirSign); return c.score >= 72 ? "warm" : c.tension ? "ember" : "dusk"; })();
  const beats = ["Aligning your charts…", "Reading the tension…", `Finding what ${them} won't say…`, "Decoding the secret…"];

  useEffect(() => { getDeepRead(name, sign, them, theirSign).then(setR); }, []);
  useEffect(() => {
    const id = setInterval(() => setBeat((b) => (b + 1) % 4), 1400);
    return () => clearInterval(id);
  }, []);

  if (!r) return (
    <Glow tone={tone}>
      <View style={st.center}>
        <Pulse style={st.loadDot}><Feather name="star" size={26} color={C.softWarm} /></Pulse>
        <Text style={st.loading}>{beats[beat]}</Text>
        <View style={st.dots}>
          {beats.map((_, i) => <View key={i} style={[st.dot, i === beat && st.dotOn]} />)}
        </View>
      </View>
    </Glow>
  );

  return (
    <Glow tone={tone}>
      <ScrollView contentContainerStyle={[st.wrap, { paddingTop: insets.top + 20, paddingBottom: insets.bottom + 40 }]}>
        <Reveal index={0}><Eyebrow color={C.softWarm}>THE FULL READ</Eyebrow></Reveal>
        <Reveal index={1}><Text style={st.title}>{name} {glyph(sign)} × {glyph(theirSign)} {them}</Text></Reveal>
        <Reveal index={2}><Score target={r.score} /></Reveal>
        <Reveal index={3}><Row icon="zap" label="SPARK" val={r.spark} /></Reveal>
        <Reveal index={4}><Row icon="wind" label="TENSION" val={r.tension} /></Reveal>
        <Reveal index={5}><Row icon="message-circle" label="WHAT THEY SECRETLY THINK" val={r.secret} accent /></Reveal>
        <Reveal index={6}><Row icon="compass" label="VERDICT" val={r.verdict} /></Reveal>
        <Reveal index={7}>
          <Pressable style={({ pressed }) => [st.cta, pressed && st.press]} onPress={() => { tapLight(); Share.share({ message: `${them} secretly thinks: "${r.secret}"\n${name} 💘 ${them} = ${r.score}%\nwhat's YOUR secret? → sparkmatch` }); }}>
            <Text style={st.ctaText}>Share the secret</Text>
            <View style={st.ctaIcon}><Feather name="arrow-up-right" size={17} color="#2a0a12" /></View>
          </Pressable>
          <Pressable style={st.again} onPress={() => { tapLight(); navigation.navigate("AddPerson", { name, sign }); }}>
            <Text style={st.againText}>Check another person</Text>
          </Pressable>
        </Reveal>
      </ScrollView>
    </Glow>
  );
}

function Score({ target }) {
  const tc = React.useRef(0);
  const count = useCountUp(target, {
    onTick: () => { if (tc.current++ % 4 === 0) tick(); },
    onComplete: cheer,
  });
  return <Text style={st.score}>{count}<Text style={st.pct}>%</Text></Text>;
}

function Row({ icon, label, val, accent }) {
  return (
    <Bezel style={{ marginBottom: 12 }}>
      <View style={st.labelRow}>
        <Feather name={icon} size={15} color={accent ? C.accent : C.soft} />
        <Text style={[st.label, accent && { color: C.accent }]}>{label}</Text>
      </View>
      <Text style={st.val}>{val}</Text>
    </Bezel>
  );
}

const st = StyleSheet.create({
  wrap: { paddingHorizontal: SP.x },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  loadDot: { width: 56, height: 56, borderRadius: 28, backgroundColor: "rgba(255,255,255,0.06)", borderWidth: 1, borderColor: C.hairline, alignItems: "center", justifyContent: "center" },
  loading: { color: C.soft, marginTop: 16, fontSize: 16, fontFamily: f("ui") },
  dots: { flexDirection: "row", gap: 7, marginTop: 18 },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: C.hairline },
  dotOn: { backgroundColor: C.accent, width: 18 },
  title: { color: C.ink, fontSize: 26, fontFamily: f("displayItalic"), textAlign: "center", marginTop: 16, letterSpacing: -0.5 },
  score: { color: C.accent, fontSize: 84, fontFamily: f("display"), textAlign: "center", marginVertical: 6, letterSpacing: -1.5, fontVariant: ["tabular-nums"] },
  pct: { fontSize: 36, color: C.softWarm },
  labelRow: { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 6 },
  label: { color: C.soft, fontSize: 12, fontFamily: f("uiBold"), letterSpacing: 1 },
  val: { color: C.ink, fontSize: 18, lineHeight: 25, fontFamily: f("ui") },
  cta: { flexDirection: "row", alignItems: "center", justifyContent: "center", backgroundColor: C.accent, borderRadius: R.pill, paddingVertical: 18, marginTop: 8 },
  press: { transform: [{ scale: 0.98 }] },
  ctaText: { color: "#2a0a12", fontSize: 17, fontFamily: f("uiBold") },
  ctaIcon: { width: 30, height: 30, borderRadius: 15, backgroundColor: "rgba(0,0,0,0.18)", alignItems: "center", justifyContent: "center", marginLeft: 12 },
  again: { padding: 16, alignItems: "center", marginTop: 4 },
  againText: { color: C.softWarm, fontSize: 15, fontFamily: f("uiBold") },
});
