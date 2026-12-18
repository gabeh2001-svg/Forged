# Swell status

Last updated 17/12/2026. Live: 12 Dec release (v144). Pending: version 2.0 (Phases 0 and 1).

## Built
- Everything up to v144 is live (see CHANGELOG.md).
- Phase 0 (safety net) on `pending`, not yet published: version 2.0, updates on the next open with a calm Update line, a copy of data before each update with Put back in Settings, data version and migration runner (empty), "Kept on this phone" status, About Swell. Update test in `tests/update/run.sh`.

- Phase 1 (build step and tests) on `pending`: source split into `src/` (110 files) and built back into a byte-identical index.html; esbuild syntax check; unit tests, 9 journeys, slow-network test, every-screen check over 4 layouts and 8 looks (360 screens), `tools/check.sh`. No change in behaviour, so no publish is needed for it on its own.

- New recovery body (v146) on `pending`: `body/body-1.json` (431 KB, built by `tools/mkbody.py` from MakeHuman CC0 files) drawn with WebGL in `src/app/110-v146-...js`; the v140 canvas figure stays as the fallback. New `body` journey.
- Phase 2 (store and logic) on `pending`: `src/store.js` is the only code touching storage; the maths for recovery, streaks and winning days, cycle, food targets (estimate and learned maintenance), units, vitamins and minerals, scan scores and reminders lives in `src/lib` with 80 unit tests. 11 override layers removed (cycNow ×2, calcEst ×2, remPlan ×6, showed ×1) plus two dead copies (the base calcEst and estForm). Before-and-after checks across winter, midnight and both clock changes give the same answers as the old code in every area. Restores now hold saves (a stray save could previously overwrite data being put back) and a Put back that runs out of room leaves the old data intact. No visible change.
- Fixes from Phase 2 (v147, agreed 18/12/2026): reminders capped at 40 by priority (water and coffee give way; period, PMS, fasting, medicine and workouts always kept); a bedtime after midnight keeps tonight's nudge; recovery compares local dates (a summer session after midnight no longer counts twice); an overdue period stays the expected one ("due today", "2 days late"), "before your period" for 3 days then "late", rolling on as before after a month. Before-and-after fixtures for reminders and cycle re-recorded after checking the only differences were these.
- Phase 3 so far (Home): design tokens and Reduce Motion everywhere (`src/styles`, `src/ui/motion.js`); one feedback pill (`src/ui/feedback.js`, replacing toast and toastUndo layers); Home drawn once by `src/views/home.js` (10 home() layers, 3 render patches and 5 dead copies removed); at most one suggestion on Home; one handler per tap on Home (`tests/taps.mjs`; the base handler used to redraw after every tap, drawing the page twice); Undo when a widget is removed (edit mode used to swallow taps on the Undo pill); light looks: dark tab bar and readable tips; no single words alone (text-wrap); new people get a four-widget Home from their goal. Every-screen check: 6 problems left, none on Home.

- Classic look retired (18/12/2026, Gabe): data version 2 moves anyone on it to Basalt, keeping the old colours in `classicLook`; Classic removed from the edit dock and Settings; What's new says so. Update test passes with the migration. Classic-only CSS and code paths are left to delete in Phase 7.

- Phase 4 so far: the one Log sheet (`src/views/log.js`, search in `src/lib/foodsearch.js` with tests): usuals and recent meals when empty; your meals, recipes, products and restaurants as you type; a sentence goes to Describe a meal; Eaten out and Enter numbers at the foot. On Diet, the four tiles and describe box became one Log box with a camera button (describe results show only while an estimate is open); the floating button opens the Log sheet (hold for scanners). The barcode camera offers "It's a label" and lights it after 5 s with no barcode (a suggestion, not automatic detection). Tour step, first-run tip and journeys updated.

