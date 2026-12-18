/* ===== src/views/home.js: Home, drawn once in reading order (2.0 Phase 3). It replaces the original home() and the
   13 layers that patched or rearranged it (v29, v48, v58, v59 ×2, v77, v82, v87, v126, v130; render patches v55,
   v119, v143). What each widget shows still comes from wd() until Diet and Workout are rebuilt (Phases 4 and 5). =====
   Research:
   - Overview first, then detail: the week at the top orients, today's session is the main action, widgets follow
     (NN/g, "Progressive disclosure"; F-pattern scanning, NN/g 2006/2017). One thing per line, in the order you'd act.
   - At most one suggestion at a time (the owner's "one suggested nudge" principle): several offers together are
     ignored more and feel naggy (notification fatigue: Mehrotra et al. 2016, CHI, from memory). The most pressing one
     wins: cycle tracking (once), today's food log, moving water, then a widget idea.
   - Layout stays put: the same places in the same order every time, so nothing moves under your finger (Google, Cumulative
     Layout Shift). */
const HOME_DEF=[{id:'next',w:2,h:1},{id:'bring',w:1,h:1},{id:'macros',w:1,h:1},{id:'work',w:2,h:2},{id:'goal',w:2,h:1}];
// the one suggestion: [rank, html]; lower rank wins
function homeOffer(){const c=[];
 try{if(S.setup&&S.setup.sex==='f'&&!S.cyc?.on&&!S.cyc?.asked&&S.user)c.push([0,`<div class="card cyoffer"><h2>Track your cycle?</h2><p class="sm" style="margin:0 0 10px">See your next period, log symptoms, and get training tips that fit. Everything stays on your phone.</p><div class="row2"><button class="btn on" data-a="cyon">Turn it on</button><button class="btn" data-a="cyno">No thanks</button></div></div>`])}catch(_){}
 let n='';try{n=nudge()}catch(_){}if(n)c.push([/data-a="godiet"/.test(n)?1:1.5,n]);
 try{if(window.LIQUID&&!S.motion&&S.user&&S.lay.some(l=>l.id==='water'||l.id==='caf'))c.push([2,motCard()])}catch(_){}
 try{if(TU==null&&today()===realToday()){const k=wsugPick();if(k){const d=WDESC[k]||[NM[k]],w=WSUG[k];
  c.push([3,`<div class="wofr" role="note"><span class="ic">${WIS[d[2]]||WIS[k]||''}</span><div class="tx"><b>${w[1]}</b><span>Add the ${esc(d[0])} widget to Home?</span></div><button class="no" data-a="wsugno" data-i="${k}" aria-label="Not now">Not now</button><button class="ad" data-a="wsugadd" data-i="${k}">Add</button></div>`])}}}catch(_){}
 c.sort((a,b)=>a[0]-b[0]);return c.length?c[0][1]:''}
// a workout left part-way today
function homeResume(){if(AW||!S.awp)return'';if(S.awp.d!==realToday()){delete S.awp;save();return''}const P=S.awp,A=P.aw||{},ph=A.ph;
 const where=ph==='go'||ph==='load'||ph==='begin'?`Next: exercise ${(A.e||0)+1} of ${P.n}`:`Exercise ${(A.e||0)+1} of ${P.n}, set ${A.s||1}`;
 return`<div class="card awrc"><div style="min-width:0"><small>Workout paused</small><b>${esc(P.dn)}</b><span>${where}</span></div><div class="bts"><button class="btn on" data-a="awres">Resume</button><button class="glink" data-a="awhomeend">End workout</button></div></div>`}
// today's session: the hero in the looks, a button in the classic look; nothing when the workout widget is on Home
function homeHero(){const btn='<button class="btn big on" data-a="wsel">Start workout</button>';if(!S.nat||!NAT[S.nat])return btn;if(S.lay.some(l=>l.id==='work'))return'';if(ED)return btn;try{return wHero()}catch(_){return btn}}
// edit mode: widgets you can add, suggestions first (at most two marked)
function homeAddChips(){let h='';try{h=hidden()}catch(_){return''}
 return h.replace(/<div class="chips">((?:<button class="chip" data-a="addw" data-i="[^"]+">[^<]*<\/button>)+)<\/div>/,(m,inner)=>{const B=[...inner.matchAll(/<button class="chip" data-a="addw" data-i="([^"]+)">([^<]*)<\/button>/g)].map(x=>({id:x[1],t:x[2],s:wSug(x[1])}));
  B.sort((a,b)=>b.s-a.s);let k=0;B.forEach(x=>{if(x.s&&++k>2)x.s=false});return`<div class="chips">${B.map(x=>`<button class="chip" data-a="addw" data-i="${x.id}">${x.t}${x.s?'<span class="wsug">Suggested</span>':''}</button>`).join('')}</div>`})}
const homeWidget=l=>`<div class="card wd" data-id="${l.id}" style="grid-column:span ${l.w};grid-row:span ${l.h}"><div class="c">${wd(l)}</div><div class="hd"></div><div class="mn" data-a="rmw" data-i="${l.id}"></div></div>`;
function home(){S.lay=(S.lay||HOME_DEF).filter(l=>l.id!=='cal');const t=today(),out=[];
 out.push(cal2());
 if(!ED&&S.user&&!(S.lay||[]).some(l=>l.id==='prep')){try{if(isPrep(t))out.push(prepCard(t))}catch(_){}}
 if(!ED)out.push(homeResume());
 out.push(homeHero());
 if(ED)out.push('<button class="btn on" data-a="edone" style="position:fixed;top:calc(12px + env(safe-area-inset-top,0px));right:16px;z-index:20">Done</button>');
 else{out.push(homeOffer());try{out.push(focusBar()||'')}catch(_){}}
 out.push(`<div class="grid ${ED?'edit':''}" style="margin-top:14px">${S.lay.map(homeWidget).join('')}</div>`);
 if(ED)out.push(homeAddChips());
 out.push(`<p class="sm" style="text-align:center;margin:18px 0 8px">Hold a widget to rearrange or resize.</p><div class="pills2"><button class="btn setb" data-a="reports">${ico(RPI)}Reports</button><button class="btn setb" data-a="settings">${ico('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>')} Settings</button></div>`);
 return out.join('')}

// A simpler Home for new people, chosen from their goal at sign-up (2.0 decision, 17/12/2026): four widgets, the most
// useful first. Existing layouts are never touched. Research: fewer choices at the start are taken in faster (Hick's
// law), and a starting point tied to a person's own goal feels relevant rather than generic (personalised onboarding,
// NN/g "Onboarding tutorials vs. contextual help", from memory); more widgets are offered one at a time later.
const HOME_GOAL={
 lose:[{id:'macros',w:2,h:1},{id:'work',w:2,h:2},{id:'water',w:1,h:1},{id:'goal',w:1,h:1}],
 maintain:[{id:'work',w:2,h:2},{id:'macros',w:2,h:1},{id:'water',w:1,h:1},{id:'sleep',w:1,h:1}],
 muscle:[{id:'work',w:2,h:2},{id:'macros',w:2,h:1},{id:'musc',w:1,h:1},{id:'water',w:1,h:1}],
 gain:[{id:'work',w:2,h:2},{id:'macros',w:2,h:1},{id:'water',w:1,h:1},{id:'goal',w:1,h:1}]};
const homeForGoal=g=>(HOME_GOAL[g]||HOME_GOAL.maintain).map(l=>({...l}));
