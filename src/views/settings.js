/* ===== src/views/settings.js: Settings, built in one place (2.0 Phase 7) =====
 Replaces the base sheet and the 16 blocks that each wrapped settingsSheet() to add a row (v29, v31, v32, v48, v49,
 v50, v59 ×2, v77, v82, v83, v85, v99, v108, v118, v145), the v42 and v46 sheet() wrappers for "Light on widgets",
 setGroup (v59, which re-sorted the rows into groups four times after every open) and setDress (v99, which turned
 rows into cards and switches and watched the whole page for text changes to keep the switches in step).
 Each row is now one line in SETROWS; a switch's state is read from your settings, so it's always right.
 Pinned by tests/golden area settingsx (every group, row, subtitle and switch in two situations). */
const SI={
 estopen:'<path d="M12 7c-2-2-7-1.5-7 4 0 4.5 3 8.5 5 8.5 1 0 1.2-.5 2-.5s1 .5 2 .5c2 0 5-4 5-8.5 0-5.5-5-6-7-4z"/>',
 trsheet:'<path d="M6 8v8M18 8v8M3 10v4M21 10v4M6 12h12"/>',
 dietpref:'<path d="M7 3v8a3 3 0 0 0 3 3v7"/><path d="M10 3v5M4 3v5a3 3 0 0 0 3 3"/><path d="M17 21V3c2.5 1.5 3.5 4 3.5 7s-1.5 4-3.5 4"/>',
 wutog:'<path d="M12 3c2 3 5 4.5 5 9a5 5 0 0 1-10 0c0-2 1-3.5 2-4.5.5 1.5 1.5 2.5 3 2.5-1-3 0-5 0-7z"/>',
 wkend:'<rect x="4" y="5" width="16" height="15" rx="3"/><path d="M4 10h16M9 3v4M15 3v4"/><path d="M15 14h2"/>',
 setunit:'<path d="M6 7h12l-2 13H8z"/><path d="M9 7a3 3 0 0 1 6 0"/>',
 cyset:'<circle cx="12" cy="12" r="8"/><path d="M12 4a8 8 0 0 1 0 16"/>',
 natopen:'<path d="M5 19c0-8 5-13 14-14-1 9-6 14-14 14z"/>',
 glint:'<path d="M5 19L19 5"/><path d="M8 4h3M4 8v3M16 20h3M20 16v-3"/>',
 motset:'<path d="M7 3h10v18H7z"/><path d="M4 8c-1 2-1 6 0 8M20 8c1 2 1 6 0 8"/>',
 lqset:'<path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z"/>',
 npopen:'<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.9 1.9 0 0 0 3.4 0"/>',
 tipst:'<circle cx="12" cy="11" r="7"/><path d="M12 8v3.5M12 14.5v.01M9.5 20h5"/>',
 reports:'<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
 bkup:'<path d="M12 3v12M7 10l5 5 5-5"/><path d="M5 19h14"/>',
 rspick:'<path d="M12 21V9M7 14l5-5 5 5"/><path d="M5 5h14"/>',
 impimg:'<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M8 14l3-3 5 5"/><circle cx="9" cy="9" r="1.2"/>',
 datakeep:'<path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6z"/>',
 dataput:'<path d="M4 12a8 8 0 1 0 2.3-5.7"/><path d="M4 4v4h4"/>',
 tour:'<circle cx="12" cy="12" r="9"/><path d="M10 9l5 3-5 3z"/>',
 niopen:'<rect x="5" y="5" width="14" height="14" rx="4"/><path d="M9 12h6M12 9v6"/>',
 aboutsw:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>'};
// [group, [action, title, subtitle, switch (true/false) or undefined for a plain row, shown?]]
const SETROWS=()=>{const e=S.wkEnd==null?0:+S.wkEnd,a=S.trainAt,st=pushState(),gl=(()=>{try{return GL.need?S.glint===true:S.glint!==false}catch(_){return false}})();
 const np={on:()=>{const n=NT.filter(x=>npGet()[x[0]]).length;return`On, ${n} of ${NT.length} kinds. See when each comes.`},off:()=>'Off. Tap to choose what you get.',blocked:()=>'Switched off in your phone’s settings',home:()=>'Add Swell to your Home Screen to use these',none:()=>'Not supported on this phone'}[st]||(()=>'');
 return[
 ['Your plan and goals',[
  ['estopen','Work out my food goals','Daily calories and macros'],
  ['trsheet','When you train',a?(a==='varies'?'It varies':TRB[a][0]+(S.trainT?' at '+hm12f(toMin(S.trainT)):'')):'Not set. Helps time reminders and caffeine.'],
  ['dietpref','How you eat',dietName()],
  ['wutog','Warm-up before workouts',null,!S.wuOff],
  ['wkend','Week ends on',WK7[e]],
  ['setunit','Weight units',U()==='lb'?'Pounds (lb)':'Kilograms (kg)'],
  ['cyset','Cycle tracking',null,cycOn()]]],
 ['Look and feel',[
  ['natopen','Look',S.nat&&NAT[S.nat]?NAT[S.nat].n:'Basalt'],
  // three settings (off, drifting, following tilt): a switch only while it's off, otherwise it says how it behaves
  (()=>{let t='Off';try{t=glStatus()}catch(_){t=gl?'On':'Off'}return t==='Off'?['glint','Light on widgets',null,false]:['glint','Light on widgets',t]})(),
  ['motset','Tilt the water widgets',null,S.motion==='yes',!!window.LIQUID],
  ['lqset','Liquid water and coffee widgets',null,S.liquid!==false]]],
 ['Reminders and tips',[
  ['npopen','Reminders',np()],
  ['tipst','Tips',null,!S.tipsOff]]],
 ['Your data',[
  ['reports','Reports','Your weeks and months in numbers'],
  ['bkup','Back up my data',agoTxt(S.lastBk).replace(/^./,c=>c.toUpperCase())],
  ['rspick','Restore from a backup','Bring your data back on a new phone'],
  ['impimg','Add from an image','A plan or meal a friend shared from Swell'],
  ['datakeep','Kept on this phone',KEEP?'Your phone has agreed to keep it':'Saved here. Keep a backup too'],
  ['dataput','Put back my data','From before an update',undefined,SNAPS.length>0]]],
 ['Help',[
  ['tour','Replay the guided tour','A quick walk through every screen'],
  ['niopen','Get the new icon','Add Swell to your Home Screen again',undefined,(()=>{try{return NI_STANDALONE&&NI_IOS&&S.iconV<2}catch(_){return false}})()],
  ['aboutsw','About Swell',`Version ${VERSION}${UPD.ready?', update ready':''}`]]]]};
function settingsSheet(){const keep=$('#sheet .setv')?$('#sheet .mwc').scrollTop:null;
 const row=([a,t,sub,sw,show])=>{if(show===false)return'';const isSw=typeof sw==='boolean';
  return`<button data-a="${a}"${isSw?` class="tog${sw?' on':''}" role="switch" aria-checked="${sw}"`:''}>${ico(SI[a]||'')}<span>${esc(t)}<small>${esc(isSw?(sw?'On':'Off'):sub)}</small></span>${isSw?'<i class="sw" aria-hidden="true"></i>':''}</button>`};
 const groups=SETROWS().map(([g,rows])=>{const h=rows.map(r=>{try{return row(r)}catch(_){return''}}).join('');return h?`<p class="setg">${g}</p><div class="sgrp">${h}</div>`:''}).join('');
 sheet(`<button class="sx" data-a="shx" aria-label="Close"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg></button><h2>Settings</h2><div class="setl">${groups}</div><button class="btn big" data-a="shx" style="margin-top:10px">Close</button>`);
 const m=$('#sheet .mwc');if(m){m.classList.add('setv');if(keep!=null)m.scrollTop=keep}
 // a switch's handler writes its new "On" or "Off"; the switch follows. Anything else there (Light on widgets has
 // three settings) redraws the sheet. The observer watches this list only, and goes when the sheet does.
 const L=m&&m.querySelector('.setl');if(L){let busy=false;new MutationObserver(()=>{if(busy)return;busy=true;try{let redo=false;
  L.querySelectorAll('button.tog').forEach(b=>{const v=(b.querySelector('small')||{}).textContent||'';if(v==='On'||v==='Off'){const on=v==='On';b.classList.toggle('on',on);b.setAttribute('aria-checked',on)}else redo=true});
  if(redo)setTimeout(()=>{if($('#sheet .setl')===L)settingsSheet()},0)}finally{busy=false}}).observe(L,{subtree:true,characterData:true,childList:true})}}
