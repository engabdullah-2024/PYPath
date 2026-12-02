# PyPath — Design Spec

**Date:** 2026-12-02
**Status:** Approved and implemented (v1)

## 1. Summary

PyPath is an Android app, built with React Native + Expo, that teaches Python from
"your first code" to the four OOP pillars in a Duolingo-style, gamified way. It works
fully offline with no login. Learners answer short exercises, including writing and
running **real Python** on the phone through Pyodide bundled inside the APK.

**Audience:** the author and their university classmates. It is shared as an
installable APK link from an EAS build. There is no Play Store release in v1.

**Platform:** Android only (Expo SDK latest, TypeScript). The app does not need to
support iOS in v1.

## 2. Brand

- **Name:** PyPath
- **Mascot:** Coily, a friendly snake that has idle, happy (correct), sad (wrong)
  and cheering (lesson complete) states. Drawn as SVG via `react-native-svg`.
- **Palette**

| Token | Light | Dark | Use |
|---|---|---|---|
| `primary` | `#2F6FDB` | `#5B8FEA` | Buttons, current node, links |
| `primaryShadow` | `#1F4FA8` | `#2F5BB0` | 3D button bottom edge |
| `accent` | `#FFD43B` | `#FFD43B` | XP, completed nodes, mascot belly |
| `success` | `#22C55E` | `#34D399` | Correct sheet, checkmarks |
| `danger` | `#FF4D5E` | `#FF6B78` | Wrong sheet, hearts |
| `streak` | `#FF9F1C` | `#FFB347` | Streak flame |
| `bg` | `#F6F8FC` | `#16213E` | Screen background |
| `surface` | `#FFFFFF` | `#1F2B4D` | Cards |
| `ink` | `#16213E` | `#F6F8FC` | Primary text |
| `muted` | `#6B7590` | `#A3ACC7` | Secondary text, locked nodes |
| `code` | `#0F172A` | `#0B1224` | Code block background |

- **Type:** Nunito (600/800/900) for UI; JetBrains Mono for code. Both are bundled.
- **Shape:** chunky rounded buttons (radius 16) with a 4px darker bottom edge that
  compresses on press, like Duolingo's 3D buttons.

## 3. Curriculum (v1 content)

There are 8 units with about 3–5 lessons each, and each lesson has 6–10 exercises.

| # | Unit | Lessons |
|---|---|---|
| 1 | Your First Code | What is Python · `print()` · Comments · Setting up Python (install Python, VS Code, run a `.py` file, the REPL) |
| 2 | Variables | Naming rules · Assignment & reassignment · `input()` & f-strings |
| 3 | Data Types | int / float / str / bool & `type()` · Casting · Lists & tuples · Dicts & sets |
| 4 | Conditions | Comparison operators · `if / elif / else` · `and / or / not` |
| 5 | Loops | `for` + `range` · `while` · `break` / `continue` · Looping lists & dicts |
| 6 | Functions | `def` & calling · Parameters & `return` · Default & keyword args · Scope |
| 7 | Classes & Objects | `class` & objects · `__init__` & attributes · Methods & `self` · `__str__` |
| 8 | OOP Pillars | Inheritance & `super()` · Encapsulation (`_`, `__`, `@property`) · Polymorphism (method overriding, duck typing) · Abstraction (`abc.ABC`, `@abstractmethod`) |

The "Setting up Python" lesson teaches skills done off the phone. It uses multiple
choice and ordering questions about the setup steps, plus a "run your first script"
exercise in the in-app runner.

Since `input()` cannot block inside Pyodide, write & run exercises that use `input()`
supply predefined stdin lines. The runner feeds `sys.stdin` from the exercise's
`stdin` field.

## 4. Experience

### Screens (Expo Router)

- **Launch intro:** a minimal white (Midnight in dark mode) screen. Coily hops, "PyPath"
  pops in letter by letter, `>>> print("Hello, World!")` types out, with "Powered by
  TTMCHANGE" at the bottom. Tap to skip; shortened when reduce motion is on.

- `onboarding` (first launch only): Coily says hello, the learner enters a nickname,
  and picks a daily goal (10/20/30 XP).
