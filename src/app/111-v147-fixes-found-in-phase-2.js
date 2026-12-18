/* ===== v147: fixes found while moving the maths into tested modules (2.0 Phase 2). The changes themselves live in
   src/lib/cycle.js, src/lib/reminders.js and the v134 block; this adds the note to What's new ===== */
// Research notes:
// - A period counts as late a few days after it was expected; cycles vary by a few days from month to month (NHS,
//   "Periods: irregular periods", from memory), so Swell says "due" for up to 3 days, then "late".
// - Reminders that arrive at the right moment are the ones that work (implementation intentions, Gollwitzer and
//   Sheeran 2006, from memory), so when there are more than the 40 Swell can schedule, the ones with a fixed moment
//   (period, fasting, medicine, workout) are kept over the gentle all-day ones (water, coffee).
{const r=RELEASES.find(x=>x.v===APP_VER);if(r)r.items.push({i:'<path d="M5 12l4 4 10-10"/>',h:'Small fixes',p:'A bedtime after midnight gets tonight’s wind-down reminder, a late period now says so, and important reminders always arrive.'})}
