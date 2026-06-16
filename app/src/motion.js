// Motion primitives (taste-skill §5/§6) — built on RN's Animated (no extra deps,
// runs in Expo Go). Every motion honors reduce-motion: it collapses to the final
// state instantly. The reveal IS the product here, so these are first-class.
import React, { useEffect, useRef, useState } from "react";
import { Animated, AccessibilityInfo, Easing } from "react-native";

// Module-level reduce-motion flag, kept live. Defaults to motion-on.
let reduceMotion = false;
AccessibilityInfo.isReduceMotionEnabled?.()
  .then((v) => { reduceMotion = !!v; })
  .catch(() => {});
AccessibilityInfo.addEventListener?.("reduceMotionChanged", (v) => { reduceMotion = !!v; });

const EASE_OUT_EXPO = Easing.bezier(0.16, 1, 0.3, 1);

// Staggered entry: fade + rise. Mount-once. `index` sequences siblings.
export function Reveal({ children, index = 0, style, distance = 18, duration = 520 }) {
  const p = useRef(new Animated.Value(reduceMotion ? 1 : 0)).current;
  useEffect(() => {
    if (reduceMotion) { p.setValue(1); return; }
    const a = Animated.timing(p, {
      toValue: 1, duration, delay: index * 90,
      easing: EASE_OUT_EXPO, useNativeDriver: true,
    });
    a.start();
    return () => a.stop();
  }, []);
  return (
    <Animated.View style={[style, {
      opacity: p,
      transform: [{ translateY: p.interpolate({ inputRange: [0, 1], outputRange: [distance, 0] }) }],
    }]}>
      {children}
    </Animated.View>
  );
}

// Count-up integer for the hero score — the single most delightful beat in the app.
// opts: { duration, delay, onTick(value), onComplete() }. onTick fires each time the
// displayed integer changes — wire it to haptics for the accelerating "tick" feel.
export function useCountUp(target, opts = {}) {
  const { duration = 1100, delay = 320, onTick, onComplete } = opts;
  const [v, setV] = useState(reduceMotion ? target : 0);
  const cbs = useRef({ onTick, onComplete });
  cbs.current = { onTick, onComplete };
  useEffect(() => {
    if (reduceMotion) { setV(target); cbs.current.onComplete?.(); return; }
    let raf, start, last = -1, done = false;
    const ease = (t) => 1 - Math.pow(1 - t, 3); // easeOutCubic
    const frame = (now) => {
      if (!start) start = now;
      const elapsed = now - start;
      if (elapsed < delay) { raf = requestAnimationFrame(frame); return; }
      const t = Math.min(1, (elapsed - delay) / duration);
      const val = Math.round(ease(t) * target);
      if (val !== last) { last = val; setV(val); cbs.current.onTick?.(val); }
      if (t < 1) raf = requestAnimationFrame(frame);
      else if (!done) { done = true; cbs.current.onComplete?.(); }
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [target]);
  return v;
}

// Imperative "pop" — a spring scale punch you fire on a moment (score landing,
// success). Returns [animatedStyle, pop()].
export function usePop(from = 1, to = 1.18) {
  const s = useRef(new Animated.Value(from)).current;
  const pop = () => {
    if (reduceMotion) return;
    s.setValue(to);
    Animated.spring(s, { toValue: 1, friction: 4.5, tension: 140, useNativeDriver: true }).start();
  };
  return [{ transform: [{ scale: s }] }, pop];
}

// Flash overlay opacity — a quick radial-glow bloom on landing.
export function useFlash() {
  const o = useRef(new Animated.Value(0)).current;
  const flash = () => {
    if (reduceMotion) return;
    Animated.sequence([
      Animated.timing(o, { toValue: 1, duration: 120, easing: Easing.out(Easing.quad), useNativeDriver: true }),
      Animated.timing(o, { toValue: 0, duration: 620, easing: Easing.in(Easing.quad), useNativeDriver: true }),
    ]).start();
  };
  return [o, flash];
}

// Continuous slow spin for the decorative zodiac ring.
export function Spin({ children, duration = 110000, style }) {
  const r = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (reduceMotion) return;
    const loop = Animated.loop(
      Animated.timing(r, { toValue: 1, duration, easing: Easing.linear, useNativeDriver: true })
    );
    loop.start();
    return () => loop.stop();
  }, []);
  const rotate = r.interpolate({ inputRange: [0, 1], outputRange: ["0deg", "360deg"] });
  return <Animated.View style={[style, { transform: [{ rotate }] }]}>{children}</Animated.View>;
}

// Breathing opacity for loading / live affordances.
export function Pulse({ children, style }) {
  const o = useRef(new Animated.Value(reduceMotion ? 1 : 0.35)).current;
  useEffect(() => {
    if (reduceMotion) { o.setValue(1); return; }
    const loop = Animated.loop(Animated.sequence([
      Animated.timing(o, { toValue: 1, duration: 850, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
      Animated.timing(o, { toValue: 0.35, duration: 850, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
    ]));
    loop.start();
    return () => loop.stop();
  }, []);
  return <Animated.View style={[style, { opacity: o }]}>{children}</Animated.View>;
}