- `(tabs)/index`, **Path**: header shows 🔥 streak, 💎 XP and ❤️ hearts. Below it is a
  vertical, zig-zag path of round lesson nodes grouped under colored unit banners.
  Node states: `locked` (grey), `current` (primary, bouncing, with a "START" tooltip)
  and `done` (accent with a check). Tapping a done node replays the lesson for
  practice XP.
- `(tabs)/dev`, **Developer**: the maker's photo, bio, stats, contact links, projects,
  skills and education (public info from engabdalla.dev).
- `settings` (opened from the gear on Profile): sound effects, lesson music and vibration
  toggles; name and daily goal; "Restart course" (confirmation sheet; clears XP, streak, hearts
  and lessons, keeps name and settings) and "Delete all data" (also reruns setup).
- `(tabs)/profile`: learning only, no settings. Shows nickname, total XP, longest/current streak, units completed, a
  7-day XP bar, and "Reset progress" (with a confirm dialog).
- `lesson/[id]`: a top bar (close ✕, progress bar, hearts), one exercise, and a
  bottom "CHECK" button that is disabled until the learner gives an answer. After
  checking, a feedback sheet slides up: green "Nice!" or red "Correct answer: …", with
  a one-line explanation and a "CONTINUE" button.
- `lesson/complete`: Coily cheering, XP earned, accuracy %, and a streak update
  animation.
- `out-of-hearts` modal: shown when hearts reach 0 mid-lesson. Options are "Practice
  to refill" (replay any done lesson; finishing it restores hearts to full) or "Quit".

### Game rules

- **Hearts:** maximum 5. A wrong answer costs 1. Hearts refill fully after 4 hours
  or after finishing a practice (replay) lesson.
- **Retry queue:** exercises answered wrongly are re-queued at the end of the
  lesson. The lesson ends when every exercise has been answered correctly once.
- **XP:** 10 per lesson completion, +5 bonus for a perfect run (no mistakes), and 5
  for a practice replay.
- **Streak:** increments when at least one lesson is completed on a new local
  calendar day. It resets to 1 if a whole day was skipped.
- **Unlocking:** lessons unlock strictly in order. Lesson N+1 unlocks when N is done.
- **Feedback:** haptics (`expo-haptics`); original generated sound effects (tap, correct,
  wrong, heart lost, lesson complete, streak) and a calm looping music track that plays during
  lessons (`expo-audio`). Profile has toggles for sound effects, music and vibration.
- **Icons:** custom vector icons (flame, gem, heart, lock, check, star) instead of emoji.

## 5. Exercise types

All exercises share `{ id, type, prompt, explanation }`.

1. **`mcq`**: `choices: string[]`, `answer: number`, optional `code`.
2. **`fill`**: `code` with `___` placeholders, `bank: string[]` (includes
   distractors), and `answer: string[]` (in blank order). The learner taps chips to
   fill blanks and taps a filled blank to return its chip.
3. **`output`** (predict the output): `code`, and either `choices` + `answer` (MCQ
   style) or `typed: true` + `answer: string` (compared after trimming trailing
   whitespace on each line).
