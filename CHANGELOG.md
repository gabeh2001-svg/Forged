# Swell changelog

## Next (on pending)
- Sheets stop short of the status bar, so the pull tab can always be reached (Muscles worked went under it).
- One dumbbell now says “Dumbbell 20kg, just one”; a pair says “Each dumbbell 20kg, a pair”. No more “Each hand” halving the weight. The guided workout says the same.
- Kettlebell is an equipment option (one or a pair).
- Supersets are set up in the exercise list: tap the link between two exercises to pair them, tap “Linked” to split them, with Undo. The superset switch in the form is gone.
- Copy a day into another day of the plan, or as a new day, with Undo.
- Shorter labels in the exercise form (Exercise, Sets, Reps per set, Equipment, Weight, Notes).

## 2.1 (28/12/2026)
- Find any food by typing: the Log box now lists everyday foods from the built-in food table (UK tables first) under Foods. Tap one to choose the weight (common weights or grams), see kcal and macros update, and add it with Undo. Nutrients come with it. Journey `findfood`.
- Fixed: the “A new version is ready” line kept coming back after tapping Update. Push notifications (OneSignal) register Swell’s background worker under a slightly different address, and Swell re-registered its own on every open, so the two kept replacing each other. Swell now registers only when there is no worker, and a waiting worker with the same version takes over quietly. New test: `tests/update/onesignal.mjs` (part of `tests/update/run.sh`).

## 2.0 (19/12/2026)
- Behind the scenes: the app is now built from small source files, with automatic checks on every screen, layout and look, and tests of the main things people do. Nothing changes on screen.
- Updates reach everyone the next time they open Swell. A small "A new version is ready · Update" line appears, never during a workout, a log, a Calm session or a scan.
- Swell keeps a copy of your data on the phone before each update. Settings > Your data > Put back my data restores it.
- Settings shows the version (About Swell) and whether the phone has agreed to keep Swell's data.
- Behind the scenes (Phase 2): one store for all saving; the maths for recovery, streaks, cycle, food targets, nutrients, scan scores and reminders moved into tested modules with the same answers as before. Restoring a backup or putting back a copy is safer.
- Nutrients at a glance: the week first, only what's low or too high, the rest one tap away.
- One way to log a drink: pick it, then the size; it counts towards water, caffeine and calories together.
- Home: the "+ Prep" button on today's date is easier to read and stays on one line on small phones.
- Smoother: ten separate watchers that woke on every change anywhere in the app are now one, and a dead one is gone.
- Workout: with no plans yet, the page now has the proper layout, with New plan, Paste a plan and From an image right under Today (it used to show the old unstyled page).
- Settings: "Back up my data" counts days properly (a backup last night no longer says "today").
- Headers: on a past or future day the Today pill no longer covers the day's name (it says Today, and the title fits beside it). Diet's line under the day leaves out water until you've had some.
- Small phones: Diet's summary stacks its figure above the macro bars instead of squeezing them.
- Diet: looking back at a past day now says "Left on Wednesday" and "Wednesday's food", not "today". (Diet is now built in one place; nothing else changes.)
- Replay the guided tour works end to end again: no step points at something hidden or waits for a tap you can't make.
- Lighter: each update downloads about 15% less, and confetti and the 3D body load only when needed.
- Solo workouts removed; the guided tour no longer mentions them.
- No more single words left alone on a line under titles; Log a session easier to read on light looks.
- Timer: rest timer first with sets inside it, Undo instead of Minus one, the new-timer form only when asked.
- Sleep, Water, Caffeine: an empty week says so in one line. Sleep's top no longer repeats "not logged".
- Settings: nothing cut off; Reminders and Tips together; Progress row gone (it's on Workout and Home).
- Behind the scenes (Phase 7): every screen, Home widget, the guided workout and the page animations are now each built in one place instead of layers of patches, checked against the old build to behave and animate identically.
- Workout: “Different one?” is now a row of swipe tiles showing each workout’s exercises, time and next day, instead of a dropdown.
- One Reminders page: every reminder in one place with when it next comes; Swell's own nudges capped at one a day (reminders you set always come). Settings row renamed Reminders.
- Plans without a weekly target no longer say "undefined per week".
- The recovery body rests when you're not touching it (kinder to the battery), and goes lighter on slower phones.
- Progress in one place: strength levels, personal bests, milestones and workouts, from the Workout page.
- Logging something you have often takes three taps from Home; tap Amount for a different portion. The My foods card is folded into the Log sheet.
- One box to log food: search what you've had or describe a meal in a sentence; the camera reads barcodes and suggests the label when there's no barcode.
- Classic Swell is retired: anyone on it moves to Basalt (any look can be picked in Customise look).
- A calmer Home: one suggestion at a time, no flicker after taps, Undo when a widget is taken off Home; readable tab bar and tips in the light looks; new people start with four widgets chosen from their goal. Animations follow Reduce Motion everywhere.
- Fixes: tonight's bedtime reminder when bedtime is after midnight; a late period shows as due or late instead of jumping to the next cycle; important reminders always get through; a summer session after midnight no longer counts twice for recovery.
- Recovery body rebuilt on a real anatomical model (MakeHuman, CC0) in an x-ray style: male, female or in-between from set-up, muscles glowing by recovery, a plain mannequin head, fibres when you zoom in. Falls back to the old figure on phones without WebGL.

## 12 Dec 2026 (v125 to v144)
- 3D recovery body (male, female and neutral), recovery warnings and session swaps, Calm breathing sessions, meal prep days, fasting, strength levels, achievements.
- Guided workouts: End and Resume, Up next, finishing lines, holds per set, sets to failure.
- One scan page with scores, swaps and prices; redrawn widgets and Goal; folding sections and page set-up; widget offers; mood removed; no tick after taps.

## 27 Oct 2026
- Guided workouts with last time's numbers, personal bests and warm-ups; weight-trend goals, recipes, fibre; cardio calories; log sessions afterwards; new icon and guide; smoother Home, calendar and pop-ups.
