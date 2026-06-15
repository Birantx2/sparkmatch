import React from "react";
import { Text, Pressable, Share, StyleSheet, View, ScrollView, Image } from "react-native";
import { compatibility, teaser, glyph } from "../engine";
import { Glow, Bezel, Eyebrow, ART, C, R, SP, f } from "../theme";

export default function Result({ navigation, route }) {
  const { name, sign, them, theirSign } = route.params;
  const c = compatibility(sign, theirSign);
  const t = teaser(name, sign, them, theirSign);
  const tone = c.score >= 72 ? "warm" : c.tension ? "ember" : "dusk";

  const onShare = () => Share.share({
    message: `${name} 💘 ${them} = ${c.score}% — ${c.headline}\n${glyph(sign)}${sign} × ${glyph(theirSign)}${theirSign}\nfind yours → sparkmatch`,
  });

  return (
    <Glow tone={tone}>
      <ScrollView contentContainerStyle={st.wrap}>
        <Eyebrow color={C.softWarm}>COMPATIBILITY</Eyebrow>
        <Text style={st.title}>{name} <Text style={st.amp}>&amp;</Text> {them}</Text>
        <Text style={st.sub}>{glyph(sign)} {sign}   ·   {glyph(theirSign)} {theirSign}   ·   {c.aspect}</Text>

        <Bezel style={{ marginTop: 18 }}>
          <Image source={ART.zodiacRing} resizeMode="contain" pointerEvents="none" style={st.ring} />
          <Text style={st.score}>{c.score}<Text style={st.pct}>%</Text></Text>
          <Text style={st.headline}>{c.headline}</Text>
        </Bezel>

        <Text style={st.blurb}>{t.blurb}</Text>

        <Bezel style={{ marginTop: 4 }}>
          {t.locked.map((l) => <Text key={l} style={st.lock}>🔒  {l}</Text>)}
        </Bezel>

        <Pressable style={({ pressed }) => [st.cta, pressed && st.press]} onPress={() => navigation.navigate("Paywall", route.params)}>
          <Text style={st.ctaText}>Unlock the full read</Text>
          <View style={st.ctaIcon}><Text style={st.ctaArrow}>↗</Text></View>
        </Pressable>
        <Pressable style={st.share} onPress={onShare}><Text style={st.shareText}>Share / send to {them}  ↗</Text></Pressable>
      </ScrollView>
    </Glow>
  );
}

const st = StyleSheet.create({
  wrap: { paddingHorizontal: SP.x, paddingTop: 72, paddingBottom: 40 },
  title: { color: C.ink, fontSize: 40, fontFamily: f("displayItalic"), textAlign: "center", marginTop: 16 },
  amp: { color: C.pink },
  sub: { color: C.soft, fontSize: 14, textAlign: "center", marginTop: 8, fontFamily: f("ui") },
  ring: { position: "absolute", alignSelf: "center", top: 0, width: 280, height: 280, opacity: 0.22 },
  score: { color: C.ink, fontSize: 132, fontFamily: f("display"), textAlign: "center" },
  pct: { fontSize: 56, color: C.softWarm },
  headline: { color: C.pink, fontSize: 26, textAlign: "center", fontFamily: f("uiBold"), marginTop: -8 },
  blurb: { color: C.ink, fontSize: 16, textAlign: "center", marginVertical: 18, lineHeight: 23, fontFamily: f("ui") },
  lock: { color: C.soft, fontSize: 16, marginVertical: 5, textAlign: "center", fontFamily: f("ui") },
  cta: { flexDirection: "row", alignItems: "center", justifyContent: "center", backgroundColor: C.amber, borderRadius: R.pill, paddingVertical: 18, marginTop: 20 },
  press: { transform: [{ scale: 0.98 }] },
  ctaText: { color: "#1a0a14", fontSize: 18, fontFamily: f("uiBold") },
  ctaIcon: { width: 30, height: 30, borderRadius: 15, backgroundColor: "rgba(0,0,0,0.18)", alignItems: "center", justifyContent: "center", marginLeft: 12 },
  ctaArrow: { color: "#1a0a14", fontSize: 16, fontWeight: "800" },
  share: { padding: 16, alignItems: "center", marginTop: 6 },
  shareText: { color: C.softWarm, fontSize: 16, fontFamily: f("uiBold") },
});
