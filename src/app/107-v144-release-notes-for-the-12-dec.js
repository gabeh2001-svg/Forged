/* ===== v144: release notes for the 12 Dec rollout: dated, with the removed Mood feature taken out and the two
   recovery entries merged into one ===== */
{const R=RELEASES.find(r=>r.v===APP_VER);if(R){R.date='12 Dec';
 R.items=R.items.filter(x=>x.h!=='Mood, energy and breathing'&&x.h!=='A new recovery body');
 const mu=R.items.find(x=>x.h==='Muscle recovery map');if(mu){mu.p='A see-through 3D body, shaped to the sex you gave at set-up, that glows where muscles are still recovering. Drag to turn it, and tap a muscle to zoom in. It’s on the Workout page, and there’s a widget too.'}
 if(R.tour)R.tour=R.tour.filter(t=>!/mdw|mood/i.test(String(t.q||''))&&!/^Mood/.test(t.h||''))}}

