/* ===== v141: the large Meal prep and Goal widgets are redrawn, and Mood becomes Calm: a slow breathing orb that opens
   a short list of calming sessions (breathing, stillness, a body scan) ===== */
// Research notes for this block:
// - What reads as "expensive" in an interface is restraint: generous space, two or three colours, a clear order of
//   importance, and slow motion that answers the hand (1000logos, "What makes an app feel expensive?"; IIAD, "Why
//   some websites just feel expensive"; Design Systems Collective, "Why luxury brands understand digital better
//   than tech", all read 14/11/2026). So each widget here leads with one line, and fills the rest with something
//   useful instead of leaving a gap or adding ornament.
// - Goal: showing where you are against where you'd need to be today (a pace mark) makes progress feedback
//   actionable; feedback against a reference point is what drives goal pursuit (Locke and Latham 2002, American
//   Psychologist; Harkin et al. 2016, Psychological Bulletin, on progress monitoring. From memory).
// - Calm: five minutes a day of slow, exhale-led breathing ("cyclic sighing") improved mood and lowered breathing
//   rate more than mindfulness meditation in a month-long trial (Balban et al. 2023, Cell Reports Medicine). Slow
//   breathing near six breaths a minute raises heart-rate variability (Lehrer and Gevirtz 2014, Frontiers in
//   Psychology). Brief body-scan practice lowers stress (Kabat-Zinn's MBSR; from memory). The orb breathes at
//   about 5.5 breaths a minute so that simply watching it paces you.
// - The list asks "what do you need?" in plain words and starts in one tap; fewer, clearer choices are chosen
//   faster (Hick 1952; Nielsen Norman Group on progressive disclosure, 2006).
(function(){const st=document.createElement('style');st.textContent=`
.mpl{display:flex;flex-direction:column;height:100%;min-height:0;overflow:hidden}
.mpl .top{display:flex;align-items:flex-start;justify-content:space-between;gap:12px;margin-top:8px}
.mpl .hd1{font-size:21px;font-weight:750;line-height:1.15;letter-spacing:-.005em}
.mpl .sb1{font-size:13.5px;color:rgba(243,241,236,.7);margin-top:4px;line-height:1.35}
.mpl .rg{flex:none;width:46px;height:46px;position:relative}.mpl .rg svg{width:100%;height:100%;transform:rotate(-90deg)}
.mpl .rg b{position:absolute;inset:0;display:grid;place-items:center;font-size:12.5px;font-weight:700}
.mpl .wk7{display:grid;grid-template-columns:repeat(7,1fr);gap:4px;margin:12px 0 4px}
.mpl .wk7 div{text-align:center;font-size:11px;color:rgba(243,241,236,.5);padding:5px 0 6px;border-radius:10px;line-height:1.3}
.mpl .wk7 div b{display:block;font-size:13px;font-weight:650;color:rgba(243,241,236,.86)}
.mpl .wk7 div.td{background:rgba(255,255,255,.07)}
.mpl .wk7 div.pp{background:rgba(127,214,160,.13);color:#9FE0B8}.mpl .wk7 div.pp b{color:#C9F0D8}
.mpl .wk7 div.cv{box-shadow:inset 0 -2px 0 rgba(127,214,160,.45)}
.mpl .sec1{font-size:11.5px;font-weight:650;color:rgba(243,241,236,.5);margin:10px 0 2px}
.mpw.mpl{gap:0}.mpl .rws{margin:0;flex:none}.mpl .rw{padding:5px 0}.mpl .wl{flex:none}
.mpl .rc1{display:flex;justify-content:space-between;gap:10px;padding:6px 0;font-size:14px;border-top:1px solid rgba(255,255,255,.07)}.mpl .rc1:first-of-type{border-top:0}
.mpl .rc1 span{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.mpl .rc1 em{font-style:normal;color:rgba(243,241,236,.6);white-space:nowrap}
.gl2{display:flex;flex-direction:column;height:100%;min-height:0;overflow:hidden}
.gl2 .gnm{font-size:15px;font-weight:650;margin-top:6px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.gl2>*{flex:none}.gl2 .arc{position:relative;margin:0 auto;width:100%;max-width:232px;flex:none}
.gl2 .arc svg{display:block;width:100%;height:auto;overflow:visible}
.gl2 .arc .mid{position:absolute;left:0;right:0;bottom:6px;text-align:center;line-height:1}
.gl2 .arc .mid b{display:block;font-family:'Archivo',system-ui,sans-serif;font-stretch:72%;font-size:34px;font-weight:900;letter-spacing:-.01em}
.gl2 .arc .mid span{display:block;font-size:12.5px;color:rgba(243,241,236,.65);margin-top:6px}
.gl2 .ends{display:flex;justify-content:space-between;font-size:12px;color:rgba(243,241,236,.6);max-width:264px;width:100%;margin:2px auto 0}
.gl2 .ends b{color:#F3F1EC;font-weight:650}
.gl2 .st3{display:grid;grid-template-columns:repeat(3,1fr);margin-top:9px;border-top:1px solid rgba(255,255,255,.09);padding-top:10px}
.gl2 .st3 div{min-width:0;padding:0 8px;border-left:1px solid rgba(255,255,255,.09)}.gl2 .st3 div:first-child{border-left:0;padding-left:0}
.gl2 .st3 b{display:block;font-size:16px;font-weight:700;white-space:nowrap}.gl2 .st3 span{display:block;font-size:11.5px;color:rgba(243,241,236,.58);margin-top:2px}
.gl2 .pace{font-size:13px;line-height:1.35;color:rgba(243,241,236,.72);margin-top:8px;overflow:hidden;display:-webkit-box;-webkit-line-clamp:1;-webkit-box-orient:vertical}
.gl2 .pace b{color:#F3F1EC;font-weight:650}
.clw{display:flex;flex-direction:column;height:100%;min-height:0;position:relative;overflow:hidden;cursor:pointer}
.clw .orbw{flex:1;min-height:0;display:grid;place-items:center}
.corb{width:64px;height:64px;border-radius:50%;position:relative;flex:none;background:radial-gradient(circle at 38% 32%,rgba(255,244,232,.95),color-mix(in srgb,var(--ac,#F07A4E) 55%,#F7D9C4) 42%,color-mix(in srgb,var(--ac,#F07A4E) 30%,transparent) 68%,transparent 72%);animation:corb 10.9s ease-in-out infinite;will-change:transform}
.corb::before,.corb::after{content:'';position:absolute;inset:-14%;border-radius:50%;border:1px solid color-mix(in srgb,var(--ac,#F07A4E) 45%,transparent);opacity:.5;animation:corb2 10.9s ease-in-out infinite}
.corb::after{inset:-30%;opacity:.22;animation-delay:.5s}
@keyframes corb{0%,100%{transform:scale(.78);filter:brightness(.86)}50%{transform:scale(1);filter:brightness(1.06)}}
@keyframes corb2{0%,100%{transform:scale(.86)}50%{transform:scale(1.06)}}
.clw .ct{font-size:17px;font-weight:700;line-height:1.2}.clw .cs{font-size:13px;color:rgba(243,241,236,.68);margin-top:3px;line-height:1.35}
.clw.m{flex-direction:row;align-items:center;gap:18px}.clw.m .orbw{flex:none;width:96px}.clw.m .corb{width:60px;height:60px}.clw.m .tx{flex:1;min-width:0}
.clw.l .corb{width:112px;height:112px}.clw.l .tx{text-align:center}
.clw .qk{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:14px}
.clw .qk button{all:unset;cursor:pointer;text-align:center;padding:10px 4px;border-radius:14px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.08);font-size:13px;font-weight:650;line-height:1.2}
.clw .qk button small{display:block;font-size:11px;font-weight:500;color:rgba(243,241,236,.55);margin-top:3px}
.cls .corb{margin:6px auto 4px;width:72px;height:72px}
.cls .lead{text-align:center;font-size:14px;color:rgba(243,241,236,.7);margin:14px 0 14px}
.cls .seg4{display:grid;grid-template-columns:repeat(4,1fr);gap:4px;padding:4px;border-radius:999px;background:rgba(255,255,255,.06);margin:0 0 12px}
.cls .seg4 button{all:unset;cursor:pointer;text-align:center;font-size:13px;font-weight:650;padding:8px 0;border-radius:999px;color:rgba(243,241,236,.65);transition:background .2s,color .2s}
.cls .seg4 button.on{background:#F3F1EC;color:#141412}
.cls .opt{all:unset;cursor:pointer;display:flex;align-items:center;gap:12px;width:100%;box-sizing:border-box;padding:13px 2px;border-top:1px solid rgba(255,255,255,.08)}
.cls .opt:first-of-type{border-top:0}
.cls .opt span{flex:1;min-width:0}.cls .opt b{display:block;font-size:16px;font-weight:650}.cls .opt small{display:block;font-size:12.5px;color:rgba(243,241,236,.6);margin-top:2px;line-height:1.3}
.cls .opt svg{width:18px;height:18px;flex:none;opacity:.45}
.cls .more{all:unset;cursor:pointer;display:block;margin:10px auto 0;font-size:13px;font-weight:650;color:rgba(243,241,236,.6);padding:8px 12px}
@media(prefers-reduced-motion:reduce){.corb,.corb::before,.corb::after{animation:none}}
`;document.head.appendChild(st)})();

