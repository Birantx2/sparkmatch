# sparkmatch — Review & QA Pass (gstack-style)

> Method note (honest): gstack's `/review` (staff-eng audit) and `/qa` (live browser test) run as a Bun CLI pipeline that needs its own setup + a running app on a device. I couldn't execute that pipeline from this seat, so this is a **manual application of gstack's review principles** — challenge assumptions, catch correctness/safety issues, no overcomplexity. Live-device QA (the checklist at the bottom) is yours to run via `npx expo start`.

## Findings

### Fixed this pass
- **[correctness] `theme.js` import smell** — `Text` was imported at the bottom of the file and aliased; moved to the top import, removed the alias. Clean now.

### Ship-blockers — CLOSED ✅
- **[MONEY-SAFETY · HIGH] paywall fail-open — FIXED.** `purchases.js` now gates the auto-unlock on `__DEV__`: dev builds unlock for testing, but a **production build with missing keys fails closed** (`buy()` returns `false`, `initPurchases()` logs a fatal). No more free premium on misconfig. (You still must add real RevenueCat keys before release — but a mistake now locks, not leaks.)
- **[security · HIGH] AI key custody — VERIFIED SAFE.** `aiClient.js` calls a backend (`BACKEND_URL`) with a local mock fallback and **never references the Anthropic key**; the key lives only in `core/deepread.mjs`, which is the *server-side* module, not bundled in the app. Structurally correct as-is. Action remaining: stand up the backend function and set `BACKEND_URL` (ships the mock until then — fine to launch).

### Accept / later (not worth churn now)
- **[style] `Bezel` has an unused `tone` prop** — kept as a documented extension point; remove if unused at launch.
- **[consistency] `DeepRead.js` not yet on the new theme** — it's post-paywall (lower funnel impact); restyle in the next pass for full polish.
- **[fonts] using serif/sans fallbacks** — looks clean, but the real `PP Editorial New` / `Clash Display` WOFFs (BRAND.md) are the visible upgrade; add via `expo-font`.
- **[deps] version pins** — `expo-linear-gradient ~13.0.2` / `expo-font ~12.0.10` target Expo SDK 51; if you bump SDK, run `npx expo install --fix` to realign.

### Architecture call (gstack ethos: challenge before building)
- The app is **correctly minimal** — no premature backend, no over-engineered state, engine is pure + tested. Don't add Redux/a server/auth until a real need appears. The one justified backend is the AI deep-read function (key custody). Ship with the mock if needed.

## Live QA checklist (run with `npx expo start`)
- [ ] Onboarding: invalid dates (0, 13, 32) keep CTA disabled; valid date shows correct sign.
- [ ] AddPerson: same validation; back nav preserves "you".
- [ ] Result: tone shifts (warm ≥72, ember on square/opposition, dusk else); big score renders; Share sheet opens with the right text.
- [ ] Paywall: plan toggle works; "Unlock" (dev mode) navigates to DeepRead; ✕ dismisses.
- [ ] DeepRead: shows SPARK/TENSION/SECRET/VERDICT (mock); Share works; "check another" loops to AddPerson.
- [ ] Cold start → full flow → no red screens; check on a small device (SE) and a large one.
- [ ] Score extremes exist in normal use (a 99% and a sub-20% are reachable).

## Verdict
Core logic is sound and tested; UI is now premium and consistent; architecture is appropriately lean. **Two real ship-blockers** (paywall fail-open in dev mode, AI key custody) are flagged with fixes — neither blocks development or testing, both must be closed before store release.
