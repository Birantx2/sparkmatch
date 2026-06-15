import React, { useState } from "react";
import { Text, Pressable, StyleSheet, View } from "react-native";
import { getPlans, buy } from "../purchases";
import { Glow, Bezel, Eyebrow, C, R, SP, f } from "../theme";

const PLANS = [
  { id: "annual", label: "Yearly", price: "$34.99/yr", sub: "≈ $2.92/mo · best value", best: true },
  { id: "weekly", label: "Weekly", price: "$4.99/wk", sub: "cancel anytime" },
];

export default function Paywall({ navigation, route }) {
  const them = route?.params?.them || "them";
  const [plan, setPlan] = useState("annual");
  const [busy, setBusy] = useState(false);

  const subscribe = async () => {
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
        <Pressable style={st.x} onPress={() => navigation.goBack()}><Text style={st.xText}>✕</Text></Pressable>
        <Eyebrow color={C.softWarm}>SPARKMATCH+</Eyebrow>
        <Text style={st.h1}>See what {them}{"\n"}<Text style={st.h1i}>isn't telling you</Text></Text>
        <Bezel style={{ marginTop: 22 }}>
          {[`What ${them} secretly thinks of you`, "Your exact fight pattern", "Daily spark forecast", "Unlimited people + full birth-chart synastry"].map((b) => (
            <Text key={b} style={st.bullet}>✦  {b}</Text>
          ))}
        </Bezel>
        <View style={{ marginTop: 18 }}>
          {PLANS.map((p) => (
            <Pressable key={p.id} onPress={() => setPlan(p.id)} style={[st.plan, plan === p.id && st.planOn]}>
              <View>
                <Text style={st.planLabel}>{p.label}{p.best ? "  ⭐" : ""}</Text>
                <Text style={st.planSub}>{p.sub}</Text>
              </View>
              <Text style={st.planPrice}>{p.price}</Text>
            </Pressable>
          ))}
        </View>
        <Pressable style={({ pressed }) => [st.cta, pressed && st.press, busy && { opacity: 0.6 }]} disabled={busy} onPress={subscribe}>
          <Text style={st.ctaText}>{busy ? "…" : "Unlock now"}</Text>
          {!busy && <View style={st.ctaIcon}><Text style={st.ctaArrow}>↗</Text></View>}
        </Pressable>
        <Text style={st.fine}>Auto-renews. Cancel anytime. Restore available.</Text>
      </View>
    </Glow>
  );
}

const st = StyleSheet.create({
  wrap: { flex: 1, paddingHorizontal: SP.x, justifyContent: "center" },
  x: { position: "absolute", top: 54, right: SP.x }, xText: { color: C.soft, fontSize: 22 },
  h1: { color: C.ink, fontSize: 38, fontFamily: f("display"), lineHeight: 42, marginTop: 18 },
  h1i: { color: C.pink, fontFamily: f("displayItalic") },
  bullet: { color: C.ink, fontSize: 16, marginVertical: 7, fontFamily: f("ui") },
  plan: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", backgroundColor: "rgba(255,255,255,0.05)", borderRadius: R.md, padding: 18, marginBottom: 12, borderWidth: 2, borderColor: "transparent" },
  planOn: { borderColor: C.amber, backgroundColor: "rgba(255,184,107,0.10)" },
  planLabel: { color: C.ink, fontSize: 18, fontFamily: f("uiBold") },
  planSub: { color: C.soft, fontSize: 13, marginTop: 2, fontFamily: f("ui") },
  planPrice: { color: C.amber, fontSize: 18, fontFamily: f("uiBold") },
  cta: { flexDirection: "row", alignItems: "center", justifyContent: "center", backgroundColor: C.pink, borderRadius: R.pill, paddingVertical: 18, marginTop: 8 },
  press: { transform: [{ scale: 0.98 }] },
  ctaText: { color: "#1a0a14", fontSize: 18, fontFamily: f("uiBold") },
  ctaIcon: { width: 30, height: 30, borderRadius: 15, backgroundColor: "rgba(0,0,0,0.18)", alignItems: "center", justifyContent: "center", marginLeft: 12 },
  ctaArrow: { color: "#1a0a14", fontSize: 16, fontWeight: "800" },
  fine: { color: C.soft + "99", fontSize: 11, marginTop: 14, textAlign: "center", fontFamily: f("ui") },
});
