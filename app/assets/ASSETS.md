# sparkmatch — Image Funnel (you generate → drop here → I wire in)

> You have Google Pro (Imagen/Gemini). Generate each below at the EXACT size, save with the EXACT filename into `app/assets/images/`, tell me "images in", and I place + wire them. Brand: dreamy celestial, warm pink→amber→violet glow, editorial-luxury, premium (not cartoonish). Keep backgrounds deep (#0c0a1f / #1a0a24).

## Priority 1 — store-blocking (need these to submit)

### 1. `icon.png` — 1024×1024 (no transparency, no rounded corners; stores round it)
**Prompt:** "App icon, 1024x1024, deep cosmic indigo-to-plum gradient background (#0c0a1f to #1a0a24), a single luminous abstract spark/sparkle mark formed by two interlocking soft light-trails in hot pink (#ff5d8f) and warm amber (#ffb86b) meeting at a glowing center, subtle lens bloom, premium minimal, centered, generous padding, no text, Awwwards-quality, soft volumetric glow."
**Wires to:** `app.json` → `expo.icon` + `expo.android.adaptiveIcon`.

### 2. `splash.png` — 1284×2778 (portrait)
**Prompt:** "Mobile splash screen 1284x2778, deep cosmic indigo background with a soft radial pink-amber glow in the upper third, faint constellation lines and tiny stars, a centered small luminous spark mark, lots of negative space, premium editorial, cinematic, no text."
**Wires to:** `app.json` → `expo.splash.image`.

### 3. `adaptive-icon.png` — 1024×1024 (the mark only, transparent or solid-safe center)
**Prompt:** same spark mark as the icon, centered in the safe zone (mark within central 66%), transparent background.
**Wires to:** `app.json` → `expo.android.adaptiveIcon.foregroundImage`.

## Priority 2 — conversion polish (optional, lifts trust/feel)

### 4. `constellation-overlay.png` — 1080×1920 (TRANSPARENT PNG)
**Prompt:** "Transparent PNG 1080x1920, faint hand-drawn constellation lines and scattered tiny stars in soft white at 12% opacity, elegant, sparse, top-weighted, no background."
**Wires to:** a low-opacity `<Image>` layered inside `Glow` on Onboarding/AddPerson (decorative depth).

### 5. `zodiac-ring.png` — 800×800 (TRANSPARENT)
**Prompt:** "Transparent PNG 800x800, a delicate thin-line circular zodiac wheel with the 12 sign glyphs, luminous hot-pink and amber gradient strokes, ultra-fine lines, glowing, no fill, centered."
**Wires to:** behind the score on `Result` (rotating subtle backdrop) — optional premium touch.

## Priority 3 — App Store / Play listing (marketing, not in-app)

### 6–10. `screenshot-1..5.png` — 1290×2796 (6.7" iPhone)
You can either screenshot the running app, OR generate framed marketing shots. For generated frames:
**Prompt template:** "App Store screenshot 1290x2796, deep cosmic gradient background with pink-amber glow, a centered phone mockup showing [SCREEN], bold editorial headline at top in white serif: '[HEADLINE]', premium, high-contrast."
- #1 HEADLINE: "How compatible are you, really?" — show the 99% Result
- #2: "See what they secretly think." — show the blurred paywall
- #3: "Add anyone. Crush, ex, bestie." — show AddPerson
- #4: "Real astrology. Brutally honest." — show DeepRead
- #5: "Find your person." — show the share card
**Wires to:** uploaded directly in App Store Connect / Play Console (not bundled in the app).

---
## Once you drop files in `app/assets/images/`, I will:
1. Paste the icon/splash block into `app.json` (kept out until files exist so `expo start` doesn't error).
2. Layer `constellation-overlay.png` into the `Glow` component and `zodiac-ring.png` behind the Result score.
3. Re-verify the app builds.

**Tip:** generate 3–4 variants of the icon (#1) and pick the one that reads clearest as a tiny 60px home-screen icon — that's the one a/b that matters most.