// ---- Meal prep, large: what's next, the week at a glance, what to do today, and what gets cooked
{const _wd=wd;wd=function(l){if(!l||l.id!=='prep'||!(l.w===2&&l.h===2))return _wd.apply(this,arguments);try{const t=today(),np=nextPrepFrom(t),Tk=mpTasks(t),left=Tk.filter(x=>!x.done),isT=np===t,P=np?prepList(np):null;
  if(!np&&!Tk.length)return _wd.apply(this,arguments);
  const head=isT?'Prep day':np?`Prep day ${whenLbl(np).toLowerCase()}`:'Nothing to batch cook',sub=P?(P.L.length?`${P.portions} portion${P.portions===1?'':'s'} to cover ${shortDay(P.days[0])} to ${shortDay(P.end)}`:`Nothing to batch cook yet for ${shortDay(P.days[0])} to ${shortDay(P.end)}`):'';
  const dn2=Tk.length-left.length,C=2*Math.PI*19,ring=Tk.length?`<div class="rg" aria-label="${dn2} of ${Tk.length} done"><svg viewBox="0 0 46 46"><circle cx="23" cy="23" r="19" fill="none" stroke="rgba(255,255,255,.1)" stroke-width="3"/><circle cx="23" cy="23" r="19" fill="none" stroke="#7FD6A0" stroke-width="3" stroke-linecap="round" stroke-dasharray="${(C*dn2/Tk.length).toFixed(1)} ${C.toFixed(1)}"/></svg><b>${dn2}/${Tk.length}</b></div>`:'';
  const cov=new Set(P?P.days:[]),wk=[...Array(7)].map((_,i)=>addDays(t,i)).map(d=>`<div class="${d===t?'td ':''}${isPrep(d)?'pp ':''}${cov.has(d)&&!isPrep(d)?'cv':''}">${new Date(d+'T12:00').toLocaleDateString('en-GB',{weekday:'short'}).slice(0,2)}<b>${+d.slice(8)}</b></div>`).join('');
  const room=Tk.length?(Tk.length>1?1:2):4,rec=P&&P.L.length?P.L.slice(0,room).map(x=>`<div class="rc1"><span>${esc(x.r.n||x.r.name||'Recipe')}</span><em>${x.n} portion${x.n===1?'':'s'}</em></div>`).join(''):'';
  return`<div class="mpw mpl">${wHead('Meal prep')}<div class="top"><div><div class="hd1">${esc(head)}</div><div class="sb1">${esc(sub)}</div></div>${ring}</div><div class="wk7">${wk}</div>
   ${Tk.length?`<div class="sec1">${left.length?`To do today${left.length>2?', '+left.length+' in all':''}`:'All done for today'}</div><div class="rws">${[...left,...Tk.filter(x=>x.done)].slice(0,2).map(x=>tRow(t,x)).join('')}</div>`:''}
   ${rec?`<div class="sec1">${isT?'Cooking today':'Cooking '+whenLbl(np).toLowerCase()}</div>${rec}`:''}</div>`}catch(_){return _wd.apply(this,arguments)}}}