4. **`code`** (write & run): `starter`, `solution`, optional `stdin: string[]`,
   `expectedOutput?: string`, `tests?: string` (Python assertions run after the
   user's code in the same namespace). The answer passes if stdout matches
   `expectedOutput` (normalized line endings and trailing whitespace) **and** the
   tests raise no exception. The editor is a monospace `TextInput` with an accessory
   key row (`Tab` `:` `(` `)` `[` `]` `"` `'` `=` `_`) and a ▶ Run button that shows
   output/errors without spending a heart. Only "CHECK" grades the answer.

## 6. Architecture

```
app/                     Expo Router screens (UI only, no game logic)
components/              Button3D, PathNode, FeedbackSheet, Coily, CodeBlock,
                         CodeEditor, WordBank, ProgressBar, HeartsBar …
content/                 units.ts + one file per unit; typed lesson data
  schema.ts              TypeScript types for Unit / Lesson / Exercise
engine/                  pure, framework-free logic
  check.ts               grade(exercise, answer, runResult?) -> {correct, expected}
  session.ts             lesson session reducer: queue, retry, hearts, finish
  progress.ts            XP, streak, unlocks, heart refill (dates passed in)
store/
  useProgress.ts         Zustand store persisted with AsyncStorage
python/
  PythonRunnerProvider   mounts a hidden WebView once at app root
  runner.html            loads Pyodide, exposes run(code, stdin, tests, timeout)
  usePython()            hook: { ready, run(code, opts) -> Promise<RunResult> }
assets/pyodide/          bundled Pyodide core (wasm, asm.js, stdlib zip, lock)
```

**Boundaries:** `engine/` and `content/` do not import React. Screens only call
`engine/` functions and the store, so all rules can be unit-tested.

### Python runner

- A single hidden `react-native-webview` is mounted at the app root. It starts
  loading Pyodide on app launch, and `ready` turns true when it has finished.
- Pyodide files ship inside the APK (via a small Expo config plugin that copies
  `assets/pyodide/` into `android/app/src/main/assets/pyodide/`). The WebView loads
  `file:///android_asset/pyodide/runner.html` with `allowFileAccess` and
  `allowFileAccessFromFileURLs`.
- **Known risk:** Chromium blocks `fetch()` for `file://`. `runner.html` patches
  `fetch` for `file://` URLs to use `XMLHttpRequest` (arraybuffer) and wraps the
  result in a `Response`. **Fallback:** if that fails on device, serve the assets
  from a minimal local HTTP server or inline the stdlib. This risk is the first thing
  prototyped in the plan.
- **Protocol:** RN posts `{id, code, stdin, tests}`. The page redirects
  stdout/stderr, sets `sys.stdin` to `io.StringIO`, runs the code in a fresh
  namespace dict, then runs `tests`, and posts back
  `{id, stdout, stderr, error: {type, message, line} | null}`.
- **Timeouts:** each run has a 5 s limit enforced on the RN side. On timeout (for
  example an infinite `while` loop) the WebView is reloaded (re-warmed) and the
  learner sees "Your code took too long. Check for an infinite loop."
- Friendly error formatting: show the exception type, message and line number
  instead of the full traceback.

### Persistence

- AsyncStorage key `pypath/progress/v1`:
  `{ nickname, dailyGoal, xp, xpByDay: Record<date, number>, streak, longestStreak,
  lastActiveDay, hearts, heartsEmptyAt, completedLessons: string[], muted }`.
- There is a version field for future migrations. If stored data is corrupt, the app
  resets to defaults rather than crashing.

## 7. Error handling

- Pyodide not ready yet: the Run/Check buttons on `code` exercises show a spinner and
  the text "Warming up Python…". Other exercise types are unaffected.
- Pyodide fails to load: the `code` exercise shows "Python engine unavailable" with a
  Retry button, and the exercise can be skipped without losing a heart.
- Content validation errors are caught by tests, not at runtime.

## 8. Testing

- **Jest (`jest-expo`)** unit tests for `engine/check.ts`, `engine/session.ts` and
  `engine/progress.ts` (streak across day boundaries, heart refill, unlocks, XP).
- **Content validation test:** every exercise matches its schema, `mcq` answer
  indices are in range, the number of `fill` blanks equals the number of answers,
  each answer appears in the bank, and ids are unique.
- **Solution test:** a Node script runs every `code` exercise's `solution` (with its
  `stdin` and `tests`) and every `output` snippet in real Pyodide (npm `pyodide`),
  and asserts the outputs equal the declared expected answers. This makes sure no
  lesson ships a wrong answer key.
- **Component smoke tests** for the lesson screen flow (check → feedback → continue)
  with `@testing-library/react-native`.
- **Manual on-device check:** an Expo development build on Android to confirm
  Pyodide loads offline (airplane mode).

## 9. Delivery

- An Expo project in this repo, with `eas.json` containing a `preview` profile that
  builds an installable **APK** (`buildType: apk`) to share with classmates.
- README: how to run in development (`npx expo run:android` / dev client), how to
  build the APK with EAS, and how to add a lesson.

## 10. Out of scope for v1

Accounts, cloud sync, leaderboards, iOS, push notifications for streak reminders,
languages other than English, and an AI tutor.
