const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
// all reading and saving goes through the store (src/store.js, 2.0 Phase 2)
const STORE=SWL.createStore((()=>{try{return localStorage}catch(_){return null}})()),KEY=SWL.KEY;
let S=STORE.load();
/* preview only (the Claude preview, not the live site or a local file): start inside the app with a demo profile */
const PREVIEW=location.protocol!=='file:'&&!/netlify\.app$|^localhost$|^127\./.test(location.hostname);
if(PREVIEW&&!S.user)S={user:'Gabriel',seenA2HS:1,tourDone:1,npAsked:1,seenVer:'2026.10.26',p:'#7f0000',s:'#000000',active:'demo',setup:{done:true,freq:4,h:180,w:80,age:25,sex:'m',act:1.55,k:2800,p:200,f:80,c:300},plans:[{id:'demo',name:'Push Pull Legs',perWeek:3,cur:0,days:[{name:'Push',ex:[{n:'Bench press',eq:'Barbell',s:3,t:'Reps',v:8},{n:'Shoulder press',eq:'Dumbbell',s:3,t:'Reps',v:10},{n:'Tricep pushdown',eq:'Cable',s:3,t:'Reps',v:12}]},{name:'Pull',ex:[{n:'Lat pulldown',eq:'Cable',s:3,t:'Reps',v:10},{n:'Barbell row',eq:'Barbell',s:3,t:'Reps',v:8},{n:'Bicep curl',eq:'Dumbbell',s:3,t:'Reps',v:12}]},{name:'Legs',ex:[{n:'Squat',eq:'Barbell',s:3,t:'Reps',v:6},{n:'Leg press',eq:'Machine',s:3,t:'Reps',v:10},{n:'Calf raise',eq:'Machine',s:3,t:'Reps',v:15}]}]}]};
Object.assign(S,{plans:S.plans||[],checks:S.checks||{},macros:S.macros||{},wins:S.wins||{},bg:S.bg||0,setup:S.setup||{}});
let WKO=6,WKL='MTWTFSS';function wkSet(){const e=S.wkEnd==null?0:+S.wkEnd,st=(e+1)%7;WKO=(7-st)%7;WKL=[0,1,2,3,4,5,6].map(k=>'SMTWTFS'[(st+k)%7]).join('')}wkSet();
const save=()=>{STORE.save(S)};
const iso=d=>new Date(d.getTime()-d.getTimezoneOffset()*6e4).toISOString().slice(0,10);
const realToday=()=>iso(new Date());let VD=null;const today=()=>VD||realToday();
const addDays=(s,n)=>{const d=new Date(s+'T12:00');d.setDate(d.getDate()+n);return iso(d)};
const BG=[['#ff7a59','#7b4dff','#00c2ff'],['#11998e','#38ef7d','#0f4c81'],['#f093fb','#f5576c','#4facfe'],['#fc4a1a','#f7b733','#8e2de2'],['#0f2027','#2c5364','#7f5af0']];
const applyBg=()=>{if(window.applyLights&&applyLights())return;const r=document.documentElement.style;r.setProperty('--g1',S.p||'#2f6bff');r.setProperty('--g2',S.s||'#4a4e69');const a=Number(S.gi??75),p=S.p||'#2f6bff',s=S.s||'#4a4e69';document.body.style.background=`radial-gradient(120% 70% at 0% 0%,color-mix(in srgb,${p} ${a}%,transparent),transparent 60%),radial-gradient(120% 70% at 100% 100%,color-mix(in srgb,${s} ${Math.min(100,a+4)}%,transparent),transparent 60%),#080b13`;document.body.style.backgroundAttachment='fixed'};
let tab='home',ob=S.seenA2HS?'who':'a2hs',st=0,D=null,X={eq:'Bar',t:'Target Reps',bar:20},gx=false;
const SZ=['k','p','f','c'];

/* ---------- plate math ---------- */
function plates(w){const o=[];let r=w;for(const p of [25,20,15,10,5,2.5,1.25]){const n=Math.floor(r/p+1e-9);if(n){o.push(n+' × '+p);r-=n*p}}return o.join(' + ')}
function load(e){const w=+e.w;if(!w)return'';
 if(e.eq==='Bar'){const bar=+e.bar||20,side=(w-bar)/2;return side<0?'Total is below the bar weight':`Load ${side}kg to each side${side?' ('+plates(side)+')':''} on a ${bar}kg bar`}
 if(e.eq==='Free Weights')return `${w/2}kg in each hand`;return e.eq==='Body Weight'?`Add ${w}kg`:`Set the machine to ${w}kg`}
const tgt=e=>e.t==='Time Under Tension'?`${e.s} × ${e.v||'?'}s`:e.t==='Rep Range'?`${e.s} × ${e.v||'?'} reps`:`${e.s} × ${e.v||'?'} reps`;

/* ---------- RAG ---------- */
const RULES={k:(v,g)=>{const d=Math.abs(v-g);return d<=100?0:d<=250?1:2},
 p:(v,g)=>v>=g?0:g-v<=25?1:2,
 f:(v,g)=>{const o=v-g;return o<=5?0:o<=15?1:2},
 c:(v,g)=>{const d=Math.abs(v-g);return d<=15?0:d<=30?1:2}};
const LBL={k:['Calories','kcal'],p:['Protein','g'],f:['Fat','g'],c:['Carbs','g']};
function ragState(){const m=S.macros[today()]||{};return SZ.map(k=>{const v=m[k],g=S.setup[k];return(v===undefined||v===''||!g)?-1:RULES[k](+v,+g)})}
function activePlan(){return S.plans.find(p=>p.id===S.active)}
function evalDay(){const p=activePlan(),t=today();if(S.wins[t])return;
 if(S.done===t&&ragState().every(x=>x===0)){S.wins[t]=1;save();boom('day')}}

/* ---------- celebrations ---------- */
function boom(kind){if(!window.confetti)return;
 if(kind==='day')confetti({particleCount:160,spread:90,origin:{y:.65}});
 if(kind==='week'){let n=0;const t=setInterval(()=>{confetti({particleCount:50,startVelocity:35,spread:360,ticks:70,origin:{x:Math.random(),y:Math.random()*.5}});if(++n>9)clearInterval(t)},260)}
 if(kind==='month'){let n=0;const t=setInterval(()=>{confetti({particleCount:220,startVelocity:55,spread:360,scalar:1.4,origin:{x:Math.random(),y:Math.random()*.7}});if(++n>7)clearInterval(t)},300)}}
function periodic(){if(!S.setup.done)return;const t=new Date(),thr=+S.setup.thr||80;
 const mon=iso(new Date(t.getFullYear(),t.getMonth(),t.getDate()-((t.getDay()+WKO)%7)));
 if(S.lastW&&S.lastW!==mon){let w=0;for(let i=0;i<7;i++)if(S.wins[addDays(S.lastW,i)])w++;if(w/7*100>=thr)setTimeout(()=>boom('week'),600)}
 S.lastW=mon;
 const ym=iso(t).slice(0,7);
 if(S.lastM&&S.lastM!==ym){const[y,m]=S.lastM.split('-').map(Number),dim=new Date(y,m,0).getDate();const w=Object.keys(S.wins).filter(k=>k.startsWith(S.lastM)).length;if(w/dim*100>=thr)setTimeout(()=>boom('month'),1200)}
 S.lastM=ym;save()}

/* ---------- views ---------- */
function onb(){
 if(!S.user){
  if(ob==='a2hs')return`<div class="card" style="margin-top:12vh"><h1>Swell</h1><p class="hero">Add this app to your Home Screen</p><p>Tap the Share icon in your browser, then choose <b>Add to Home Screen</b>. Swell saves everything on this device and works offline.</p><button class="btn big on" data-a="a2">Got it</button></div>`;
  return`<div class="card" style="margin-top:12vh"><h1>Who is using this app?</h1>${['Gabriel','Sarah','Jack Preston'].map(n=>`<button class="btn big" data-a="user" data-i="${n}">${n}</button>`).join('')}<p class="sm">This choice is permanent on this device.</p></div>`}
 const s=S.setup,steps=[
  `<h2>Your baseline</h2><p class="sm">Weight units</p><div class="chips">${['kg','lb'].map(u=>`<button class="chip ${(s.u||'kg')===u?'on':''}" data-a="unit" data-i="${u}">${u}</button>`).join('')}</div><div class="row"><label>Weight (${s.u||'kg'})<input type="number" data-b="setup.w" value="${esc(s.w)}"></label><label>Workouts per week<input type="number" min="1" max="7" data-b="setup.freq" value="${esc(s.freq)}"></label></div>`,
  `<h2>Daily macro goals</h2><div class="row"><label>Calories<input type="number" data-b="setup.k" value="${esc(s.k)}"></label><label>Protein (g)<input type="number" data-b="setup.p" value="${esc(s.p)}"></label></div><div class="row"><label>Fat (g)<input type="number" data-b="setup.f" value="${esc(s.f)}"></label><label>Carbs (g)<input type="number" data-b="setup.c" value="${esc(s.c)}"></label></div>`,
  `<h2>Reward threshold</h2><p>What percentage of days must you win to earn a weekly or monthly celebration?</p><label>Success rate (%)<input type="number" min="1" max="100" data-b="setup.thr" value="${esc(s.thr??80)}"></label><p class="sm">A winning day is all four macros green and your workout checked off.</p>`];
 return`<div class="card" style="margin-top:8vh"><small>Step ${st+1} of 3</small>${steps[st]}<button class="btn big on" data-a="st">${st<2?'Next':'Get started'}</button></div>`}

function home(){
 const p=activePlan(),t=today(),h=new Date().getHours(),g=h<12?'Good morning':h<18?'Good afternoon':'Good evening';
 let up='',list='';
 if(!p||!p.days.length){up=`<p class="hero">No plan yet</p><p>Build a workout in the Workout tab and it appears here.</p>`}
 else{const doneToday=S.done===t,idx=doneToday?p.cur:p.cur,d=p.days[idx];
  up=`<p class="hero">Coming up… ${esc(d.name)} - ${esc(d.body||'Full body')}</p><p>Don’t forget: ${esc(d.equip||'nothing special')}</p>`;
  if(doneToday)list=`<div class="card"><h2>Workout complete</h2><p class="sm">Rest up. Tomorrow starts with ${esc(d.name)}.</p></div>`;
  else{const ck=S.checks[t]=S.checks[t]||[];const all=d.ex.length&&d.ex.every((_,i)=>ck[i]);
   list=`<div class="card"><h2>Today’s workout</h2>${d.ex.map((e,i)=>`<div class="ck ${ck[i]?'done':''}" data-a="chk" data-i="${i}" role="checkbox" aria-checked="${!!ck[i]}" tabindex="0"><div class="box">${ck[i]?'✓':''}</div><div><div class="t"><b>${esc(e.n)}</b> ${tgt(e)}</div>${load(e)?`<span class="load">${esc(load(e))}</span>`:''}${e.o?`<div class="sm">${esc(e.o)}</div>`:''}</div></div>`).join('')||'<p class="sm">This day has no exercises.</p>'}${all?'<button class="btn big on" data-a="fin">Finish workout</button>':''}</div>`}}
 const m=S.macros[t]||{},rs=ragState();
 const ragCard=`<div class="card"><h2>Today’s macros</h2>${SZ.map((k,i)=>`<div class="rag"><div class="dot ${['g','a','r'][rs[i]]||''}"></div><div>${LBL[k][0]}<button class="glink" data-a="editgoal" data-i="${k}">goal ${S.setup[k]||'-'} ${LBL[k][1]}</button></div><input type="number" inputmode="decimal" placeholder="eaten" data-b="macro.${k}" data-r value="${esc(m[k])}"></div>`).join('')}<p class="sm">The Diet tab will take over detailed logging.</p></div>`;
 return`<h1>${g}, ${esc(S.user)}</h1><div class="sw">${BG.map((c,i)=>`<i data-a="bg" data-i="${i}" style="background:linear-gradient(135deg,${c[0]},${c[2]})" title="Background ${i+1}"></i>`).join('')}</div><div class="card">${up}</div>${list}${ragCard}${goalCard()}`}

function goalCard(){const g=S.goal||{},t=today();
 if(!g.set)return`<div class="card"><h2>Custom goal</h2><input placeholder="e.g. Hit 85kg" data-b="goal.text" value="${esc(g.text)}"><label>Deadline<input type="date" min="${t}" data-b="goal.due" value="${esc(g.due)}"></label><button class="btn" data-a="gset">Set goal</button></div>`;
 if(g.due<=t)return`<div class="card"><h2>${esc(g.text)}</h2><p class="hero">Did you achieve this?</p>${gx?`<p>Give yourself more time:</p><div class="row">${[['1 Week',7],['2 Weeks',14],['1 Month',30]].map(x=>`<button class="btn" data-a="ext" data-i="${x[1]}">${x[0]}</button>`).join('')}</div><label>Custom date<input type="date" min="${addDays(t,1)}" data-b="goal.cdue" value="${esc(g.cdue)}"></label><button class="btn" data-a="extc">Use custom date</button>`:`<div class="row"><button class="btn on" data-a="gy">Yes</button><button class="btn" data-a="gn">Not yet</button></div>`}</div>`;
 const n=Math.round((new Date(g.due)-new Date(t))/864e5);
 return`<div class="card"><h2>${esc(g.text)}</h2><p class="sm">${n} day${n===1?'':'s'} left (due ${esc(g.due)})</p><button class="btn" data-a="gclr">Clear goal</button></div>`}

function planner(){
 if(D)return builder();
 return`<h1>Workout plans</h1>${S.plans.map(p=>`<div class="card"><h2>${esc(p.name)}</h2><span class="pill">${p.days.length} days</span> <span class="pill">${p.perWeek} per week</span> <span class="pill">${Math.ceil(p.days.length/p.perWeek)} weeks</span>${p.days.map(d=>`<p class="sm" style="margin:6px 0 0"><b>${esc(d.name)}</b>, ${esc(d.body||'no focus set')}: ${d.ex.length} exercises</p>`).join('')}<div class="row"><button class="btn ${S.active===p.id?'on':''}" data-a="use" data-i="${p.id}">${S.active===p.id?'Active':'Make active'}</button><button class="btn" data-a="delp" data-i="${p.id}">Delete</button></div></div>`).join('')||'<div class="card"><p>No plans yet. Build your first one.</p></div>'}<button class="btn big on" data-a="newp">New plan</button>`}

function resize(){const n=Math.max(1,Math.min(14,+D.total||1));while(D.days.length<n)D.days.push({name:'Day '+(D.days.length+1),body:'',equip:'',ex:[]});D.days.length=n;D.sel=Math.min(D.sel,n-1)}
function builder(){const d=D.days[D.sel];
 const opt=(a,v)=>a.map(x=>`<option ${x===v?'selected':''}>${x}</option>`).join('');
 return`<h1>${D.eid?'Edit plan':'New plan'}</h1><div class="card"><input placeholder="e.g. Yoga" data-b="D.name" value="${esc(D.name)}"><div class="row"><label>Total days<input type="number" min="1" max="14" data-b="D.total" data-r value="${D.total}"></label><label>Days per week<input type="number" min="1" max="7" data-b="D.perWeek" data-r value="${D.perWeek}"></label></div><p class="sm">Finishes in ${Math.ceil(D.total/(D.perWeek||1))} weeks.</p></div>
 <div class="chips">${D.days.map((x,i)=>`<button class="chip ${i===D.sel?'on':''}" data-a="sel" data-i="${i}">${esc(x.name)}</button>`).join('')}</div>
 <div class="card"><label>Day name<input data-b="day.name" data-r value="${esc(d.name)}"></label><label>Body part(s) trained<input data-b="day.body" value="${esc(d.body)}"></label><label>Need to bring anything to the gym for this day?<input data-b="day.equip" placeholder="e.g. yoga mat, towel" value="${esc(d.equip)}"></label></div>
 <div class="card"><h2>Exercises</h2>${d.ex.map((e,i)=>`<div class="sr"><div class="del" data-a="delx" data-i="${i}">Delete</div><div class="in ck" data-a="xedit" data-i="${i}" style="cursor:pointer"><div><b>${esc(e.n)}</b> ${tgt(e)}<div class="sm">${esc(e.eq)}${e.o?', '+esc(e.o):''}</div>${load(e)?`<span class="load">${esc(load(e))}</span>`:''}</div></div></div>`).join('')||'<p class="sm">None yet.</p>'}</div>
 <div class="card"><h2>Add exercise</h2><input placeholder="Exercise name (required)" data-b="X.n" value="${esc(X.n)}"><div class="row"><label>Target type<select data-b="X.t" data-r>${opt(['Target Reps','Rep Range','Time Under Tension'],X.t)}</select></label><label>Sets (required)<input type="number" min="1" data-b="X.s" value="${esc(X.s)}"></label></div><div class="row"><label>${X.t==='Rep Range'?'Range (e.g. 8-12)':X.t==='Time Under Tension'?'Seconds':'Reps'}<input data-b="X.v" value="${esc(X.v)}"></label><label>Total weight (kg)<input type="number" step="0.5" data-b="X.w" data-r value="${esc(X.w)}"></label></div><label>Equipment used<select data-b="X.eq" data-r>${opt(['Bar','Free Weights','Machine','Body Weight'],X.eq)}</select></label>${X.eq==='Bar'?`<label>Bar weight (kg)<input type="number" step="0.5" data-b="X.bar" data-r value="${esc(X.bar)}"></label>`:''}${load(X)?`<span class="load">${esc(load(X))}</span>`:''}<label>Additional notes<input placeholder="e.g. Bench at height 3" data-b="X.o" value="${esc(X.o)}"></label>${X.err?`<p class="err">${X.err}</p>`:''}<button class="btn" data-a="addx2">${X.ei!=null?'Update exercise':'Add to '+esc(d.name)}</button></div>
 ${D.err?`<p class="err">${D.err}</p>`:''}<button class="btn big on" data-a="conf2">Confirm plan?</button><button class="btn big" data-a="cancel">Cancel</button>`}

const soon=()=>`<h1>${tab==='diet'?'Diet tracker':'Timer and sets'}</h1><div class="card"><p class="hero">Arriving in the next build</p><p>${tab==='diet'?'Meal logging, body metrics and label scanning.':'Set tally, stopwatch and the millisecond rest timer.'}</p></div>`;
const nav=()=>`<nav class="nav">${[['home','🏠','Home'],['diet','🥗','Diet'],['plan','🏋️','Workout'],['timer','⏱️','Timer']].map(n=>`<button class="${tab===n[0]?'on':''}" data-a="tab" data-i="${n[0]}"><span>${n[1]}</span>${n[2]}</button>`).join('')}</nav>`;

function render(){applyBg();const a=$('#app');
 if(!S.user||!S.setup.done)a.innerHTML=onb();
 else a.innerHTML=({home,diet:soon,plan:planner,timer:soon})[tab]()+nav()}

/* ---------- events ---------- */
const root=k=>({EST:()=>EST,GF:()=>GF,E:()=>E,W:()=>W,N:()=>N,M:()=>M,B:()=>(S.bm=S.bm||{})[today()]||(S.bm[today()]={}),S:()=>S,D:()=>D,X:()=>X,setup:()=>S.setup,macro:()=>S.macros[today()]||(S.macros[today()]={}),goal:()=>S.goal||(S.goal={}),day:()=>D.days[D.sel]})[k]();
function bind(el,final){const[r,k]=el.dataset.b.split('.');const o=root(r);o[k]=el.type==='number'?(el.value===''?'':+el.value):el.value;
 if(r==='D'&&k==='total'&&final)resize();
 save();if(final&&el.dataset.r!==undefined){render();if(r==='macro')evalDay()}}
document.addEventListener('input',e=>{if(e.target.dataset.b)bind(e.target,false)});
document.addEventListener('change',e=>{if(e.target.dataset.b)bind(e.target,true)});
document.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.dataset.a==='chk'){e.preventDefault();e.target.click()}});
const QUOTES=['Ooooooo, looking strong in no time','Gains incoming…','Your future biceps say thank you','Plan locked. Excuses cancelled.','Iron is calling. Pick up.'];
document.addEventListener('click',e=>{const el=e.target.closest('[data-a]');if(!el)return;const a=el.dataset.a,i=el.dataset.i,t=today();
 if(a==='a2'){S.seenA2HS=1;ob='who'}
 else if(a==='user'){S.user=i}
 else if(a==='st'){const s=S.setup;if(st<3)st++;else{s.done=true;periodic();TU=0}}
 else if(a==='tab'){tab=i;D=null}
 else if(a==='bg'){S.bg=+i}
 else if(a==='chk'){const c=S.checks[t]=S.checks[t]||[];c[+i]=!c[+i]}
 else if(a==='fin'){const p=activePlan();S.done=t;p.cur=(p.cur+1)%p.days.length;save();render();evalDay();return}
 else if(a==='gset'){const g=S.goal||{};if(g.text&&g.due)g.set=true}
 else if(a==='gy'){S.goal=null;gx=false;boom('day')}
 else if(a==='gn'){gx=true}
 else if(a==='ext'){S.goal.due=addDays(t,+i);gx=false}
 else if(a==='extc'){if(S.goal.cdue>t){S.goal.due=S.goal.cdue;gx=false}}
 else if(a==='gclr'){S.goal=null}
 else if(a==='newp'){D={name:'',total:3,perWeek:3,sel:0,days:[]};resize()}
 else if(a==='sel'){D.sel=+i}
 else if(a==='addx'){if(!X.n||!X.s){X.err='Exercise name and sets are required.'}else{X.err='';D.days[D.sel].ex.push({n:X.n,t:X.t,s:X.s,v:X.v,eq:X.eq,bar:X.bar,w:X.w,o:X.o});X={eq:X.eq,t:X.t,bar:X.bar}}}
 else if(a==='delx'){D.days[D.sel].ex.splice(+i,1)}
 else if(a==='cancel'){D=null}
 else if(a==='conf'){if(!D.name||!D.days.some(d=>d.ex.length)){D.err='Name the plan and add at least one exercise.'}else{D.err='';const plan={id:'p'+Date.now(),name:D.name,perWeek:D.perWeek||1,days:D.days,cur:0};const ov=$('#ov'),q=$('#q');ov.classList.add('on');let n=0;q.textContent=QUOTES[0];const tm=setInterval(()=>{q.textContent=QUOTES[++n%QUOTES.length]},900);
  setTimeout(()=>{clearInterval(tm);ov.classList.remove('on');S.plans.push(plan);if(!S.active)S.active=plan.id;D=null;save();render()},3600);return}}
 else if(a==='use'){S.active=i}
 else if(a==='delp'){S.plans=S.plans.filter(p=>p.id!==i);if(S.active===i)S.active=S.plans[0]?.id}
 save();render()});

/* ---------- v2: icons, widgets, colour scheme, editing ---------- */
let ED=false,CS=false,swd=0;
const ico=p=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
const IC={home:'<path d="M4 11l8-6.5 8 6.5V19a1 1 0 0 1-1 1h-4v-5h-6v5H5a1 1 0 0 1-1-1z"/>',diet:'<path d="M12 7c-2-2-7-1.5-7 4 0 4.5 3 8.5 5 8.5 1 0 1.2-.5 2-.5s1 .5 2 .5c2 0 5-4 5-8.5 0-5.5-5-6-7-4z"/><path d="M12 7c0-2 1-3.5 3-4"/>',plan:'<path d="M6.5 8v8M17.5 8v8M3.5 10v4M20.5 10v4M6.5 12h11"/>',timer:'<circle cx="12" cy="13.5" r="7"/><path d="M12 10v3.5l2.2 1.5M9.5 3h5"/>'};
const nav2=()=>`<nav class="nav">${[['home','Home'],['diet','Diet'],['plan','Workout'],['timer','Timer']].map(n=>`<button class="${tab===n[0]?'on':''}" data-a="tab" data-i="${n[0]}">${ico(IC[n[0]])}${n[1]}</button>`).join('')}</nav>`;
function render(){applyBg();const a=$('#app');if(!S.user||!S.setup.done)a.innerHTML=onb();else a.innerHTML=({home,diet:soon,plan:planner,timer:soon})[tab]()+nav2()}
const PRE=[['Batman','#2f6bff','#4a4e69'],['Neon pink','#ff2d95','#ff8fc7'],['Emerald','#10b981','#0e7490']];
const csPanel=()=>`<div class="card"><h2>Colour scheme</h2><div class="row"><label>Primary<input type="color" data-b="S.p" data-r value="${S.p||'#2f6bff'}"></label><label>Secondary<input type="color" data-b="S.s" data-r value="${S.s||'#4a4e69'}"></label></div><label style="margin-top:10px">Glow intensity<input type="range" min="0" max="100" data-b="S.gi" data-r value="${S.gi??75}"></label><div class="chips" style="padding:10px 0 0">${PRE.map((p,i)=>`<button class="chip" data-a="pre" data-i="${i}">${p[0]}</button>`).join('')}</div></div>`;
function wd0(l){const p=activePlan(),t=today(),m=S.macros[t]||{},rs=ragState(),d=p&&p.days[p.cur];
 if(l.id==='next')return d?`<small>Coming up…</small><div class="hero">${esc(d.name)} - ${esc(d.body||'Full body')}</div>`:`<div class="hero">No plan yet</div><small>Build one in the Workout tab.</small>`;
 if(l.id==='bring')return`<small>Gym bag</small><p style="margin:6px 0 0;font-weight:600">${d&&d.equip?`Don’t forget to bring ${esc(d.equip)} today.`:'Nothing to bring today.'}</p>`;
 if(l.id==='macros')return`<h2>Macros</h2>`+SZ.map((k,i)=>`<div class="rag"><div class="dot ${['g','a','r'][rs[i]]||''}"></div><span>${LBL[k][0]}</span>${l.w>1?`<input type="number" inputmode="decimal" placeholder="eaten" data-b="macro.${k}" data-r value="${esc(m[k])}">`:''}</div>`).join('');
 if(l.id==='work'){if(!d)return'<h2>Today’s workout</h2><small>No plan yet.</small>';if(S.done===t)return`<h2>Workout complete</h2><small>Rest up. Next: ${esc(d.name)}</small>`;const ck=S.checks[t]=S.checks[t]||[],all=d.ex.length&&d.ex.every((_,i)=>ck[i]);
  return`<h2>${esc(d.name)}</h2>`+d.ex.map((e,i)=>`<div class="ck ${ck[i]?'done':''}" data-a="chk" data-i="${i}" role="checkbox" aria-checked="${!!ck[i]}" tabindex="0"><div class="box">${ck[i]?'✓':''}</div><div><div class="t"><b>${esc(e.n)}</b> ${tgt(e)}</div>${load(e)?`<span class="load">${esc(load(e))}</span>`:''}</div></div>`).join('')+(all?'<button class="btn on" data-a="fin">Finish workout</button>':'')}
 return goalCard().replace('class="card"','class="c2"')}
