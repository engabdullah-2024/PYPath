# PyPath: project memory

PyPath is a Duolingo-style Android app (Expo SDK 58, React Native, TypeScript) that teaches
Python from first code to the OOP pillars. Owner and developer: Abdalla Ali (engabdalla.dev).
Powered by TTMCHANGE.

## Rules from the owner (always follow)

- **Expo:** project `@engabdullah2025/pypath` (ID `9b1e4bb3-da2c-4198-adcd-e58623e2ab83`).
- **GitHub:** the only repository for this project is
  https://github.com/engabdullah-2024/PYPath. Never read, create, change or push to any other
  repository on the owner's GitHub account.
- **Builds:** test first. Do not start a production or store build (it takes 1 hour or more).
  Prefer fast checks (tests, typecheck, lint, `expo export`, Expo Go / EAS Update previews).
  Ask the owner before starting any EAS build, and say which profile and why.
- **Before building, check in:** when a feature is finished, tell the owner and wait for "ok".
- Commit as the owner's work; push to `main` only on this repo.

## Design

- Brand sheet: `docs/brand/pypath-brand.html`. Spec: `docs/superpowers/specs/`.
- Colors: Py Blue `#2F6FDB`, Py Yellow `#FFD43B`, Mint `#22C55E`, Coral `#FF4D5E`,
  Orange `#FF9F1C`, Midnight `#16213E`, Cloud `#F6F8FC`. Fonts: Nunito + JetBrains Mono.
- Logo mark: Coily's head inside a code tag `< Coily />` (`src/components/LogoMark.tsx`; icons and
  splash images come from the same geometry in `scripts/gen-icons.cjs`).
- Mascot: Coily (`src/components/Coily.tsx`). Use vector icons (`Icons.tsx`), never emoji.
- Splash: minimal white (Midnight in dark mode); the logo is the only color; "Powered by TTMCHANGE".
  Keep it short: ~1.7 s on first launch, ~0.8 s for returning users. Python and sounds load after it.
- Audio must use `playsInSilentMode: true` (otherwise Android plays nothing when the ringer is on vibrate).
- Settings live on their own page (`src/app/settings.tsx`), not on Profile or the path.
- Light/dark: Settings → Appearance (System / Light / Dark) applies app-wide via
  `Appearance.setColorScheme`. Use theme tokens (`useTheme()`), never hardcoded colors.

## Commands

```bash
npm test                 # Jest: engine + content
npm run typecheck
npm run lint             # React Compiler rules are on; keep it at 0 problems
npm run verify:content   # runs every answer key and solution in real Python (Pyodide)
```

`EXPO_OFFLINE=1` is needed for `expo install`/`expo lint`/`expo export` in sandboxes without
access to api.expo.dev.

## Content rules

Lessons live in `src/content/units/unitN.ts` (schema in `src/content/schema.ts`). Code lines at
most 32 characters, max 10 lines, choices short, and every change must pass
`npm run verify:content`.