- Drinks (Phase 4): `src/lib/drinks.js` (with tests) and the Log a drink sheet (`src/views/drinks.js`), from the Log sheet's Drink button or by typing a drink. Non-alcoholic drinks count as water (Beverage Hydration Index), sugary ones as food too, cola and energy drinks as caffeine; alcohol is calories only. One Undo takes all of it back. Coffee, tea and energy drinks open the existing coffee builder. Water and coffee widgets unchanged.

- Nutrients overview-first (Phase 4): opens on 7 days; shows only what stands out (under two thirds of the reference intake, or over the safe upper level, named in the summary line); Show all for the rest (`SWL.nutrition.standout`, tested). Every-screen check: 0 problems.

- Phase 4 measures: a usual food logs in 3 taps from Home (journey `threetaps`: Diet tab, Log box, the food; one tap logs one portion with Undo, Amount picks another). Every old way of logging goes through the one box (search, describe, camera for barcode or label, Drink, Eaten out, Type it in). Diet: one handler per tap passes; every-screen check clean; structure pinned in `tests/golden` (area `diet`). The My foods card is gone from Diet (its lists are in the Log sheet; recipes and saved meals keep their own cards).

- Phase 5 so far: training maths in `src/lib/training.js` (progression, bests, estimated max, strength levels; same answers as before, 11 unit tests); the one Progress view (`src/views/progress.js`) replaces Achievements: totals, strength levels, personal bests sorted by estimated max, milestones and workouts, each showing five with the rest folded; reachable from Workout (Reports), Settings, the streak and the Home widget.

- Body performance (Phase 5): the idle sway stops 8 s after the last touch, so the body draws nothing while you look (journey `bodyidle`); a phone averaging over 28 ms a frame, or low on battery and not charging (where the phone reports it), switches to a light mode (lower resolution, no sway). Reduce Motion and no-WebGL fallbacks were already in place.

- Workout page (Phase 5): one handler per tap passes; structure pinned (`tests/golden`, area `workout`); fixed "undefined per week" on plans without a weekly target.

- Phase 6 step 1, Reminders: one page (`src/views/reminders.js`) replaces the Notifications sheet and its four patches. Rows grouped as set by you (always come), Swell's nudges (at most one a day, `onePerDay` in `src/lib/reminders.js`, unit-tested) and while you train; each row shows its next time from the same planner the server uses. Golden `reminders` re-recorded: across winter and both clock changes, nothing moved time; only same-day extra nudges dropped. Journey `reminders`; taps check on the page.

- Phase 6 step 2: Timer is one view (`src/views/timer.js`; replaced base timer()/timer0(), v113 tmDress, v135 Breathe injection, v39 Delete injection); journey `timer`, taps `timer`. Sleep: an empty week is one line (shared `fweek`, so Water and Caffeine too) and the hero no longer repeats itself. Settings: subtitles wrap, Reminders and Tips grouped, Progress row removed. Goal screen check now uses a real goal (it opened nothing before). Fading Undo pills ignore taps. Settings' full rebuild (about 12 layers) moves to Phase 7 with the Diet layers; Calm and Goal looked right and were left alone.

- Phase 7 step 1: index.html is minified at build (comments and spaces; names, strings and templates kept; `--readable` for a debug build): 629 KB to 537 KB compressed. Size budget 560 KB compressed, enforced by the build. 34 older duplicate function declarations removed (`tools/dedupe-functions.mjs`, acorn); duplicates now fail the build. Confetti loads only for a mid-workout personal best; the body file is prefetched only for people with a plan or the Recovery widget, never on Data Saver. Solo workouts removed (hidden since v130; the full tour still mentioned them). Every-screen check: stacks every see-through layer and skips frosted glass and ::before layers (false alarms on light looks); short subtitles balance; Log a session subtitle brighter on light looks. Full sweep (408 screens) clean.