function home(){S.lay=S.lay||[{id:'next',w:2,h:1},{id:'bring',w:1,h:1},{id:'macros',w:1,h:1},{id:'work',w:2,h:2},{id:'goal',w:2,h:1}];
 const h=new Date().getHours(),g=h<12?'Good morning':h<18?'Good afternoon':'Good evening';
 return`${ED?'<button class="btn on" data-a="edone" style="position:fixed;top:calc(12px + env(safe-area-inset-top,0px));right:16px;z-index:20">Done</button>':''}<div class="grid ${ED?'edit':''}">${S.lay.map(l=>`<div class="card wd" data-id="${l.id}" style="grid-column:span ${l.w};grid-row:span ${l.h}"><div class="c">${wd(l)}</div><div class="hd"></div><div class="mn" data-a="rmw" data-i="${l.id}"></div></div>`).join('')}</div>${ED?hidden():''}<button class="btn big" data-a="cs">Change colour scheme?</button>${CS?`<div style="margin-top:14px">${csPanel()}</div>`:''}<p class="sm" style="text-align:center">Hold a widget to rearrange or resize.</p>`}
function planner0(){if(D)return builder();
 return`<h1>Workout plans</h1><p class="sm" style="margin:-8px 2px 12px">Tap a plan to edit it. Swipe left to delete.</p>`+(S.plans.map(p=>`<div class="sr"><div class="del" data-a="delp" data-i="${p.id}">Delete</div><div class="in" data-a="editp" data-i="${p.id}"><h2>${esc(p.name)}</h2><span class="pill">${p.days.length} days</span> <span class="pill">${p.perWeek} per week</span>${p.days.map(d=>`<p class="sm" style="margin:6px 0 0"><b>${esc(d.name)}</b>, ${esc(d.body||'no focus set')}: ${d.ex.length} exercises${d.equip?`. Bring ${esc(d.equip)}.`:''}</p>`).join('')}<button class="btn ${S.active===p.id?'on':''}" data-a="use" data-i="${p.id}">${S.active===p.id?'Active':'Make active'}</button></div></div>`).join('')||'<div class="card"><p>No plans yet. Build your first one.</p></div>')+`<button class="btn big on" data-a="newp">New plan</button>`}
/* long-press, move, resize */
document.addEventListener('pointerdown',e=>{const w=e.target.closest('.wd');if(!w||tab!=='home'||!S.user)return;const L=S.lay.find(l=>l.id===w.dataset.id),x=e.clientX,y=e.clientY;
 if(!ED){const lp=setTimeout(()=>{ED=true;navigator.vibrate&&navigator.vibrate(15);render()},800),c=ev=>{if(!ev||ev.type!=='pointermove'||Math.hypot(ev.clientX-x,ev.clientY-y)>8){clearTimeout(lp);['pointermove','pointerup','pointercancel'].forEach(t=>document.removeEventListener(t,c))}};['pointermove','pointerup','pointercancel'].forEach(t=>document.addEventListener(t,c));return}
 const rz=!!e.target.closest('.hd');let on=false;if(rz)e.preventDefault();
 const m=ev=>{const dx=ev.clientX-x,dy=ev.clientY-y;
  if(rz){const nw=Math.min(2,Math.max(1,L.w+Math.round((w.classList.contains('rcol')?-dx:dx)/90))),nh=Math.min(2,Math.max(1,L.h+Math.round(dy/80)));const hh=nw===1?1:nh;if(nw!==L.w||hh!==L.h){L.w=nw;L.h=hh;save();render();return end()}return}
  if(!on&&Math.hypot(dx,dy)>6){on=true;w.classList.add('drag')}if(on)w.style.transform=`translate(${dx}px,${dy}px) scale(1.04)`};
 const end=()=>{document.removeEventListener('pointermove',m);document.removeEventListener('pointerup',u);document.removeEventListener('pointercancel',u);if(rz)document.addEventListener('pointerdown',e2=>0,{once:true})};
 const u=ev=>{end();if(!on)return;w.style.pointerEvents='none';const t=document.elementFromPoint(ev.clientX,ev.clientY)?.closest('.wd');w.style.pointerEvents='';if(t&&t!==w){const a=S.lay.indexOf(L),b=S.lay.findIndex(l=>l.id===t.dataset.id);S.lay.splice(a,1);S.lay.splice(b,0,L);save()}render()};
 document.addEventListener('pointermove',m);document.addEventListener('pointerup',u);document.addEventListener('pointercancel',u)});
/* swipe to delete */
document.addEventListener('pointerdown',e=>{const r=e.target.closest('.zz');if(!r||e.target.closest('input,button'))return;const sr=r.parentNode,x=e.clientX,y=e.clientY;let on=false;
 const m=ev=>{const dx=ev.clientX-x;if(!on&&Math.abs(dx)>8&&Math.abs(dx)>Math.abs(ev.clientY-y)){on=true;r.style.transition='none'}if(on)r.style.transform=`translateX(${Math.min(0,dx)}px)`};
 const u=ev=>{['pointermove','pointerup','pointercancel'].forEach(t=>document.removeEventListener(t,t==='pointermove'?m:u));r.style.transition='';if(!on)return;swd=Date.now();if(ev.clientX-x<-100){r.style.transform='translateX(-110%)';setTimeout(()=>sr.querySelector('.del').click(),230)}else r.style.transform=''};
 document.addEventListener('pointermove',m);document.addEventListener('pointerup',u);document.addEventListener('pointercancel',u)});
document.addEventListener('click',e=>{if(Date.now()-swd<350){e.stopPropagation();e.preventDefault()}},true);
document.addEventListener('input',e=>{if(e.target.type==='color')applyBg()});
document.addEventListener('click',e=>{const el=e.target.closest('[data-a]');if(!el)return;const a=el.dataset.a,i=el.dataset.i;
 if(a==='cs')CS=!CS;
 else if(a==='pre'){S.p=PRE[i][1];S.s=PRE[i][2]}
 else if(a==='edone')ED=false;
 else if(a==='editp'){const p=S.plans.find(q=>q.id===i);D=JSON.parse(JSON.stringify(p));D.total=D.days.length;D.sel=0;D.eid=p.id;X={eq:'Bar',t:'Target Reps',bar:20}}
 else if(a==='xedit'){X={...D.days[D.sel].ex[+i],ei:+i}}
 else if(a==='addx2'){if(X.t==='Rep Range')X.v=(X.v1&&X.v2)?X.v1+'-'+X.v2:'';if(X.t==='Until Failure')X.v='';if(!X.n||!X.s||(!X.v&&X.t!=='Until Failure')){X.err='Exercise name, sets and '+(X.t==='Time Under Tension'?'seconds':'reps')+' are all required.'}else{const ex={n:X.n,t:X.t,s:X.s,v:X.v,eq:X.eq,bar:X.bar,w:X.w,o:X.o,ro:X.ro,g:X.g,act:X.act,mode:X.mode,dist:X.dist,int:X.int,wk:X.wk,rs:X.rs,rd:X.rd,eff:X.eff,laps:X.laps,pool:X.pool},L=D.days[D.sel].ex;X.ei!=null?L[X.ei]=ex:L.push(ex);X={eq:X.eq,t:X.t,bar:X.bar}}}
 else if(a==='conf2'){if(!D.name||!D.days.some(d=>d.ex.length)){D.err='Name the plan and add at least one exercise.'}else{D.err='';const old=D.eid&&S.plans.find(p=>p.id===D.eid),plan={id:D.eid||'p'+Date.now(),name:D.name,perWeek:D.perWeek||1,days:D.days,cur:old?Math.min(old.cur,D.days.length-1):0},ov=$('#ov'),q=$('#q');ov.classList.add('on');let n=Math.floor(Math.random()*QUOTES.length);q.textContent=QUOTES[n];const tm=setInterval(()=>{q.textContent=QUOTES[++n%QUOTES.length]},30000);setTimeout(()=>{clearInterval(tm);ov.classList.remove('on');old?S.plans.splice(S.plans.indexOf(old),1,plan):S.plans.push(plan);if(!S.active)S.active=plan.id;D=null;save();render()},3600);return}}
 else return;save();render()});
/* ---------- v3: Diet, Timer, widget remove/add ---------- */
let M={},T={auto:false,r:{ms:90000,run:false,end:0},sw:{run:false,t0:0,acc:0}};
const NM={next:'Coming up',bring:'Gym bag',macros:'Macros',work:'Workout',goal:'Goal'};
const hidden=()=>{const h=Object.keys(NM).filter(k=>!S.lay.some(l=>l.id===k));return h.length?`<div class="chips">${h.map(k=>`<button class="chip" data-a="addw" data-i="${k}">+ ${NM[k]}</button>`).join('')}</div>`:''};
function render(){applyBg();const a=$('#app');if(!S.user||!S.setup.done)a.innerHTML=onb();else a.innerHTML=({home,diet,plan:planner,timer})[tab]()+nav2()}
const ZB=[['w','Weight (kg)'],['bf','Body fat %'],['smm','Skeletal muscle (kg)'],['vf','Visceral fat'],['tbw','Total body water %'],['bone','Bone mass (kg)']];
function lastBM(k){const d=Object.keys(S.bm||{}).filter(x=>x<today()&&S.bm[x][k]!==undefined&&S.bm[x][k]!=='').sort();return d.length?S.bm[d.pop()][k]:''}
function addTot(x,s){const t=today(),m=S.macros[t]=S.macros[t]||{};SZ.forEach(k=>m[k]=Math.max(0,(+m[k]||0)+s*x[k]))}
const mi=(k,l)=>`<label>${l}<input type="number" inputmode="decimal" data-b="M.${k}" value="${esc(M[k])}"></label>`;
function diet0(){const t=today(),ml=(S.meals=S.meals||{})[t]||[],m=S.macros[t]||{},rs=ragState(),b=(S.bm=S.bm||{})[t]||{};
 return`<h1>Diet</h1><div class="card"><h2>Today</h2>${SZ.map((k,i)=>`<div class="rag"><div class="dot ${['g','a','r'][rs[i]]||''}"></div><div>${LBL[k][0]}<button class="glink" data-a="editgoal" data-i="${k}">goal ${S.setup[k]||'-'} ${LBL[k][1]}</button></div><input type="number" inputmode="decimal" placeholder="0" data-b="macro.${k}" data-r value="${esc(m[k])}"></div>`).join('')}<p class="sm">Totals reset every day. Edit them to adjust by hand.</p></div>
 <div class="card"><h2>Log a meal</h2><button class="btn big scanb" data-a="scan">Scan label</button><input type="file" id="fi" accept="image/*" capture="environment" style="position:fixed;left:-9999px;top:0;opacity:0" tabindex="-1" aria-hidden="true"><input placeholder="Meal name" data-b="M.n" value="${esc(M.n)}"><div class="row">${mi('k','Calories')}${mi('p','Protein (g)')}</div><div class="row">${mi('f','Fat (g)')}${mi('c','Carbs (g)')}</div><div class="row"><button class="btn on" data-a="addm">Add meal</button><button class="chip ${M.sv?'on':''}" data-a="msv">Save for later</button></div></div>
 ${ml.length?`<div class="card logc"><h2>${today()===realToday()?'Logged today':'Logged this day'}</h2>`+ml.map((x,i)=>`<div class="sr"><div class="del" data-a="delm" data-i="${i}">Delete</div><div class="in"><b>${esc(x.n)}</b><div class="sm">${x.k} kcal, ${x.p}g protein, ${x.f}g fat, ${x.c}g carbs</div></div></div>`).join('')+`<p class="sm">Swipe left to delete.</p></div>`:''}
 ${bmCard()}`}
const bi=(z,b)=>`<label>${z[1].replace('(kg)','('+(S.setup.u||'kg')+')')}<input type="number" inputmode="decimal" step="0.1" placeholder="${esc(lastBM(z[0]))}" data-b="B.${z[0]}" value="${esc(b[z[0]])}"></label>`;
function scanFx(src){const o=document.createElement('div');o.id='sc';o.innerHTML=`<div class="scw"><img src="${src}" alt="Label"><i class="ln"></i></div><div style="margin-top:22px">${$('#ov .ringw').outerHTML}</div><div class="hero">Reading label…</div>`;document.body.appendChild(o);
 setTimeout(()=>{o.remove();const r=(a,b)=>Math.round(a+Math.random()*(b-a));M={...M,n:M.n||'Scanned item',k:r(180,500),p:r(8,32),f:r(4,20),c:r(15,60)};render()},3200)}
const fmt=ms=>{ms=Math.max(0,Math.floor(ms));return`${String(Math.floor(ms/6e4)).padStart(2,'0')}:${String(Math.floor(ms%6e4/1e3)).padStart(2,'0')}.${String(ms%1e3).padStart(3,'0')}`};
const swNow=()=>T.sw.acc+(T.sw.run?performance.now()-T.sw.t0:0);
const rLeft=()=>T.r.run?Math.max(0,T.r.end-performance.now()):(T.r.left??T.r.ms);
function timer0(){const n=(S.tal=S.tal||{})[today()]||0,r=T.r,rt=(k,l,v)=>`<label>${l}<input type="number" min="0" data-rt="${k}" value="${v}"></label>`;
 return`<h1>Timer</h1><div class="card"><h2>Sets today</h2><div class="num">${n}</div><button class="btn big on" data-a="tal">+1 set</button><div class="row"><button class="btn" data-a="talm">Minus one</button><button class="chip ${T.auto?'on':''}" data-a="auto">Auto-start rest</button></div></div>
 <div class="card"><h2>Rest timer</h2><div class="num" id="rst">${fmt(rLeft())}</div><div class="row">${rt('m','Min',Math.floor(r.ms/6e4))}${rt('s','Sec',Math.floor(r.ms%6e4/1e3))}${rt('ms','Ms',r.ms%1e3)}</div><div class="row"><button class="btn on" data-a="rgo">${r.run?ico(IC.pause):'Start rest'}</button><button class="btn" data-a="rrs">Reset</button></div></div>
 <div class="card"><h2>Stopwatch</h2><div class="num" id="swt">${fmt(swNow())}</div><div class="row"><button class="btn on" data-a="sgo">${T.sw.run?ico(IC.pause):'Start'}</button><button class="btn" data-a="srs">Reset</button></div></div>`}
(function tick(){const a=$('#swt'),b=$('#rst');if(a)a.textContent=fmt(swNow());if(b){b.textContent=fmt(rLeft());if(T.r.run&&rLeft()<=0){T.r.run=false;T.r.left=0;navigator.vibrate&&navigator.vibrate([200,100,200]);render()}}requestAnimationFrame(tick)})();
document.addEventListener('change',e=>{const el=e.target;if(el.id==='fi'&&el.files&&el.files[0]){scanFx(URL.createObjectURL(el.files[0]));el.value=''}
 if(el.dataset.rt){const q=k=>+($('[data-rt='+k+']').value)||0;T.r.ms=q('m')*6e4+q('s')*1e3+q('ms');T.r.run=false;T.r.left=undefined;render()}});
document.addEventListener('click',e=>{const el=e.target.closest('[data-a]');if(!el)return;const a=el.dataset.a,i=+el.dataset.i,t=today(),now=performance.now(),r=T.r;S.meals=S.meals||{};const ml=S.meals[t]=S.meals[t]||[];
 if(a==='scan'){$('#fi').click();return}
 else if(a==='msv')M.sv=!M.sv;
 else if(a==='addm'){if(!M.n&&!M.k)return;const x={n:M.n||'Meal',k:+M.k||0,p:+M.p||0,f:+M.f||0,c:+M.c||0};ml.push(x);addTot(x,1);if(M.sv)(S.saved=S.saved||[]).push(x);M={};save();render();evalDay();return}
 else if(a==='usem'){const x=S.saved[i];ml.push(x);addTot(x,1);save();render();evalDay();return}
 else if(a==='delm'){addTot(ml[i],-1);ml.splice(i,1)}
 else if(a==='tal'){S.tal=S.tal||{};S.tal[t]=(S.tal[t]||0)+1;if(T.auto){r.left=r.ms;r.end=now+r.ms;r.run=true}}
 else if(a==='talm'){S.tal=S.tal||{};S.tal[t]=Math.max(0,(S.tal[t]||0)-1)}
 else if(a==='auto')T.auto=!T.auto;
 else if(a==='rgo'){if(r.run){r.left=rLeft();r.run=false}else{if(!(r.left>0))r.left=r.ms;r.end=now+r.left;r.run=true}}
 else if(a==='rrs'){r.run=false;r.left=undefined}
 else if(a==='sgo'){if(T.sw.run){T.sw.acc=swNow();T.sw.run=false}else{T.sw.t0=now;T.sw.run=true}}
 else if(a==='srs'){T.sw={run:false,t0:0,acc:0}}
 else if(a==='rmw'){S.lay=S.lay.filter(l=>l.id!==el.dataset.i)}
 else if(a==='addw'){S.lay.push({id:el.dataset.i,w:1,h:1})}
 else return;save();render()});
/* ---------- v4 ---------- */
let N={},TR=null;
PRE.splice(1,0,['Purple Gyal','#c4b5fd','#6d28d9']);delete NM.cal;
Object.assign(IC,{pause:'<path d="M8 5v14M16 5v14"/>',play:'<path d="M8 5l11 7-11 7z"/>',bolt:'<path d="M13 3L5 14h6l-1 7 8-11h-6z"/>'});
const dayRag=d=>{const m=S.macros[d];if(!m)return -1;const s=SZ.map(k=>m[k]===undefined||m[k]===''||!S.setup[k]?-1:RULES[k](+m[k],+S.setup[k]));return s.includes(-1)?-1:Math.max(...s)};
const wkSt=d=>(S.fd||{})[d]?0:((S.checks[d]||[]).some(Boolean)?1:-1);
const dt=s=>s<0?'':`<i class="dd ${['g','a','r'][s]}"></i>`;
function cal(l){const k=today(),n=new Date(k+'T12:00'),y=n.getFullYear(),mo=n.getMonth(),pad=v=>String(v).padStart(2,'0'),cell=ds=>`<span class="cd ${ds===k?'now':''}">${+ds.slice(8)}<b>${dt(dayRag(ds))}${dt(wkSt(ds))}</b></span>`;
 if(l.w===1)return`<small>${n.toLocaleString('en-GB',{weekday:'long'})}</small><div class="num">${n.getDate()}</div>${dt(dayRag(k))}${dt(wkSt(k))}`;
 if(l.h===1){const mon=addDays(k,-((n.getDay()+WKO)%7));return`<small>This week</small><div class="cg" style="margin-top:8px">${[0,1,2,3,4,5,6].map(i=>`<small>${WKL[i]}</small>`).join('')}${[0,1,2,3,4,5,6].map(i=>cell(addDays(mon,i))).join('')}</div>`}
 const dim=new Date(y,mo+1,0).getDate(),off=(new Date(y,mo,1).getDay()+WKO)%7;let c='';for(let i=0;i<off;i++)c+='<span></span>';for(let d=1;d<=dim;d++)c+=cell(`${y}-${pad(mo+1)}-${pad(d)}`);
 return`<h2>${n.toLocaleString('en-GB',{month:'long',year:'numeric'})}</h2><div class="cg">${WKL.split('').map(x=>`<small>${x}</small>`).join('')}${c}</div>`}
function wd(l){return l.id==='cal'?cal(l):wd0(l)}
const hdr=()=>{const t=today(),r=realToday(),L=t===r?'Today':t===addDays(r,-1)?'Yesterday':t===addDays(r,1)?'Tomorrow':new Date(t+'T12:00').toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'short'}),mon=addDays(t,-((new Date(t+'T12:00').getDay()+WKO)%7));
 const SK=stk2(),st=SK.n;
 return`<div class="hdr"><div class="row" style="justify-content:space-between;align-items:center"><label class="tl">${L}<input type="date" data-vd value="${t}"></label><button class="stkb" data-a="stk" aria-label="${st} day streak. What counts?" style="display:flex;align-items:center;gap:4px;font-size:20px;font-weight:700;background:none;border:0;color:inherit;padding:6px 0 6px 10px">${st}${ico(IC.bolt)}</button></div><div class="wk">${[0,1,2,3,4,5,6].map(i=>{const x=addDays(mon,i);return`<button class="wd2 ${x===t?'on':''}" data-a="vd" data-i="${x}"><small>${WKL[i]}</small><span class="${S.wins[x]?'ok':showed(x)?'sh':SK.rest.has(x)?'rs':''}">${S.wins[x]?'✓':''}</span></button>`}).join('')}</div></div>`};
function render(){applyBg();const a=$('#app');if(!S.user||!S.setup.done)a.innerHTML=onb();else a.innerHTML=hdr()+({home,diet,plan:planner,timer})[tab]()+nav2()}
const mmss=ms=>`${Math.floor(ms/6e4)}:${String(Math.floor(ms%6e4/1e3)).padStart(2,'0')}`;
const trLeft=()=>TR.run?Math.max(0,TR.end-performance.now()):TR.left;
function timer(){let run='';
 if(TR)run=`<div class="card"><h2>${esc(TR.n||'Timer')}</h2><small>Set ${TR.set} of ${TR.sets}</small>${TR.ph==='rest'?`<div class="num" id="trt">${fmt(trLeft())}</div><small>Rest</small><div class="row"><button class="btn on" data-a="tpause" aria-label="Pause">${ico(TR.run?IC.pause:IC.play)}</button><button class="btn" data-a="tskip">Skip rest</button><button class="btn" data-a="tend">End</button></div>`:`<div class="num">Go</div><div class="row"><button class="btn on" data-a="tdone">Set done</button><button class="btn" data-a="tend">End</button></div>`}</div>`;
 const list=(S.timers||[]).map((t,i)=>`<div class="sr"><div class="del" data-a="delt" data-i="${i}">Delete</div><div class="in" data-a="runt" data-i="${i}" style="display:flex;align-items:center;gap:12px"><span style="width:28px;flex:none">${ico(IC.timer)}</span><div style="flex:1"><b>${esc(t.n||'Timer')}</b><div class="sm">${t.s} sets</div></div><span class="num" style="margin:0;font-size:30px">${mmss(t.r)}</span><button class="btn" style="margin:0;padding:8px 12px" data-a="edt" data-i="${i}">Edit</button></div></div>`).join('');
 const f=(k,l)=>`<label>${l}<input type="number" inputmode="numeric" min="0" data-b="N.${k}" value="${esc(N[k])}"></label>`;
 return run+timer0()+`<h2 style="margin:4px 2px 8px">Saved timers</h2>${list||'<p class="sm">None yet. Create one below.</p>'}<div class="card"><h2>${N.ei!=null?'Edit timer':'Create a new timer'}</h2><input placeholder="Name (e.g. Bench press)" data-b="N.n" value="${esc(N.n)}"><div class="row">${f('s','Sets')}${f('m','Rest min')}${f('c','Rest sec')}</div><button class="btn on" data-a="savt">Save timer</button></div>`}
function scanFx(src){const o=document.createElement('div');o.id='sc';o.innerHTML=`<div class="scw"><img src="${src}" alt="Label"><i class="ln"></i></div><div style="margin-top:22px">${$('#ov .ringw').outerHTML}</div><div class="hero">Looking for a label…</div>`;document.body.appendChild(o);
 const im=new Image();im.onload=()=>{const c=document.createElement('canvas');c.width=96;c.height=128;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0,96,128);const d=x.getImageData(0,0,96,128).data,g=i=>d[i]*.3+d[i+1]*.59+d[i+2]*.11;let e=0,n=0;for(let j=0;j<127;j++)for(let i=0;i<95;i++){const p=(j*96+i)*4;if(Math.abs(g(p)-g(p+4))>45||Math.abs(g(p)-g(p+384))>45)e++;n++}
  const ok=e/n>.07;setTimeout(()=>{if(ok){o.remove();M={...M,n:M.n||'Scanned item'};render()}else{o.innerHTML='<div class="hero">Label not found. Try again?</div><div class="row" style="justify-content:center"><button class="btn on" id="rt">Try again</button><button class="btn" id="cl">Close</button></div>';$('#rt').onclick=()=>{o.remove();$('#fi').click()};$('#cl').onclick=()=>o.remove()}},2000)};im.src=src}
(function t2(){if(TR&&TR.ph==='rest'){const b=$('#trt');if(b)b.textContent=fmt(trLeft());if(TR.run&&trLeft()<=0){TR.set++;TR.ph='work';navigator.vibrate&&navigator.vibrate([200,100,200]);render()}}requestAnimationFrame(t2)})();
document.addEventListener('pointerdown',e=>{const r=e.target.closest('.sr .in');if(!r||e.target.closest('input,button'))return;const sr=r.parentNode,x=e.clientX,y=e.clientY,b=sr.classList.contains('open')?-96:0;let on=false;
 const m=ev=>{const dx=ev.clientX-x;if(!on&&Math.abs(dx)>8&&Math.abs(dx)>Math.abs(ev.clientY-y)){on=true;r.style.transition='none'}if(on)r.style.transform=`translateX(${Math.min(0,b+dx)}px)`};
 const u=ev=>{['pointermove','pointerup','pointercancel'].forEach(t=>document.removeEventListener(t,t==='pointermove'?m:u));r.style.transition='';if(!on)return;swd=Date.now();const t=b+ev.clientX-x;if(t<-200){r.style.transform='translateX(-110%)';setTimeout(()=>sr.querySelector('.del').click(),230)}else if(t<-48){r.style.transform='translateX(-96px)';sr.classList.add('open')}else{r.style.transform='';sr.classList.remove('open')}};
 document.addEventListener('pointermove',m);document.addEventListener('pointerup',u);document.addEventListener('pointercancel',u)});
document.addEventListener('input',e=>{const el=e.target;if(el.type==='range')applyBg();if(el.dataset.b==='X.v'){const c=el.value.replace(/[^0-9-]/g,'');if(c!==el.value){el.value=c;bind(el,false)}}if(el.type==='number'){const c=el.value.replace(/[^0-9.]/g,'');if(c!==el.value)el.value=c}});
document.addEventListener('change',e=>{const el=e.target;if(el.dataset.vd!==undefined&&el.value){VD=el.value===realToday()?null:el.value;render()}});
document.addEventListener('click',e=>{const el=e.target.closest('[data-a]');if(!el)return;const a=el.dataset.a,i=+el.dataset.i,now=performance.now();
 if(a==='vd')VD=el.dataset.i===realToday()?null:el.dataset.i;
 else if(a==='unit')S.setup.u=el.dataset.i;
 else if(a==='fin'){(S.fd=S.fd||{})[today()]=1}
 else if(a==='savt'){const r=(+N.m||0)*6e4+(+N.c||0)*1e3;if(!(+N.s>0)||r<=0)return;const t={n:N.n,s:+N.s,r};S.timers=S.timers||[];N.ei!=null?S.timers[N.ei]=t:S.timers.push(t);N={}}
 else if(a==='edt'){const t=S.timers[i];N={n:t.n,s:t.s,m:Math.floor(t.r/6e4),c:Math.floor(t.r%6e4/1e3),ei:i}}
 else if(a==='delt')S.timers.splice(i,1);
 else if(a==='runt'){const t=S.timers[i];TR={n:t.n,sets:t.s,rest:t.r,set:1,ph:'work',run:false,left:0,end:0}}
 else if(a==='tdone'){if(TR.set>=TR.sets){TR=null;boom('day')}else{TR.ph='rest';TR.left=TR.rest;TR.end=now+TR.rest;TR.run=true}}
 else if(a==='tskip'){TR.set++;TR.ph='work'}
 else if(a==='tpause'){if(TR.run){TR.left=trLeft();TR.run=false}else{TR.end=now+TR.left;TR.run=true}}
 else if(a==='tend')TR=null;
 else return;save();render()});
