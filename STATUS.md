# Swell status

Last updated 17/12/2026. Live: 12 Dec release (v144). Pending: version 2.0 (Phase 0).

## Built
- Everything up to v144 is live (see CHANGELOG.md).
- Phase 0 (safety net) on `pending`, not yet published: version 2.0, updates on the next open with a calm Update line, a copy of data before each update with Put back in Settings, data version and migration runner (empty), "Kept on this phone" status, About Swell. Update test in `tests/update/run.sh`.

## Next
- Publish Phase 0 when Gabe says "send it" (the new billing cycle starts 22/12).
- Before Phase 1: testers send backups (Settings > Back up my data).
- Phase 1: build step (esbuild), code split into files with no change in behaviour, test harness (unit, journeys, every-screen check, offline and slow network).
- Then Phases 2 to 7 per the overhaul brief: store and logic, design system and Home, Diet (one Log sheet, drinks), Workout and Progress, everything else and one Reminders page, tidy and lighten.

## Decisions
See CLAUDE.md, "Version 2.0 overhaul (decided 17/12/2026)".

## Known issues
- The first move from the live version to 2.0 still takes two opens (the live version has no Update line). From 2.0 on, one open and one tap, or one cold open.
- The move to 2.0 clears the old offline copy, so the food table and OCR download once more the first time they're used.
- WebKit (iPhone-like) tests aren't possible until Playwright's browser download is allowed.
- The What's new pop-up after this update lists the 12 Dec items too for anyone who missed it (about 52 items).