- Phase 7 step 2: the full guided tour (Settings > Replay the guided tour) had 9 of 28 steps pointing at hidden things, 3 of them "Your turn" steps that waited forever. tourShow now opens a folded section holding its target, only points at visible things, and looks again a moment later for parts drawn after render(). Steps for features gone from Diet removed (Save for later, Saved meals, Recipes, Shopping lists, Describe); Today's workout, Log a session, Set counter and Rest timer retargeted. New `tests/tour.mjs` (in check.sh). New strict Diet record `tests/golden` area `dietx` (every block's visible text and buttons, six situations) to protect the Diet rebuild. Found while recording, to fix with the rebuild: on a past day Diet still says "Left today" and "Today's food".
- Diet rebuild plan: one `diet()` in src/views/diet.js building, in order, title, summary (dietPanel with the totals buttons, fibre bar, sugar panel, burned line), add food (Log box, label-scan result, describe estimate, usuals, manual entry), today's food, nutrients, food plan, saved products, meal prep, body metrics, weight trend, eating schedule, reports; then fold dietDress and dietArrange into it, delete the 20 wrappers and diet0/diet15. Saved meals and Recipes cards (hidden on Diet since v98) are not rebuilt.

- Phase 7 step 3 (Diet): built in one place, `src/views/diet-build.js`. Step 1 replaced diet0/diet15/diet and 20 wrappers; step 2 builds the finished page directly (header touches in hdr2 via dietHdr, summary, add food, today's food, sections, accordions), replacing dietDress (v93), dietArrange (views/diet.js, deleted) and the Diet render patches of v90, v96, v98 (two), v108 and v120. The `dv` class is set by render(). Strict record identical in six situations except the two intended fixes (past days say "Left on Wednesday" and "Wednesday's food"); the label-reading box checked against the old build. Render patches left in the app: 52 (from 59). Header: Today pill no longer covers the title (container-query title size on past/future days); water left out of Diet's header line at zero; Diet summary stacks under 360 px. Full sweep (408 screens) clean.

## Next
- Phase 4 rest: Diet drawn once as a view (29 layers today: mostly text edits into the page's HTML, so it goes card by card against the `diet` structure pin).
- Phase 3 rest: the shared sheet, list row and fold pieces in `src/ui`, used as screens are rebuilt in Phases 4 to 6; the 6 remaining every-screen problems (cycle buttons wrap, food-goal chips wrap, two contrast).
- Phase 2 step 6: run `node tests/migrate/run.mjs` on the testers' backups when they arrive (Sarah, Mum, Gabe).
- Publish Phase 0 when Gabe says "send it" (the new billing cycle starts 22/12).
- Before Phase 1: testers send backups (Settings > Back up my data).
- Then Phases 2 to 7 per the overhaul brief: store and logic, design system and Home, Diet (one Log sheet, drinks), Workout and Progress, everything else and one Reminders page, tidy and lighten.

## Decisions
See CLAUDE.md, "Version 2.0 overhaul (decided 17/12/2026)".

## Every-screen check (18/12/2026)
The first run's light-look contrast failures were a test artifact: the test named a look without setting its page colour (the app always does both). Fixed in `tests/lib/app.mjs`. Real full run: 56 distinct problems, none of them page errors: mostly single words left alone on a line, buttons wrapping at 375 px (cycle "My period started today", food-goal chips), "Make this a meal prep day" contrast. Seen by eye in the light looks and missed by the check: the tip bubble's title is dark on dark, and the bottom bar's labels are faint.

## Known issues
- The recovering-muscles warning (v136) is built but never shown: only nature looks use the workout card, and the Home widget drops the warning. To fix in Phase 5.
- With no goal set, opening the Goal page throws an error (gopen reads goal.due).
- The first move from the live version to 2.0 still takes two opens (the live version has no Update line). From 2.0 on, one open and one tap, or one cold open.
- The move to 2.0 clears the old offline copy, so the food table and OCR download once more the first time they're used.
- The body's muscle areas come from simple rules on the model's skeleton, so edges are approximate (good enough for a heat map, not an anatomy atlas).
- WebKit (iPhone-like) tests aren't possible until Playwright's browser download is allowed.
- The What's new pop-up after this update lists the 12 Dec items too for anyone who missed it (about 52 items).