/* ---------- v5: schedule, guided workout, live reflow ---------- */
let W={},AW=null;
const PAT={1:[0],2:[0,3],3:[0,2,4],4:[0,1,3,4],5:[0,1,2,3,4],6:[0,1,2,3,4,5],7:[0,1,2,3,4,5,6]};
function ensureSched(){const p=activePlan();if(!p)return;if(S.schP!==p.id){S.sch={};S.schP=p.id;S.schC=0}S.sch=S.sch||{};const t=realToday();
 for(let i=-7;i<42;i++){const d=addDays(t,i);if(S.sch[d]!==undefined)continue;if(d<t){S.sch[d]=null;continue}const w=(new Date(d+'T12:00').getDay()+WKO)%7;if((PAT[Math.min(7,p.perWeek||3)]||PAT[3]).includes(w)){S.sch[d]=S.schC%p.days.length;S.schC++}else S.sch[d]=null}}
function syncCur(){const p=activePlan();if(!p||!p.days.length)return;ensureSched();for(let i=0;i<35;i++){const x=addDays(today(),i);if(S.sch[x]!=null&&!(S.fd||{})[x]){p.cur=S.sch[x]%p.days.length;return}}}
function cal2(){ensureSched();const t=today(),mon=addDays(t,-((new Date(t+'T12:00').getDay()+WKO)%7)),p=activePlan(),ch=d=>`<button class="btn" style="margin:0;padding:6px 12px" data-a="wk" data-i="${d}" aria-label="${d<0?'Previous':'Next'} week">${ico(d<0?'<path d="M15 5l-7 7 7 7"/>':'<path d="M9 5l7 7-7 7"/>')}</button>`;
 return`<div class="card" style="padding:14px"><div class="row" style="justify-content:space-between;align-items:center"><h2 style="margin:0">${new Date(mon+'T12:00').toLocaleDateString('en-GB',{month:'long',year:'numeric'})}</h2><span>${ch(-7)} ${ch(7)}</span></div><div class="cw7">${[0,1,2,3,4,5,6].map(i=>{const d=addDays(mon,i),s=S.sch&&S.sch[d],w=s!=null&&p&&p.days[s%p.days.length];return`<div class="cday ${d===t?'now':''}" data-date="${d}" data-a="vd" data-i="${d}"><small>${WKL[i]}</small><b>${+d.slice(8)}</b><span>${dt(dayRag(d))}${dt(wkSt(d))}</span>${w?`<div class="chipw" data-mv="${d}">${esc(w.name.slice(0,7))}</div>`:'<div class="rest">Rest</div>'}</div>`}).join('')}</div><p class="sm" style="margin:8px 0 0">Drag a workout onto another day to move it.</p></div>`}
function wd(l){if(l.id==='work'&&S.sch&&S.sch[today()]==null)return'<h2>Rest day</h2><small>No workout planned. Use Start workout any time.</small>';return wd0(l)}
function home(){S.lay=(S.lay||[{id:'next',w:2,h:1},{id:'bring',w:1,h:1},{id:'macros',w:1,h:1},{id:'work',w:2,h:2},{id:'goal',w:2,h:1}]).filter(l=>l.id!=='cal');
 return cal2()+`<button class="btn big on" data-a="awgo">Start workout</button>${ED?'<button class="btn on" data-a="edone" style="position:fixed;top:calc(12px + env(safe-area-inset-top,0px));right:16px;z-index:20">Done</button>':''}<div class="grid ${ED?'edit':''}" style="margin-top:14px">${S.lay.map(l=>`<div class="card wd" data-id="${l.id}" style="grid-column:span ${l.w};grid-row:span ${l.h}"><div class="c">${wd(l)}</div><div class="hd"></div><div class="mn" data-a="rmw" data-i="${l.id}"></div></div>`).join('')}</div>${ED?hidden():''}<button class="btn big" data-a="cs">Change colour scheme?</button>${CS?`<div style="margin-top:14px">${csPanel()}</div>`:''}<p class="sm" style="text-align:center">Hold a widget to rearrange or resize.</p>`}
function render(){applyBg();syncCur();const a=$('#app');if(!S.user||!S.setup.done)a.innerHTML=onb();else a.innerHTML=hdr()+({home,diet,plan:planner,timer})[tab]()+nav2()}
const defK=()=>{const p=activePlan(),s=S.sch&&S.sch[today()];return p?p.id+'|'+((s!=null?s:p.cur)%p.days.length):(S.plans[0]?S.plans[0].id+'|0':'')};
function startCard(){const o=S.plans.flatMap(p=>p.days.map((d,i)=>[p.id+'|'+i,`${p.name}: ${d.name}`]));if(!o.length)return'';if(!W.k)W.k=defK();
 const[pi,di]=W.k.split('|'),pl=S.plans.find(x=>x.id===pi),d=(pl&&pl.days[+di])||{},r=d.rest||90000;
 return`<div class="card"><h2>Start workout</h2><label>Which workout and day?<select data-b="W.k" data-r>${o.map(x=>`<option value="${x[0]}" ${x[0]===W.k?'selected':''}>${esc(x[1])}</option>`).join('')}</select></label><button class="btn big on" data-a="wsel">Start workout</button><h2 style="margin-top:18px">Personalised workout timer</h2><p class="sm">Rest between sets for this day. It is saved with the workout and used every time you start it.</p><div class="row"><label>Rest min<input type="number" inputmode="numeric" data-b="W.rm" value="${Math.floor(r/6e4)}"></label><label>Rest sec<input type="number" inputmode="numeric" data-b="W.rs" value="${Math.floor(r%6e4/1e3)}"></label></div><button class="btn" data-a="awsave">Save rest times</button></div>`}
function planner(){return D?builder():startCard()+planner0()}
const awLeft=()=>AW.run?Math.max(0,AW.end-performance.now()):AW.left;
const setupText=e=>{const l=load(e);let t=e.eq==='Bar'?(l?'Load the bar. '+esc(l):'Load the bar with your working weight'):e.eq==='Free Weights'?(l?'Pick up '+esc(l):'Pick up your dumbbells'):e.eq==='Machine'?(l?esc(l):'Adjust the machine to your setting'):'Get your mat or space ready'+(l?'. '+esc(l):'');return t+(e.o?`<div class="sm" style="font-size:16px;margin-top:8px">${esc(e.o)}</div>`:'')};
function awr(){let o=$('#aw');if(!AW){o&&o.remove();return}if(!o){o=document.createElement('div');o.id='aw';document.body.appendChild(o)}
 const e=AW.d.ex[AW.e]||{},n=AW.d.ex.length,ph=AW.ph;o.className=ph;
 const hd=`<button class="btn" data-a="awx" style="position:absolute;top:calc(14px + env(safe-area-inset-top,0px));left:16px;margin:0">Exit</button>${ph==='done'?'':`<small style="position:absolute;top:calc(22px + env(safe-area-inset-top,0px))">Exercise ${AW.e+1} of ${n}</small>`}`;
 const nx=l=>`<button class="btn big on" data-a="awn">${l}</button>`;let b;
 if(ph==='go')b=`<small>Next up</small><div class="big2">Go to the ${esc(e.n)} area in your gym</div>${nx('Next')}`;
 else if(ph==='load')b=`<small>Get set up</small><div class="big2">${setupText(e)}</div>${nx('Next')}`;
 else if(ph==='begin')b=`<div class="big2">${esc(e.n)}</div><small>${tgt(e)}</small>${nx('Begin exercise')}`;
 else if(ph==='set')b=`<small>${esc(e.n)}</small><div class="pulse"></div><div class="big2">Set ${AW.s} of ${e.s}</div><small>${e.t==='Time Under Tension'?(e.v||'?')+' seconds':(e.v||'?')+' reps'}</small>${nx('Completed set '+AW.s)}`;
 else if(ph==='rest')b=`<small>Rest</small><div class="num" id="awt">${fmt(awLeft())}</div><div class="row"><button class="btn on" data-a="awp" aria-label="Pause">${ico(AW.run?IC.pause:IC.play)}</button><button class="btn" data-a="awn">Skip rest</button></div><small>Up next: set ${AW.s} of ${e.s}</small>`;
 else b=`<div class="big2">Workout complete. Brilliant work, that is another one done.</div><button class="btn big on" data-a="awx">Done</button>`;
 o.innerHTML=hd+b}
(function t3(){if(AW&&AW.ph==='rest'){const t=$('#awt');if(t)t.textContent=fmt(awLeft());if(AW.run&&awLeft()<=0){AW.ph='set';navigator.vibrate&&navigator.vibrate([200,100,200]);awr()}}requestAnimationFrame(t3)})();
function flip(g,fn,skip){const k=[...g.children].filter(c=>c!==skip),b=k.map(c=>c.getBoundingClientRect());fn();k.forEach((c,i)=>{const a=c.getBoundingClientRect(),dx=b[i].left-a.left,dy=b[i].top-a.top;if(!dx&&!dy)return;c.style.transition='none';c.style.translate=`${dx}px ${dy}px`;c.dataset.dir=Math.abs(dx)>Math.abs(dy)?(dx<0?'r':'l'):(dy<0?'d':'u');c.getBoundingClientRect();c.style.transition='translate .32s cubic-bezier(.3,1.2,.5,1)';c.style.translate='';setTimeout(()=>delete c.dataset.dir,800)})}
document.addEventListener('pointerdown',e=>{const w=e.target.closest('.wd');if(!ED||!w||tab!=='home'||e.target.closest('.hd,.mn'))return;e.stopImmediatePropagation();
 const g=w.parentNode,r0=w.getBoundingClientRect(),gx=e.clientX-r0.left,gy=e.clientY-r0.top;let on=false;
 const place=ev=>{w.style.translate='';const r=w.getBoundingClientRect();w.style.translate=`${ev.clientX-gx-r.left}px ${ev.clientY-gy-r.top}px`;w.style.scale='1.04'};
 const m=ev=>{if(!on&&Math.hypot(ev.clientX-e.clientX,ev.clientY-e.clientY)>6){on=true;w.classList.add('drag')}if(!on)return;
  let best=null,bd=1e9;[...g.children].filter(c=>c!==w).forEach(c=>{const r=c.getBoundingClientRect(),d=Math.hypot(ev.clientX-(r.left+r.width/2),ev.clientY-(r.top+r.height/2));if(d<bd){bd=d;best=c}});
  if(best){const r=best.getBoundingClientRect(),cy=r.top+r.height/2,after=ev.clientY>cy+r.height*.2||(Math.abs(ev.clientY-cy)<=r.height*.2&&ev.clientX>r.left+r.width/2),ref=after?best.nextElementSibling:best;if(ref!==w&&ref!==w.nextElementSibling&&!(after&&best.nextElementSibling===w))flip(g,()=>g.insertBefore(w,ref),w)}
  place(ev)};
 const u=()=>{document.removeEventListener('pointermove',m);document.removeEventListener('pointerup',u);document.removeEventListener('pointercancel',u);if(!on)return;S.lay=[...g.children].map(c=>S.lay.find(l=>l.id===c.dataset.id)).filter(Boolean);save();render()};
 document.addEventListener('pointermove',m);document.addEventListener('pointerup',u);document.addEventListener('pointercancel',u)},true);
document.addEventListener('pointerdown',e=>{const c=e.target.closest('.chipw');if(!c)return;const from=c.dataset.mv,x=e.clientX,y=e.clientY;let on=false;
 const dayAt=ev=>document.elementFromPoint(ev.clientX,ev.clientY)?.closest('.cday');
 const m=ev=>{const dx=ev.clientX-x,dy=ev.clientY-y;if(!on&&Math.hypot(dx,dy)>6){on=true;c.classList.add('lift')}if(on){c.style.translate=`${dx}px ${dy}px`;document.querySelectorAll('.cday').forEach(el=>el.classList.remove('cdrop'));const t=dayAt(ev);t&&t.classList.add('cdrop')}};
 const u=ev=>{['pointermove','pointerup','pointercancel'].forEach(t=>document.removeEventListener(t,t==='pointermove'?m:u));if(!on)return;swd=Date.now();c.style.pointerEvents='none';const t=dayAt(ev);c.style.pointerEvents='';if(t&&t.dataset.date!==from){const b=S.sch[t.dataset.date];S.sch[t.dataset.date]=S.sch[from];S.sch[from]=b===undefined?null:b;save()}render()};
 document.addEventListener('pointermove',m);document.addEventListener('pointerup',u);document.addEventListener('pointercancel',u)});
document.addEventListener('change',e=>{if(e.target.dataset.b==='W.k'){delete W.rm;delete W.rs}});
document.addEventListener('click',e=>{const el=e.target.closest('[data-a]');if(!el)return;const a=el.dataset.a,now=performance.now();
 if(a==='pre'&&PRE[+el.dataset.i][0]==='Purple Gyal'){S.gi=75}
 else if(a==='wk'){const v=addDays(today(),+el.dataset.i);VD=v===realToday()?null:v}
 else if(a==='awgo'){const k=W.k||defK();if(!k)return;const[pi,di]=k.split('|'),p=S.plans.find(x=>x.id===pi);if(!p||!p.days[+di]||!p.days[+di].ex.length)return;AW={p,d:p.days[+di],e:0,s:1,ph:'go',run:false,end:0,left:0};awr();return}
 else if(a==='awn'){const x=AW.d.ex[AW.e],p=AW.ph;if(p==='go')AW.ph='load';else if(p==='load')AW.ph='begin';else if(p==='begin'||p==='rest')AW.ph='set';
  else if(p==='set'||p==='tut')completeSet(now);awr();return}
 else if(a==='awp'){if(AW.run){AW.left=awLeft();AW.run=false}else{AW.end=now+AW.left;AW.run=true}awr();return}
 else if(a==='awx'){AW=null;awr()}
 else if(a==='awsave'){const[pi,di]=(W.k||defK()).split('|'),d=S.plans.find(x=>x.id===pi).days[+di],r0=d.rest||90000,m=W.rm??Math.floor(r0/6e4),s=W.rs??Math.floor(r0%6e4/1e3);d.rest=((+m||0)*6e4+(+s||0)*1e3)||90000}
 else return;save();render()});
/* ---------- v6: onboarding, presets, tour, TUT, plans ---------- */
const U=()=>S.setup.u||'kg',BAR=()=>U()==='lb'?45:20;
const USERS=['Gabriel Read','Sarah Cavaciocchi','Jack Preston','Anna Evsen','Dixen Patel','Rudi Stassen','Oscar Smith'];
let NS={v:''},CO=false,TU=(S.user&&S.setup.done&&!S.tourDone)?0:null;
PRE.length=0;PRE.push(['Batman','#7f0000','#000000'],['Purple Gyal','#3b0764','#a78bfa'],['Kitten','#1f3aa8','#7cc6ff'],['Neon pink','#ff2d95','#ff8fc7'],['Emerald','#10b981','#0e7490'],['Spider-Man','#e8101c','#1450e6']);
if(!S.p){S.p='#7f0000';S.s='#000000'}if(S.gi==null)S.gi=75;X.bar=BAR();
const nrm=s=>String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-z ]/g,'').replace(/\s+/g,' ').trim();
function lev(a,b){const m=a.length,n=b.length,d=Array.from({length:m+1},(_,i)=>[i]);for(let j=1;j<=n;j++)d[0][j]=j;for(let i=1;i<=m;i++)for(let j=1;j<=n;j++)d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(a[i-1]===b[j-1]?0:1));return d[m][n]}
function matchName(v){const x=nrm(v);if(!x)return null;let best=null,bs=9;USERS.forEach(u=>{const f=nrm(u),p=f.split(' '),s=Math.min(lev(x,f)/f.length,lev(x,p[0])/p[0].length,lev(x,p[1])/p[1].length);if(s<bs){bs=s;best=u}});return bs<=.45?{u:best,exact:x===nrm(best)}:null}
function login(u){S.user=u.split(' ')[0];S.full=u;NS={v:''}}
function onb(){
 if(!S.user){
  if(!S.seenA2HS&&!isStandalone())return a2hsCard();
  return`<div class="card" style="margin-top:12vh"><h1>Welcome to Swell</h1><p>Enter your first and last name.</p><input id="nm" autocomplete="name" autocapitalize="words" autocorrect="off" spellcheck="false" placeholder="First and last name" value="${esc(NS.v)}">${NS.sug?`<p class="hero" style="font-size:19px;margin:14px 0 4px">Don’t you mean ${esc(NS.sug)}?</p><div class="row"><button class="btn on" data-a="nyes">Yes, that’s me</button><button class="btn" data-a="nno">No</button></div>`:`${NS.err?`<p class="err">${NS.err}</p>`:''}<button class="btn big on" data-a="nok">Continue</button>`}</div>`}
 const s=S.setup,u=U(),steps=[
  `<h2>Your baseline</h2><p class="sm">Which units do you use for weight?</p><div class="chips">${[['kg','Kilograms (kg)'],['lb','Pounds (lb)']].map(x=>`<button class="chip ${u===x[0]?'on':''}" data-a="unit" data-i="${x[0]}">${x[1]}</button>`).join('')}</div><div class="row"><label>Your weight (${u})<input type="number" step="0.1" data-b="setup.w" value="${esc(s.w)}"></label><label>Workouts per week<input type="number" min="1" max="7" data-b="setup.freq" value="${esc(s.freq)}"></label></div><div id="hbox">${hField()}</div>`,
  `<h2>Daily macro goals</h2><div class="row"><label>Calories<input type="number" data-b="setup.k" value="${esc(s.k)}"></label><label>Protein (g)<input type="number" data-b="setup.p" value="${esc(s.p)}"></label></div><div class="row"><label>Fat (g)<input type="number" data-b="setup.f" value="${esc(s.f)}"></label><label>Carbs (g)<input type="number" data-b="setup.c" value="${esc(s.c)}"></label></div><button class="btn" data-a="estopen" style="margin-top:12px">Not sure? Work it out for me</button>`,
  `<h2>Reward threshold</h2><p>What percentage of days must you win to earn a weekly or monthly celebration?</p><label>Success rate (%)<input type="number" min="1" max="100" data-b="setup.thr" value="${esc(s.thr??80)}"></label><p class="sm">A winning day is all four macros green and your workout done.</p>`,
  `<h2>Pick your colours</h2><p class="sm">Choose a preset or make your own. You can change this later from Home.</p><div class="pset">${PRE.map((p,i)=>`<button class="pc ${S.p===p[1]&&S.s===p[2]?'on':''}" data-a="pre" data-i="${i}"><i style="background:linear-gradient(135deg,${p[1]},${p[2]})"></i>${p[0]}</button>`).join('')}</div><button class="btn big ${CO?'on':''}" data-a="cown" style="margin:6px 0 0">Create my own</button>${CO?`<div class="row"><label>Primary<input type="color" data-b="S.p" data-r value="${S.p}"></label><label>Secondary<input type="color" data-b="S.s" data-r value="${S.s}"></label></div><label>Glow intensity<input type="range" min="0" max="100" data-b="S.gi" data-r value="${S.gi}"></label>`:''}`];
 return`<div class="card" style="margin-top:8vh"><small>Step ${st+1} of 4</small>${steps[st]}<button class="btn big on" data-a="st">${st<3?'Next':'Get started'}</button></div>`}
function plates(w){const u=U(),P=u==='lb'?[45,35,25,10,5,2.5]:[20,15,10,5,2.5,1.25],o=[];let r=w;for(const p of P){const n=Math.floor(r/p+1e-9);if(n){o.push(n+' × '+p+u);r-=n*p}}return o.join(' + ')}
function load(e){const w=+e.w,u=U();if(!w)return'';if(e.eq==='Bar'){const bar=+e.bar||BAR(),side=(w-bar)/2;return side<0?'Total is below the bar weight':side===0?'Just the bar':`${plates(side)} on each side`}if(e.eq==='Free Weights')return`${w/2}${u} in each hand`;if(e.eq==='Body Weight')return`Add ${w}${u}`;return`Set the machine to ${w}${u}`}
const repTxt=e=>e.t==='Until Failure'?(+e.flo>0&&+e.fhi>=+e.flo?`until failure (aim ${+e.flo} to ${+e.fhi})`:'until failure'):e.t==='Custom'?(e.v||'?'):e.t==='Time Under Tension'?(+e.hn>1?`${+e.hn} holds of ${e.v||'?'} seconds`:`${e.v||'?'} second hold`):`${e.v||'?'} reps`;const tgt2=e=>`${e.s||'?'} × ${repTxt(e)}`;
const restOf=(e,d)=>+e.ro?e.ro*1000:((d&&d.rest)||90000);
function exBlock0(e){const u=U(),w=+e.w,r=[];
 if(w)r.push([e.eq==='Body Weight'?'Added weight':'Total weight',w+u]);
 if(w&&e.eq==='Bar')r.push(['To load',`${load(e)}<span class="sm" style="font-weight:400"> (${+e.bar||BAR()}${u} bar)</span>`]);
 else if(w&&e.eq==='Free Weights')r.push(['Each hand',w/2+u]);
 if(+e.ro)r.push(['Rest',mmss(e.ro*1000)]);
 return`<div class="exn">${esc(e.n)}</div><div class="ext">${tgt2(e)}</div>${r.length?`<dl class="kv">${r.map(x=>`<dt>${x[0]}</dt><dd>${x[1]}</dd>`).join('')}</dl>`:''}${e.o?`<div class="exnote">${esc(e.o)}</div>`:''}`}
function builder(){const d=D.days[D.sel],u=U(),opt=(a,v)=>a.map(x=>`<option ${x===v?'selected':''}>${x}</option>`).join('');
 const vf=X.t==='Until Failure'?'<p class="sm" style="margin:8px 0">Each set goes until you can’t do another rep.</p>':X.t==='Custom'?`<label>Target per set<input placeholder="e.g. 5 lengths or 40 metres" data-b="X.cv" value="${esc(X.cv??X.v??'')}"></label>`:X.t==='Rep Range'?`<label>Min reps<input type="number" data-b="X.v1" value="${esc(X.v1)}"></label><label>Max reps<input type="number" data-b="X.v2" value="${esc(X.v2)}"></label>`:`<label>${X.t==='Time Under Tension'?'Seconds per set':'Reps per set'}<input type="number" data-b="X.v" value="${esc(X.v)}"></label>`;
 return`<h1>${D.eid?'Edit plan':'New plan'}</h1><div class="card"><input placeholder="e.g. Yoga" data-b="D.name" value="${esc(D.name)}"><div class="row"><label>Total days<input type="number" min="1" max="14" data-b="D.total" data-r value="${D.total}"></label><label>Days per week<input type="number" min="1" max="7" data-b="D.perWeek" data-r value="${D.perWeek}"></label></div><p class="sm">Finishes in ${Math.ceil(D.total/(D.perWeek||1))} weeks.</p></div>
 <div class="chips">${D.days.map((x,i)=>`<button class="chip ${i===D.sel?'on':''}" data-a="sel" data-i="${i}">${esc(x.name)}</button>`).join('')}</div>
 <div class="card"><label>Day name<input data-b="day.name" data-r value="${esc(d.name)}"></label><label>Body part(s) trained<input data-b="day.body" value="${esc(d.body)}"></label><label>Need to bring anything to the gym for this day?<input data-b="day.equip" placeholder="e.g. yoga mat, towel" value="${esc(d.equip)}"></label></div>
 <div class="card"><h2>Exercises</h2>${exList(d.ex,(e,i)=>`<div class="sr"><div class="del" data-a="delx" data-i="${i}">Delete</div><div class="in" data-a="xedit" data-i="${i}" style="cursor:pointer">${exBlock(e)}</div></div>`)||'<p class="sm">None yet.</p>'}${d.ex.length?'<p class="sm">Tap an exercise to edit it. Swipe left to delete.</p>':''}</div>
 <div class="card"><h2>${X.ei!=null?'Edit exercise':'Add exercise'}</h2><div class="chips" style="padding:0 0 10px">${['Strength','Cardio'].map(k=>`<button class="chip ${(X.eq==='Cardio')===(k==='Cardio')?'on':''}" data-a="xk" data-i="${k}">${k}</button>`).join('')}</div><label>Exercise name<input placeholder="${X.eq==='Cardio'?'Optional, e.g. Hill walk':'e.g. Bench press'}" data-b="X.n" value="${esc(X.n)}"></label>${X.eq==='Cardio'?'':ssChip(d)}${X.eq==='Cardio'?cardioFields():`<div class="row"><label>Target type<select data-b="X.t" data-r>${opt(['Target Reps','Rep Range','Until Failure','Time Under Tension','Custom'],X.t)}</select></label><label>Sets<input type="number" min="1" data-b="X.s" value="${esc(X.s)}"></label></div><div class="row">${vf}</div>
 <label>Equipment used<select data-b="X.eq" data-r>${opt(['Bar','Free Weights','Machine','Body Weight'],X.eq)}</select></label><div class="row"><label>${X.eq==='Body Weight'?`Added weight (${u}, optional)`:`Total weight (${u})`}<input type="number" step="0.5" data-b="X.w" value="${esc(X.w)}"></label>${X.eq==='Bar'?`<label>Bar weight (${u})<input type="number" step="0.5" data-b="X.bar" value="${esc(X.bar)}"></label>`:''}</div>`}
 <div class="prev" ${X.n?'':'hidden'}>${prevX()}</div>
 ${X.eq==='Cardio'?'':`<label>Rest period override (seconds, optional)<input type="number" data-b="X.ro" placeholder="Uses the day’s rest time" value="${esc(X.ro)}"></label>`}<label>Additional notes<input placeholder="e.g. Bench at height 3" data-b="X.o" value="${esc(X.o)}"></label>${X.err?`<p class="err">${X.err}</p>`:''}<div class="row"><button class="btn on" data-a="addx2">${X.ei!=null?'Update exercise':'Add to '+esc(d.name)}</button>${X.ei!=null?'<button class="btn" data-a="xcancel">Cancel edit</button>':''}</div></div>
 ${D.err?`<p class="err">${D.err}</p>`:''}<button class="btn big on" data-a="conf2">${D.eid?'Save changes':'Confirm plan?'}</button><button class="btn big" data-a="cancel">Cancel</button>`}
function ensureSched(){const p=activePlan();if(!p||!p.days.length)return;const t=realToday(),sig=p.id+'|'+p.days.length+'|'+p.perWeek;S.sch=S.sch||{};
 if(S.schV!==sig){Object.keys(S.sch).forEach(d=>{if(d>=t)delete S.sch[d]});S.schV=sig;S.schP=p.id;S.schC=(p.cur||0)%p.days.length}
 for(let i=-7;i<42;i++){const d=addDays(t,i);if(S.sch[d]!==undefined)continue;if(d<t){S.sch[d]=null;continue}const w=(new Date(d+'T12:00').getDay()+WKO)%7;if((PAT[Math.min(7,p.perWeek||3)]||PAT[3]).includes(w)){S.sch[d]=S.schC%p.days.length;S.schC++}else S.sch[d]=null}}
