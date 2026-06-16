import React, { useRef, useState } from "react";
import { Text, TextInput, Pressable, StyleSheet, View, Keyboard } from "react-native";
import { Feather } from "@expo/vector-icons";
import { sunSign, glyph } from "../engine";
import { Glow, Bezel, Eyebrow, C, R, SP, f } from "../theme";
import { Reveal } from "../motion";
import { tapMedium } from "../haptics";

export default function Onboarding({ navigation }) {
  const [name, setName] = useState("");
  const [m, setM] = useState(""); const [d, setD] = useState("");
  const mmRef = useRef(null); const ddRef = useRef(null);
  const mm = parseInt(m, 10), dd = parseInt(d, 10);
  const valid = name.trim() && mm >= 1 && mm <= 12 && dd >= 1 && dd <= 31;
  const sign = valid ? sunSign(mm, dd) : null;

  const onMonth = (v) => { setM(v); if (v.length === 2) ddRef.current?.focus(); };
  const onDay = (v) => { setD(v); if (v.length === 2) Keyboard.dismiss(); };

  return (
    <Glow tone="dusk">
      <Pressable style={st.wrap} onPress={Keyboard.dismiss} accessible={false}>
        <Reveal index={0}><Eyebrow>SPARKMATCH</Eyebrow></Reveal>
        <Reveal index={1}><Text style={st.h1}>Who are{"\n"}<Text style={st.h1i}>you?</Text></Text></Reveal>
        <Reveal index={2}>
          <Bezel style={{ marginTop: 28 }}>
            <TextInput style={st.input} placeholder="Your name" placeholderTextColor={C.soft + "88"} value={name} onChangeText={setName} returnKeyType="next" onSubmitEditing={() => mmRef.current?.focus()} />
            <View style={st.row}>
              <TextInput ref={mmRef} style={[st.input, st.half]} placeholder="MM" placeholderTextColor={C.soft + "88"} keyboardType="number-pad" maxLength={2} value={m} onChangeText={onMonth} />
              <TextInput ref={ddRef} style={[st.input, st.half]} placeholder="DD" placeholderTextColor={C.soft + "88"} keyboardType="number-pad" maxLength={2} value={d} onChangeText={onDay} />
            </View>
            {sign && <Text style={st.sign}>{glyph(sign)}  You're {sign}</Text>}
          </Bezel>
        </Reveal>
        <Reveal index={3}>
          <Pressable disabled={!valid} style={({ pressed }) => [st.cta, !valid && st.off, pressed && st.press]} onPress={() => { Keyboard.dismiss(); tapMedium(); navigation.navigate("AddPerson", { name, sign, month: mm, day: dd }); }}>
            <Text style={st.ctaText}>Continue</Text>
            <View style={st.ctaIcon}><Feather name="arrow-up-right" size={17} color="#2a0a12" /></View>
          </Pressable>
          <Text style={st.fine}>Birth time and place unlocks full chart synastry (premium).</Text>
        </Reveal>
      </Pressable>
    </Glow>
  );
}

const st = StyleSheet.create({
  wrap: { flex: 1, paddingHorizontal: SP.x, justifyContent: "center" },
  h1: { color: C.ink, fontSize: 58, fontFamily: f("display"), lineHeight: 60, marginTop: 22, letterSpacing: -1 },
  h1i: { color: C.accent, fontFamily: f("displayItalic") },
  input: { backgroundColor: "rgba(255,255,255,0.05)", color: C.ink, borderRadius: R.sm, padding: 16, fontSize: 18, marginBottom: 12, fontFamily: f("ui") },
  row: { flexDirection: "row", gap: 12 },
  half: { flex: 1 },
  sign: { color: C.accentSoft, fontSize: 18, fontFamily: f("ui"), marginTop: 4 },
  cta: { flexDirection: "row", alignItems: "center", justifyContent: "center", backgroundColor: C.accent, borderRadius: R.pill, paddingVertical: 18, marginTop: 22 },
  off: { opacity: 0.3 },
  press: { transform: [{ scale: 0.98 }] },
  ctaText: { color: "#2a0a12", fontSize: 18, fontFamily: f("uiBold") },
  ctaIcon: { width: 30, height: 30, borderRadius: 15, backgroundColor: "rgba(0,0,0,0.18)", alignItems: "center", justifyContent: "center", marginLeft: 12 },
  fine: { color: C.soft + "99", fontSize: 12, marginTop: 18, textAlign: "center", fontFamily: f("ui") },
});
