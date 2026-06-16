# sparkmatch — Design System

> Source of truth for every sparkmatch surface: the React Native app **and** the
> web teaser (the share-link landing page). The app implements this in
> `src/theme.js`; the web teaser must re-create it in CSS so a recipient landing
> cold feels the same product, not a cheaper clone. When the two disagree,
> `src/theme.js` wins for the app and this file wins for the web port.

## North star (the memorable thing)

After someone sees sparkmatch for the first time, they should remember **the
number and the feeling that it knows something about them.** Intimate, a little
eerie, screenshot-worthy. Every design decision serves that. Not playful, not
clinical, not a horoscope cliché. Editorial restraint with one hot pulse of
emotion.

_(Inferred from the product work this session. If the memorable thing is
different in your head, change this line first; everything below should serve
it.)_

## Aesthetic direction

**Midnight editorial.** Warm near-black canvas, one confident rose accent, a
single light source (a rose bloom from the top, a vignette at the bottom), faint
constellation texture. Co-Star-grade restraint: the emotion comes from one big
editorial number and one accent, never from many colors or effects.

## Color tokens

One accent. One warm-black base family. One warm-gray text family. Never a
second hue.

| Token | Hex | CSS var | Use |
|---|---|---|---|
| `bg` | `#100c0e` | `--bg` | warm near-black base (neutral / dusk) |
| `bgWarm` | `#170d11` | `--bg-warm` | lifted base, high-score (warm) surfaces |
| `bgEmber` | `#130a0c` | `--bg-ember` | deepest base, tension (ember) surfaces |
| `ink` | `#f6f0ed` | `--ink` | warm bone, primary text |
| `soft` | `#a59c98` | `--soft` | warm-gray, muted text / labels |
| `softWarm` | `#f0c9cf` | `--soft-warm` | faint rose, sub-accents |
| `accent` | `#ff3d68` | `--accent` | THE accent. score, CTAs, headlines |
| `accentSoft` | `#ff8198` | `--accent-soft` | lighter rose, sub-emphasis only |
| `accentDeep` | `#c8294a` | `--accent-deep` | pressed states, edges |
| `hairline` | `rgba(255,255,255,0.10)` | `--hairline` | borders |
| `card` | `rgba(255,255,255,0.045)` | `--card` | card shell fill |
| `cardInner` | `rgba(255,255,255,0.035)` | `--card-inner` | card core fill |
| `highlight` | `rgba(255,255,255,0.16)` | `--highlight` | 1.5px inset top edge on cards |

**Banned:** purple/violet, AI gradient mesh, any second accent hue. The legacy
`pink`/`amber`/`violet` aliases in `theme.js` all collapse to the rose family on
purpose. Keep it that way.

## Typography

Two families, four roles. Real fonts, never system defaults.

| Role | Family | Weight | Use |
|---|---|---|---|
| `display` | Playfair Display | 700 Bold | the hero number (the score) and big editorial screen headings |
| `displayItalic` | Playfair Display | 600 SemiBold Italic | names, italic accent words |
| `ui` | Plus Jakarta Sans | 500 Medium | body, labels, inputs, eyebrows |
| `uiBold` | Plus Jakarta Sans | 800 ExtraBold | CTAs, headlines, prices |

**Web port:** load Playfair Display + Plus Jakarta Sans via `@font-face` (or
Google Fonts), `font-display: swap`, preload only the score weight. The giant
score is Playfair; the title (two names) is Playfair italic; everything else is
Jakarta.

**Scale (from the app):** score `124px` (Playfair), title `36px` (Playfair
italic), headline `25px` (Jakarta ExtraBold), body `16px`, label `15px`, eyebrow
`11px` with `letter-spacing: 3.5px` uppercase.

## Space & radius

- Screen horizontal padding: `28px` (`SP.x`). Generous macro-whitespace is part of the look.
- Radius: `sm 14`, `md 22`, `lg 30`, `xl 40`, `pill 999`. Cards use `xl`. Buttons use `pill`.

## Atmosphere recipe (the `Glow`)

Every full surface is built from one light source, tone-driven:

1. Base fill = tone color (`bg` dusk / `bgWarm` warm / `bgEmber` ember).
2. Rose bloom from the top: `linear-gradient(180deg, var(--accent)<alpha> 0%, transparent 52%)`. Alpha by tone: warm `4a`, dusk `33`, ember `2a`.
3. Bottom vignette: `linear-gradient(180deg, transparent 40%, rgba(0,0,0,0.55) 100%)`.
4. Constellation texture image at `opacity: 0.05`.

Tone is chosen by compatibility score: **warm** ≥72, **ember** when there's
tension, **dusk** otherwise. The web teaser picks tone the same way.

## Components

- **Bezel card:** double shell. Outer `--card` fill, `xl` radius, `hairline` border, 6px pad; inner `--card-inner` core, `xl-6` radius, 22px pad, plus a `1.5px` `--highlight` inset top edge (the single-light-source cue). Web: nested divs, same values.
- **Pill CTA:** `--accent` fill, `pill` radius, 18px vertical pad, text in `uiBold` `#2a0a12` (dark-on-rose), a circular icon chip on the right. Pressed: scale `0.98` + `--accent-deep`.
- **Redaction bar (the locked-content pattern):** a thin rose-tinted bar (`rgba(255,61,104,0.16)` fill, `rgba(255,61,104,0.10)` border, ~11px tall, 6px radius) standing in for hidden text, with varied widths (`78% / 62% / 84%`) so it reads intentional, not templated. This is the teaser/paywall vocabulary across the whole product, including the web teaser's "one free line, rest locked."
- **Eyebrow:** centered pill chip, `ui` font, 11px, `letter-spacing 3.5`, uppercase, faint white fill.

## Motion principles

Compositor-friendly only (`transform`, `opacity`). Tasteful, not busy.
- Score **counts up** on land with a haptic tick every few numbers.
- Content **reveals** in sequence (staggered fade+rise).
- Zodiac ring **spins** slowly behind the score.
- High score (≥72) triggers a **particle burst** + a soft flash; tension triggers a warning haptic.
- Web teaser: mirror the score count-up and a single reveal. Do not add motion the app doesn't have.

## Anti-slop rules (already encoded, keep enforced)

1. One accent (rose). No second hue, ever.
2. No purple, no gradient mesh, no decorative blobs.
3. One light source: top bloom + bottom vignette, consistent everywhere.
4. The big editorial number carries the emotion. Don't compete with it.
5. Macro-whitespace over density. Let the score breathe.