function planner0(){const ps=[...S.plans].sort((a,b)=>(b.id===S.active)-(a.id===S.active));
 return`<h1>Workout plans</h1><p class="sm" style="margin:-8px 2px 12px">The tick marks your active plan, which fills your week on Home. Tap a plan to edit it, swipe left to delete.</p>`+(ps.map(p=>{const on=S.active===p.id;return`<div class="sr"><div class="del" data-a="delp" data-i="${p.id}">Delete</div><div class="in ${on?'act-on':''}" data-a="editp" data-i="${p.id}"><div class="row" style="align-items:center;justify-content:space-between;flex-wrap:nowrap"><h2 style="margin:0">${esc(p.name)}</h2><button class="act ${on?'on':''}" data-a="use" data-i="${p.id}" aria-label="${on?'Active plan':'Make this the active plan'}">${ico(on?'<circle cx="12" cy="12" r="9"/><path d="M8 12.5l2.6 2.6L16 9.5"/>':'<circle cx="12" cy="12" r="9"/>')}</button></div><span class="pill">${p.days.length} days</span> <span class="pill">${p.perWeek} per week</span>${on?' <span class="pill">Active</span>':''}${p.days.map(d=>`<p class="sm" style="margin:6px 0 0"><b>${esc(d.name)}</b>, ${esc(d.body||'no focus set')}: ${d.ex.length} exercises${d.equip?`. Bring ${esc(d.equip)}.`:''}</p>`).join('')}</div></div>`}).join('')||'<div class="card"><p>No plans yet. Build your first one.</p></div>')+`<button class="btn big on" data-a="newp">New plan</button><button class="btn big" data-a="imp">Paste a plan</button>`}
function wd(l){if(l.id==='work'){const p=activePlan(),t=today();ensureSched();const s=S.sch&&S.sch[t];
  if(!p)return'<h2>Today’s workout</h2><small>No plan yet. Build one in the Workout tab.</small>';
  if(s==null)return'<h2>Rest day</h2><small>No workout planned today. Start one any time.</small>';
  const d=p.days[s%p.days.length];if((S.fd||{})[t])return`<h2>Workout complete</h2><small>${esc(d.name)} done. Nice work.</small>`;
  if(l.w===1)return`<small>Today</small><h2>${esc(d.name)}</h2><small>${d.ex.length} exercises</small>`;
  const ck=S.checks[t]=S.checks[t]||[],all=d.ex.length&&d.ex.every((_,i)=>ck[i]);
  return`<h2>${esc(d.name)}</h2>`+d.ex.map((e,i)=>`<div class="ck ${ck[i]?'done':''}" data-a="chk" data-i="${i}" role="checkbox" aria-checked="${!!ck[i]}" tabindex="0"><div class="box">${ck[i]?'✓':''}</div><div class="t">${exBlock(e)}</div></div>`).join('')+(all?'<button class="btn on" data-a="fin">Finish workout</button>':'')}
 return wd0(l)}
function home(){S.lay=(S.lay||[{id:'next',w:2,h:1},{id:'bring',w:1,h:1},{id:'macros',w:1,h:1},{id:'work',w:2,h:2},{id:'goal',w:2,h:1}]).filter(l=>l.id!=='cal');
 return cal2()+`<button class="btn big on" data-a="awgo">Start workout</button>${ED?'<button class="btn on" data-a="edone" style="position:fixed;top:calc(12px + env(safe-area-inset-top,0px));right:16px;z-index:20">Done</button>':''}<div class="grid ${ED?'edit':''}" style="margin-top:14px">${S.lay.map(l=>`<div class="card wd" data-id="${l.id}" style="grid-column:span ${l.w};grid-row:span ${l.h}"><div class="c">${wd(l)}</div><div class="hd"></div><div class="mn" data-a="rmw" data-i="${l.id}"></div></div>`).join('')}</div>${ED?hidden():''}<button class="btn big" data-a="cs">Change colour scheme?</button>${CS?`<div style="margin-top:14px">${csPanel()}</div>`:''}<button class="btn big" data-a="tour">Replay the guided tour</button><p class="sm" style="text-align:center">Hold a widget to rearrange or resize.</p>`}
function completeSet(now){const x=AW.d.ex[AW.e],r=restOf(x,AW.d);
 if(AW.s<+x.s){AW.s++;AW.ph='rest';AW.left=r;AW.end=now+r;AW.run=true}
 else if(AW.e<AW.d.ex.length-1){AW.e++;AW.s=1;AW.ph='go'}
 else{AW.ph='done';S.fd=S.fd||{};S.fd[today()]=1;S.done=today();save();boom('day')}}
function setup2(e){const w=+e.w,u=U();let t;
 if(e.eq==='Bar')t=w?`Load the bar to ${w}${u}<div class="sm" style="font-size:17px;margin-top:10px">${load(e)} of a ${+e.bar||BAR()}${u} bar</div>`:'Load the bar with your working weight';
 else if(e.eq==='Free Weights')t=w?`Pick up ${w/2}${u} in each hand`:'Pick up your dumbbells';
 else if(e.eq==='Machine')t=w?`Set the machine to ${w}${u}`:'Adjust the machine to your setting';
 else t=`Find a clear space and grab a mat if you use one${w?`<div class="sm" style="font-size:17px;margin-top:10px">Add ${w}${u}</div>`:''}`;
 return t+(e.o?`<div class="sm" style="font-size:16px;margin-top:10px">${esc(e.o)}</div>`:'')}
function awr0(){let o=$('#aw');if(!AW){o&&o.remove();return}if(!o){o=document.createElement('div');o.id='aw';document.body.appendChild(o)}
 const e=AW.d.ex[AW.e]||{},n=AW.d.ex.length,ph=AW.ph,tut=e.t==='Time Under Tension';o.className=(ph==='set'||ph==='tut')?'set':ph;
 const hd=`<button class="btn" data-a="awx" style="position:absolute;top:calc(14px + env(safe-area-inset-top,0px));left:16px;margin:0">Exit</button>${ph==='done'?'':`<small style="position:absolute;top:calc(22px + env(safe-area-inset-top,0px))">Exercise ${AW.e+1} of ${n}</small>`}`;
 const nx=l=>`<button class="btn big on" data-a="awn">${l}</button>`;let b;
 if(ph==='go')b=`<small>Next up</small><div class="big2">Go to the ${esc(e.n)} area in your gym</div><small>Tap Next when you’re there.</small>${nx('Next')}`;
 else if(ph==='load')b=`<small>Get set up</small><div class="big2">${setup2(e)}</div>${nx('Next')}`;
 else if(ph==='begin')b=`<div class="big2">${esc(e.n)}</div><small>${tgt2(e)}, ${mmss(restOf(e,AW.d))} rest between sets</small>${nx('Begin exercise')}`;
 else if(ph==='set')b=tut?`<small>${esc(e.n)}</small><div class="pulse"></div><div class="big2">Set ${AW.s} of ${e.s}</div><small>Get into position, then start your ${e.v||'?'} second hold.</small><button class="btn big on" data-a="awtut">Start ${e.v||''}s hold</button>`:`<small>${esc(e.n)}</small><div class="pulse"></div><div class="big2">Set ${AW.s} of ${e.s}</div><small>${repTxt(e)}${e.g?', superset':''}</small>${nx('Completed set '+AW.s)}`;
 else if(ph==='tut')b=`<small>${esc(e.n)}, set ${AW.s} of ${e.s}</small><div class="num" id="awtt">${fmt(awLeft())}</div><small>Hold</small><div class="row" style="justify-content:center"><button class="btn on" data-a="awp" aria-label="Pause">${ico(AW.run?IC.pause:IC.play)}</button><button class="btn" data-a="awn">Done early</button></div>`;
 else if(ph==='rest')b=`<small>Rest</small><div class="num" id="awt">${fmt(awLeft())}</div><div class="row" style="justify-content:center"><button class="btn on" data-a="awp" aria-label="Pause">${ico(AW.run?IC.pause:IC.play)}</button><button class="btn" data-a="awn">Skip rest</button></div><small>Up next: set ${AW.s} of ${e.s}</small>`;
 else b=`<div class="big2">Workout complete. Brilliant work, that’s another one done.</div><button class="btn big on" data-a="awx">Done</button>`;
 o.innerHTML=hd+b}
(function t4(){if(AW&&AW.ph==='tut'){const b=$('#awtt');if(b)b.textContent=fmt(awLeft());if(AW.run&&awLeft()<=0){navigator.vibrate&&navigator.vibrate([200,100,200]);completeSet(performance.now());awr()}}requestAnimationFrame(t4)})();
const TOUR=[
 {t:'home',q:'.hdr',h:'Your day bar',p:'Tap any day to look back at what you hit, or ahead at what’s planned. Tap “Today” to jump to any date. The bolt counts the days in a row you’ve logged anything.'},
 {t:'home',q:'.card',h:'Your week',p:'Each day can show two dots. The first is your macros: green on target, amber close, red off. The second is your workout: green done, amber partly done. Drag a workout onto another day to move it.'},
 {t:'home',q:'[data-a=awgo]',h:'Start workout',p:'Guides you through today’s session: where to go, what to load, every set and every rest.'},
 {t:'home',q:'.grid',h:'Widgets',p:'Hold a widget until everything wiggles. Drag it to move, use the corner handle to resize, or tap the minus to remove it. Arrows show where the others will go.'},
 {t:'home',q:'[data-a=cs]',h:'Colour scheme',p:'Change your colours and glow strength any time.'},
 {t:'diet',q:'.card',h:'Today’s macros',p:'Totals build as you log meals. Type into a total to correct it by hand. The lights follow your green, amber and red rules.'},
 {t:'diet',q:'.scanb',h:'Scan label',p:'Take a photo of a nutrition label. Swell reads it on your phone and highlights anything it isn’t sure of, so you can check it.'},
 {t:'diet',q:'[data-a=msv]',h:'Save for later',p:'Turn this on before adding a meal and it becomes a one-tap button next time.'},
 {t:'diet',q:'.card',n:-1,h:'Body metrics',p:'Log your scale readings. They save for the day, and your last entry shows faintly as a guide.'},
 {t:'plan',q:'.card',h:'Start any workout',p:'Pick a plan and day, then follow the guided session. Set the rest between sets here. It’s saved with that day.'},
 {t:'plan',q:'[data-a=newp]',h:'Your plans',p:'Build a plan with as many days as you like. Tap the circle to make a plan active, and it fills your week on Home. Tap a plan to edit it, swipe left to delete.'},
 {t:'timer',q:'.card',h:'Set counter',p:'Tap +1 after each set. Turn on auto-start rest and your rest timer begins on its own.'},
 {t:'timer',q:'.card',n:1,h:'Rest timer',p:'Set minutes, seconds and milliseconds. The pause icon holds it if you get interrupted.'},
 {t:'timer',q:'[data-a=savt]',h:'Saved timers',p:'Save sets and rest as a timer, like an alarm. Tap one to run it, tap Edit to tweak, swipe left to delete.'}];
function tourShow(){let o=$('#tour');if(TU==null||!S.user||!S.setup.done){o&&o.remove();return}
 if(!o){o=document.createElement('div');o.id='tour';document.body.appendChild(o)}
 if(TU>=TOUR.length){if(tab!=='home'){tab='home';return render()}o.innerHTML=`<div class="tbk" style="background:rgba(4,6,12,.76)"></div><div class="tcard" style="top:30vh"><h2>You’re all set</h2><p>Put your plan in once and Swell does the rest. You can replay this tour from the bottom of Home.</p><button class="btn big on" data-a="tdone2">Start using Forge</button></div>`;return}
 const s=TOUR[TU];if(tab!==s.t){tab=s.t;D=null;return render()}
 const all=[...document.querySelectorAll('#app '+s.q)],el=all[(s.n||0)<0?all.length+s.n:(s.n||0)];if(!el){TU++;return tourShow()}
 el.scrollIntoView({block:'center'});const k=TU;
 requestAnimationFrame(()=>{if(TU!==k||tab!==s.t||!el.isConnected)return;const r=el.getBoundingClientRect(),pad=8,vh=innerHeight,top=Math.max(4,r.top-pad),h=Math.min(r.bottom+pad,vh-4)-top,below=r.top+r.height/2<vh/2;
  o.innerHTML=`<div class="tbk"></div><div class="tring" style="left:${r.left-pad}px;top:${top}px;width:${r.width+pad*2}px;height:${h}px"></div><div class="tcard" style="${below?`top:${Math.min(top+h+14,vh-250)}px`:`bottom:${Math.min(vh-top+14,vh-250)}px`}"><small>${TU+1} of ${TOUR.length}</small><h2>${s.h}</h2><p>${s.p}</p><div class="row"><button class="btn" data-a="tback" ${TU?'':'disabled'}>Back</button><button class="btn on" data-a="tnext">${TU===TOUR.length-1?'Finish':'Next'}</button><button class="btn" data-a="tskip2" style="margin-left:auto">Skip tour</button></div></div>`})}
function render(){applyBg();syncCur();const a=$('#app');if(!S.user||!S.setup.done)a.innerHTML=onb();else a.innerHTML=hdr2()+({home,diet,plan:planner,timer})[tab]()+nav2();
 a.querySelectorAll('input[type=number]').forEach(i=>{const k=i.dataset.b||'',int=i.dataset.rt||/^(X\.(s|v|v1|v2|ro)|N\.(s|m|c)|W\.(rm|rs)|D\.(total|perWeek)|setup\.(freq|thr|k))$/.test(k);i.setAttribute('inputmode',int?'numeric':'decimal');if(int)i.setAttribute('pattern','[0-9]*')});
 tourShow()}
addEventListener('resize',()=>{if(TU!=null)tourShow()});
document.addEventListener('gesturestart',e=>e.preventDefault());
// pinch zoom is blocked by touch-action in CSS (v105), so nothing here holds up scrolling
let lastT=0;document.addEventListener('touchend',e=>{const n=Date.now();if(n-lastT<300&&!e.target.closest('input,select,textarea'))e.preventDefault();lastT=n},{passive:false});
document.addEventListener('keydown',e=>{if(e.target.id==='nm'&&e.key==='Enter'){e.preventDefault();const b=$('[data-a=nok]');b&&b.click()}});
document.addEventListener('input',e=>{if(e.target.id==='nm')NS.v=e.target.value;if((e.target.dataset.b||'').startsWith('X.')){const pv=$('.prev');if(pv){pv.hidden=!X.n;pv.innerHTML=prevX()}}});
function prevX(){return exBlock({...X,v:X.t==='Rep Range'?((X.v1||'?')+'-'+(X.v2||'?')):X.v})}
document.addEventListener('click',e=>{const el=e.target.closest('[data-a]');if(!el)return;const a=el.dataset.a,now=performance.now();
 if(a==='nok'){NS.v=($('#nm')||{}).value||'';if(!nrm(NS.v)){NS.err='Enter your first and last name.'}else{const m=matchName(NS.v);if(!m)NS.err='That name isn’t set up on Swell. Check the spelling and try again.';else if(m.exact)login(m.u);else{NS.sug=m.u;NS.err=''}}}
 else if(a==='nyes')login(NS.sug);
 else if(a==='nno'){NS.sug=null;NS.err='No problem. Type your first and last name again.'}
 else if(a==='cown')CO=!CO;
 else if(a==='unit'){X.bar=BAR()}
 else if(a==='newp'||a==='editp'){X.bar=BAR()}
 else if(a==='xedit'){if(X.t==='Rep Range'){const q=String(X.v||'').split('-');X.v1=q[0];X.v2=q[1]}}
 else if(a==='xcancel'){X={eq:X.eq,t:X.t,bar:X.bar}}
 else if(a==='awtut'){const x=AW.d.ex[AW.e];AW.ph='tut';AW.left=(+x.v||30)*1000;AW.end=now+AW.left;AW.run=true;awr();return}
 else if(a==='tnext')TU++;
 else if(a==='tback')TU=Math.max(0,TU-1);
 else if(a==='tskip2'||a==='tdone2'){TU=null;S.tourDone=1;tab='home';scrollTo(0,0)}
 else if(a==='tour'){TU=0;tab='home';scrollTo(0,0)}
 else return;save();render()});
/* ---------- v7: figure loader, week clarity, start modal, eating schedule, interactive tour ---------- */
let E={},MW=false,TB=null,TEL=null;
(()=>{const o=$('#ov .arm');if(!o)return;const k='calcMode="spline" keyTimes="0;.45;.75;1" keySplines=".4 0 .2 1;0 0 1 1;.4 0 .2 1" dur="1.8s" repeatCount="indefinite"',A0='M29 39 C23 42 21 49 23 55 C24 58 27 61 32 63 C37 66 41 67.5 45 67 C48 66 48.5 62 46 61 C42 60 37.5 58 35 55 C33 52 33.5 47 34.5 43 Z',A1='M29 39 C21 41.5 16.5 49 19.5 55.5 C21 59 25 62 31 64 C36 66.5 41 68 45 67 C48 66 48.5 62 46 61 C41.5 60 36.5 57.5 34 54.5 C32 51 32.5 46 34 42.5 Z',V0='M26.5 46 C27 49.5 28.5 52 30.5 54',V1='M23 46 C23.5 50 25 53 28 55.5';
 o.outerHTML=`<svg class="arm" viewBox="0 0 100 100" aria-hidden="true"><defs><linearGradient id="fg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".34"/><stop offset="1" stop-color="#fff" stop-opacity=".07"/></linearGradient><g id="fArm"><path fill="url(#fg)" stroke="#fff" stroke-width="1.8" stroke-linejoin="round" d="M38 31 C32 29.5 26.5 32 25 37.5 C25.5 41 29.5 42.5 33 40.5 C35.5 38 37 34.5 38 31 Z"/><path fill="url(#fg)" stroke="#fff" stroke-width="1.8" stroke-linejoin="round" d="${A0}"><animate attributeName="d" ${k} values="${A0};${A1};${A1};${A0}"/></path><path fill="none" stroke="#fff" stroke-width="1.3" stroke-linecap="round" stroke-dasharray="14" stroke-dashoffset="14" d="${V0}"><animate attributeName="d" ${k} values="${V0};${V1};${V1};${V0}"/><animate attributeName="stroke-dashoffset" ${k} values="14;0;0;14"/></path><circle cx="45.6" cy="64.2" r="3.1" fill="url(#fg)" stroke="#fff" stroke-width="1.5"/></g></defs><path fill="url(#fg)" stroke="#fff" stroke-width="1.8" stroke-linejoin="round" d="M37 32 C42 29 46 28 50 28 C54 28 58 29 63 32 C68 34 70 38 68 44 C65 53 61 63 59 76 L41 76 C39 63 35 53 32 44 C30 38 32 34 37 32 Z"/><path d="M38 41 C42 46 48 46 50 44 C52 46 58 46 62 41" fill="none" stroke="#fff" stroke-width="1.2" stroke-linecap="round" opacity=".75"/><path d="M50 47 L50 70 M45 55 L55 55 M45.5 62 L54.5 62" fill="none" stroke="#fff" stroke-width="1" stroke-linecap="round" opacity=".45"/><use href="#fArm"/><use href="#fArm" transform="translate(100 0) scale(-1 1)"/><circle cx="50" cy="19.5" r="7.5" fill="url(#fg)" stroke="#fff" stroke-width="1.8"/></svg>`})();
const wkSt2=(d,s)=>(S.fd||{})[d]?0:((S.checks[d]||[]).some(Boolean)?1:((s!=null&&d<realToday())?2:-1));
const cls=v=>['g','a','r'][v];
function cal2(){ensureSched();const t=today(),mon=addDays(t,-((new Date(t+'T12:00').getDay()+WKO)%7)),p=activePlan(),ch=d=>`<button class="btn" style="margin:0;padding:6px 12px" data-a="wk" data-i="${d}" aria-label="${d<0?'Previous':'Next'} week">${ico(d<0?'<path d="M15 5l-7 7 7 7"/>':'<path d="M9 5l7 7-7 7"/>')}</button>`;
 return`<div class="card cal" style="padding:14px"><div class="row" style="justify-content:space-between;align-items:center"><h2 style="margin:0">${new Date(mon+'T12:00').toLocaleDateString('en-GB',{month:'long',year:'numeric'})}</h2><span style="display:flex;gap:6px;align-items:center">${today()!==realToday()?`<button class="btn on" style="margin:0;padding:6px 12px;font-size:14px" data-a="vd" data-i="${realToday()}">Today</button>`:''}${ch(-7)}${ch(7)}</span></div><div class="cw7">${[0,1,2,3,4,5,6].map(i=>{const d=addDays(mon,i),s=S.sch&&S.sch[d],w=s!=null&&p&&p.days[s%p.days.length],dr=dayRag(d),wr=w?wkSt2(d,s):((S.fd||{})[d]?0:-1);return`<div class="cday ${d===t?'now':''}" data-date="${d}" data-a="vd" data-i="${d}"><small>${WKL[i]}</small><b>${+d.slice(8)}</b>${w?`<div class="chipw" data-mv="${d}">${esc(w.name)}</div>`:'<div class="rest">Rest</div>'}<span class="dts">${dr>=0?`<i class="dd ${cls(dr)}"></i>`:''}${wr>=0?`<i class="ds ${cls(wr)}"></i>`:''}</span></div>`}).join('')}</div><p class="sm" style="margin:8px 0 0">Circle: diet. Square: workout. Hold and drag a workout onto another day to move it.</p></div>`}
function wd7(l){if(l.id==='work'){const t=today();let p=activePlan(),d=null;ensureSched();
  if(S.solo&&S.solo.d===t){const q=S.solo.k.split('|'),pp=S.plans.find(x=>x.id===q[0]);if(pp&&pp.days[+q[1]]){p=pp;d=pp.days[+q[1]]}}
  if(!d){if(!p)return'<h2>Today’s workout</h2><small>No plan yet. Build one in the Workout tab.</small>';const s=S.sch&&S.sch[t];if(s==null)return'<h2>Rest day</h2><small>No workout planned today. Start one any time.</small>';d=p.days[s%p.days.length]}
  if((S.fd||{})[t])return`<h2>Workout complete</h2><small>${esc(d.name)} done. Nice work.</small>`;
  if(l.w===1)return`<small>Today</small><h2>${esc(d.name)}</h2><small>${d.ex.length} exercises</small>`;
  const ck=S.checks[t]=S.checks[t]||[],all=d.ex.length&&d.ex.every((_,i)=>ck[i]);
  return`<h2>${esc(d.name)}</h2>`+exList(d.ex,(e,i)=>`<div class="ck ${ck[i]?'done':''}" data-a="chk" data-i="${i}" role="checkbox" aria-checked="${!!ck[i]}" tabindex="0"><div class="box">${ck[i]?'✓':''}</div><div class="t">${exBlock(e)}</div></div>`)+(all?'<button class="btn on" data-a="fin">Finish workout</button>':'')}
 return wd0(l)}
const bnr=(h,p,l,a)=>`<div class="card nud"><div><b>${h}</b><div class="sm">${p}</div></div><button class="btn on" data-a="${a}">${l}</button></div>`;
function nudge(){const n=new Date(),hm=String(n.getHours()).padStart(2,'0')+':'+String(n.getMinutes()).padStart(2,'0'),t=realToday();if(today()!==t)return'';
 if(hm>=(S.eodT||'21:00')&&dayRag(t)<0)return bnr('Log today’s food','Add what you’ve eaten so today’s totals are right.','Go to Diet','godiet');
 const past=(S.eat||[]).filter(x=>x.t<=hm).sort((a,b)=>a.t<b.t?-1:1),logged=((S.meals||{})[t]||[]).length;
 if(past.length>logged){const x=past[past.length-1];return bnr(`Time for ${esc(x.n)}`,`Scheduled for ${x.t}.`,'Log it','godiet')}return''}
function home(){S.lay=(S.lay||[{id:'next',w:2,h:1},{id:'bring',w:1,h:1},{id:'macros',w:1,h:1},{id:'work',w:2,h:2},{id:'goal',w:2,h:1}]).filter(l=>l.id!=='cal');
 return nudge()+cal2()+`<button class="btn big on" data-a="wsel">Start workout</button>${ED?'<button class="btn on" data-a="edone" style="position:fixed;top:calc(12px + env(safe-area-inset-top,0px));right:16px;z-index:20">Done</button>':''}<div class="grid ${ED?'edit':''}" style="margin-top:14px">${S.lay.map(l=>`<div class="card wd" data-id="${l.id}" style="grid-column:span ${l.w};grid-row:span ${l.h}"><div class="c">${wd(l)}</div><div class="hd"></div><div class="mn" data-a="rmw" data-i="${l.id}"></div></div>`).join('')}</div>${ED?hidden():''}<p class="sm" style="text-align:center;margin:18px 0 8px">Hold a widget to rearrange or resize.</p><div style="display:flex;justify-content:center"><button class="btn setb" data-a="settings">${ico('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>')} Settings</button></div>`}
function mwr(){let o=$('#mw');if(!MW){o&&o.remove();return}if(!o){o=document.createElement('div');o.id='mw';document.body.appendChild(o)}
 const op=S.plans.flatMap(p=>p.days.map((d,i)=>[p.id+'|'+i,`${p.name}: ${d.name}`]));if(!W.k)W.k=defK();
 o.innerHTML=`<div class="mwb" data-a="mwx"></div><div class="card mwc" role="dialog" aria-label="Start workout"><h2>Start workout</h2>${op.length?`<label>Which workout and day?<select data-b="W.k">${op.map(x=>`<option value="${x[0]}" ${x[0]===W.k?'selected':''}>${esc(x[1])}</option>`).join('')}</select></label><button class="mopt" data-a="awgo"><b>Guided workout</b><span>Step by step: where to go, what to load, every set and every rest, timed for you.</span></button><button class="mopt" data-a="solo"><b>Solo workout</b><span>Your exercise checklist and timers. You run the session your way.</span></button>`:'<p>You need a plan first. Build one in the Workout tab.</p>'}<button class="btn big" data-a="mwx">Cancel</button></div>`}
function toast(m){const t=document.createElement('div');t.className='toast';t.textContent=m;document.body.appendChild(t);setTimeout(()=>t.remove(),3400)}
function diet(){return diet0()+eatCard()}
function eatCard(){const L=(S.eat=S.eat||[]).map((x,i)=>({...x,i})).sort((a,b)=>a.t<b.t?-1:1);
 return`<div class="card eat"><h2>Eating schedule</h2><p class="sm">Optional. Set your meal times and Swell nudges you on Home. Add them to your phone’s calendar to get notifications even when the app is closed.</p>${L.map(x=>`<div class="sr"><div class="del" data-a="dele" data-i="${x.i}">Delete</div><div class="in" style="display:flex;justify-content:space-between;align-items:center"><b>${esc(x.n)}</b><span style="font-size:22px;font-weight:700;font-variant-numeric:tabular-nums">${x.t}</span></div></div>`).join('')}<div class="row"><label>Meal<input placeholder="e.g. Lunch" data-b="E.n" value="${esc(E.n)}"></label><label>Time<input type="time" data-b="E.t" value="${esc(E.t||'12:30')}"></label></div><button class="btn" data-a="adde">Add meal time</button><label style="margin-top:14px">End-of-day reminder to log your food<input type="time" data-b="S.eodT" value="${esc(S.eodT||'21:00')}"></label><button class="btn big on" data-a="ics">Add reminders to my calendar</button></div>`}
