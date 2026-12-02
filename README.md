# PyPath

Learn Python from your first line of code to OOP, one small lesson at a time. PyPath is a
Duolingo-style Android app built with Expo. It works fully offline, needs no account, and runs
**real Python 3** on the phone (Pyodide, bundled inside the APK).

Made by [Abdalla Ali](https://engabdalla.dev).

## What's inside

- **8 units, 33 lessons, 350 steps:** Your First Code (including setting up Python), Variables,
  Data Types, Conditions, Loops, Functions, Classes & Objects, and OOP Pillars (inheritance,
  encapsulation, polymorphism, abstraction).
- **5 step types:** learn cards, multiple choice, fill in the blank (word bank), predict the
  output, and write & run real code.
- **Game features:** hearts, XP, a daily streak, a daily goal, wrong answers repeated at the end,
  practice mode, and a lesson-complete screen.
- **Sound:** original sound effects, background music during lessons, and vibration. Each can be
  turned off in Settings.
- **Profile** with stats, a 7-day XP chart and course progress; a separate **Settings** page
  (sound, music, vibration, name, daily goal, restart course); and a **Developer** page.

## Run it

```bash
npm install          # also prepares assets/pyodide (postinstall)
npx expo start       # open in Expo Go; Python loads from the CDN there
npx expo run:android # development build; Python loads from the APK, works offline
```

## Build an installable APK (for classmates)

```bash
npx eas-cli@latest login
npx eas-cli@latest build -p android --profile preview
```

EAS gives you a link to the `.apk` that anyone can install.

## Checks

```bash
npm test                 # engine + content tests (Jest)
npm run typecheck
npm run lint
npm run verify:content   # runs every answer key and code solution in real Python
```

## Project map

| Path | What it holds |
|---|---|
| `src/app/` | Screens (Expo Router): path, profile, developer, onboarding, lesson |
| `src/content/units/` | Lesson data, one file per unit |
| `src/engine/` | Pure game rules: grading, lesson session, XP/streak/hearts |
| `src/python/` | Hidden WebView running Pyodide, plus the shared run harness |
| `src/audio/` | Sound effects, music, haptics |
| `scripts/` | Content verifier, Pyodide prep, sound and icon generators |
| `plugins/withPyodideAssets.js` | Copies Pyodide into the Android app's assets at prebuild |

## Change the developer photo

Replace `assets/images/dev.png` with a square image (640×640 or larger).
