import React, { useEffect, useState } from "react";
import { View, Text, ActivityIndicator, Pressable, Share, StyleSheet, ScrollView } from "react-native";
import { getDeepRead } from "../aiClient";
import { compatibility, glyph } from "../engine";
import { Glow, Bezel, Eyebrow, C, R, SP, f } from "../theme";

export default function DeepRead({ navigation, route }) {
  const { name, sign, them, theirSign } = route.params;
  const [r, setR] = useState(null);
  const tone = (() => { const c = compatibility(sign, theirSign); return c.score >= 72 ? "warm" : c.tension ? "ember" : "dusk"; })();

  useEffect(() => { getDeepRead(name, sign, them, theirSign).then(setR); }, []);

  if (!r) return (
    <Glow tone={tone}>
      <View style={st.center}>
        <ActivityIndicator color={C.pink} size="large" />
        <Text style={st.loading}>Reading the charts…</Text>
      </View>
    </Glow>
  );

  const Row = ({ label, val, accent }) => (
    <Bezel style={{ marginBottom: 12 }}>
      <Text style={[st.label, accent && { color: C.amber }]}>{label}</Text>
      <Text style={st.val}>{val}</Text>
    </Bezel>
  );

  return (
    <Glow tone={tone}>
      <ScrollView contentContainerStyle={st.wrap}>
        <Eyebrow color={C.softWarm}>THE FULL READ</Eyebrow>
        <Text style={st.title}>{name} {glyph(sign)} × {glyph(theirSign)} {them}</Text>
        <Text style={st.score}>{r.score}<Text style={st.pct}>%</Text></Text>
        <Row label="⚡  SPARK" val={r.spark} />
        <Row label="🌪️  TENSION" val={r.tension} />
        <Row label="💬  WHAT THEY SECRETLY THINK" val={r.secret} accent />
        <Row label="🧭  VERDICT" val={r.verdict} />
        <Pressable style={({ pressed }) => [st.cta, pressed && st.press]} onPress={() => Share.share({ message: `${name} 💘 ${them} = ${r.score}%. "${r.secret}" — sparkmatch` })}>
          <Text style={st.ctaText}>Share the secret</Text>
          <View style={st.ctaIcon}><Text style={st.ctaArrow}>↗</Text></View>
        </Pressable>
        <Pressable style={st.again} onPress={() => navigation.navigate("AddPerson", { name, sign })}>
          <Text style={st.againText}>Check another person</Text>
        </Pressable>
      </ScrollView>
    </Glow>
  );
}

const st = StyleSheet.create({
  wrap: { paddingHorizontal: SP.x, paddingTop: 64, paddingBottom: 40 },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  loading: { color: C.soft, marginTop: 14, fontSize: 16, fontFamily: f("ui") },
  title: { color: C.ink, fontSize: 26, fontFamily: f("displayItalic"), textAlign: "center", marginTop: 16 },
  score: { color: C.pink, fontSize: 84, fontFamily: f("display"), textAlign: "center", marginVertical: 6 },
  pct: { fontSize: 36, color: C.softWarm },
  label: { color: C.soft, fontSize: 12, fontFamily: f("uiBold"), letterSpacing: 1, marginBottom: 6 },
  val: { color: C.ink, fontSize: 18, lineHeight: 25, fontFamily: f("ui") },
  cta: { flexDirection: "row", alignItems: "center", justifyContent: "center", backgroundColor: C.pink, borderRadius: R.pill, paddingVertical: 18, marginTop: 8 },
  press: { transform: [{ scale: 0.98 }] },
  ctaText: { color: "#1a0a14", fontSize: 17, fontFamily: f("uiBold") },
  ctaIcon: { width: 30, height: 30, borderRadius: 15, backgroundColor: "rgba(0,0,0,0.18)", alignItems: "center", justifyContent: "center", marginLeft: 12 },
  ctaArrow: { color: "#1a0a14", fontSize: 16 },
  again: { padding: 16, alignItems: "center", marginTop: 4 },
  againText: { color: C.softWarm, fontSize: 15, fontFamily: f("uiBold") },
});