function ics(){const z=n=>String(n).padStart(2,'0'),d=new Date(),ds=`${d.getFullYear()}${z(d.getMonth()+1)}${z(d.getDate())}`,st=new Date().toISOString().replace(/[-:]/g,'').slice(0,15)+'Z',cl=s=>String(s).replace(/[,;\\]/g,' ');
 const ev=(n,t,i,desc)=>{const q=t.split(':');return['BEGIN:VEVENT',`UID:forged-${i}-${Date.now()}@forged.app`,`DTSTAMP:${st}`,`DTSTART:${ds}T${q[0]}${q[1]}00`,'DURATION:PT15M','RRULE:FREQ=DAILY',`SUMMARY:${cl(n)}`,`DESCRIPTION:${desc}`,'BEGIN:VALARM','ACTION:DISPLAY',`DESCRIPTION:${cl(n)}`,'TRIGGER:PT0M','END:VALARM','END:VEVENT'].join('\r\n')};
 const evs=(S.eat||[]).map((x,i)=>ev(x.n,x.t,i,'Meal time from your Swell eating schedule'));evs.push(ev('Log today’s food in Swell',S.eodT||'21:00','eod','Fill in your macros for today'));
 const body=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Swell//EN','CALSCALE:GREGORIAN',...evs,'END:VCALENDAR'].join('\r\n'),a=document.createElement('a');a.href=URL.createObjectURL(new Blob([body],{type:'text/calendar'}));a.download='forged-reminders.ics';document.body.appendChild(a);a.click();setTimeout(()=>a.remove(),800)}
TOUR.length=0;TOUR.push(
 {t:'home',q:'.hdr',h:'Your day bar',p:'This is your week at a glance. Ticks mark winning days, when every goal was hit. The bolt counts the days in a row you’ve logged anything.'},
 {t:'home',q:'.hdr .wd2:not(.on)',pick:a=>a.find(x=>x.dataset.i>realToday())||a[0],h:'Your turn',p:'Tap another day to look ahead or back. We’ll bring you back to today straight after.',ok:()=>VD!=null,after:()=>{VD=null}},
 {t:'home',q:'.cal',h:'Your week',p:'Workouts sit on their days. Under each day, the circle is your diet (green on target, amber close, red off) and the square is your workout (green done, amber part done, red missed).'},
 {t:'home',q:'.cal .chipw',h:'Your turn',p:'Hold a workout and drag it onto another day. The dashed outline shows where it will land.',base:()=>JSON.stringify(S.sch),ok:b=>JSON.stringify(S.sch)!==b},
 {t:'home',q:'[data-a=wsel]',h:'Start workout',p:'Choose Guided to be walked through every set and rest, or Solo to run it yourself with the checklist and timers.'},
 {t:'home',q:'.grid',h:'Your turn',p:'Hold any widget until everything wiggles. That’s edit mode: drag to move, use the corner handle to resize, tap the minus to remove.',ok:()=>ED,after:()=>{ED=false}},
 {t:'home',q:'[data-a=settings]',h:'Your turn',p:'Tap the gear at the top. It\u2019s where you customise your look, change units, work out your food goals and replay this tour.',ok:()=>!!$('#sheet .setl'),after:()=>{sheet(null)}},
 {t:'diet',q:'.card',h:'Today’s macros',p:'Totals build as you log meals, and you can type into a total to correct it. The lights follow your green, amber and red rules.'},
 {t:'diet',q:'.scanb',h:'Scan label',p:'Take a photo of a nutrition label. Swell reads it on your phone and highlights anything it isn’t sure of, so you can check it.'},
 {t:'diet',q:'[data-a=msv]',h:'Your turn',p:'Tap Save for later. Meals added with it switched on become one-tap buttons next time.',ok:()=>!!M.sv,after:()=>{M.sv=false}},
 {t:'diet',q:'.eat',h:'Eating schedule',p:'Add your meal times. Swell nudges you on Home, and “Add reminders to my calendar” gets your phone to notify you, including a reminder to log your food at the end of the day.'},
 {t:'diet',q:'.card',n:-2,h:'Body metrics',p:'Log your scale readings. They save for the day, and your last entry shows faintly as a guide.'},
 {t:'plan',q:'.card',h:'Start any workout',p:'Pick a plan and day, then choose Guided or Solo. Set the rest between sets here. It’s saved with that day.'},
 {t:'plan',q:'[data-a=newp]',h:'Your plans',p:'Build a plan with as many days as you like. Tap the circle to make a plan active, and it fills your week on Home. Tap a plan to edit it, swipe left to delete.'},
 {t:'timer',q:'[data-a=tal]',h:'Your turn',p:'Tap +1 set to count a set.',base:()=>(S.tal||{})[today()]||0,ok:b=>((S.tal||{})[today()]||0)>b},
 {t:'timer',q:'.card',n:1,h:'Rest timer',p:'Set minutes, seconds and milliseconds. The pause icon holds it if you get interrupted.'},
 {t:'timer',q:'[data-a=savt]',h:'Saved timers',p:'Save sets and rest as a timer, like an alarm. Tap one to run it, tap Edit to tweak, swipe left to delete.'});
function tourShow(){let o=$('#tour');if(TU==null||!S.user||!S.setup.done){o&&o.remove();TEL=null;return}
 if(!o){o=document.createElement('div');o.id='tour';document.body.appendChild(o)}
 if(TU>=TOUR.length){TEL=null;if(tab!=='home'){tab='home';return render()}o.innerHTML=`<div class="tbk" style="background:rgba(4,6,12,.76)"></div><div class="tcard" style="top:30vh"><h2>You’re all set</h2><p>Put your plan in once and Swell does the rest. You can replay this tour from the bottom of Home.</p><button class="btn big on" data-a="tdone2">Start using Swell</button></div>`;return}
 const s=TOUR[TU];if(tab!==s.t){tab=s.t;D=null;return render()}
 const all=[...document.querySelectorAll('#app '+s.q)],el=s.pick?s.pick(all):all[(s.n||0)<0?all.length+s.n:(s.n||0)];if(!el){TU++;TB=null;return tourShow()}
 if(!TB||TB.i!==TU)TB={i:TU,b:s.base?s.base():null};TEL=el;const act=!!s.ok;
 el.scrollIntoView({block:'center'});const k=TU;
 requestAnimationFrame(()=>{if(TU!==k||tab!==s.t||!el.isConnected)return;const r=el.getBoundingClientRect(),pad=8,vh=innerHeight,top=Math.max(4,r.top-pad),h=Math.min(r.bottom+pad,vh-4)-top,below=r.top+r.height/2<vh/2;
  o.innerHTML=`<div class="tbk" ${act?'style="pointer-events:none"':''}></div><div class="tring ${act?'go':''}" style="left:${r.left-pad}px;top:${top}px;width:${r.width+pad*2}px;height:${h}px"></div><div class="tcard" style="${below?`top:${Math.min(top+h+14,vh-250)}px`:`bottom:${Math.min(vh-top+14,vh-250)}px`}"><small>${TU+1} of ${TOUR.length}</small><h2>${s.h}</h2><p>${s.p}</p><div class="row"><button class="btn" data-a="tback" ${TU?'':'disabled'}>Back</button>${act?'<button class="btn" data-a="tnext">Skip this</button>':`<button class="btn on" data-a="tnext">${TU===TOUR.length-1?'Finish':'Next'}</button>`}<button class="btn" data-a="tskip2" style="margin-left:auto">End tour</button></div></div>`})}
setInterval(()=>{if(TU==null||TU>=TOUR.length)return;const s=TOUR[TU];if(s&&s.ok&&TB&&TB.i===TU&&s.ok(TB.b)){s.after&&s.after();TU++;TB=null;navigator.vibrate&&navigator.vibrate(12);save();render()}},300);
['pointerdown','click'].forEach(ev=>addEventListener(ev,e=>{if(TU==null||TU>=TOUR.length)return;const s=TOUR[TU];if(!s||!s.ok||!TEL||!TEL.isConnected)return;if(e.target.closest('#tour,#mw,#aw')||TEL.contains(e.target)||(ED&&e.target.closest('.grid,[data-a=edone]')))return;e.stopPropagation();e.preventDefault()},true));
document.addEventListener('click',e=>{const el=e.target.closest('[data-a]');if(!el)return;const a=el.dataset.a,i=+el.dataset.i;
 if(a==='wsel'){MW=true;mwr();return}
 else if(a==='mwx'||a==='awgo'){MW=false;mwr();return}
 else if(a==='solo'){const k=W.k||defK();MW=false;mwr();if(!k)return;S.solo={d:today(),k};tab='home';save();render();const w=$('.wd[data-id=work]');w&&w.scrollIntoView({block:'center',behavior:'smooth'});toast('Solo workout started. Tick off each exercise as you go. Your timers are in the Timer tab.');return}
 else if(a==='godiet')tab='diet';
 else if(a==='adde'){if(!E.n)return;(S.eat=S.eat||[]).push({n:E.n,t:E.t||'12:30'});E={}}
 else if(a==='dele')S.eat.splice(i,1);
 else if(a==='ics'){ics();return}
 else return;save();render()});
/* ---------- v9: macros widget by size ---------- */
function wd(l){if(l.id!=='macros')return wd7(l);const m=S.macros[today()]||{},rs=ragState();
 if(l.w===2&&l.h===2)return wd0(l);
 const row=(k,i)=>`<div class="mrow"><i class="dot ${['g','a','r'][rs[i]]||''}"></i><span>${LBL[k][0]}</span><b>${m[k]!==undefined&&m[k]!==''?Math.round(+m[k]):0}<small>/${S.setup[k]||'-'}</small></b></div>`;
 return`<h2 style="margin-bottom:6px">Macros</h2><div class="mgrid ${l.w===2?'two':''}">${SZ.map(row).join('')}</div>`}
/* ---------- v8: splash, home screen gate ---------- */
function isStandalone(){return navigator.standalone===true||matchMedia('(display-mode: standalone)').matches}
let BIP=null;addEventListener('beforeinstallprompt',e=>{e.preventDefault();BIP=e;render()});
addEventListener('appinstalled',()=>{BIP=null;render()});
function a2hsCard(){const st=(n,ic,h,p)=>`<div style="display:flex;gap:14px;align-items:flex-start;padding:12px 0;border-top:1px solid rgba(255,255,255,.12)"><span style="flex:none;width:40px;height:40px;border-radius:12px;background:rgba(255,255,255,.12);display:grid;place-items:center">${ico(ic)}</span><div><b>${n}. ${h}</b><div class="sm">${p}</div></div></div>`;
 return`<div class="card" style="margin-top:8vh"><h1 style="margin-bottom:6px">Swell</h1><p class="hero" style="margin-top:0">First, add Swell to your Home Screen</p><p class="sm">It opens full screen like a normal app, and your progress is saved there.</p>${BIP?'<button class="btn big on" data-a="inst">Install Swell</button>':st(1,'<path d="M12 15V4M8 8l4-4 4 4"/><path d="M6 11H5a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-8a1 1 0 0 0-1-1h-1"/>','Tap the Share button','At the bottom of Safari (top right on iPad).')+st(2,'<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M12 8v8M8 12h8"/>','Choose Add to Home Screen','Scroll down the list if you can’t see it.')+st(3,'<path d="M5 12l4.5 4.5L19 7"/>','Tap Add, then open Swell','Open it from your Home Screen and you’ll go straight to sign in.')}<button class="btn" data-a="a2" style="margin-top:10px">Continue in the browser instead</button></div>`}
document.addEventListener('click',async e=>{const el=e.target.closest('[data-a=inst]');if(!el||!BIP)return;BIP.prompt();try{await BIP.userChoice}catch(_){}BIP=null;render()});
const iconSVG=()=>`<img src="${(document.querySelector('link[rel=apple-touch-icon]')||{}).href||''}" alt="" style="width:100%;height:100%;display:block">`;
function splash(){if($('#splash'))return;const d=document.createElement('div');d.id='splash';d.setAttribute('aria-label','Swell');d.innerHTML=`<div class="sp-box"><span class="sp-t">SWELL</span><div class="sp-i">${iconSVG()}</div><i class="sp-sh"></i></div>`;document.body.appendChild(d);
 const box=d.querySelector('.sp-box'),t=d.querySelector('.sp-t'),ic=d.querySelector('.sp-i'),sh=d.querySelector('.sp-sh'),E='cubic-bezier(.65,0,.35,1)',f={fill:'forwards'};
 if(!box.animate||matchMedia('(prefers-reduced-motion: reduce)').matches){setTimeout(()=>d.remove(),900);box.style.opacity=1;return}
 box.animate([{opacity:0,filter:'blur(14px)',transform:'scale(.94)'},{opacity:1,filter:'blur(0px)',transform:'scale(1)'}],{duration:1000,easing:'cubic-bezier(.2,.8,.2,1)',...f});
 t.animate([{backgroundPosition:'100% 0'},{backgroundPosition:'-60% 0'}],{duration:1700,delay:300,easing:'ease-in-out',...f});
 sh.animate([{transform:'translateX(-120%)'},{transform:'translateX(120%)'}],{duration:1200,delay:700,easing:'ease-in-out',...f});
 box.animate([{width:'280px',height:'84px',borderRadius:'28px'},{width:'132px',height:'132px',borderRadius:'34px'}],{duration:1000,delay:2600,easing:E,...f});
 t.animate([{opacity:1,filter:'blur(0px)',transform:'scale(1)',letterSpacing:'.32em'},{opacity:0,filter:'blur(12px)',transform:'scale(.72)',letterSpacing:'.6em'}],{duration:700,delay:2600,easing:E,...f});
 ic.animate([{opacity:0,filter:'blur(14px)',transform:'scale(1.3)'},{opacity:1,filter:'blur(0px)',transform:'scale(1)'}],{duration:900,delay:2850,easing:E,...f});
 sh.animate([{transform:'translateX(-120%)'},{transform:'translateX(120%)'}],{duration:1000,delay:3800,easing:'ease-in-out',composite:'replace',...f});
 [box,ic].forEach(el=>el.getAnimations().forEach(a=>a.finished.then(()=>{try{a.commitStyles()}catch(_){}a.cancel();el.style.filter='none'}).catch(()=>{})));
 const out=d.animate([{opacity:1},{opacity:0}],{duration:700,delay:5000,easing:'ease',...f});out.onfinish=()=>d.remove();
 d.addEventListener('click',()=>d.getAnimations({subtree:true}).forEach(a=>a.finish()))}
let HID=0;document.addEventListener('visibilitychange',()=>{if(document.hidden)HID=Date.now();else if(HID&&Date.now()-HID>30*60e3)splash()});
(()=>{let skip=false;try{skip=sessionStorage.getItem('ptr')==='1';sessionStorage.removeItem('ptr')}catch(_){}if(!skip)splash()})();
/* ---------- v10: persistent body metrics with estimates ---------- */
function bmL(){if(S.bmL)return S.bmL;const L={};let w;Object.keys(S.bm||{}).sort().forEach(d=>{const e=S.bm[d];if(e.w!==undefined&&e.w!==''){w=+e.w;L.w={v:w,d}}ZB.forEach(z=>{const k=z[0];if(k!=='w'&&e[k]!==undefined&&e[k]!=='')L[k]={v:+e[k],d,w}})});return S.bmL=L}
const fmtD=d=>new Date(d+'T12:00').toLocaleDateString('en-GB',{day:'numeric',month:'short'});
function est(k,e,w1,L){const W0=+e.w,dW=w1-W0,dF=dW<0?.75*dW:.6*dW,dL=dW-dF,u=U(),bf0=L.bf?+L.bf.v:25;
 if(k==='bf'){const f=W0*e.v/100+dF;return(f/w1*100).toFixed(1)+'%'}
 if(k==='smm')return(+e.v+.5*dL).toFixed(1)+u;
 if(k==='tbw')return((W0*e.v/100+.73*dL)/w1*100).toFixed(1)+'%';
 if(k==='vf'){const f0=W0*bf0/100;return f0>0?String(Math.max(1,Math.round(e.v*(f0+dF)/f0*2)/2)):null}
 return null}
function bmCard(){const L=bmL(),u=U(),w=L.w?+L.w.v:0;
 const f=z=>{const k=z[0],e=L[k],lab=z[1].replace('(kg)','('+u+')');let sug='';
  if(k!=='w'&&e&&e.w&&w&&Math.abs(w-e.w)>=0.2){const s=est(k,e,w,L);if(s!=null)sug=`<span class="bms">Estimated now: ${s}</span>`}
  return`<label>${lab}<input type="number" step="0.1" data-bm="${k}" value="${e?esc(e.v):''}">${e?`<span class="bmd">${k==='w'?'Logged':'Measured'} ${fmtD(e.d)}</span>`:''}${sug}</label>`};
 return`<div class="card"><h2>Body metrics</h2><div class="row" style="align-items:flex-start;margin-bottom:6px">${ZB.slice(0,2).map(f).join('')}</div><div class="row" style="align-items:flex-start;margin-bottom:6px">${ZB.slice(2,4).map(f).join('')}</div><div class="row" style="align-items:flex-start;margin-bottom:6px">${ZB.slice(4).map(f).join('')}</div><p class="sm">Your readings stay here until you change them. When you log a new weight, Swell estimates how the rest may have shifted and shows it in grey under each reading. Your own numbers stay as you entered them, so re-measure on a body composition scale when you can.</p></div>`}
document.addEventListener('change',e=>{const el=e.target,k=el.dataset.bm;if(!k)return;const L=bmL(),t=today();if(el.value===''){delete L[k]}else{const v=+el.value;L[k]={v,d:t,w:k==='w'?undefined:(L.w?+L.w.v:undefined)};S.bm=S.bm||{};(S.bm[t]=S.bm[t]||{})[k]=v}save();render()});
(()=>{const s=TOUR.find(x=>x.h==='Body metrics');if(s)s.p='Your scale readings stay saved until you change them. Log a new weight and Swell estimates the rest, shown in grey under each one.'})();
/* ---------- v11: pull to refresh, update check ---------- */
(()=>{const ok=()=>isStandalone()||/[?&]ptr\b/.test(location.search);const el=document.createElement('div');el.id='ptr';el.setAttribute('aria-hidden','true');
 el.innerHTML='<svg class="pr" viewBox="0 0 46 46"><circle cx="23" cy="23" r="21" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-dasharray="132" stroke-dashoffset="132"/></svg><svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5v14M6 13l6 6 6-6"/></svg>';
 document.body.appendChild(el);const ring=el.querySelector('.pr circle'),ic=el.querySelectorAll('svg')[1],app=$('#app'),TH=80;let y0=null,x0=0,dy=0,on=false,busy=false;
 const blocked=t=>busy||ED||TU!=null||$('#aw,#mw,#splash,#sc,.toast-block')||(t&&t.closest('.chipw,.wd,.sr,input,select,textarea,.nav'));
 const paint=()=>{const p=Math.min(1,dy/TH);el.style.transition='none';app.style.transition='none';el.style.opacity=Math.min(1,dy/30);el.style.transform=`translateY(${Math.min(dy,TH+20)*0.9-60}px)`;ring.style.strokeDashoffset=132*(1-p);el.classList.toggle('ready',p>=1);app.style.transform=`translateY(${Math.min(dy,TH+30)*0.45}px)`};
 const reset=()=>{el.style.transition='transform .35s cubic-bezier(.3,1.2,.5,1),opacity .3s';app.style.transition='transform .35s cubic-bezier(.3,1.2,.5,1)';el.style.transform='translateY(-60px)';el.style.opacity=0;app.style.transform='';el.classList.remove('ready')};
 addEventListener('touchstart',e=>{if(!ok()||scrollY>0||e.touches.length>1||blocked(e.target)){y0=null;return}y0=e.touches[0].clientY;x0=e.touches[0].clientX;dy=0;on=false},{passive:true});
 addEventListener('touchmove',e=>{if(y0==null)return;const t=e.touches[0],d=t.clientY-y0,dx=t.clientX-x0;if(!on){if(Math.abs(dx)>Math.abs(d)||d<6){if(d<0||Math.abs(dx)>12)y0=null;return}on=true}dy=d*0.6;if(e.cancelable)e.preventDefault();paint()},{passive:false});
 addEventListener('touchend',()=>{if(y0==null||!on){y0=null;return}y0=null;if(dy>=TH){busy=true;navigator.vibrate&&navigator.vibrate(10);el.classList.remove('ready');el.classList.add('spin');ring.style.strokeDashoffset=90;el.style.transition='transform .25s';el.style.transform='translateY(14px)';app.style.transition='transform .25s';app.style.transform='translateY(36px)';ic.innerHTML='<path d="M20 12a8 8 0 1 1-2.34-5.66"/><path d="M20 4v4h-4"/>';save();try{sessionStorage.setItem('ptr','1')}catch(_){}setTimeout(()=>location.reload(),650)}else reset()});
 addEventListener('touchcancel',()=>{y0=null;reset()});})();
let ETAG=null;
async function chkUpd(){if(!/^https?:$/.test(location.protocol)||!/netlify\.app$/.test(location.hostname))return;try{const r=await fetch(location.pathname,{method:'HEAD',cache:'no-store'}),t=r.headers.get('etag')||r.headers.get('last-modified');if(!t)return;if(ETAG==null){ETAG=t;return}if(t!==ETAG&&!$('#upd')){const d=document.createElement('div');d.id='upd';d.className='toast upd';d.innerHTML='<div><b>New version of Swell</b><div class="sm">Pull down or tap Refresh to get it.</div></div><button class="btn on" data-a="updgo">Refresh</button>';document.body.appendChild(d)}}catch(_){}}
chkUpd();document.addEventListener('visibilitychange',()=>{if(!document.hidden)chkUpd()});
document.addEventListener('click',e=>{if(e.target.closest('[data-a=updgo]')){save();try{sessionStorage.setItem('ptr','1')}catch(_){}location.reload()}});
/* ---------- v12: paste a plan, supersets, until failure ---------- */
let IMP=null;
const SSI='<path d="M7 4v16M17 4v16M7 8h10M7 16h10"/>';
function exList(L,f){let o='';L.forEach((e,i)=>{const st=e.g&&(i===0||L[i-1].g!==e.g),en=e.g&&(i===L.length-1||L[i+1].g!==e.g);if(st)o+=`<div class="ssg"><div class="ssh">${ico(SSI)}Superset, ${e.s||'?'} sets</div>`;o+=f(e,i);if(en)o+='</div>'});return o}
function ssChip(d){const i=X.ei!=null?X.ei:d.ex.length;if(i<1)return'';return`<button class="chip ${X.ss?'on':''}" data-a="xss" style="margin:8px 0 2px">${ico(SSI)} Superset with ${esc(d.ex[i-1].n)}</button>`}
function grpRange(i){const L=AW.d.ex,g=L[i].g;let a=i,b=i;if(g){while(a>0&&L[a-1].g===g)a--;while(b<L.length-1&&L[b+1].g===g)b++}return[a,b]}
function completeSet(now){const L=AW.d.ex,x=L[AW.e],[a,b]=grpRange(AW.e),sets=+L[a].s||+x.s||1;
 if(AW.e<b){AW.e++;AW.ph=AW.s===1?'go':'set';return}
 const r=restOf(L[a].ro?L[a]:x,AW.d);
 if(AW.s<sets){AW.s++;AW.e=a;AW.ph='rest';AW.left=r;AW.end=now+r;AW.run=true;return}
 if(b<L.length-1){AW.e=b+1;AW.s=1;AW.ph='go'}else{AW.ph='done';S.fd=S.fd||{};S.fd[today()]=1;S.done=today();save();boom('day')}}
const cap=t=>t.replace(/\b\w/g,c=>c.toUpperCase());
function kind(n){const l=n.toLowerCase();if(/machine|cable|leg press|pull ?-?down|leg curl|leg extension|hack squat|smith|pec deck|seated row/.test(l))return'Machine';if(/dumbbell|kettlebell|farmer|hammer curl|goblet|\bdb\b/.test(l))return'Free Weights';if(/barbell|bench press|squat|deadlift|shoulder press|ez bar|curl bar|clean/.test(l))return'Bar';return''}
function parseEx(b,grp){const notes=[];let m=b.match(/^(.*?)\s+[-–—]\s+(?:(\d+)\s*[x×]\s*)?(.+)$/i),nm=b,sets=null,rest='';
 if(m){nm=m[1];sets=m[2];rest=m[3]}
 nm=nm.replace(/\(([^()]*)\)/g,(_,x)=>{notes.push(x.trim());return''}).replace(/\s{2,}/g,' ').trim();
 let br=null;const bm=rest.match(/\(([^()]*)\)\s*$/);if(bm){br=bm[1].trim();rest=rest.slice(0,bm.index).trim()}
 let t='Custom',v=rest,w=null,perSide=false;const lr=rest.toLowerCase();let q;
 if(/until failure/.test(lr)){t='Until Failure';v=''}
 else if(q=lr.match(/(\d+)\s*[-–]\s*(\d+)\s*reps?/)){t='Rep Range';v=q[1]+'-'+q[2]}
 else if(q=lr.match(/(\d+)\s*reps?\b/)){t='Target Reps';v=q[1]}
 else if(q=lr.match(/(\d+(?:\.\d+)?)\s*(?:min|mins|minute|minutes)\b/)){t='Time Under Tension';v=String(Math.round(+q[1]*60))}
 else if(q=lr.match(/(\d+)\s*(?:s|sec|secs|second|seconds)\b/)){t='Time Under Tension';v=q[1]}
 if(/per (side|leg|arm)|each (side|leg|arm)/.test(lr))notes.push(cap((lr.match(/(per|each) (side|leg|arm)/)||[''])[0]));
 if(br){if(q=br.match(/^((?:height|seat|level|notch|setting)\s*[\w.]+)\s*[-–:]\s*([\d.]+)\s*(?:kg|lb)?$/i)){notes.unshift(cap(q[1]));w=+q[2];perSide='set'}
  else if(q=br.match(/^([\d.]+)\s*(?:kg|lbs?)?\s*((?:on |in )?(?:each|per) (?:arm|side|hand|leg))?$/i)){w=+q[1];perSide=!!q[2]}
  else notes.push(br)}
 let eq=kind(nm);if(!eq)eq=perSide==='set'?'Machine':'Body Weight';
 let tw=w;if(w!=null){if(eq==='Bar')tw=w+BAR();else if(eq==='Free Weights')tw=w*2}
 const s=grp?grp.s:(+sets||1);
 return{n:nm,t,v,s:String(s),eq,bar:eq==='Bar'?BAR():undefined,w:tw!=null?+(+tw).toFixed(2):'',o:notes.filter(Boolean).join('. '),g:grp?grp.id:undefined}}
function parsePlan(txt){const lines=String(txt).replace(/\r/g,'').split('\n');let name='',days=[],cur=null,grp=null,k=0;
 for(const raw of lines){const ind=(raw.match(/^[ \t]*/)[0]).replace(/\t/g,'    ').length;const l=raw.trim().replace(/^["“”]+|["“”]+$/g,'').trim();if(!l)continue;
  const dm=l.match(/^(day\s*\d+)\s*[:\-–]\s*(.*)$/i);
  if(dm){cur={name:cap(dm[1].replace(/\s+/,' ')),body:dm[2].trim(),equip:'',ex:[]};days.push(cur);grp=null;continue}
  if(!cur){if(!name)name=l;continue}
  const b=l.replace(/^[*\-•·]\s*/,'');
  const sm=b.match(/^super ?set\b[^\d]*(\d+)\s*sets?/i);
  if(sm){grp={id:'g'+Date.now()+'_'+(k++),s:+sm[1],ind,seen:false};continue}
  if(grp){const hasSets=/\s[-–—]\s+\d+\s*[x×]/i.test(b);if(ind>grp.ind)grp.seen=true;else if(grp.seen||hasSets)grp=null}
  cur.ex.push(parseEx(b,grp))}
 return{name:name||'Imported plan',days}}
function impr(){let o=$('#imp');if(!IMP){o&&o.remove();return}if(!o){o=document.createElement('div');o.id='imp';document.body.appendChild(o)}
 o.innerHTML=`<div class="mwb" data-a="impx"></div><div class="card mwc" role="dialog" aria-label="Paste a plan"><h2>Paste a plan</h2><p class="sm">Plan name on the first line, then start each day with “Day 1:”. One exercise per line, like “Bench Press - 3 x 8-10 reps (60)”. The number in brackets is the weight you add to the bar, or hold in each hand. “Superset - 3 Sets:” groups the exercises under it.</p><textarea id="impt" placeholder="FARMER&#10;&#10;Day 1: Heavy Compounds (Chest &amp; Back)&#10;* Machine Bench Press - 2 x 6-8 reps (60)">${esc(IMP.txt||'')}</textarea>${IMP.err?`<p class="err">${IMP.err}</p>`:''}<button class="btn big on" data-a="impgo">Read my plan</button><button class="btn big" data-a="impx">Cancel</button></div>`}
document.addEventListener('input',e=>{if(e.target.id==='impt'&&IMP)IMP.txt=e.target.value});
addEventListener('click',e=>{const el=e.target.closest('[data-a=addx2]');if(!el||!D)return;const L=D.days[D.sel].ex,i=X.ei!=null?X.ei:L.length;if(X.t==='Custom')X.v=X.cv??X.v??'';
 const ok=X.n&&X.s&&(X.v||X.t==='Until Failure'||X.t==='Rep Range');
 if(X.ss&&i>0&&ok){const p=L[i-1];X.g=p.g||('g'+Date.now());p.g=X.g}else if(!X.ss)X.g=undefined;
 if(X.g&&X.s&&ok)L.forEach(q=>{if(q.g===X.g)q.s=X.s})},true);
document.addEventListener('click',e=>{const el=e.target.closest('[data-a]');if(!el)return;const a=el.dataset.a;
 if(a==='imp'){IMP={txt:''};impr();return}
 else if(a==='impx'){IMP=null;impr();return}
 else if(a==='impgo'){IMP.txt=($('#impt')||{}).value||IMP.txt;const P=parsePlan(IMP.txt||'');if(!P.days.length||!P.days.some(d=>d.ex.length)){IMP.err='I couldn’t find any days. Start each day with “Day 1:” and put one exercise per line.';impr();return}
  D={name:P.name,total:P.days.length,perWeek:Math.min(7,+S.setup.freq||3),sel:0,days:P.days};X={eq:'Bar',t:'Target Reps',bar:BAR()};IMP=null;impr();tab='plan';render();scrollTo(0,0);toast(`Read ${P.days.length} days and ${P.days.reduce((n,d)=>n+d.ex.length,0)} exercises. Check each day, then tap Confirm plan.`);return}
 else if(a==='xss')X.ss=!X.ss;
 else if(a==='xedit'){const L=D.days[D.sel].ex,i=X.ei;X.ss=!!(X.g&&i>0&&L[i-1].g===X.g);if(X.t==='Custom')X.cv=X.v}
 else return;render()});
(()=>{const t=TOUR.find(x=>x.h==='Your plans');if(t)t.p='Build a plan from scratch, or tap Paste a plan to drop in one you already have written out. The tick marks your active plan, which fills your week on Home. Tap a plan to edit it, swipe left to delete.'})();
/* ---------- v13: reorder guided workout, clearer loading, cardio ---------- */
const CARDIO=['Treadmill','Exercise bike','Rower','Cross trainer','Stair climber','Ski erg','Outdoor run','Outdoor cycle','Swim','Skipping','Other'];
function plates(w){const u=U(),P=u==='lb'?[45,35,25,10,5,2.5]:[20,15,10,5,2.5,1.25],o=[];let r=w;for(const p of P){const n=Math.floor(r/p+1e-9);if(n){o.push(`${n} × ${p}${u} plate${n>1?'s':''}`);r-=n*p}}return o.join(' + ')}
function setup2(e){const w=+e.w,u=U();let t;
 if(e.eq==='Bar'&&w){const bar=+e.bar||BAR(),side=(w-bar)/2;t=`<div class="sm" style="font-size:15px;font-weight:500">Total weight</div><div style="font-size:46px;font-weight:800;letter-spacing:-.02em;margin:2px 0 12px">${w}${u}</div><div style="font-size:22px;line-height:1.3">${side>0?`${plates(side)} on each side<div class="sm" style="font-size:16px;font-weight:500;margin-top:8px">on a ${bar}${u} bar</div>`:side===0?'Just the bar':'The total is less than the bar weight'}</div>`}
 else if(e.eq==='Bar')t='Load the bar with your working weight';
 else if(e.eq==='Free Weights')t=w?`Pick up ${w/2}${u} in each hand`:'Pick up your dumbbells';
 else if(e.eq==='Machine')t=w?`Set the machine to ${w}${u}`:'Adjust the machine to your setting';
 else t=`Find a clear space and grab a mat if you use one${w?`<div class="sm" style="font-size:17px;margin-top:10px">Add ${w}${u}</div>`:''}`;
 return t+(e.o?`<div class="sm" style="font-size:16px;margin-top:12px">${esc(e.o)}</div>`:'')}
const cMs=e=>e.mode==='Intervals'?(+e.rd||0)*((+e.wk||0)+(+e.rs||0))*1000:(+e.v||0)*60000;
const cSum=e=>e.mode==='Intervals'?`${e.rd||'?'} rounds, ${e.wk||'?'}s on / ${e.rs||0}s off`:`${e.v||'?'} min${+e.dist?`, ${e.dist} km`:''}`;
function exBlock(e){if(e.eq!=='Cardio')return exBlock0(e);const iv=e.mode==='Intervals',r=[['Activity',esc(e.act||'Cardio')]];
 if(iv){r.push(['Intervals',`${e.rd||'?'} rounds of ${e.wk||'?'}s work, ${e.rs||0}s rest`]);r.push(['Total time',mmss(cMs(e))])}else{r.push(['Duration',`${e.v||'?'} min`]);if(+e.dist)r.push(['Distance',`${e.dist} km`])}
 if(e.int)r.push(['Settings',esc(e.int)]);
 return`<div class="exn">${esc(e.n||e.act)}</div><div class="ext">${iv?'Interval cardio':'Steady cardio'}</div><dl class="kv">${r.map(x=>`<dt>${x[0]}</dt><dd>${x[1]}</dd>`).join('')}</dl>${e.o?`<div class="exnote">${esc(e.o)}</div>`:''}`}
function cardioFields(){const opt=(a,v)=>a.map(x=>`<option ${x===v?'selected':''}>${x}</option>`).join(''),iv=(X.mode||'Steady')==='Intervals';
 return`<div class="row"><label>Activity<select data-b="X.act">${opt(CARDIO,X.act||'Treadmill')}</select></label><label>Style<select data-b="X.mode" data-r>${opt(['Steady','Intervals'],X.mode||'Steady')}</select></label></div>
 ${iv?`<div class="row"><label>Work (sec)<input type="number" data-b="X.wk" value="${esc(X.wk)}"></label><label>Rest (sec)<input type="number" data-b="X.rs" value="${esc(X.rs)}"></label><label>Rounds<input type="number" data-b="X.rd" value="${esc(X.rd)}"></label></div>`:`<div class="row"><label>Duration (min)<input type="number" data-b="X.dur" value="${esc(X.dur??X.v??'')}"></label><label>Distance (km, optional)<input type="number" step="0.1" data-b="X.dist" value="${esc(X.dist)}"></label></div>`}
 <label>Speed, incline or level (optional)<input placeholder="e.g. Incline 6 at 10 km/h, or Level 8" data-b="X.int" value="${esc(X.int)}"></label>`}
const gStart=i=>{const L=AW.d.ex,g=L[i].g;if(g)while(i>0&&L[i-1].g===g)i--;return i};
function completeSet(now){const L=AW.d.ex,x=L[AW.e],[a,b]=grpRange(AW.e),cardio=x.eq==='Cardio',sets=cardio?1:(+L[a].s||+x.s||1);
 if(!cardio&&AW.e<b){AW.e++;AW.ph=AW.s===1?'go':'set';return}
 const r=restOf(L[a].ro?L[a]:x,AW.d);
 if(!cardio&&AW.s<sets){AW.s++;AW.e=a;AW.ph='rest';AW.left=r;AW.end=now+r;AW.run=true;return}
 AW.dn=AW.dn||{};for(let i=a;i<=b;i++)AW.dn[i]=1;
 const nx=L.findIndex((_,i)=>!AW.dn[i]);
 if(nx>=0){AW.e=gStart(nx);AW.s=1;AW.ph='go'}else{AW.ph='done';S.fd=S.fd||{};S.fd[today()]=1;S.done=today();save();boom('day')}}
function awLeft2(){return AW.run?Math.max(0,AW.end-performance.now()):AW.left}
function awr(){awr0();const o=$('#aw');if(!AW||!o)return;const L=AW.d.ex,e=L[AW.e]||{},n=L.length;
 const hd=`<button class="btn" data-a="awx" style="position:absolute;top:calc(14px + env(safe-area-inset-top,0px));left:16px;margin:0">Exit</button><small style="position:absolute;top:calc(22px + env(safe-area-inset-top,0px))">Exercise ${AW.e+1} of ${n}</small>`;
 if(e.eq==='Cardio'&&['load','begin','set','cardio'].includes(AW.ph)){const nx=l=>`<button class="btn big on" data-a="awn">${l}</button>`;let b;o.className='';
  if(AW.ph==='load')b=`<small>Get set up</small><div class="big2">Set up the ${esc((e.act||'machine').toLowerCase())}${e.int?`<div class="sm" style="font-size:18px;margin-top:10px">${esc(e.int)}</div>`:''}${e.o?`<div class="sm" style="font-size:16px;margin-top:10px">${esc(e.o)}</div>`:''}</div>${nx('Next')}`;
  else if(AW.ph==='begin'||AW.ph==='set')b=`<div class="big2">${esc(e.n||e.act)}</div><small>${cSum(e)}</small>${nx('Start cardio')}`;
  else{const C=AW.cs,sg=C.segs[C.i],iv=e.mode==='Intervals';o.className=sg.k==='Rest'?'cr':'cw';b=`<small>${esc(e.n||e.act)}</small>${iv?`<span class="seg">${sg.k==='Work'?'Work':'Rest'}, round ${sg.r} of ${e.rd}</span>`:''}<div class="num" id="awct" style="font-size:56px">${fmt(awLeft2())}</div>${!iv&&+e.dist?`<small>Target ${e.dist} km</small>`:''}<div class="row" style="justify-content:center"><button class="btn on" data-a="awp" aria-label="Pause">${ico(AW.run?IC.pause:IC.play)}</button><button class="btn" data-a="awn">Finish early</button></div>`}
  o.innerHTML=hd+b;return}
 if(AW.ph==='go'&&gStart(AW.e)===AW.e&&AW.s===1){const dn=AW.dn||{},cur=grpRange(AW.e),cards=[];
  for(let i=0;i<n;i++){if(dn[i]||gStart(i)!==i||(i>=cur[0]&&i<=cur[1]))continue;const [a,b]=grpRange.call(null,i),g=L.slice(a,b+1);
   cards.push(`<button class="awc" data-a="awpick" data-i="${i}">${g.length>1?'<span class="tag" style="color:#fff">Superset</span>':''}<b>${g.map(x=>esc(x.n||x.act)).join(' + ')}</b><span>${g[0].eq==='Cardio'?cSum(g[0]):tgt2(g[0])}</span></button>`)}
  if(cards.length)o.insertAdjacentHTML('beforeend',`<div class="awre"><p class="awh">Machine or area taken? Tap another exercise to do it now. We’ll come back to this one after.</p><div class="awg">${cards.join('')}</div></div>`)}}
(function t6(){if(AW&&AW.ph==='cardio'){const t=$('#awct');if(t)t.textContent=fmt(awLeft2());if(AW.run&&awLeft2()<=0){const C=AW.cs;navigator.vibrate&&navigator.vibrate([200,100,200]);if(C.i<C.segs.length-1){C.i++;AW.left=C.segs[C.i].ms;AW.end=performance.now()+AW.left;AW.run=true;awr()}else{completeSet(performance.now());awr()}}}requestAnimationFrame(t6)})();
addEventListener('click',e=>{const el=e.target.closest('[data-a]');if(!el)return;const a=el.dataset.a,now=performance.now();
 if(a==='addx2'&&X.eq==='Cardio'){X.t='Cardio';X.s='1';X.act=X.act||'Treadmill';X.mode=X.mode||'Steady';X.n=X.n||X.act;X.v=X.mode==='Intervals'?(+X.rd&&+X.wk?String(X.rd):''):(X.dur?String(X.dur):'');X.ss=false;X.g=undefined;X.w='';return}
 if(!AW)return;const x=AW.d.ex[AW.e]||{};
 if(a==='awn'&&x.eq==='Cardio'&&(AW.ph==='begin'||AW.ph==='set')){e.stopImmediatePropagation();const segs=[];if(x.mode==='Intervals'){for(let r=1;r<=(+x.rd||1);r++){segs.push({k:'Work',r,ms:(+x.wk||30)*1000});if(+x.rs&&r<(+x.rd||1))segs.push({k:'Rest',r,ms:+x.rs*1000})}}else segs.push({k:'Work',r:1,ms:(+x.v||10)*60000});AW.cs={segs,i:0};AW.ph='cardio';AW.left=segs[0].ms;AW.end=now+AW.left;AW.run=true;awr();return}
 if(a==='awn'&&AW.ph==='cardio'){e.stopImmediatePropagation();completeSet(now);awr();return}
 if(a==='awpick'){e.stopImmediatePropagation();const i=+el.dataset.i;
  // v62: the step crossfades straight to the picked exercise (no fade to empty and back)
  AW.e=i;AW.s=1;AW.ph='go';awr();return}},true);
document.addEventListener('click',e=>{const el=e.target.closest('[data-a]');if(!el)return;const a=el.dataset.a;
 if(a==='xk'){if(el.dataset.i==='Cardio'){X.eq='Cardio'}else{X.eq='Bar';X.t=X.t==='Cardio'?'Target Reps':X.t}}
 else if(a==='xedit'&&X.eq==='Cardio'){X.dur=X.v}
 else return;render()});
/* ---------- v14: lighter header on Home/Timer, day progress and summaries ---------- */
function hdr2(){const h=hdr();return(tab==='home'||tab==='timer')?h.replace(/<div class="wk">[\s\S]*?<\/div>/,''):h}
(()=>{const i=TOUR.findIndex(x=>x.q==='.hdr'),j=TOUR.findIndex(x=>x.q==='.hdr .wd2:not(.on)');if(i<0||j<0)return;const a=TOUR[i],b=TOUR[j];a.t='diet';b.t='diet';a.p='Tap a day to look back at what you hit, or ahead at what’s planned. Ticks mark winning days, when every goal was hit. The bolt counts the days in a row you’ve logged anything.';TOUR.splice(j,1);TOUR.splice(i,1);const k=TOUR.findIndex(x=>x.t==='diet');TOUR.splice(k,0,a,b)})();
const C3={g:'var(--G)',a:'var(--A)',r:'var(--R)'},ACC='linear-gradient(90deg,color-mix(in srgb,var(--g1) 55%,#fff),#fff)';
function ring(pct,col,inner){const c=2*Math.PI*21;return`<svg class="ring2" viewBox="0 0 50 50" aria-hidden="true"><circle cx="25" cy="25" r="21" fill="none" stroke="rgba(255,255,255,.14)" stroke-width="5"/><circle cx="25" cy="25" r="21" fill="none" stroke="${col}" stroke-width="5" stroke-linecap="round" stroke-dasharray="${(c*Math.min(1,pct)).toFixed(1)} ${c.toFixed(1)}" transform="rotate(-90 25 25)"/>${inner||''}</svg>`}
const ICK='<path d="M17 25.5l5.5 5.5L33 20" fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>',IX='<path d="M19 19l12 12M31 19L19 31" fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round"/>',IDOT='<path d="M18 25h14" fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round"/>';
const pctT=(p)=>`<text x="25" y="29.5" text-anchor="middle" font-size="12" font-weight="700" fill="#fff" font-family="system-ui">${Math.round(p*100)}%</text>`;
function bar(label,val,goal,unit,col,big){const p=goal?Math.min(1,val/goal):0;return`<div class="pb"><div class="pbl"><span>${label}</span><span>${Math.round(val)}${goal?` / ${goal}`:''}${unit}</span></div><div class="pbt ${big?'big':''}"><i style="width:${(p*100).toFixed(1)}%;background:${col}"></i></div></div>`}
function dietPanel(){const t=today(),r=realToday(),m=S.macros[t]||{},g=S.setup,v=k=>+m[k]||0,rg=SZ.map(k=>m[k]===undefined||m[k]===''||!g[k]?-1:RULES[k](+m[k],+g[k]));
 if(t>r)return`<div class="card dp"><div class="dph">${ring(0,'transparent')}<div><b>Planned day</b><div class="sm">Your goals: ${g.k||'-'} kcal, ${g.p||'-'}g protein, ${g.f||'-'}g fat, ${g.c||'-'}g carbs.</div></div></div></div>`;
 const mini=SZ.slice(1).map((k,i)=>bar(LBL[k][0],v(k),+g[k]||0,'g',t<r?(rg[i+1]>=0?C3[cls(rg[i+1])]:'rgba(255,255,255,.3)'):(rg[i+1]===0?C3.g:ACC))).join('');
 if(t===r){const p=g.k?v('k')/g.k:0;return`<div class="card dp"><div class="dph">${ring(p,rg[0]===0?'var(--G)':'#fff',pctT(p))}<div><b>Today so far</b><div class="sm">${Math.max(0,(+g.k||0)-v('k'))} kcal left of your ${g.k||'-'} kcal goal.</div></div></div>${bar('Calories',v('k'),+g.k||0,' kcal',rg[0]===0?C3.g:ACC,1)}<div class="pb2">${mini}</div></div>`}
 const dr=dayRag(t),logged=SZ.some(k=>m[k]!==undefined&&m[k]!=='');
 const head=!logged?['No food logged','Nothing was recorded for this day.',ring(0,'transparent',IDOT)]:dr===0?['Macros hit','Every macro was on target.',ring(1,'var(--G)',ICK)]:dr===1?['Close on macros','Some macros were near but not on target.',ring(1,'var(--A)',IDOT)]:dr===2?['Macros missed','At least one macro was well off target.',ring(1,'var(--R)',IX)]:['Part logged','Not every macro was filled in.',ring(.5,'#fff',IDOT)];
 return`<div class="card dp"><div class="dph">${head[2]}<div><b>${head[0]}</b><div class="sm">${head[1]}</div></div></div>${logged?bar('Calories',v('k'),+g.k||0,' kcal',rg[0]>=0?C3[cls(rg[0])]:'rgba(255,255,255,.3)',1)+`<div class="pb2">${mini}</div>`:''}</div>`}
function dayWork(t){const sl=S.solo&&S.solo.d===t?S.solo.k.split('|'):null;if(sl){const pp=S.plans.find(x=>x.id===sl[0]);if(pp&&pp.days[+sl[1]])return pp.days[+sl[1]]}const p=activePlan();ensureSched();const s=S.sch&&S.sch[t];return p&&s!=null?p.days[s%p.days.length]:null}
function workPanel(){const t=today(),r=realToday(),d=dayWork(t),fd=!!(S.fd||{})[t],n=d?d.ex.length:0,c=Math.min(n,(S.checks[t]||[]).filter(Boolean).length),title=d?`${esc(d.name)}${d.body?` - ${esc(d.body)}`:''}`:'';
 if(!d&&!fd)return`<div class="card dp"><div class="dph">${ring(0,'transparent',IDOT)}<div><b>Rest day</b><div class="sm">${t<r?'No workout was planned.':t>r?'Nothing planned for this day.':'No workout planned today. You can still start one below.'}</div></div></div></div>`;
 if(t>r)return`<div class="card dp"><div class="dph">${ring(0,'transparent')}<div><b>Planned</b><div class="sm">${title||'A workout'}, ${n?`${n} exercise${n===1?'':'s'}`:'no exercises added yet'}.</div></div></div></div>`;
 if(fd)return`<div class="card dp"><div class="dph">${ring(1,'var(--G)',ICK)}<div><b>Workout done</b><div class="sm">${title||'Session complete'}</div></div></div>${n?bar('Exercises',n,n,'',C3.g,1):''}</div>`;
 const p=n?c/n:0;
 if(t===r)return`<div class="card dp"><div class="dph">${ring(p,'#fff',pctT(p))}<div><b>Today’s workout</b><div class="sm">${title}</div></div></div>${bar('Exercises done',c,n,'',ACC,1)}</div>`;
 return c?`<div class="card dp"><div class="dph">${ring(p,'var(--A)',IDOT)}<div><b>Part done</b><div class="sm">${title}: ${c} of ${n} exercises ticked off.</div></div></div>${bar('Exercises done',c,n,'',C3.a,1)}</div>`:`<div class="card dp"><div class="dph">${ring(1,'var(--R)',IX)}<div><b>Workout missed</b><div class="sm">${title} was planned but not done.</div></div></div></div>`}
function diet(){return diet0().replace('<h1>Diet</h1>','<h1>Diet</h1>'+dietPanel()).replace('<div class="card"><h2>Today</h2>',`<div class="card"><h2>${today()===realToday()?'Today\u2019s totals':'Totals for this day'}</h2>`)+eatCard()}
function planner(){if(D)return builder();return`<h1>Workout</h1>${workPanel()}`+startCard()+planner0().replace('<h1>Workout plans</h1>','<h2 style="font-size:22px;margin:22px 2px 10px">Your plans</h2>')}
/* ---------- v15: saved meals, editable goals, Coming up, macros rings, goals ---------- */
let GF=null,SMI=null;
function sheet(h){let o=$('#sheet');if(!h){o&&o.remove();return}if(!o){o=document.createElement('div');o.id='sheet';document.body.appendChild(o)}o.innerHTML=`<div class="mwb" data-a="shx"></div><div class="card mwc" role="dialog">${h}</div>`}
const dLbl=d=>d===realToday()?'today':d===addDays(realToday(),-1)?'yesterday':'on '+new Date(d+'T12:00').toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'short'});
const fD=d=>new Date(d+'T12:00').toLocaleDateString('en-GB',{day:'numeric',month:'short'});
function savedCard(){const L=S.saved||[];
 return`<div class="card"><h2>Saved meals</h2>${L.length?L.map((x,i)=>`<div class="sr"><div class="del" data-a="dels" data-i="${i}">Delete</div><div class="in smr" data-a="smask" data-i="${i}">${x.img?`<img src="${x.img}" alt="">`:`<span class="smph">${ico(IC.diet)}</span>`}<div class="smt"><b>${esc(x.n)}</b> <span>- ${Math.round(x.k)} kcal</span><div class="sm">${x.p}g protein, ${x.f}g fat, ${x.c}g carbs</div><button class="glink" data-a="smpic" data-i="${i}">${x.img?'Change picture':'Add picture'}</button></div></div></div>`).join('')+'<p class="sm">Tap a meal to add it to your day. Swipe left to delete.</p>':'<p class="sm">Turn on Save for later when you log a meal and it will appear here.</p>'}<input type="file" id="smfi" accept="image/*" style="position:fixed;left:-9999px;top:0;opacity:0" tabindex="-1" aria-hidden="true"></div>`}
