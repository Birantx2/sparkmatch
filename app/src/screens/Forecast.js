import React, { useState, useEffect, useCallback, useRef } from "react";
import { Text, Pressable, StyleSheet, View, ScrollView, ActivityIndicator } from "react-native";
import { Feather } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { compatibility } from "../engine";
import { Glow, Bezel, Eyebrow, C, R, SP, f } from "../theme";
import { Reveal } from "../motion";
import { shareCard } from "../share";
import { tapLight } from "../haptics";
import { getDailyForecast } from "../forecastClient";
import { buildTeaserLink, randomRef, logEvent, pairKeyOf } from "../link";

// The daily-spark screen: the retention surface. Calls the live forecast function
// for this pair and shows today's reading + the shareable spark line.
export default function Forecast({ navigation, route }) {
  const { name, sign, them, theirSign, month, day, themMonth, themDay } = route.params;
  const insets = useSafeAreaInsets();
  const c = compatibility(sign, theirSign);
  const tone = c.score >= 72 ? "warm" : c.tension ? "ember" : "dusk";
  const cardRef = useRef(null);

  const [state, setState] = useState({ loading: true, error: false, data: null });

  const load = useCallback(async () => {
    setState({ loading: true, error: false, data: null });
    const pair = { a: { name, month, day }, b: { name: them, month: themMonth, day: themDay } };
    const data = await getDailyForecast(pair);
    if (data && data.body) setState({ loading: false, error: false, data });
    else setState({ loading: false, error: true, data: null });
  }, [name, them, month, day, themMonth, themDay]);

  useEffect(() => { load(); }, [load]);

  const onShare = () => {
    tapLight();
    const d = state.data;
    if (!d) return;
    const ref = randomRef();
    const link = buildTeaserLink({ name, sign, them, theirSign }, ref);
    logEvent("share_sent", { pairKey: pairKeyOf({ sign, theirSign }), ref });
    const text = `${d.shareLine}\n\n${name} & ${them} on sparkmatch`;
    shareCard(cardRef, link ? `${text}\n${link}` : text);
  };

  return (
    <Glow tone={tone}>
      <ScrollView contentContainerStyle={[st.wrap, { paddingTop: insets.top + 18, paddingBottom: insets.bottom + 40 }]}>
        <Reveal index={0}>
          <View style={st.top}>
            <Pressable onPress={() => navigation.goBack()} hitSlop={14}><Feather name="chevron-left" size={26} color={C.soft} /></Pressable>
            <Eyebrow color={C.softWarm}>TODAY'S SPARK</Eyebrow>
            <View style={{ width: 26 }} />
          </View>
        </Reveal>

        <Reveal index={1}>
          <Text style={st.names}>{name} <Text style={st.amp}>&amp;</Text> {them}</Text>
        </Reveal>

        {state.loading && (
          <View style={st.center}>
            <ActivityIndicator color={C.accent} />
            <Text style={st.dim}>Reading today's sky…</Text>
          </View>
        )}

        {state.error && (
          <Pressable style={st.center} onPress={load}>
            <Feather name="refresh-cw" size={20} color={C.soft} />
            <Text style={st.dim}>Couldn't reach the stars. Tap to retry.</Text>
          </Pressable>
        )}

        {state.data && (
          <>
            <Reveal index={2}><Text style={st.signal}>{state.data.signal}</Text></Reveal>
            <Reveal index={3}><Text style={st.body}>{state.data.body}</Text></Reveal>
            <Reveal index={4}>
              <View ref={cardRef} collapsable={false} style={st.cardWrap}>
                <Bezel>
                  <Text style={st.sparkLabel}>TODAY'S SPARK LINE</Text>
                  <Text style={st.spark}>{state.data.shareLine}</Text>
                </Bezel>
              </View>
            </Reveal>
            <Reveal index={5}>
              <Pressable style={({ pressed }) => [st.cta, pressed && st.press]} onPress={onShare}>
                <Feather name="share-2" size={17} color="#2a0a12" />
                <Text style={st.ctaText}>Share today's spark</Text>
              </Pressable>
              <Text style={st.foot}>A new spark every morning  ✦</Text>
            </Reveal>
          </>
        )}
      </ScrollView>
    </Glow>
  );
}

const st = StyleSheet.create({
  wrap: { paddingHorizontal: SP.x, minHeight: "100%" },
  top: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  names: { color: C.ink, fontSize: 34, fontFamily: f("displayItalic"), textAlign: "center", letterSpacing: -0.5, marginTop: 18 },
  amp: { color: C.accent },
  center: { alignItems: "center", justifyContent: "center", gap: 12, paddingVertical: 80 },
  dim: { color: C.soft, fontSize: 14, fontFamily: f("ui") },
  signal: { color: C.soft, fontSize: 12.5, textAlign: "center", marginTop: 18, fontFamily: f("ui"), letterSpacing: 0.2 },
  body: { color: C.ink, fontSize: 19, lineHeight: 29, textAlign: "center", marginTop: 22, fontFamily: f("ui") },
  cardWrap: { marginTop: 26 },
  sparkLabel: { color: C.soft, fontSize: 11, letterSpacing: 2.5, fontFamily: f("ui"), marginBottom: 10 },
  spark: { color: C.ink, fontSize: 23, lineHeight: 31, fontFamily: f("displayItalic") },
  cta: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 10, backgroundColor: C.accent, borderRadius: R.pill, paddingVertical: 18, marginTop: 26 },
  press: { transform: [{ scale: 0.98 }] },
  ctaText: { color: "#2a0a12", fontSize: 18, fontFamily: f("uiBold") },
  foot: { color: C.soft + "99", fontSize: 12, letterSpacing: 1.5, textAlign: "center", marginTop: 18, fontFamily: f("ui") },
});
