# sparkmatch — viral compatibility app (starter)

A compatibility app where **virality is structural**: the result needs a second person, so every use is an invite. Built to ride organic short-form video → App Store/Play subscription (pays out to Turkey).

## What's built + PROVEN (run `node core/demo.mjs`)
- `core/compatibility.mjs` — real, deterministic spark-score engine (element + modality + zodiac-aspect). No deps.
- `core/reading.mjs` — free teaser (no AI cost), share-card payload (TikTok-sized PNG data), and the Claude/GPT prompt for the paid deep read (worded to make people TAG the other person).
- `core/demo.mjs` — runnable proof. ✅ verified working.

## The loop (the whole business)
add a person → teaser score → **invite them to see the real read** → shareable card (the ad) → paywall on the deep read.

## What snaps on next (standard, fast)
1. **Expo (React Native) shell** — onboarding (birthday + 60s quiz), add-person, result, daily forecast. One codebase → both stores.
2. **RevenueCat** — subscriptions ($34.99/yr primary, $4.99/wk impulse). App Store + Play payout works from Turkey.
3. **Share-card renderer** — `core/reading.shareCard()` → PNG via `@shopify/react-native-skia` or a server `satori`/`sharp` endpoint. This image IS the marketing.
4. **AI deep-read** — POST the `buildReadingPrompt()` output to Claude/GPT; cache by sign-pair so cost ≈ $0.
5. **Full synastry (paywall depth)** — add moon/rising/venus/mars via an ephemeris lib (`circular-natal-horoscope-js`) + birth time/place. Stub: `fullSynastryStub()`.

## Tuning knob (viral-critical)
Current score spread is 47–86. Widen it so dramatic lows (8% "RUN 💀") and highs (99% soulmate) can occur — the extremes are what get screenshotted and shared. Lower the base weight / sharpen the aspect multipliers in `compatibility()`.

## Distribution (the actual moat — code is the easy part)
10–20 faceless themed accounts (zodiac/couple/"toxic trait" content) posting card outputs daily until one hits. Target: one viral run (~90k installs, cf. Rafael Kramer) × 3–5% paid × $35/yr ≈ $10k/mo.

## Run
```
node core/demo.mjs
```
