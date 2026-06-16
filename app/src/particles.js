// SparkBurst — a one-shot particle burst for the score-landing dopamine hit.
// Pure RN Animated (no deps), reduce-motion aware. Particles are small glowing
// dots/hearts in the brand palette, not emoji, so it stays on-brand.
import React, { useEffect, useMemo, useRef } from "react";
import { View, Animated, Easing, AccessibilityInfo } from "react-native";
import { C } from "./theme";

let reduceMotion = false;
AccessibilityInfo.isReduceMotionEnabled?.().then((v) => { reduceMotion = !!v; }).catch(() => {});

// Single-hue celebration — rose family only, no rainbow confetti.
const COLORS = [C.accent, C.accentSoft, C.softWarm, C.ink, C.accentDeep];

// `trigger` flips falsy→truthy to fire the burst once. `intensity` scales count.
export function SparkBurst({ trigger, intensity = 1, originY = 0 }) {
  const seeds = useMemo(() => {
    const n = Math.round(18 * intensity);
    return Array.from({ length: n }, (_, i) => {
      // deterministic pseudo-random from index (no Math.random for resume-safety)
      const rnd = (k) => ((Math.sin((i + 1) * 12.9898 * k) * 43758.5453) % 1 + 1) % 1;
      const angle = rnd(1) * Math.PI * 2;
      const dist = 80 + rnd(2) * 150;
      return {
        dx: Math.cos(angle) * dist,
        dy: Math.sin(angle) * dist - 60, // bias upward — celebratory
        size: 5 + Math.round(rnd(3) * 8),
        color: COLORS[i % COLORS.length],
        delay: Math.round(rnd(4) * 120),
        rounded: rnd(5) > 0.45,
        dur: 700 + Math.round(rnd(6) * 500),
      };
    });
  }, [intensity]);

  return (
    <View pointerEvents="none" style={{ position: "absolute", top: originY, left: 0, right: 0, alignItems: "center", justifyContent: "center" }}>
      {seeds.map((s, i) => <Particle key={i} seed={s} trigger={trigger} />)}
    </View>
  );
}

function Particle({ seed, trigger }) {
  const p = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (!trigger || reduceMotion) return;
    p.setValue(0);
    const a = Animated.timing(p, {
      toValue: 1, duration: seed.dur, delay: seed.delay,
      easing: Easing.out(Easing.cubic), useNativeDriver: true,
    });
    a.start();
    return () => a.stop();
  }, [trigger]);

  if (reduceMotion) return null;

  const translateX = p.interpolate({ inputRange: [0, 1], outputRange: [0, seed.dx] });
  const translateY = p.interpolate({ inputRange: [0, 1], outputRange: [0, seed.dy] });
  const opacity = p.interpolate({ inputRange: [0, 0.15, 0.7, 1], outputRange: [0, 1, 1, 0] });
  const scale = p.interpolate({ inputRange: [0, 0.2, 1], outputRange: [0.2, 1.1, 0.6] });

  return (
    <Animated.View
      style={{
        position: "absolute",
        width: seed.size, height: seed.size,
        borderRadius: seed.rounded ? seed.size / 2 : 2,
        backgroundColor: seed.color,
        shadowColor: seed.color, shadowOpacity: 0.9, shadowRadius: 6, shadowOffset: { width: 0, height: 0 },
        opacity,
        transform: [{ translateX }, { translateY }, { scale }],
      }}
    />
  );
}