// ---- Goal, large: an arc from start to target, with a mark for where you'd need to be today
{const _g=goalW;goalW=function(l){const G=S.goal2;if(!G||!(l&&l.w===2&&l.h===2)||(G.due&&G.due<=realToday())||G.type==='Custom'||G.type==='Develop')return _g.apply(this,arguments);
 try{const c=gCalc(G);if(c.now==null||!isFinite(c.start)||!isFinite(c.target))return _g.apply(this,arguments);const pct=Math.max(0,Math.min(1,c.pct||0)),t=realToday(),tot=G.sd&&G.due?Math.max(1,dn(G.due)-dn(G.sd)):0,el=tot?Math.max(0,Math.min(1,(dn(t)-dn(G.sd))/tot)):null;
  const R=132,cx=150,cy=146,pt=f=>{const a=Math.PI*(1-f);return[cx+R*Math.cos(a),cy-R*Math.sin(a)]},arc=f=>{const [x,y]=pt(f);return`M${cx-R},${cy} A${R},${R} 0 0 1 ${x.toFixed(1)},${y.toFixed(1)}`},len=Math.PI*R,[px,py]=pt(pct),pm=el!=null?pt(el):null,pm2=el!=null?(()=>{const a=Math.PI*(1-el);return[cx+(R+9)*Math.cos(a),cy-(R+9)*Math.sin(a),cx+(R-9)*Math.cos(a),cy-(R-9)*Math.sin(a)]})():null;
  const gap=Math.abs(c.target-c.now),r1x=v=>Math.round(v*10)/10,wk=c.left!=null&&c.left>0?gap/(c.left/7):null,keep=!!c.tol;
  const behind=el!=null&&!keep?el-pct:0,pace=keep?`Holding within <b>±${c.tol}${c.u}</b> of ${c.fmt(c.start)}.`:pct>=1?'<b>Target reached.</b> Set the next one when you’re ready.':el==null?esc(c.sugg||''):behind>.12?`<b>Behind the line.</b> ${esc(c.sugg||'')}`:behind<-.05?`<b>Ahead of the line.</b> ${esc(c.sugg||'')}`:`<b>On the line.</b> ${esc(c.sugg||'')}`;
  return`<div class="gl2" data-a="gopen">${wlab('flag','Goal')}<div class="gnm">${esc(G.name)}</div>
   <div class="arc"><svg viewBox="0 0 300 156" aria-hidden="true"><path d="${arc(1)}" fill="none" stroke="rgba(255,255,255,.12)" stroke-width="2" stroke-linecap="round"/><path d="${arc(Math.max(.004,pct))}" fill="none" stroke="var(--ac,#F07A4E)" stroke-width="4" stroke-linecap="round" pathLength="100" stroke-dasharray="100" class="garc"/>${pm2?`<path d="M${pm2[0].toFixed(1)},${pm2[1].toFixed(1)} L${pm2[2].toFixed(1)},${pm2[3].toFixed(1)}" stroke="rgba(243,241,236,.7)" stroke-width="1.5" stroke-linecap="round"/>`:''}<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="9" fill="var(--ac,#F07A4E)" opacity=".22"/><circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="4.5" fill="#F3F1EC"/></svg>
    <div class="mid"><b>${c.fmt(c.now)}</b><span>${keep?'now':`${Math.round(pct*100)}% of the way`}</span></div></div>
   <div class="ends"><span>Start <b>${c.fmt(c.start)}</b></span><span>${keep?'Range':'Target'} <b>${keep?'±'+c.tol+c.u:c.fmt(c.target)}</b></span></div>
   <div class="st3"><div><b>${keep?'-':r1x(gap)+c.u}</b><span>to go</span></div><div><b>${wk!=null&&!keep?r1x(wk)+c.u:'-'}</b><span>a week needed</span></div><div><b>${c.left!=null?c.left:'-'}</b><span>day${c.left===1?'':'s'} left</span></div></div>
   <div class="pace">${pace}</div></div>`}catch(_){return _g.apply(this,arguments)}}}