function diet15(){const t=today();return diet0().replace('<h1>Diet</h1>','<h1>Diet</h1>'+dietPanel()).replace('<div class="card"><h2>Today</h2>',`<div class="card"><h2>${t===realToday()?'Today’s totals':'Totals for this day'}</h2>`).replace('<div class="card"><h2>Body metrics</h2>',savedCard()+'<div class="card"><h2>Body metrics</h2>')+eatCard()}
function shrink(file,cb){const im=new Image();im.onload=()=>{const m=360,r=Math.min(1,m/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*r);c.height=Math.round(im.height*r);c.getContext('2d').drawImage(im,0,0,c.width,c.height);cb(c.toDataURL('image/jpeg',.72));URL.revokeObjectURL(im.src)};im.src=URL.createObjectURL(file)}
document.addEventListener('change',e=>{if(e.target.id==='smfi'&&e.target.files&&e.target.files[0]&&SMI!=null){const i=SMI;shrink(e.target.files[0],u=>{if(S.saved[i]){S.saved[i].img=u;save();render()}});e.target.value=''}});
/* Coming up */
function nextUp(){const p=activePlan();if(!p||!p.days.length)return null;ensureSched();const r=realToday();for(let i=0;i<42;i++){const d=addDays(r,i),s=S.sch[d];if(s!=null&&!(S.fd||{})[d])return{i,d,day:p.days[s%p.days.length]}}return null}
function comingUp(l){const n=nextUp();if(!n)return`<div class="cu"><span class="when">Coming up</span><span class="big" style="font-size:20px">No plan yet</span><span class="sub">Build one in the Workout tab.</span></div>`;
 const w=n.i===0?'today':n.i===1?'tomorrow':n.i<7?'on '+new Date(n.d+'T12:00').toLocaleDateString('en-GB',{weekday:'long'}):'on '+fD(n.d),x=n.day;
 const pills=`<div class="pills"><span>${x.ex.length} exercises</span>${x.equip?`<span>Bring ${esc(x.equip)}</span>`:''}</div>`;
 if(l.w===1)return`<div class="cu"><span class="when">Coming up ${w}</span><span class="big" style="font-size:22px">${esc(x.name)}</span>${x.body?`<span class="sub" style="font-size:12px">${esc(x.body)}</span>`:''}</div>`;
 return`<div class="cu"><span class="when">Coming up ${w}</span><span class="big">${esc(x.name)}</span>${x.body?`<span class="sub">${esc(x.body)}</span>`:''}${l.h===2?pills+`<ol>${x.ex.slice(0,5).map(e=>`<li>${esc(e.n||e.act)}</li>`).join('')}${x.ex.length>5?`<li>and ${x.ex.length-5} more</li>`:''}</ol>`:pills}</div>`}
/* Macros rings */
function macroW(l){if(l.w===2&&l.h===2)return wd0(l);const m=S.macros[today()]||{},rs=ragState(),two=l.w===1;
 const it=SZ.map((k,i)=>{const v=+m[k]||0,g=+S.setup[k]||0,p=g?Math.min(1,v/g):0,col=v?(rs[i]>=0?C3[cls(rs[i])]:'#fff'):'rgba(255,255,255,.25)',nm=two?['Cal','Prot','Fat','Carb'][i]:LBL[k][0];
  return`<div class="mr">${ring(p,col,`<text x="25" y="29" text-anchor="middle" font-size="${two?13:11.5}" font-weight="700" fill="#fff" font-family="system-ui">${two?Math.round(p*100)+'%':Math.round(v)}</text>`)}<div><b>${nm}</b><small>${two?Math.round(v)+'/'+g:'of '+g+(k==='k'?'':'g')}</small></div></div>`}).join('');
 return`<h2 style="margin:0 0 6px;font-size:16px">Macros</h2><div class="mg ${two?'two':'four'}">${it}</div>`}
