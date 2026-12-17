# Swell (formerly Forged) – working notes

Single-file web app: everything lives in `index.html` (HTML, CSS, JS, LocalStorage only). Netlify publishes the `main` branch to everythings-swell.netlify.app (renamed from forgedtest; users added the app from the new address). Push notifications run through OneSignal (App ID in the v31 block), sharing sw.js with the offline cache. Label scanning runs on the phone: `ocr/` holds the self-hosted Tesseract core, English model and `worker.js`; the table parser and image clean-up live in the v37 block (`lblPrep`, `lblParse`). Barcodes are read on the phone too (`BCD` in the v48 block, with `BarcodeDetector` where the phone has it) and looked up straight from the phone on Open Food Facts, capped at 15 lookups a minute (`BCMAX`), so they cost no Netlify credits. `food/foods-4.json` is the offline food table (rows: name,kcal,protein,fat,carbs,source,fibre,sugar,satfat, then 19 micronutrients in MK order; -1 = unknown; built by mkfood4.py) for "Describe a meal" (v57: UK CoFID 2021 first, then CIQUAL, USDA SR Legacy and the Canadian Nutrient File, per 100 g; the last three from the NutrienTrackeR package; credit shown in the UI); it loads the first time someone describes a meal and is cached by sw.js. Shop-bought products come from Open Food Facts search straight from the phone, capped at 10 a minute (their search limit). Bump the file name if the data changes. `food/menus-2.json` holds UK restaurant menus for "Eaten out?" (v81: Nando's, PizzaExpress, Five Guys, Subway; v103 added 46 more chains with popular items: kcal near published figures, macros split by dish type, so estimates; built by mkmenus.py then mkmenus2.py in the session scratchpad); McDonald's, KFC, Burger King and Greggs live in `CHN` in the v75 block. `lib/` holds `qrcode.js` and `jsqr.js`, loaded only when sharing or adding a plan or meal as an image.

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
- New behaviour is appended as a new versioned block before the final `render();...</script>`, overriding earlier function declarations where needed.
- Test headlessly with Playwright (Chromium at /opt/pw-browsers/chromium) before committing; check `node --check` on the extracted script.
- UK spelling, plain friendly copy, no emoji in the UI.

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
- WebKit tests need Playwright's browser download allowed in claude.ai Settings > Capabilities; until then, Chromium only.

### Releasing a version (from 2.0)
- Bump the version in three places, all the same: `VERSION` in the newest index.html block (v145 for 2.0), `VERSION` in `sw.js`, and `version.json`.
- Add a `RELEASES` entry with a new date-style key and move `APP_VER` on at the end of the newest block (`APP_VER` is a `let`; earlier blocks add to the release with the old key while the page loads). Set its `date` on rollout.
- Run `bash tests/update/run.sh` (live version -> this tree -> a bumped copy): data kept, Update waits while busy, one tap switches, offline opens, Put back works.
- Never cache a redirected response in `sw.js`; food, OCR and library files live in the `swell-data` cache that survives updates (bump their file names when they change).
- Update and data rules: updates are checked on every open and return, never slowed by saver; the Update line never shows mid-workout, log, Calm, scan or tour; a copy of all Swell storage goes to IndexedDB (`swell-safety`, newest three) before each update and before migrations; migrations live in `MIGR` in v145, run once in order, are safe twice, and never delete old data in the same release.
- Keep `STATUS.md` and `CHANGELOG.md` up to date with every change.