// ---- Calm replaces Mood: the orb breathes at about 5.5 breaths a minute; tap it for a session
NM.mood='Calm';WDESC.mood=['Calm','A slow breathing orb. Tap it for a minute of breathing, stillness or a body scan.','mood','Body'];
WIS.mood='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r="9" opacity=".5"/></svg>';
BRS.still={n:'Stillness',d:'Sit quietly and follow the slow pulse. Let thoughts come and go.',ph:[['Notice your breath',6,1],['Let it go',7,.6],['Stay with it',6,1],['Thoughts can pass',7,.6]]};
BRS.scan={n:'Body scan',d:'Move your attention slowly from head to feet, letting each part soften.',ph:[['Soften your forehead and jaw',9,.95],['Let your shoulders drop',9,.6],['Feel your chest rise and fall',9,.95],['Loosen your hands',9,.6],['Let your stomach be soft',9,.95],['Relax your hips and thighs',9,.6],['Feel your calves and feet',9,.95],['Rest in the whole body',9,.6]]};
const CALM=[['sigh','Calm down','Two breaths in, one long breath out'],['box','Focus','Even counts of four, to steady yourself'],['wind','Wind down','A slow 4-7-8 pattern before sleep'],['still','Stillness','Sit quietly and follow the pulse'],['scan','Body scan','Head to feet, letting each part soften'],['coh','Even breathing','About five and a half breaths a minute'],['power','Wake up','Fast rounds with breath holds']];
const calmWeek=()=>{let n=0;try{const L=S.brLog||[];const t=Date.now();n=L.filter(x=>t-x.t<7*864e5).reduce((a,x)=>a+(x.m||0),0)}catch(_){}return Math.round(n)};
{const _wd=wd;wd=function(l){if(!l||l.id!=='mood')return _wd.apply(this,arguments);const wkm=calmWeek(),sub=wkm?`${wkm} min this week`:'A minute is enough',lab=wlab('mood','Calm');
 if(l.w===1&&l.h===1)return`<div class="clw" data-a="bropen">${lab}<div class="orbw"><i class="corb"></i></div><div class="cs" style="text-align:center">Tap to breathe</div></div>`;
 if(l.h===1)return`<div class="clw m" data-a="bropen"><div class="orbw"><i class="corb"></i></div><div class="tx">${lab}<div class="ct" style="margin-top:6px">Take a minute</div><div class="cs">${sub}</div></div></div>`;
 return`<div class="clw l">${lab}<div class="orbw" data-a="bropen"><i class="corb"></i></div><div class="tx"><div class="ct">Take a minute</div><div class="cs">${sub}</div></div><div class="qk">${CALM.slice(0,3).map(([k,n])=>`<button data-a="brgo" data-i="${k}">${n}<small>${S.brDur||3} min</small></button>`).join('')}</div></div>`}}
