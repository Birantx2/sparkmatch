import React, { useState } from "react";
import { Text, Pressable, StyleSheet, View } from "react-native";
import { Feather } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { getPlans, buy } from "../purchases";
import { Glow, Bezel, Eyebrow, C, R, SP, f } from "../theme";
import { Reveal } from "../motion";
import { tick, tapMedium, tapLight } from "../haptics";

const PLANS = [
  { id: "annual", label: "Yearly", price: "$34.99/yr", sub: "≈ $2.92/mo · best value", best: true },
  { id: "weekly", label: "Weekly", price: "$4.99/wk", sub: "cancel anytime" },
];

export default function Paywall({ navigation, route }) {
  const them = route?.params?.them || "them";
  const insets = useSafeAreaInsets();
  const [plan, setPlan] = useState("annual");
  const [busy, setBusy] = useState(false);

  const subscribe = async () => {
    tapMedium();
    setBusy(true);
    const pkgs = await getPlans();
    const pkg = pkgs.find((p) => p.identifier.toLowerCase().includes(plan));
    const ok = await buy(pkg);
    setBusy(false);
    if (ok) navigation.replace("DeepRead", route.params);
  };

  return (
    <Glow tone="warm">
      <View style={st.wrap}>
        <Pressable hitSlop={12} style={[st.x, { top: insets.top + 12 }]} onPress={() => { tapLight(); navigation.goBack(); }}>
          <Feather name="x" size={22} color={C.soft} />
        </Pressable>
        <Reveal index={0}><Eyebrow color={C.softWarm}>SPARKMATCH+</Eyebrow></Reveal>
        <Reveal index={1}><Text style={st.h1}>See what {them}{"\n"}<Text style={st.h1i}>isn't telling you</Text></Text></Reveal>
        <Reveal index={2}>
          <Bezel style={{ marginTop: 22 }}>
            {[`What ${them} secretly thinks of you`, "Your exact fight pattern", "Daily spark forecast", "Unlimited people + full birth-chart synastry"].map((b) => (
              <View key={b} style={st.bulletRow}>
                <View style={st.tick}><Feather name="check" size={13} color={C.accent} /></View>
                <Text style={st.bullet}>{b}</Text>
              </View>
            ))}
          </Bezel>
        </Reveal>
        <Reveal index={3}>
          <View style={{ marginTop: 18 }}>
            {PLANS.map((p) => (
              <Pressable key={p.id} onPress={() => { tick(); setPlan(p.id); }} style={[st.plan, plan === p.id && st.planOn]}>
                <View>
                  <View style={st.planLabelRow}>
                    <Text style={st.planLabel}>{p.label}</Text>
                    {p.best && <Feather name="star" size={14} color={C.accent} style={{ marginLeft: 7 }} />}
                  </View>
                  <Text style={st.planSub}>{p.sub}</Text>
                </View>
                <Text style={st.planPrice}>{p.price}</Text>
              </Pressable>
            ))}
          </View>
        </Reveal>
        <Reveal index={4}>
          <Pressable style={({ pressed }) => [st.cta, pressed && st.press, busy && { opacity: 0.6 }]} disabled={busy} onPress={subscribe}>
            <Text style={st.ctaText}>{busy ? "Unlocking…" : "Unlock now"}</Text>
            {!busy && <View style={st.ctaIcon}><Feather name="arrow-up-right" size={17} color="#2a0a12" /></View>}
          </Pressable>
          <Text style={st.fine}>Auto-renews. Cancel anytime. Restore available.</Text>
        </Reveal>
      </View>
    </Glow>
  );
}

const st = StyleSheet.create({
  wrap: { flex: 1, paddingHorizontal: SP.x, justifyContent: "center" },
  x: { position: "absolute", right: SP.x, zIndex: 10 },
  h1: { color: C.ink, fontSize: 38, fontFamily: f("display"), lineHeight: 42, marginTop: 18, letterSpacing: -0.5 },
  h1i: { color: C.accent, fontFamily: f("displayItalic") },
  bulletRow: { flexDirection: "row", alignItems: "center", gap: 12, marginVertical: 7 },
  tick: { width: 22, height: 22, borderRadius: 11, backgroundColor: "rgba(255,61,104,0.15)", alignItems: "center", justifyContent: "center" },
  bullet: { color: C.ink, fontSize: 16, fontFamily: f("ui"), flex: 1 },
  plan: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", backgroundColor: "rgba(255,255,255,0.05)", borderRadius: R.md, padding: 18, marginBottom: 12, borderWidth: 2, borderColor: "transparent" },
  planOn: { borderColor: C.accent, backgroundColor: "rgba(255,61,104,0.10)" },
  planLabelRow: { flexDirection: "row", alignItems: "center" },
  planLabel: { color: C.ink, fontSize: 18, fontFamily: f("uiBold") },
  planSub: { color: C.soft, fontSize: 13, marginTop: 2, fontFamily: f("ui") },
  planPrice: { color: C.accent, fontSize: 18, fontFamily: f("uiBold") },
  cta: { flexDirection: "row", alignItems: "center", justifyContent: "center", backgroundColor: C.accent, borderRadius: R.pill, paddingVertical: 18, marginTop: 8 },
  press: { transform: [{ scale: 0.98 }] },
  ctaText: { color: "#2a0a12", fontSize: 18, fontFamily: f("uiBold") },
  ctaIcon: { width: 30, height: 30, borderRadius: 15, backgroundColor: "rgba(0,0,0,0.18)", alignItems: "center", justifyContent: "center", marginLeft: 12 },
  fine: { color: C.soft + "99", fontSize: 11, marginTop: 14, textAlign: "center", fontFamily: f("ui") },
});