/* Goals */
const GT=['Lose weight','Maintain weight','Gain weight','Gain muscle','Develop'];
if(S.goal&&S.goal.set&&!S.goal2){S.goal2={type:'Custom',name:S.goal.text,sd:realToday(),due:S.goal.due};S.goal=null;save()}
function bmSeries(k,from){return Object.keys(S.bm||{}).filter(d=>d>=from&&S.bm[d][k]!==undefined&&S.bm[d][k]!=='').sort().map(d=>({d,v:+S.bm[d][k]}))}
const dn=d=>Math.round(new Date(d+'T12:00').getTime()/864e5);
function adh(N){const r=realToday();let sc=0,dn2=0;for(let i=1;i<=N;i++){const d=addDays(r,-i);if(S.sch&&S.sch[d]!=null)sc++;if((S.fd||{})[d])dn2++}const den=sc||Math.max(1,Math.round((+S.setup.freq||3)*N/7));return Math.min(1,dn2/den)}
function slope(ser){const L=ser.filter(x=>dn(x.d)>=dn(realToday())-28);if(L.length<2||dn(L[L.length-1].d)-dn(L[0].d)<3)return null;const xs=L.map(x=>dn(x.d)),ys=L.map(x=>x.v),mx=xs.reduce((a,b)=>a+b)/xs.length,my=ys.reduce((a,b)=>a+b)/ys.length;let nu=0,de=0;xs.forEach((x,i)=>{nu+=(x-mx)*(ys[i]-my);de+=(x-mx)**2});return de?nu/de:null}
const r1=v=>Math.round(v*10)/10;
function gCalc(G){const u=U(),t=realToday(),L=bmL(),left=G.due?dn(G.due)-dn(t):null,wk=left!=null?Math.max(left,0)/7:null;let c={u,left,ser:[],start:+G.sv,target:+G.tv,now:null,pct:0,proj:null,sugg:'',fmt:v=>r1(v)+u};
 if(G.type==='Custom'){const tot=Math.max(1,dn(G.due)-dn(G.sd));c.pct=Math.min(1,Math.max(0,(dn(t)-dn(G.sd))/tot));c.fmt=v=>v;c.sugg='Time elapsed towards your deadline.';return c}
 if(G.type==='Develop'){const fx=(G.focus||'').toLowerCase().trim(),p=activePlan(),any=fx&&p&&p.days.some(d=>(d.name+' '+d.body).toLowerCase().includes(fx));const ds=[];
  Object.keys(S.fd||{}).filter(d=>d>=G.sd&&d<=t).forEach(d=>{const w=dayWork(d);if(!any||(w&&(w.name+' '+w.body).toLowerCase().includes(fx)))ds.push(d)});(G.man||[]).forEach(d=>ds.push(d));ds.sort();
  const ser=[{d:G.sd,v:0}];ds.forEach((d,k)=>ser.push({d,v:k+1}));const n=ds.length;
  c.ser=ser;c.start=0;c.now=n;c.target=+G.ts||12;c.fmt=v=>Math.round(v);c.pct=Math.min(1,n/c.target);
  const span=Math.max(7,Math.min(28,dn(t)-dn(G.sd)+1)),recent=ds.filter(d=>dn(d)>dn(t)-span).length,rate=recent/(span/7);
  c.proj=wk!=null&&recent?n+rate*wk:null;const nm=G.focus?esc(G.focus)+' ':'';
  c.sugg=`${n} of ${c.target} ${nm}sessions done.`+(n>=c.target?' Target reached. Nice work.':c.proj!=null?` At your current pace of about ${r1(rate)} a week, you’re on course for ${Math.round(c.proj)} by ${fD(G.due)}.`:wk?` Aim for about ${r1((c.target-n)/Math.max(wk,.15))} a week to hit ${c.target} by ${fD(G.due)}. Tap Record a session after each one.`:'')+(fx&&!any?` None of your plan days mention “${esc(G.focus)}”, so finished workouts count too.`:'');return c}
 if(G.type==='Gain muscle'){const ser=bmSeries('smm',G.sd);if(!ser.length||ser[0].d!==G.sd)ser.unshift({d:G.sd,v:+G.sv});const ms=L.smm?+L.smm.v:+G.sv;let estNow=null;
  if(L.smm&&L.smm.w&&L.w&&Math.abs(+L.w.v-L.smm.w)>=.2){const e=est('smm',L.smm,+L.w.v,L);if(e)estNow=parseFloat(e)}
  c.now=estNow??ms;if(estNow!=null)ser.push({d:t,v:estNow,est:1});c.ser=ser;const a=adh(28),rate=(u==='lb'?.55:.25)*a;c.proj=wk!=null?c.now+rate*wk:null;c.pct=Math.min(1,Math.max(0,(c.now-c.start)/((c.target-c.start)||1)));
  c.sugg=`You’ve done ${Math.round(a*100)}% of your planned workouts in the last 4 weeks.`+(c.proj!=null?` At that rate, expect about ${r1(c.proj)}${u} of muscle by ${fD(G.due)}.`:'')+(estNow!=null?` Estimated now from your latest weight: ${r1(estNow)}${u}.`:'')+' Guide only. Re-measure on a body composition scale to update it.';return c}
 const ser=bmSeries('w',G.sd);if(!ser.length||ser[0].d!==G.sd)ser.unshift({d:G.sd,v:+G.sv});c.ser=ser;c.now=L.w&&L.w.d>=G.sd?+L.w.v:+G.sv;
 if(G.type==='Maintain weight'){const tol=+G.tol||1,off=Math.abs(c.now-c.start);c.target=c.start;c.tol=tol;c.pct=off<=tol?1:Math.max(0,1-(off-tol)/tol);c.sugg=off<=tol?`You’re within your ±${tol}${u} range.`:`You’re ${r1(off-tol)}${u} outside your ±${tol}${u} range.`;return c}
 c.pct=Math.min(1,Math.max(0,(c.now-c.start)/((c.target-c.start)||1)));const s=slope(ser),dir=Math.sign(c.target-c.start),rem=c.target-c.now;
 if(Math.sign(rem)!==dir||rem===0){c.sugg='Target reached. Nice work.';c.pct=1}
 else if(s!=null&&Math.sign(s)===dir){const eta=Math.ceil(rem/s),etaD=addDays(t,eta);c.proj=wk!=null?c.now+s*left:null;c.sugg=G.due&&etaD<=G.due?`On track. At your current rate you’ll reach ${r1(c.target)}${u} around ${fD(etaD)}.`:`At your current rate you’ll be about ${r1(c.proj)}${u} by ${fD(G.due)}. To hit ${r1(c.target)}${u} in time, aim for about ${r1(Math.abs(rem)/Math.max(wk,.15))}${u} a week.`}
 else c.sugg=wk?`Aim for about ${r1(Math.abs(rem)/Math.max(wk,.15))}${u} a week to reach ${r1(c.target)}${u} by ${fD(G.due)}. Log your weight regularly to see your trend.`:'Log your weight regularly to see your trend.';
 return c}
function gChart(G,c,W,H,full){if(!c.ser.length)return'';const x0=dn(G.sd),x1=Math.max(G.due?dn(G.due):x0+28,dn(c.ser[c.ser.length-1].d)),vals=c.ser.map(p=>p.v).concat([c.target,c.start]).concat(c.proj!=null?[c.proj]:[]).concat(c.tol?[c.start+c.tol,c.start-c.tol]:[]);let lo=Math.min(...vals),hi=Math.max(...vals);const pad=(hi-lo)*.15||1;lo-=pad;hi+=pad;
 const pl=full?6:2,pr=full?50:4,pt=6,pb=full?18:4,X=d=>pl+(dn(d)-x0)/((x1-x0)||1)*(W-pl-pr),Y=v=>pt+(hi-v)/(hi-lo)*(H-pt-pb),last=c.ser[c.ser.length-1];
 let o=`<svg class="gchart" viewBox="0 0 ${W} ${H}" style="height:${H}px" aria-hidden="true">`;
 if(c.tol)o+=`<rect x="${pl}" y="${Y(c.start+c.tol)}" width="${W-pl-pr}" height="${Y(c.start-c.tol)-Y(c.start+c.tol)}" fill="rgba(61,220,132,.12)" rx="4"/>`;
 else{o+=`<line x1="${pl}" x2="${W-pr}" y1="${Y(c.target)}" y2="${Y(c.target)}" stroke="rgba(255,255,255,.45)" stroke-dasharray="4 4"/>`;if(G.due)o+=`<line x1="${X(G.sd)}" y1="${Y(c.start)}" x2="${X(G.due)}" y2="${Y(c.target)}" stroke="rgba(255,255,255,.18)" stroke-width="1.5"/>`}
 if(c.proj!=null&&G.due)o+=`<line x1="${X(last.d)}" y1="${Y(last.v)}" x2="${X(G.due)}" y2="${Y(c.proj)}" stroke="color-mix(in srgb,var(--g1) 60%,#fff)" stroke-width="2" stroke-dasharray="2 4" stroke-linecap="round"/>`;
 o+=`<polyline points="${c.ser.map(p=>X(p.d).toFixed(1)+','+Y(p.v).toFixed(1)).join(' ')}" fill="none" stroke="#fff" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>`;
 o+=`<circle cx="${X(last.d)}" cy="${Y(last.v)}" r="4" fill="#fff"/>`;
 if(full){o+=`<text x="${W-pr+6}" y="${Y(c.tol?c.start:c.target)+4}" font-size="11" fill="rgba(255,255,255,.7)" font-family="system-ui">${c.tol?'Range':'Target'}</text><text x="${pl}" y="${H-3}" font-size="10.5" fill="rgba(255,255,255,.55)" font-family="system-ui">${fD(G.sd)}</text>${G.due?`<text x="${W-pr}" y="${H-3}" text-anchor="end" font-size="10.5" fill="rgba(255,255,255,.55)" font-family="system-ui">${fD(G.due)}</text>`:''}`}
 return o+'</svg>'}
function goalW(l){const G=S.goal2;
 if(!G)return`<div class="cu"><span class="when">Goal</span><span class="big" style="font-size:19px">No goal yet</span><button class="btn on" data-a="gnew" style="margin-top:8px">Set a goal</button></div>`;
 if(G.due&&G.due<=realToday())return`<div class="cu"><span class="when">Deadline reached</span><span class="sub" style="font-weight:700;color:#fff">Did you hit “${esc(G.name)}”?</span><div class="pills" style="margin-top:8px"><button class="btn on" data-a="gyes2" style="margin:0">Yes</button><button class="btn" data-a="gno2" style="margin:0">Not yet</button></div></div>`;
 const c=gCalc(G),left=c.left!=null?`${c.left} day${c.left===1?'':'s'} left`:'Ongoing',col='color-mix(in srgb,var(--g1) 50%,#fff)';
 if(l.w===1)return`<div class="cu" data-a="gopen">${ring(c.pct,c.pct>=1?'var(--G)':col,pctT(c.pct))}<span class="gt" style="font-size:13px;font-weight:700;margin-top:4px">${esc(G.name)}</span><span class="when">${left}</span></div>`;
 if(l.h===1)return`<div class="gw" data-a="gopen" style="flex-direction:row;gap:12px;align-items:center"><div style="flex:1;min-width:0"><div class="gt">${esc(G.name)}</div><div style="font-size:20px;font-weight:800;margin:4px 0 2px">${c.now!=null?c.fmt(c.now):Math.round(c.pct*100)+'%'}</div><div class="gs">${c.now!=null&&G.type!=='Custom'?`${c.tol?'aim':'target'} ${c.fmt(c.target)}, `:''}${left}</div></div><div style="width:46%">${G.type==='Custom'?ring(c.pct,col,pctT(c.pct)):gChart(G,c,160,96,false)}</div></div>`;
 return`<div class="gw" data-a="gopen">${gBody(G,c,left,300,104)}</div>`}
function gBody(G,c,left,W,H){return`<div class="gt">${esc(G.name)}</div><div class="gs">${esc(G.type==='Develop'?'Develop '+(G.focus||''):G.type)}, ${left}</div>${G.type==='Custom'?`<div style="display:flex;justify-content:center;margin:10px 0">${ring(c.pct,'#fff',pctT(c.pct))}</div>`:`<div class="gstats"><div><b>${c.fmt(c.start)}</b><span>Start</span></div><div><b>${c.now!=null?c.fmt(c.now):'-'}</b><span>Now</span></div><div><b>${c.tol?'±'+c.tol+c.u:c.fmt(c.target)}</b><span>${c.tol?'Range':'Target'}</span></div></div>${gChart(G,c,W,H,true)}`}<div class="gsug">${c.sugg}</div>`}
function goalSheet(){const G=S.goal2,c=gCalc(G),left=c.left!=null?`${c.left} day${c.left===1?'':'s'} left`:'Ongoing';sheet('<div class="gw">'+gBody(G,c,left,320,160)+'</div>'+(G.type==='Develop'?`<button class="btn big on" data-a="grec" style="margin-top:14px">Record a session</button>${(G.man||[]).length?`<button class="btn" data-a="gundo">Undo last recorded session (${fD(G.man[G.man.length-1])})</button>`:''}`:'')+`<div class="row" style="margin-top:12px"><button class="btn on" data-a="gedit">Edit goal</button><button class="btn" data-a="gclr2">Clear goal</button><button class="btn" data-a="shx" style="margin-left:auto">Close</button></div>`)}
function gForm(){const F=GF,u=U(),L=bmL(),T=F.type,dt=`<label>Deadline${T==='Maintain weight'?' (optional)':''}<input type="date" min="${addDays(realToday(),1)}" data-b="GF.due" value="${esc(F.due||'')}"></label>`;
 let f='';
 if(T==='Lose weight'||T==='Gain weight')f=`<div class="row"><label>Current weight (${u})<input type="number" step="0.1" data-b="GF.sv" value="${esc(F.sv??(L.w?L.w.v:''))}"></label><label>Target weight (${u})<input type="number" step="0.1" data-b="GF.tv" value="${esc(F.tv??'')}"></label></div>`+dt;
 else if(T==='Maintain weight')f=`<div class="row"><label>Weight to hold (${u})<input type="number" step="0.1" data-b="GF.sv" value="${esc(F.sv??(L.w?L.w.v:''))}"></label><label>Allowed range ± (${u})<input type="number" step="0.1" data-b="GF.tol" value="${esc(F.tol??1)}"></label></div>`+dt;
 else if(T==='Gain muscle')f=`<div class="row"><label>Current skeletal muscle (${u})<input type="number" step="0.1" data-b="GF.sv" value="${esc(F.sv??(L.smm?L.smm.v:''))}"></label><label>Muscle to gain (${u})<input type="number" step="0.1" data-b="GF.amt" value="${esc(F.amt??'')}"></label></div>${L.smm?'':'<p class="sm">Tip: log your skeletal muscle in Body metrics on the Diet tab so this stays up to date.</p>'}`+dt;
 else f=`<label>What do you want to develop?<input placeholder="e.g. Shoulders, glutes, V-taper" data-b="GF.focus" value="${esc(F.focus||'')}"></label><label>Sessions to complete<input type="number" data-b="GF.ts" value="${esc(F.ts??'')}" placeholder="e.g. 24"></label><p class="sm">Workouts you finish that mention this in the day name or body parts count towards it.</p>`+dt;
 return`<h2>${S.goal2&&F.edit?'Edit goal':'New goal'}</h2><div class="chips" style="flex-wrap:wrap">${GT.map(g=>`<button class="chip ${T===g?'on':''}" data-a="gtype" data-i="${g}">${g}</button>`).join('')}</div>${f}<label>Name (optional)<input data-b="GF.name" placeholder="We’ll name it for you" value="${esc(F.name||'')}"></label>${F.err?`<p class="err">${F.err}</p>`:''}<button class="btn big on" data-a="gsave">Save goal</button><button class="btn big" data-a="shx">Cancel</button>`}
function gSave(){const F=GF,u=U(),T=F.type,need=(...k)=>k.every(x=>F[x]!==undefined&&F[x]!==''&&!isNaN(+F[x]));const L=bmL();if(F.sv==null&&(T.includes('weight'))&&L.w)F.sv=L.w.v;if(F.sv==null&&T==='Gain muscle'&&L.smm)F.sv=L.smm.v;if(F.tol==null)F.tol=1;
 if(T!=='Maintain weight'&&T!=='Develop'&&!F.due||T==='Develop'&&!F.due)return'Pick a deadline.';
 let G={type:T,sd:realToday(),due:F.due||null};
 if(T==='Lose weight'||T==='Gain weight'){if(!need('sv','tv'))return'Enter your current and target weight.';if(T==='Lose weight'&&+F.tv>=+F.sv)return'Your target should be lower than your current weight.';if(T==='Gain weight'&&+F.tv<=+F.sv)return'Your target should be higher than your current weight.';Object.assign(G,{sv:+F.sv,tv:+F.tv,name:F.name||`Reach ${F.tv}${u}`})}
 else if(T==='Maintain weight'){if(!need('sv'))return'Enter the weight you want to hold.';Object.assign(G,{sv:+F.sv,tv:+F.sv,tol:+F.tol||1,name:F.name||`Stay at ${F.sv}${u}`})}
 else if(T==='Gain muscle'){if(!need('sv','amt'))return'Enter your current muscle and how much to gain.';Object.assign(G,{sv:+F.sv,tv:+F.sv+ +F.amt,name:F.name||`Gain ${F.amt}${u} of muscle`})}
 else{if(!need('ts'))return'Enter how many sessions to complete.';Object.assign(G,{focus:(F.focus||'').trim(),ts:+F.ts,name:F.name||`Develop my ${(F.focus||'physique').trim().toLowerCase()}`})}
 if(F.edit&&S.goal2&&S.goal2.type===T)G.sd=S.goal2.sd;S.goal2=G;return null}
function wd(l){if(l.id==='next')return comingUp(l);if(l.id==='macros')return macroW(l);if(l.id==='goal')return goalW(l);return wd7(l)}
document.addEventListener('click',e=>{const el=e.target.closest('[data-a]');if(!el)return;const a=el.dataset.a,i=+el.dataset.i,t=today();
 if(a==='shx'){sheet(null);GF=null;return}
 else if(a==='editgoal'){const k=el.dataset.i;sheet(`<h2>Daily ${LBL[k][0].toLowerCase()} goal</h2><label>${LBL[k][0]} (${LBL[k][1]})<input type="number" id="gvin" value="${esc(S.setup[k]||'')}"></label><button class="btn big on" data-a="egsave" data-i="${k}">Save</button><button class="btn big" data-a="shx">Cancel</button>`);const n=$('#gvin');n&&(n.setAttribute('inputmode','numeric'),n.focus());return}
 else if(a==='egsave'){const v=+($('#gvin')||{}).value;if(v>0)S.setup[el.dataset.i]=v;sheet(null)}
 else if(a==='smask'){const x=S.saved[i];sheet(`${x.img?`<img class="smbig" src="${x.img}" alt="">`:''}<h2>Have you eaten ${esc(x.n)} ${dLbl(t)}?</h2><p class="sm">${Math.round(x.k)} kcal, ${x.p}g protein, ${x.f}g fat, ${x.c}g carbs</p><div class="row"><button class="btn on" data-a="smyes" data-i="${i}" style="flex:1">Yes, add it</button><button class="btn" data-a="shx" style="flex:1">No</button></div>`);return}
 else if(a==='smyes'){const x=S.saved[i];S.meals=S.meals||{};(S.meals[t]=S.meals[t]||[]).push({n:x.n,k:x.k,p:x.p,f:x.f,c:x.c});addTot(x,1);sheet(null);save();render();evalDay();toast(`${x.n} added to ${dLbl(t)}.`);return}
 else if(a==='smpic'){SMI=i;const f=$('#smfi');f&&f.click();return}
 else if(a==='dels'){S.saved.splice(i,1)}
 else if(a==='gnew'){GF={type:'Lose weight'};sheet(gForm());return}
 else if(a==='gopen'){if(!ED)goalSheet();return}
 else if(a==='gedit'){const G=S.goal2;GF={type:G.type==='Custom'?'Develop':G.type,edit:1,sv:G.sv,tv:G.tv,tol:G.tol,amt:G.type==='Gain muscle'?r1(G.tv-G.sv):undefined,focus:G.focus,ts:G.ts,due:G.due,name:G.name};sheet(gForm());return}
 else if(a==='gtype'){GF.type=el.dataset.i;GF.err='';sheet(gForm());return}
 else if(a==='gsave'){const err=gSave();if(err){GF.err=err;sheet(gForm());return}GF=null;sheet(null);toast('Goal saved.')}
 else if(a==='grec'){const G=S.goal2;(G.man=G.man||[]).push(realToday());save();render();goalSheet();navigator.vibrate&&navigator.vibrate(12);const c=gCalc(G);toast(c.now>=c.target?`Session recorded. That\u2019s ${c.target} of ${c.target}, goal reached!`:`Session recorded. ${c.now} of ${c.target} done.`);if(c.now===c.target)boom('week');return}
 else if(a==='gundo'){const G=S.goal2;(G.man||[]).pop();save();render();goalSheet();return}
 else if(a==='gclr2'){S.goal2=null;sheet(null)}
 else if(a==='gyes2'){(S.goals=S.goals||[]).push({...S.goal2,hit:realToday()});S.goal2=null;boom('month')}
 else if(a==='gno2'){sheet(`<h2>Give yourself more time</h2><div class="row">${[['1 week',7],['2 weeks',14],['1 month',30]].map(x=>`<button class="btn" data-a="gext2" data-i="${x[1]}">${x[0]}</button>`).join('')}</div><button class="btn big" data-a="shx">Cancel</button>`);return}
 else if(a==='gext2'){S.goal2.due=addDays(realToday(),i);sheet(null)}
 else return;save();render()});
/* ---------- v16: refreshed guided tour ---------- */
(()=>{const H=t=>a=>a.find(x=>{const h=x.querySelector('h2');return h&&h.textContent.trim()===t});TOUR.length=0;TOUR.push(
 {t:'home',q:'.hdr',h:'Welcome to Swell',p:'Here’s a quick tour. Tip: pull down from the top of any screen to refresh and get the latest version of the app.'},
 {t:'home',q:'.cal',h:'Your week',p:'Workouts sit on their days. The circle under a day is your diet and the square is your workout: green on target or done, amber close or part done, red missed. Use the arrows to look ahead, and Today to jump back.'},
 {t:'home',q:'.cal .chipw',h:'Your turn',p:'Hold a workout and drag it onto another day. The dashed outline shows where it will land.',base:()=>JSON.stringify(S.sch),ok:b=>JSON.stringify(S.sch)!==b},
 {t:'home',q:'[data-a=wsel]',h:'Start workout',p:'Guided walks you through every set, plate and rest. If a machine is taken, you can switch to another exercise and come back. Solo gives you the checklist and timers to run it yourself.'},
 {t:'home',q:'.wd[data-id=next]',h:'Coming up',p:'Always shows your very next workout and what to bring.'},
 {t:'home',q:'.wd[data-id=goal]',h:'Your goal',p:'Tap to set a goal: lose, maintain or gain weight, gain muscle, or develop a body part. It charts your progress and suggests updates as you log your weight, body metrics and workouts. For a Develop goal, tap Record a session after each one.'},
 {t:'home',q:'.wd[data-id=macros]',h:'Macros',p:'Each ring fills as you eat and turns green, amber or red against your goal.'},
 {t:'home',q:'.grid',h:'Your turn',p:'Hold any widget until everything wiggles. Drag to move, use the corner handle to resize, tap the minus to remove. Widgets show more as they get bigger.',ok:()=>ED,after:()=>{ED=false}},
 {t:'home',q:'[data-a=settings]',h:'Your turn',p:'Tap the gear at the top. It\u2019s where you customise your look, change units, work out your food goals and replay this tour.',ok:()=>!!$('#sheet .setl'),after:()=>{sheet(null)}},
 {t:'diet',q:'.hdr',h:'Your day bar',p:'Tap a day to look back at what you hit, or ahead at what’s planned. Ticks mark winning days, when every goal was hit. The bolt counts the days in a row you’ve logged anything.'},
 {t:'diet',q:'.hdr .wd2:not(.on)',pick:a=>a.find(x=>x.dataset.i>realToday())||a[0],h:'Your turn',p:'Tap another day. We’ll bring you back to today straight after.',ok:()=>VD!=null,after:()=>{VD=null}},
 {t:'diet',q:'.dp',h:'Today so far',p:'Shows how much of your calories and macros you’ve had. On a past day it becomes a summary of whether you hit your goals.'},
 {t:'diet',q:'[data-a=editgoal]',h:'Your goals',p:'Tap any goal number to change it.'},
 {t:'diet',q:'.scanb',h:'Scan label',p:'Take a photo of a nutrition label. Swell reads it on your phone and highlights anything it isn’t sure of, so you can check it.'},
 {t:'diet',q:'[data-a=msv]',h:'Your turn',p:'Tap Save for later. Meals you add with it on go into Saved meals, ready to add again in one tap.',ok:()=>!!M.sv,after:()=>{M.sv=false}},
 {t:'diet',q:'.card',pick:H('Saved meals'),h:'Saved meals',p:'Tap a saved meal and Swell asks if you’ve eaten it today. Add a picture to spot it quickly. Swipe left to delete.'},
 {t:'diet',q:'.card',pick:H('Body metrics'),h:'Body metrics',p:'Your scale readings stay saved until you change them. Log a new weight and Swell estimates the rest, shown in grey under each one.'},
 {t:'diet',q:'.eat',h:'Eating schedule',p:'Add your meal times. Swell nudges you on Home, and “Add reminders to my calendar” gets your phone to notify you.'},
 {t:'plan',q:'.dp',h:'Today’s workout',p:'Tracks how many exercises you’ve done. On a past day it shows whether the workout was done, part done or missed.'},
 {t:'plan',q:'.card',pick:H('Start workout'),h:'Start any workout',p:'Pick a plan and day, then choose Guided or Solo. Set the rest between sets here. It’s saved with that day.'},
 {t:'plan',q:'[data-a=newp]',h:'Your plans',p:'Build a plan with strength or cardio exercises and supersets. Tap the circle to make a plan active and it fills your week on Home. Tap a plan to edit it, swipe left to delete.'},
 {t:'plan',q:'[data-a=imp]',h:'Paste a plan',p:'Already have a plan written out? Paste it here and Swell builds it for you.'},
 {t:'timer',q:'[data-a=tal]',h:'Your turn',p:'Tap +1 set to count a set. Turn on auto-start rest and your rest timer begins on its own.',base:()=>(S.tal||{})[today()]||0,ok:b=>((S.tal||{})[today()]||0)>b},
 {t:'timer',q:'.card',n:1,h:'Rest timer',p:'Set minutes, seconds and milliseconds. The pause icon holds it if you get interrupted.'},
 {t:'timer',q:'[data-a=savt]',h:'Saved timers',p:'Save sets and rest as a timer, like an alarm. Tap one to run it, tap Edit to tweak, swipe left to delete.'})})();
/* ---------- v17: height, required info prompt, food estimates ---------- */
let EST=null;
function hField(){const hu=S.setup.hu||'cm',h=+S.setup.h||0,ti=h?Math.round(h/2.54):0;
 return`<p class="sm" style="margin:12px 0 4px">Height</p><div class="chips" style="padding:0 0 6px">${[['cm','Centimetres'],['ft','Feet and inches']].map(x=>`<button class="chip ${hu===x[0]?'on':''}" data-a="hunit" data-i="${x[0]}">${x[1]}</button>`).join('')}</div>${hu==='cm'?`<label>Height (cm)<input type="number" inputmode="numeric" data-hcm value="${h?Math.round(h):''}"></label>`:`<div class="row"><label>Feet<input type="number" inputmode="numeric" data-hft value="${h?Math.floor(ti/12):''}"></label><label>Inches<input type="number" inputmode="numeric" data-hin value="${h?ti%12:''}"></label></div>`}`}