// the selector: how long, then what you need. One tap starts it.
brSheet=function(){const D=S.brDur||3,all=!!brSheet.all,row=([k,n,d])=>`<button class="opt" data-a="brgo" data-i="${k}"><span><b>${n}</b><small>${d}</small></span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg></button>`;
 sheet(`<div class="cls brl"><i class="corb" style="display:block"></i><p class="lead">What do you need?</p><div class="seg4">${[1,3,5,10].map(m=>`<button class="${D===m?'on':''}" data-a="brdur" data-i="${m}">${m} min</button>`).join('')}</div>${CALM.slice(0,all?CALM.length:5).map(row).join('')}${all?'':'<button class="more" data-a="brmore">More</button>'}</div>`)};
window.addEventListener('click',e=>{const el=e.target.closest&&e.target.closest('[data-a=brmore]');if(!el)return;e.stopImmediatePropagation();e.preventDefault();brSheet.all=true;brSheet()},true);
// minutes of calm, for the widget's "this week"
{const _d=brDone;brDone=function(){try{if(BR&&BR.b){const m=BR.b.power?3:Math.max(1,Math.round((S.brDur||3)));(S.brLog=S.brLog||[]).unshift({t:Date.now(),k:BR.k,m});S.brLog=S.brLog.slice(0,60);save()}}catch(_){}return _d.apply(this,arguments)}}

{const R=RELEASES.find(r=>r.v===APP_VER);if(R){R.items.push({i:'<circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r="9" opacity=".5"/>',h:'Calm',p:'The Mood widget is now Calm: a slow breathing orb. Tap it and pick what you need, from calming down to a body scan.'});R.items.push({i:'<path d="M4 18a8 8 0 0116 0"/><circle cx="12" cy="10" r="1.6"/>',h:'Clearer Goal and Meal prep',p:'The large Goal widget shows an arc from start to target with a mark for where you’d need to be today. Meal prep shows the week, today’s jobs and what gets cooked.'})}}

