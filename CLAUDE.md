# Swell (formerly Forged) – working notes

Single-file web app: everything lives in `index.html` (HTML, CSS, JS, LocalStorage only). Netlify publishes the `main` branch to everythings-swell.netlify.app (renamed from forgedtest; users added the app from the new address). Push notifications run through OneSignal (App ID in the v31 block), sharing sw.js with the offline cache. Label scanning runs on the phone: `ocr/` holds the self-hosted Tesseract core, English model and `worker.js`; the table parser and image clean-up live in the v37 block (`lblPrep`, `lblParse`). Barcodes are read on the phone too (`BCD` in the v48 block, with `BarcodeDetector` where the phone has it) and looked up straight from the phone on Open Food Facts, capped at 15 lookups a minute (`BCMAX`), so they cost no Netlify credits. `food/foods-4.json` is the offline food table (rows: name,kcal,protein,fat,carbs,source,fibre,sugar,satfat, then 19 micronutrients in MK order; -1 = unknown; built by mkfood4.py) for "Describe a meal" (v57: UK CoFID 2021 first, then CIQUAL, USDA SR Legacy and the Canadian Nutrient File, per 100 g; the last three from the NutrienTrackeR package; credit shown in the UI); it loads the first time someone describes a meal and is cached by sw.js. Shop-bought products come from Open Food Facts search straight from the phone, capped at 10 a minute (their search limit). Bump the file name if the data changes. `food/menus-2.json` holds UK restaurant menus for "Eaten out?" (v81: Nando's, PizzaExpress, Five Guys, Subway; v103 added 46 more chains with popular items: kcal near published figures, macros split by dish type, so estimates; built by mkmenus.py then mkmenus2.py in the session scratchpad); McDonald's, KFC, Burger King and Greggs live in `CHN` in the v75 block. `body/body-1.json` is the recovery body (MakeHuman CC0 mesh, male and female shapes, muscle per vertex; built by `tools/mkbody.py` from a sparse clone of makehumancommunity/makehuman; drawn by the v146 block with WebGL, cached in `swell-data`; bump the name if it changes). `lib/` holds `qrcode.js` and `jsqr.js`, loaded only when sharing or adding a plan or meal as an image.

## How updates are handled
- Build and test every change on the `pending` branch. Push `pending` freely.
- Never push or merge to `main` until the owner explicitly says to roll out ("send it", "roll out the update"). Each publish to `main` costs Netlify credits (about 15 of 300 a month).
- After each change, tell the owner what's waiting in the next update and roughly how many free updates are left.
- Also republish the Claude preview artifact so the owner can try changes for free.
- Reminder types the server knows are listed in `MSG` in `netlify/functions/remind.mjs`. The water, supplement and bedtime reminders (v48) need that function deployed with them. The PMS heads-up (v111, type `pms`) does too. So do the fasting reminders (v135, types `fast` and `fastl`).
- Saver mode (v38 + `netlify/lib/meter.mjs`): Netlify has no credit API, so the site estimates its own monthly credits in Netlify Blobs (deploys counted automatically at 15 each, traffic reported by phones once a day). Levels by credits left: 30 saver (since 2.0 this no longer slows update checks; it governs how often to publish), 20 low (also label scanning rests on new phones), 10 stop (reminders and rest alerts pause too). Server reminders keep going until the stop (owner's choice, v71). Dashboard figures go in `FIX` in meter.mjs (applied once to that month's record). If the owner gives a real figure from the Netlify dashboard, put it in `START` for that month. Credits reset on the 22nd (billing cycle, not calendar month). Check `/.netlify/functions/budget` before any rollout, and don't roll out if it would leave fewer than about 15 credits.

## When adding a user-facing feature
- Add an entry to `RELEASES` (and bump `APP_VER`) in the "what's new" block: a short title and line per feature, plus optional mini-tour steps. Existing users then see a "What's new" pop-up on next open with a "Show me how" walkthrough.
- Update the full guided tour (`TOUR`) if the feature changes how a screen works.
- If a new piece of user info becomes essential, add it to `REQS` so existing users get the one-time required pop-up.

## Research-backed changes
- The owner wants changes grounded in real-world research. For any UX or behaviour change, look up the relevant studies or guidance (or recall them and verify), cite them in the reply, and note them in a comment at the top of the code block.
- The research write-up "Swell: what brings people back" (claude.ai Docs) holds the principles and plan.

## Code conventions
- Since 2.0 Phase 1 the source lives in `src/`, and `index.html` is built from it: never edit `index.html` by hand.
  - `src/shell/before.html` and `src/shell/after.html`: the page around the app script (head, CSS, early scripts).
  - `src/app/NNN-vXX-name.js`: the app script in order, one file per versioned block (they share one script scope, so they're joined in order, not bundled). `000-base.js` is the original app; `999-v84-...` (the Claude preview bench) must stay last.
  - New behaviour goes in a new file numbered after the highest (110, 111…), until Phases 3 to 7 move screens into `src/ui/` and `src/views/`.
  - Since Phase 2: `src/store.js` is the only code that touches LocalStorage (`STORE` in the app: load, save, sync, get/set, all, replaceAll; saves are held during a restore). `src/lib/` holds the pure logic as real ES modules: dates, units, streaks, recovery, cycle, metabolism, nutrition, product (the scan score), reminders. esbuild bundles them into `SWL` at the top of the app script (`SWL.recovery.levels(...)`); the app files keep thin handles with the old names (`muLoad`, `cycNow`, `calcEst`, `remPlan`...). Logic changes go in `src/lib` with a unit test, never in a new override block.
  - `src/places.js`: every screen and sheet and how to open it. Add a line for every new screen.
- Build: `node tools/build.mjs` (joins, checks syntax with esbuild and shows the file and line of an error, checks the version matches in index.html, sw.js and version.json, reports size and functions declared twice). `node tools/build.mjs --check` fails if index.html is out of date.
- Test before every commit: `bash tools/check.sh` (build, unit tests, journeys, slow network, quick every-screen check). Before a rollout: `bash tools/check.sh --full` (adds every layout and look, and the update test).
  - Journeys (`tests/journeys.mjs`) pin today's behaviour: water with Undo, describe a meal, guided workout (warm-up, set, rest, leave, resume, end early with confirm), add and remove a widget, Calm, backup and restore, Settings, recovery swap.
  - The every-screen check (`tests/screens.mjs`) writes its list to `/tmp/swell-screens/report.md` with screenshots of failures.
  - Tests use Playwright's Chromium at /opt/pw-browsers; `tests/lib/app.mjs` opens Swell as a returning user with a plan (London time zone; `clock` freezes the time, `root` opens another checkout).
  - Unit tests (`tests/unit/`, Node's runner, run with `TZ=Europe/London`) cover every `src/lib` file and the store.
  - Before-and-after checks (`tests/golden/run.mjs check`): fixed scenarios on a frozen clock (winter, midnight, both clock changes) record what the app answered in `tests/golden/fixtures/`. Any difference fails. A deliberate change of behaviour (agreed with Gabe) re-records that area: `node tests/golden/run.mjs record <area>`.
  - Testers' data (`tests/migrate/run.mjs`): backups in `tests/migrate/data/` (never committed) must open with nothing lost and every area working.
- UK spelling, plain friendly copy, no emoji in the UI.

## Design rules (from the overhaul brief, section 3; every screen is checked against these)
- Tokens in `src/styles/tokens.css`: one easing (`--sw-ease`, 150 to 250 ms), springs only for dragging, 4-point spacing, a small type scale, `--sw-text` colours on dark glass. Reduce Motion is honoured everywhere (CSS rule plus `element.animate` wrapper in `src/ui/motion.js`).
- Feedback: one pill (`SWL.ui.feedback`: `toast()` for a message, `toastUndo()` with Undo for about 5 s). Quick actions get Undo, not a confirmation; only heavy ones ask "Are you sure?" on the button itself.
- One handler per tap: `node tests/taps.mjs home` taps every control and fails if two listeners act. The base click handler only redraws for its own actions (or when nobody else redrew).
- Reads like a book: overview first, one thing per line, labels above boxes, at most one suggestion on a page, buttons on one line, no single word alone on a line (`text-wrap: balance/pretty` in `src/styles/20-shared.css`).
- Screens rebuilt on these live in `src/views/` (Home: `src/views/home.js`), joined after the numbered blocks and before the 999 bench.

## Version 2.0 overhaul (decided 17/12/2026)
The plan comes from Gabe's overhaul brief ("Swell overhaul brief", 17/12/2026). Decisions so far, not to be reopened without him:
- Approach: piece by piece. Build step first (esbuild, run in the session, built file committed so Netlify still publishes static files), then one area at a time into modules, deleting that area's old override blocks. The existing app is the specification: pin behaviour with browser tests before replacing it.
- Food logging: one Log sheet with one box and a camera button (recents first; typing searches My foods, recipes, the food table and chain menus; a sentence becomes Describe a meal; the camera tells barcode from label).
- Progress: winning days as the main idea, weeks and months as summaries, achievements as quiet milestones; rest and sick days never break a streak.
- Drinks: one way to log a drink (counts for water, caffeine and nutrition); keep both the water and coffee tank widgets.
- Home: a simpler goal-based default for new people only; existing layouts untouched.
- Versions: plain numbers, starting at 2.0.
- Pace: up to 6 publishes a month for the overhaul.
- Testers send backups before Phase 1 so migrations are tested on real data.
- Looks (18/12/2026): the classic look is retired. Data version 2 moves anyone on it to Basalt (old colours kept in `S.classicLook`); `natSet(null)` falls back to Basalt. Every screen is designed for the nature looks only.
- WebKit tests need Playwright's browser download allowed in claude.ai Settings > Capabilities; until then, Chromium only.

### Releasing a version (from 2.0)
- Bump the version in three places, all the same: `VERSION` in `src/app/108-v145-...js`, `VERSION` in `sw.js`, and `version.json` (the build fails if they differ).
- Add a `RELEASES` entry with a new date-style key and move `APP_VER` on at the end of the newest block (`APP_VER` is a `let`; earlier blocks add to the release with the old key while the page loads). Set its `date` on rollout.
- Run `bash tests/update/run.sh` (live version -> this tree -> a bumped copy): data kept, Update waits while busy, one tap switches, offline opens, Put back works.
- Never cache a redirected response in `sw.js`; food, OCR and library files live in the `swell-data` cache that survives updates (bump their file names when they change).
- Update and data rules: updates are checked on every open and return, never slowed by saver; the Update line never shows mid-workout, log, Calm, scan or tour; a copy of all Swell storage goes to IndexedDB (`swell-safety`, newest three) before each update and before migrations; migrations live in `MIGR` in v145, run once in order, are safe twice, and never delete old data in the same release.
- Keep `STATUS.md` and `CHANGELOG.md` up to date with every change.