function hTxt(){const h=+S.setup.h;if(!h)return'not set';if((S.setup.hu||'cm')==='cm')return Math.round(h)+' cm';const ti=Math.round(h/2.54);return`${Math.floor(ti/12)} ft ${ti%12} in`}
document.addEventListener('input',e=>{const el=e.target;if(el.matches('[data-hcm]')){S.setup.h=+el.value||0;save()}else if(el.matches('[data-hft],[data-hin]')){const b=el.closest('.card,.mwc')||document,ft=+(b.querySelector('[data-hft]')||{}).value||0,inch=+(b.querySelector('[data-hin]')||{}).value||0;S.setup.h=(ft||inch)?Math.round((ft*12+inch)*2.54*10)/10:0;save()}});
/* things every user must have; add new ones here and existing users are asked once */
const REQS=[{ok:()=>+S.setup.h>0,why:'height'}];
function reqShow(){let o=$('#req');const miss=S.user&&S.setup.done?REQS.filter(r=>!r.ok()):[];if(!miss.length){o&&o.remove();return}
 if(o)return;o=document.createElement('div');o.id='req';document.body.appendChild(o);
 o.innerHTML=`<div class="mwb"></div><div class="card mwc" role="dialog" aria-label="One more thing"><h2>One more thing</h2><p class="sm">Swell now uses your ${miss.map(r=>r.why).join(' and ')} to work out food estimates for you. Add it to carry on.</p><div id="hbox">${hField()}</div><p class="err" id="reqerr" hidden>Enter your height to carry on.</p><button class="btn big on" data-a="reqsave">Save and continue</button><button class="btn big" data-a="reqest">Save and generate estimated macros</button><p class="sm" style="text-align:center;margin:6px 0 0">Works out your daily calories and macros on your phone using the Mifflin-St Jeor equation.</p></div>`}
const ACT=[['Mostly sitting, little exercise',1.2],['Light: 1 to 3 workouts a week',1.375],['Moderate: 3 to 5 workouts a week',1.55],['Very active: 6 to 7 workouts a week',1.725],['Athlete or physical job plus training',1.9]];
function calcEst(E){const u=U(),wkg=u==='lb'?+E.w*0.4536:+E.w,h=+S.setup.h,age=+E.age;if(!(wkg>0&&h>0&&age>0&&E.sex))return null;
 const bmr=10*wkg+6.25*h-5*age+(E.sex==='Male'?5:-161),tdee=bmr*ACT[(+E.act||2)-1][1];let adj=E.goal==='lose'?-(+E.rate||.5)*1100:E.goal==='gain'?(+E.rate||.25)*1100:0;
 if(E.goal==='lose')adj=Math.max(adj,-tdee*.25);let k=Math.round((tdee+adj)/10)*10;const floor=E.sex==='Male'?1500:1200,floored=k<floor;if(floored)k=floor;
 const p=Math.round(wkg*(E.goal==='maintain'?1.6:E.goal==='lose'?2:1.8)),f=Math.max(Math.round(k*.27/9),Math.round(wkg*.6)),c=Math.max(0,Math.round((k-p*4-f*9)/4));
 return{bmr:Math.round(bmr),tdee:Math.round(tdee/10)*10,k,p,f,c,floored}}
function estForm(){const E=EST,u=U(),r=calcEst(E),opt=(a,v)=>a.map(x=>`<option value="${x[0]}" ${String(x[0])===String(v)?'selected':''}>${x[1]}</option>`).join(''),rl=x=>u==='lb'?`${r1(x/0.4536)} lb`:`${x} kg`;
 const rates=E.goal==='lose'?[.25,.5,.75]:[.25,.5];
 return`<h2>Work out my food goals</h2><p class="sm">A rough daily target from your weight, height, age and goal. It’s worked out on your phone using a standard formula.</p>
 <div class="row"><label>Weight (${u})<input type="number" step="0.1" data-b="EST.w" data-est value="${esc(E.w)}"></label><label>Age<input type="number" data-b="EST.age" data-est value="${esc(E.age)}"></label></div>
 <p class="sm" style="margin:8px 0 4px">Height: <b style="color:#fff">${hTxt()}</b>${+S.setup.h?'':' (add it below)'}</p>${+S.setup.h?'':`<div id="hbox">${hField()}</div>`}
 <p class="sm" style="margin:10px 0 4px">Sex (the formula differs slightly)</p><div class="chips" style="padding:0 0 4px">${['Male','Female'].map(x=>`<button class="chip ${E.sex===x?'on':''}" data-a="estset" data-k="sex" data-i="${x}">${x}</button>`).join('')}</div>
 <label>How active are you?<select data-b="EST.act" data-est>${opt(ACT.map((a,i)=>[i+1,a[0]]),E.act)}</select></label>
 <p class="sm" style="margin:10px 0 4px">Goal</p><div class="chips" style="padding:0 0 4px;flex-wrap:wrap">${[['lose','Lose weight'],['maintain','Maintain'],['gain','Gain / build']].map(x=>`<button class="chip ${E.goal===x[0]?'on':''}" data-a="estset" data-k="goal" data-i="${x[0]}">${x[1]}</button>`).join('')}</div>
 ${E.goal!=='maintain'?`<label>How fast?<select data-b="EST.rate" data-est>${opt(rates.map(x=>[x,`About ${rl(x)} a week${x===rates[rates.length-1]&&E.goal==='lose'?' (fastest)':x===.25?' (steady)':''}`]),E.rate)}</select></label>`:''}
 <div id="estres">${estRes(r)}</div><button class="btn big" data-a="shx">${E.req?'Skip for now':'Cancel'}</button>`}
function estRes(r){if(EST&&!EST.goal)return`<p class="sm" style="margin-top:12px">Choose your goal to see your estimate.</p>`;if(!r){const m=[];if(!(+EST.w>0))m.push('weight');if(!(+S.setup.h>0))m.push('height');if(!(+EST.age>0))m.push('age');if(!EST.sex)m.push('sex');return`<p class="sm" style="margin-top:12px">Add your ${m.join(', ').replace(/, ([^,]*)$/,' and $1')} to see your estimate.</p>`}
 return`<div class="est4"><div><b>${r.k}</b><span>kcal</span></div><div><b>${r.p}g</b><span>Protein</span></div><div><b>${r.f}g</b><span>Fat</span></div><div><b>${r.c}g</b><span>Carbs</span></div></div><p class="sm">Your body uses about ${r.tdee} kcal a day at this activity level.${r.floored?' This is the lowest daily target Swell will suggest, so aim for a slower pace or more activity instead.':''} This is an estimate (the Mifflin-St Jeor formula). Check your progress after 2 to 3 weeks and adjust.</p><button class="btn big on" data-a="estuse">Use these goals</button>`}
function estOpen(){const L=bmL(),g=S.goal2?S.goal2.type:'',f=+S.setup.freq||3;EST={w:L.w?L.w.v:(S.setup.w||''),age:S.setup.age||'',sex:S.setup.sex||'',act:S.setup.act||(f>=6?4:f>=3?3:2),goal:/Lose/.test(g)?'lose':/Gain/.test(g)?'gain':'maintain',rate:/Lose/.test(g)?.5:.25};sheet(estForm())}
document.addEventListener('input',e=>{if(EST&&(e.target.matches('[data-est]')||e.target.matches('[data-hcm],[data-hft],[data-hin]'))&&$('#estres')){S.setup.age=+EST.age||S.setup.age;$('#estres').innerHTML=estRes(calcEst(EST))}});
document.addEventListener('change',e=>{if(EST&&e.target.matches('select[data-est]'))$('#estres').innerHTML=estRes(calcEst(EST))});
function diet(){return diet15().replace('Totals reset every day. Edit them to adjust by hand.</p></div>','Totals reset every day. Tap a goal to change it.</p><button class="btn" data-a="estopen">Work out my goals for me</button></div>')}
document.addEventListener('click',e=>{const el=e.target.closest('[data-a]');if(!el){return}const a=el.dataset.a;
 if(a==='hunit'){S.setup.hu=el.dataset.i;save();document.querySelectorAll('#hbox').forEach(b=>b.innerHTML=hField());return}
 if(a==='reqsave'){if(REQS.every(r=>r.ok())){$('#req').remove();save();render();toast('Thanks, you’re all set.')}else{const er=$('#reqerr');er&&(er.hidden=false)}return}
 if(a==='estopen'){estOpen();return}
 if(a==='estset'){EST[el.dataset.k]=el.dataset.i;if(el.dataset.k==='goal')EST.rate=el.dataset.i==='lose'?.5:.25;sheet(estForm());return}
 if(a==='estuse'){const r=calcEst(EST);if(!r)return;Object.assign(S.setup,{k:r.k,p:r.p,f:r.f,c:r.c,age:+EST.age,sex:EST.sex,act:+EST.act});EST=null;sheet(null);save();render();toast('Goals updated.');return}
 if(a==='shx'&&EST)EST=null},true);
document.addEventListener('click',()=>setTimeout(reqShow,0));
/* ---------- v18: settings menu, light editor ---------- */
const TONES=[['Midnight','#080b13'],['Black','#000000'],['Navy','#0a1024'],['Plum','#130a1c'],['Forest','#06130e'],['Slate','#14171f']];
let LS=0;
function defLights(){const a=+S.gi||75;return[{x:0,y:0,c:'p',r:120,a},{x:100,y:100,c:'s',r:120,a:Math.min(100,a+4)}]}
const lcol=c=>c==='p'?(S.p||'#7f0000'):c==='s'?(S.s||'#000000'):c;
function applyLights(){if(!S.lights||!S.lights.length)return false;const g=S.lights.map(l=>`radial-gradient(${l.r}% ${Math.round(l.r*.7)}% at ${l.x}% ${l.y}%,color-mix(in srgb,${lcol(l.c)} ${l.a}%,transparent),transparent 62%)`).join(',');
 const r=document.documentElement.style;r.setProperty('--g1',S.p||'#7f0000');r.setProperty('--g2',S.s||'#000000');document.body.style.background=g+','+(S.tone||'#080b13');document.body.style.backgroundAttachment='fixed';return true}
function settingsSheet(){const I=p=>ico(p),u=U();sheet(`<h2>Settings</h2><div class="setl">
 <button data-a="lxopen">${I('<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>')}<span>Customise look<small>Colours, light sources and background</small></span></button>
 <button data-a="estopen">${I('<path d="M12 7c-2-2-7-1.5-7 4 0 4.5 3 8.5 5 8.5 1 0 1.2-.5 2-.5s1 .5 2 .5c2 0 5-4 5-8.5 0-5.5-5-6-7-4z"/>')}<span>Work out my food goals<small>Daily calories and macros</small></span></button>
 <button data-a="setunit">${I('<path d="M6 7h12l-2 13H8z"/><path d="M9 7a3 3 0 0 1 6 0"/>')}<span>Weight units<small>Currently ${u==='lb'?'pounds (lb)':'kilograms (kg)'}. Tap to switch.</small></span></button>
 <button data-a="tour">${I('<circle cx="12" cy="12" r="9"/><path d="M10 9l5 3-5 3z"/>')}<span>Replay the guided tour<small>A quick walk through every screen</small></span></button>
 </div><button class="btn big" data-a="shx" style="margin-top:10px">Close</button>`)}
function lxr(){let o=$('#lx');if(!o){o=document.createElement('div');o.id='lx';document.body.appendChild(o)}const L=S.lights,sel=L[LS];
 o.innerHTML=`<div class="lxtop"><b>Customise look</b><button class="btn on" data-a="lxdone" style="margin:0">Done</button></div><p class="hint">Drag the lights to move them. Tap one to change it.</p>${L.map((l,i)=>`<div class="lh ${i===LS?'sel':''}" data-li="${i}" style="left:clamp(30px,${l.x}%,calc(100% - 30px));top:clamp(104px,${l.y}%,calc(100% - 34px));color:${lcol(l.c)}"><i style="background:${lcol(l.c)}"></i></div>`).join('')}
 <div class="card lxp"><p class="sm" style="margin:0 0 4px">Colour scheme</p><div class="chips">${PRE.map((p,i)=>`<button class="chip ${S.p===p[1]&&S.s===p[2]?'on':''}" data-a="pre" data-i="${i}"><span class="sw2" style="background:linear-gradient(135deg,${p[1]},${p[2]})"></span>${p[0]}</button>`).join('')}</div>
 ${sel?`<p class="sm" style="margin:4px 0 4px">Selected light</p><div class="chips">${[['p','Primary'],['s','Secondary']].map(x=>`<button class="chip ${sel.c===x[0]?'on':''}" data-a="lxc" data-i="${x[0]}"><span class="sw2" style="background:${lcol(x[0])}"></span>${x[1]}</button>`).join('')}<label class="chip" style="display:inline-flex;align-items:center;gap:6px;margin:0;color:#fff">Custom<input type="color" data-lxcol value="${/^#/.test(sel.c)?sel.c:lcol(sel.c)}" style="width:28px;height:24px;padding:0;margin:0;border:0;background:none"></label></div>
 <div class="row"><label>Size<input type="range" min="30" max="180" data-lxk="r" value="${sel.r}"></label><label>Strength<input type="range" min="0" max="100" data-lxk="a" value="${sel.a}"></label></div>`:''}
 <div class="row" style="margin-top:4px">${L.length<5?'<button class="btn" data-a="lxadd" style="margin:0">Add light</button>':''}${sel&&L.length>1?'<button class="btn" data-a="lxrm" style="margin:0">Remove light</button>':''}<button class="btn" data-a="lxreset" style="margin:0">Reset</button></div>
 <p class="sm" style="margin:12px 0 4px">Background</p><div class="chips">${TONES.map(t=>`<button class="chip ${(S.tone||'#080b13')===t[1]?'on':''}" data-a="lxtone" data-i="${t[1]}"><span class="sw2" style="background:${t[1]}"></span>${t[0]}</button>`).join('')}</div></div>`;applyBg()}
document.addEventListener('pointerdown',e=>{const h=e.target.closest('#lx .lh');if(!h)return;e.preventDefault();const i=+h.dataset.li;if(LS!==i){LS=i;lxr()}const el=$(`#lx .lh[data-li="${i}"]`);el.classList.add('drag');$('#lx').classList.add('dragging');navigator.vibrate&&navigator.vibrate(8);
 const m=ev=>{const l=S.lights[i];l.x=Math.round(Math.max(-10,Math.min(110,ev.clientX/innerWidth*100)));l.y=Math.round(Math.max(-10,Math.min(110,ev.clientY/innerHeight*100)));el.style.left=`clamp(30px,${l.x}%,calc(100% - 30px))`;el.style.top=`clamp(104px,${l.y}%,calc(100% - 34px))`;applyLights()};
 const u=()=>{document.removeEventListener('pointermove',m);document.removeEventListener('pointerup',u);document.removeEventListener('pointercancel',u);el.classList.remove('drag');const lx=$('#lx');lx&&lx.classList.remove('dragging');save()};
 document.addEventListener('pointermove',m);document.addEventListener('pointerup',u);document.addEventListener('pointercancel',u)});
document.addEventListener('input',e=>{const el=e.target;if(!el.closest('#lx'))return;const l=S.lights[LS];if(!l)return;if(el.dataset.lxk){l[el.dataset.lxk]=+el.value;applyLights()}if(el.dataset.lxcol!==undefined){l.c=el.value;applyLights();const d=$(`#lx .lh[data-li="${LS}"]`);if(d){d.style.color=l.c;d.firstChild.style.background=l.c}}});
document.addEventListener('change',e=>{if(e.target.closest('#lx'))save()});
document.addEventListener('click',e=>{const el=e.target.closest('[data-a]');if(!el)return;const a=el.dataset.a;
 if(a==='settings'){settingsSheet();return}
 if(a==='setunit'){S.setup.u=U()==='lb'?'kg':'lb';save();render();settingsSheet();return}
 if(a==='lxopen'){sheet(null);document.body.classList.add('lxon');if(!S.lights||!S.lights.length)S.lights=defLights();LS=0;lxr();return}
 if(a==='lxdone'){$('#lx').remove();document.body.classList.remove('lxon');save();render();return}
 if(!$('#lx'))return;
 if(a==='pre'){setTimeout(lxr,0);return}
 if(a==='lxc'){S.lights[LS].c=el.dataset.i}
 else if(a==='lxadd'){S.lights.push({x:50,y:40,c:S.lights.length%2?'s':'p',r:90,a:70});LS=S.lights.length-1}
 else if(a==='lxrm'){S.lights.splice(LS,1);LS=Math.max(0,LS-1)}
 else if(a==='lxreset'){S.lights=defLights();S.tone='#080b13';LS=0}
 else if(a==='lxtone'){S.tone=el.dataset.i}
 else return;save();lxr()});
/* ---------- v19: animated tour, macros from the height prompt ---------- */
function tDots(){return`<div class="tdots" aria-hidden="true">${TOUR.map((_,i)=>`<i class="${i<=TU?'on':''}"></i>`).join('')}</div>`}
function swapCard(cd,pos,html,k){const go=()=>{cd.style.cssText=pos;cd.innerHTML=html;cd.dataset.k=k;cd.animate([{opacity:0,transform:'translateY(16px) scale(.97)'},{opacity:1,transform:'none'}],{duration:380,easing:'cubic-bezier(.2,.8,.2,1)'})};
 if(!cd.innerHTML)return go();const a=cd.animate([{opacity:1,transform:'none'},{opacity:0,transform:'translateY(-10px) scale(.97)'}],{duration:170,easing:'cubic-bezier(.4,0,1,1)',fill:'forwards'});a.onfinish=()=>{go();a.cancel()}}
function tourShow(){let o=$('#tour');if(TU==null||!S.user||!S.setup.done){TEL=null;if(o&&!o.dataset.out){o.dataset.out=1;const a=o.animate([{opacity:1},{opacity:0}],{duration:260,fill:'forwards'});a.onfinish=()=>o.remove()}return}
 if(o&&o.dataset.out){o.remove();o=null}
 if(!o){o=document.createElement('div');o.id='tour';o.innerHTML='<div class="tbk"></div><div class="tring" style="opacity:0"></div><div class="tcard"></div>';document.body.appendChild(o);o.animate([{opacity:0},{opacity:1}],{duration:320,easing:'ease-out'})}
 const bk=o.querySelector('.tbk'),rg=o.querySelector('.tring'),cd=o.querySelector('.tcard');
 if(TU>=TOUR.length){TEL=null;if(tab!=='home'){tab='home';return render()}rg.style.opacity=0;bk.style.background='rgba(4,6,12,.76)';bk.style.pointerEvents='';if(cd.dataset.k!=='end')swapCard(cd,'top:30vh',`<h2>You’re all set</h2><p>Put your plan in once and the app does the rest. You can replay this tour any time from Settings at the bottom of Home.</p><button class="btn big on" data-a="tdone2">Let’s go</button>`,'end');return}
 const s=TOUR[TU];if(tab!==s.t){tab=s.t;D=null;return render()}
 const all=[...document.querySelectorAll('#app '+s.q)],el=s.pick?s.pick(all):all[(s.n||0)<0?all.length+s.n:(s.n||0)];if(!el){TU++;TB=null;return tourShow()}
 if(!TB||TB.i!==TU)TB={i:TU,b:s.base?s.base():null};TEL=el;const act=!!s.ok;const tall=el.offsetHeight>innerHeight*.42;el.style.scrollMarginTop='calc(14px + env(safe-area-inset-top,0px))';el.scrollIntoView({block:tall?'start':'center',behavior:cd.innerHTML?'smooth':'auto'});const k=TU;
 setTimeout(()=>{if(TU!==k||tab!==s.t||!el.isConnected)return;const r0=el.getBoundingClientRect(),cap=vh0=>vh0*.44,r={left:r0.left,width:r0.width,top:r0.top,height:Math.min(r0.height,cap(innerHeight)),bottom:r0.top+Math.min(r0.height,cap(innerHeight))},pad=8,vh=innerHeight,top=Math.max(4,r.top-pad),h=Math.min(r.bottom+pad,vh-4)-top,below=r.top+r.height/2<vh/2;
  bk.style.background='';bk.style.pointerEvents=act?'none':'';rg.className='tring'+(act?' go':'');Object.assign(rg.style,{opacity:1,left:(r.left-pad)+'px',top:top+'px',width:(r.width+pad*2)+'px',height:h+'px'});
  const pos=below?`top:${Math.min(top+h+14,vh-260)}px`:`bottom:${Math.min(vh-top+14,vh-260)}px`;
  if(cd.dataset.k===String(k)){cd.style.cssText=pos;return}
  swapCard(cd,pos,`${tDots()}<small>${TU+1} of ${TOUR.length}</small><h2>${s.h}</h2><p>${s.p}</p><div class="row"><button class="btn" data-a="tback" ${TU?'':'disabled'}>Back</button>${act?'<button class="btn" data-a="tnext">Skip this</button>':`<button class="btn on" data-a="tnext">${TU===TOUR.length-1?'Finish':'Next'}</button>`}<button class="btn" data-a="tskip2" style="margin-left:auto">End tour</button></div>`,k)},cd.innerHTML?360:60)}
function tourOk(){const o=$('#tour');if(!o)return;const cd=o.querySelector('.tcard'),rg=o.querySelector('.tring');rg&&rg.classList.add('ok');if(cd){cd.innerHTML=`<div class="tok"><svg viewBox="0 0 44 44" aria-hidden="true"><circle class="ck0" cx="22" cy="22" r="20" fill="var(--G)"/><path class="ck1" d="M13 22.5l6 6L31 16" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/></svg><div><b>Nice, that’s it.</b><div class="sm">On to the next one.</div></div></div>`;cd.dataset.k='ok'}navigator.vibrate&&navigator.vibrate([10,40,10])}
TOUR.forEach(st=>{if(!st.ok)return;const f=st.ok;st.ok=b=>{if(st._t)return Date.now()-st._t>900;if(f(b)){st._t=Date.now();tourOk()}return false};const af=st.after;st.after=()=>{st._t=0;af&&af()}});
document.addEventListener('click',e=>{const el=e.target.closest('[data-a=reqest]');if(!el)return;if(REQS.every(r=>r.ok())){$('#req').remove();save();render();estOpen();EST.req=1;EST.goal='';sheet(estForm())}else{const er=$('#reqerr');er&&(er.hidden=false)}});
/* ---------- v20: what's new for existing users ---------- */
/* Add a RELEASES entry (and bump APP_VER) whenever an update brings a new feature. */
let APP_VER='2026.11.24'; // a let so the newest release block can move it on (v145)
const RELEASES=[{v:'2026.10.24',date:'24 Oct',items:[
 {i:'<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/>',h:'Settings and Customise look',p:'Settings now sits at the bottom of Home. Inside, Customise look lets you drag your background lights anywhere, add more and change their colours.'},
 {i:'<path d="M12 7c-2-2-7-1.5-7 4 0 4.5 3 8.5 5 8.5 1 0 1.2-.5 2-.5s1 .5 2 .5c2 0 5-4 5-8.5 0-5.5-5-6-7-4z"/>',h:'Work out my food goals',p:'Get daily calories and macros worked out from your weight, height, age and goal.'},
 {i:'<path d="M5 12l4.5 4.5L19 7"/>',h:'Record a session',p:'Develop goals now have a Record a session button to count each one.'},
 {i:'<circle cx="12" cy="12" r="9"/><path d="M10 9l5 3-5 3z"/>',h:'Smoother guided tour',p:'The tour glides between steps and celebrates when you try things yourself.'},
 {i:'<path d="M12 3l2.2 5.6L20 9.5l-4.5 3.8L17 19l-5-3-5 3 1.5-5.7L4 9.5l5.8-.9z"/>',h:'Smoother everywhere',p:'Logging a meal, finishing a set or saving anything now gets a quick tick, totals count up and lists glide into place.'},
 {i:'<rect x="4" y="5" width="16" height="14" rx="4"/><path d="M8 10h8M8 14h5"/>',h:'Logged today, tidied up',p:'Meals you log now sit in their own card on the Diet page, just like Saved meals.'}],
 tour:[{t:'home',q:'[data-a=settings]',h:'New: Settings',p:'Settings now lives here. It holds Customise look, your food goals, units and the tour.'},
  {t:'home',q:'[data-a=settings]',h:'Your turn',p:'Tap the gear at the top to have a look inside.',ok:()=>!!$('#sheet .setl'),after:()=>{sheet(null)}},
  {t:'home',q:'.wd[data-id=goal]',h:'New: Record a session',p:'For a Develop goal, tap your goal and use Record a session after each workout that counts.'},
  {t:'diet',q:'[data-a=estopen]',h:'New: Work out my goals',p:'Tap here any time to work out your daily calories and macros from your details and goal.'}]}];
let MINI=null,NEWU=!(S.user&&S.setup.done)||TU===0;
function wrapOk(st){if(!st.ok||st._w)return st;const f=st.ok;st._w=1;st.ok=b=>{if(st._t)return Date.now()-st._t>900;if(f(b)){st._t=Date.now();tourOk()}return false};const af=st.after;st.after=()=>{st._t=0;af&&af()};return st}
function wnShow(){if($('#wn')||$('#req')||$('#splash')||$('#sheet')||$('#lx')||$('#lx2')||AW||TU!=null||!S.user||!S.setup.done)return;
 if(NEWU||!S.seenVer&&!S.tourDone){S.seenVer=APP_VER;save();return}
 if(S.seenVer===APP_VER)return;const R=RELEASES.filter(r=>!S.seenVer||r.v>S.seenVer);S.seenVer=APP_VER;save();if(!R.length)return;
 tab='home';VD=null;render();const items=R.flatMap(r=>r.items),steps=R.flatMap(r=>r.tour||[]);
 const o=document.createElement('div');o.id='wn';o.innerHTML=`<div class="mwb" data-a="wnx"></div><div class="card mwc" role="dialog" aria-label="What’s new"><span class="wnbadge">Updated ${R[R.length-1].date}</span><h2 style="margin:0 0 10px">What’s new</h2>${items.map(x=>`<div class="wni"><span>${ico(x.i)}</span><div><b>${x.h}</b>${x.p}</div></div>`).join('')}${steps.length?'<button class="btn big on" data-a="wntour">Show me how</button>':''}<button class="btn big" data-a="wnx">Got it</button></div>`;document.body.appendChild(o);o._steps=steps}
document.addEventListener('click',e=>{const el=e.target.closest('[data-a]');if(!el)return;const a=el.dataset.a;
 if(a==='wnx'){const o=$('#wn');o&&o.remove();return}
 if(a==='wntour'){const o=$('#wn'),st=o?o._steps:[];o&&o.remove();if(!st.length)return;MINI=TOUR.slice();TOUR.length=0;st.forEach(x=>TOUR.push(wrapOk({...x})));TB=null;TU=0;tab='home';render();return}
 if((a==='tdone2'||a==='tskip2')&&MINI){setTimeout(()=>{TOUR.length=0;MINI.forEach(x=>TOUR.push(x));MINI=null},0)}});
setInterval(wnShow,800);

