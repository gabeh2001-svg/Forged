/* ===== v139: every Home widget checked at all three sizes: Achievements gets a real widget, Recovery, Mood and
   Nutrients fill their space at each size, the Cycle ring no longer covers its text; and the page no longer slides
   after a tap (see the v139 note in fxApply) ===== */
// Research notes for this block:
// - A widget should answer one question at a glance, with more detail only as it gets larger (Apple HIG, Widgets:
//   "focus on a single idea", "adapt content to each size"). So small sizes show one number or one status, medium
//   adds the next thing to do, large adds the list.
// - Unexpected movement after an input is read as an error and pulls attention away (Nielsen Norman Group,
//   animation guidance; Chang and Ungar 1993 on animation needing a cause). The Home page used to slide every
//   card after some taps because positions were measured mid-redraw; that is now ignored.
(function(){const st=document.createElement('style');st.textContent=`
.acw{display:flex;flex-direction:column;height:100%;min-height:0;gap:4px;overflow:hidden}
.acw .hn{display:flex;align-items:baseline;gap:6px;margin-top:auto}
.acw .hn b{font-family:'Archivo',system-ui,sans-serif;font-stretch:70%;font-size:34px;font-weight:900;line-height:1}
.acw .hn span{font-size:14.5px;font-weight:600;color:rgba(243,241,236,.8)}
.acw .sb{font-size:13px;color:rgba(243,241,236,.72);line-height:1.35;overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}
.acw.m{flex-direction:row;gap:14px;align-items:stretch}.acw.m>div{display:flex;flex-direction:column;min-width:0}.acw.m>.l{flex:none;width:40%}.acw.m>.r{flex:1;justify-content:center}
.acw .rw{display:flex;justify-content:space-between;gap:10px;padding:7px 0;border-top:1px solid rgba(255,255,255,.09);font-size:13.5px}
.acw .rw:first-child{border-top:0}.acw .rw b{font-weight:600;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.acw .rw em{font-style:normal;color:rgba(243,241,236,.6);white-space:nowrap}
.acw .tl4{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin:8px 0 6px}.acw .tl4 div{min-width:0}
.acw .tl4 b{display:block;font-family:'Archivo',system-ui,sans-serif;font-stretch:70%;font-size:26px;font-weight:900;line-height:1}.acw .tl4 span{display:block;font-size:11px;color:rgba(243,241,236,.62);margin-top:3px;line-height:1.2}
.muw.s1{display:flex;flex-direction:column;gap:6px;height:100%;min-height:0}
.muw.s1 .rw1{flex:1;min-height:0;display:flex;align-items:center;gap:10px}
.muw.s1 .rw1 svg{height:100%;width:auto;flex:none;max-height:92px}
.muw.s1 .tx b{font-size:15px}.muw.s1 .tx small{font-size:12px}
.muw:not(.big):not(.s1) .mubody{width:104px}
.muw.big{display:flex;flex-direction:column;min-height:0}.muw.big .mubody{flex:1;min-height:0;max-width:none;width:auto;display:flex;justify-content:center;gap:18px}.muw.big .mubody>div{height:100%}.muw.big .mubody svg{height:100%;width:auto}
.mdw.s .rw{grid-template-columns:1fr}.mdw.s .rw>span{display:none}.mdw.s .dots{gap:6px}.mdw.s .dots button{height:24px;border-radius:12px}
.mdw.s .now{font-size:18px;line-height:1.15}
.mdw.m{justify-content:space-between}.mdw.m .dots button{height:36px;border-radius:11px;font-size:12.5px}.mdw.m .rw{gap:10px}
.mdw.l .dots button{height:40px;border-radius:12px;font-size:13px}.mdw.l .rw{margin-top:4px}.mdw.l .wkc{flex:1;min-height:40px;max-height:84px;margin-top:10px}.mdw.l .brb{margin-top:10px}
.mdw .dots button{transition:background .18s,color .18s,transform .18s cubic-bezier(.34,1.4,.64,1)}.mdw .dots button:active{transform:scale(.92)}
.nuw.m{display:grid;grid-template-columns:42% 1fr;gap:4px 14px;grid-template-rows:auto 1fr}.nuw.m>.wl{grid-column:1/-1}.nuw.m>.lc{display:flex;flex-direction:column;justify-content:flex-end;min-width:0}.nuw.m>.rc{display:flex;flex-direction:column;justify-content:center;min-width:0}
.nuw.m .nr,.nuw.l2 .nr{grid-template-columns:1fr 54px 34px;margin-top:0;padding:4px 0}
.nuw.l2 .nr{grid-template-columns:1fr 90px 38px;padding:6px 0;font-size:13.5px}
.nuw .nr span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.wd[data-id=cyc] .wv2.lg>.art{margin:0;padding:22px 0 14px}
.wv2.lg>.art>.bigico{opacity:.5!important;width:84px!important;height:84px!important}
`;document.head.appendChild(st)})();

// Achievements: the count, then the latest, then the list
WDESC.ach=['Achievements','Personal bests, wins and finished workouts.','cup','Training'];
try{WIS.cup=`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${ACHIC}</svg>`}catch(_){}
/* a wd() layer: now a handler in src/views/widgets.js (2.0 Phase 7) */

// Recovery, small: the side that's working hardest, and the muscle to watch
/* a wd() layer: now a handler in src/views/widgets.js (2.0 Phase 7) */

// Mood: a size class so each size can lay itself out
/* a wd() layer: now a handler in src/views/widgets.js (2.0 Phase 7) */

// Nutrients, medium and large: the number, then the ones closest to done as bars
/* a wd() layer: now a handler in src/views/widgets.js (2.0 Phase 7) */

{const R=RELEASES.find(r=>r.v===APP_VER);if(R)R.items.push({i:'<rect x="4" y="4" width="7" height="7" rx="2"/><rect x="13" y="4" width="7" height="7" rx="2"/><rect x="4" y="13" width="16" height="7" rx="2"/>',h:'Tidier widgets',p:'Every widget now fits each of its three sizes, Achievements has its own widget, and Home stays still after a tap.'})}

