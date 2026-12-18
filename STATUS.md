# Swell status

Last updated 17/12/2026. Live: 12 Dec release (v144). Pending: version 2.0 (Phases 0 and 1).

## Built
- Everything up to v144 is live (see CHANGELOG.md).
- Phase 0 (safety net) on `pending`, not yet published: version 2.0, updates on the next open with a calm Update line, a copy of data before each update with Put back in Settings, data version and migration runner (empty), "Kept on this phone" status, About Swell. Update test in `tests/update/run.sh`.

- Phase 1 (build step and tests) on `pending`: source split into `src/` (110 files) and built back into a byte-identical index.html; esbuild syntax check; unit tests, 9 journeys, slow-network test, every-screen check over 4 layouts and 8 looks (360 screens), `tools/check.sh`. No change in behaviour, so no publish is needed for it on its own.

- New recovery body (v146) on `pending`: `body/body-1.json` (431 KB, built by `tools/mkbody.py` from MakeHuman CC0 files) drawn with WebGL in `src/app/110-v146-...js`; the v140 canvas figure stays as the fallback. New `body` journey.
- Phase 2 (store and logic) on `pending`: `src/store.js` is the only code touching storage; the maths for recovery, streaks and winning days, cycle, food targets (estimate and learned maintenance), units, vitamins and minerals, scan scores and reminders lives in `src/lib` with 80 unit tests. 11 override layers removed (cycNow ×2, calcEst ×2, remPlan ×6, showed ×1) plus two dead copies (the base calcEst and estForm). Before-and-after checks across winter, midnight and both clock changes give the same answers as the old code in every area. Restores now hold saves (a stray save could previously overwrite data being put back) and a Put back that runs out of room leaves the old data intact. No visible change.

## Next
- Phase 2 step 6: run `node tests/migrate/run.mjs` on the testers' backups when they arrive (Sarah, Mum, Gabe).
- Decide with Gabe on the bugs Phase 2 found (Known issues) before fixing them.
- Publish Phase 0 when Gabe says "send it" (the new billing cycle starts 22/12).
- Before Phase 1: testers send backups (Settings > Back up my data).
- Then Phases 2 to 7 per the overhaul brief: store and logic, design system and Home, Diet (one Log sheet, drinks), Workout and Progress, everything else and one Reminders page, tidy and lighten.

## Decisions
See CLAUDE.md, "Version 2.0 overhaul (decided 17/12/2026)".

## Every-screen check, first full run (17/12/2026)
360 screens, no page errors, 60 distinct problems for Phase 3 onwards. Biggest: section headings and their folded summaries are 2.9:1 contrast in the four light looks (matcha, coconut, flamingo, pistachio); "Make this a meal prep day" 3.5:1 and wraps; "Drag to turn" 4.0:1; 36 lines leave one word alone; several buttons wrap at 375 px (cycle "My period started today", food-goal chips).

## Known issues
- The recovering-muscles warning (v136) is built but never shown: only nature looks use the workout card, and the Home widget drops the warning. To fix in Phase 5.
- With no goal set, opening the Goal page throws an error (gopen reads goal.due).
- The first move from the live version to 2.0 still takes two opens (the live version has no Update line). From 2.0 on, one open and one tap, or one cold open.
- The move to 2.0 clears the old offline copy, so the food table and OCR download once more the first time they're used.
- The body's muscle areas come from simple rules on the model's skeleton, so edges are approximate (good enough for a heat map, not an anatomy atlas).
- Found in Phase 2, pinned as they are until Gabe agrees a fix:
  - Reminder lists can pass 40 (many water reminders), and the server takes only the first 40 sent, so the period, PMS and fasting reminders (added last) can be dropped.
  - A bedtime after midnight (or eased to before midnight from one) loses tonight's wind-down reminder; it starts from tomorrow night.
  - Recovery: in summer time, a session between midnight and 1am can count twice when the workout is also ticked as finished (a UTC date is compared with a local one).
  - On day 29 to 31 of a 28-day cycle with no new period logged, the phase shows as follicular rather than late (late only from day 32).
- WebKit (iPhone-like) tests aren't possible until Playwright's browser download is allowed.
- The What's new pop-up after this update lists the 12 Dec items too for anyone who missed it (about 52 items).
