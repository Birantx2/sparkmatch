import React, { useState } from "react";
import { Text, TextInput, Pressable, StyleSheet, View } from "react-native";
import { sunSign, glyph } from "../engine";
import { Glow, Bezel, Eyebrow, C, R, SP, f } from "../theme";

export default function Onboarding({ navigation }) {
  const [name, setName] = useState("");
  const [m, setM] = useState(""); const [d, setD] = useState("");
  const mm = parseInt(m, 10), dd = parseInt(d, 10);
  const valid = name.trim() && mm >= 1 && mm <= 12 && dd >= 1 && dd <= 31;
  const sign = valid ? sunSign(mm, dd) : null;

  return (
    <Glow tone="dusk">
      <View style={st.wrap}>
        <Eyebrow>SPARKMATCH</Eyebrow>
        <Text style={st.h1}>Who are{"\n"}<Text style={st.h1i}>you?</Text></Text>
        <Bezel style={{ marginTop: 28 }}>
          <TextInput style={st.input} placeholder="Your name" placeholderTextColor={C.soft + "88"} value={name} onChangeText={setName} />
          <View style={st.row}>
            <TextInput style={[st.input, st.half]} placeholder="MM" placeholderTextColor={C.soft + "88"} keyboardType="number-pad" maxLength={2} value={m} onChangeText={setM} />
            <TextInput style={[st.input, st.half]} placeholder="DD" placeholderTextColor={C.soft + "88"} keyboardType="number-pad" maxLength={2} value={d} onChangeText={setD} />
          </View>
          {sign && <Text style={st.sign}>{glyph(sign)}  You're {sign}</Text>}
        </Bezel>
        <Pressable disabled={!valid} style={({ pressed }) => [st.cta, !valid && st.off, pressed && st.press]} onPress={() => navigation.navigate("AddPerson", { name, sign })}>
          <Text style={st.ctaText}>Continue</Text>
          <View style={st.ctaIcon}><Text style={st.ctaArrow}>↗</Text></View>
        </Pressable>
        <Text style={st.fine}>Birth time + place unlocks full chart synastry (premium).</Text>
      </View>
    </Glow>
  );
}

const st = StyleSheet.create({
  wrap: { flex: 1, paddingHorizontal: SP.x, justifyContent: "center" },
  h1: { color: C.ink, fontSize: 56, fontFamily: f("display"), lineHeight: 58, marginTop: 22 },
  h1i: { color: C.pink, fontFamily: f("displayItalic") },
  input: { backgroundColor: "rgba(255,255,255,0.06)", color: C.ink, borderRadius: R.sm, padding: 16, fontSize: 18, marginBottom: 12, fontFamily: f("ui") },
  row: { flexDirection: "row", gap: 12 },
  half: { flex: 1 },
  sign: { color: C.amber, fontSize: 18, fontFamily: f("ui"), marginTop: 4 },
  cta: { flexDirection: "row", alignItems: "center", justifyContent: "center", backgroundColor: C.pink, borderRadius: R.pill, paddingVertical: 18, marginTop: 22 },
  off: { opacity: 0.3 },
  press: { transform: [{ scale: 0.98 }] },
  ctaText: { color: "#1a0a14", fontSize: 18, fontFamily: f("uiBold") },
  ctaIcon: { width: 30, height: 30, borderRadius: 15, backgroundColor: "rgba(0,0,0,0.18)", alignItems: "center", justifyContent: "center", marginLeft: 12 },
  ctaArrow: { color: "#1a0a14", fontSize: 16, fontWeight: "800" },
  fine: { color: C.soft + "99", fontSize: 12, marginTop: 18, textAlign: "center", fontFamily: f("ui") },
});
