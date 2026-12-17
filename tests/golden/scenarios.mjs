// Scenarios for the before-and-after checks (tests/golden/run.mjs). Each run() is sent into the page as text, so it
// can only use what the page has. Data is made from a fixed pseudo-random sequence, so every run is the same.
const RECOVERY_RUN=String(function(){
 let s=7;const rnd=()=>(s=(s*16807)%2147483647)/2147483647,pick=a=>a[Math.floor(rnd()*a.length)];
 const NAMES=['Bench press','Incline dumbbell press','Close grip bench','Cable fly','Dips','Bench dips','Face pulls','Upright row','Overhead press','Lateral raise','Front raise','Shrugs',
  'Chin ups','Lat pulldown','Straight arm pulldown','Barbell row','Seated cable row','Romanian deadlift','Sumo deadlift','Deadlift','Good morning','Back extension','Hip thrust','Glute kickback',
  'Hip abduction','Copenhagen plank','Leg press','Bulgarian split squat','Back squat','Nordic curl','Calf raise','Hammer curl','Farmer carry','Barbell curl','Tricep pushdown','Skull crusher',
  'Russian twist','Plank','Hanging leg raise','Kettlebell swing','Power clean','Burpee','Sled push','Mystery move','Rowing machine'];
 const auto={};NAMES.forEach(n=>auto[n]=muAuto(n));
 const out={auto,ready:{}};const now=Date.now();
 [-2,0,0.4,1,5,19,21,30,47,49,70,100,170].forEach(h=>out.ready[h]=muReady(now+h*36e5));
 const t=realToday();
 for(let sc=0;sc<6;sc++){S.xh={};S.fd={};
  const days=[0,1,2].map(i=>({name:'Day '+i,ex:[0,1,2,3].map(()=>{const n=pick(NAMES);const e={n,s:1+Math.floor(rnd()*5),r:'8',w:20};if(rnd()<.2)e.t='Until Failure';if(n==='Rowing machine')e.eq='Cardio';return e})}));
  if(sc===3)days[0].ex[0].mu={p:['calf'],s:['ham']};
  S.plans=[{id:'g'+sc,name:'G',days}];S.active='g'+sc;
  days.forEach((d,i)=>d.ex.forEach(e=>{const k=e.n.toLowerCase().replace(/\s+/g,' ');const n=Math.floor(rnd()*3);
   for(let j=0;j<n;j++){const hAgo=Math.floor(rnd()*200);const sid=now-hAgo*36e5;const d2=new Date(sid);const ds=new Date(d2.getTime()-d2.getTimezoneOffset()*6e4).toISOString().slice(0,10);
    (S.xh[k]=S.xh[k]||[]).push({d:ds,sid:rnd()<.8?sid:undefined,s:Array.from({length:1+Math.floor(rnd()*5)},()=>({w:20,r:8}))})}}));
  if(sc%2===0)S.fd[addDays(t,-1-sc%3)]=1;
  ensureSched&&ensureSched();
  const M=muLoad(),round=o=>JSON.parse(JSON.stringify(o,(k,v)=>typeof v==='number'?Math.round(v*1e6)/1e6:v));
  const fits=days.map(d=>muFit(d,M)),best=muBest(S.plans[0],M,days[0]),adv=muAdvice();
  out['s'+sc]=round({M,fits,best:best&&{i:best.i,f:best.f},adv:adv&&{red:adv.f.red,score:adv.f.score,alt:adv.alt&&adv.alt.i},names:muNames(Object.keys(M.m))})}
 return out});

const STREAKS_RUN=String(function(){
 let s=11;const rnd=()=>(s=(s*16807)%2147483647)/2147483647;const r=realToday(),out={};
 const kinds=['fd','meals','water','cafl','supl','checks','wins','macros','bm','clog'];
 for(let sc=0;sc<5;sc++){['fd','meals','water','cafl','supl','checks','wins','macros','bm','clog'].forEach(k=>S[k]={});
  S.setup.k=2100;S.setup.p=140;S.setup.f=70;S.setup.c=230;if(sc===4){S.setup.f=0}
  const p=[.9,.6,.35,.97,.75][sc];
  for(let i=0;i<150;i++){const d=addDays(r,-i);if(i===0&&sc===2)continue;if(rnd()>p)continue;const k=kinds[Math.floor(rnd()*kinds.length)];
   if(k==='macros'){S.macros[d]={k:2100+Math.round((rnd()-.5)*700),p:140-Math.round(rnd()*60),f:70+Math.round((rnd()-.4)*40),c:230+Math.round((rnd()-.5)*80)};if(rnd()<.2)S.macros[d].p=''}
   else if(k==='water')S.water[d]=Math.round(rnd()*2000);else if(k==='wins'||k==='fd'||k==='bm')S[k][d]=1;else S[k][d]=[{n:'x'}]}
  const K=stk2();const days={};for(let i=0;i<40;i++){const d=addDays(r,-i);days[d]=[showed(d)?1:0,dayRag(d)]}
  S.done=r;const rag=ragState();delete S.wins[r];evalDay();const won=!!S.wins[r];const g=S.setup;S.macros[r]={k:g.k+(sc*30),p:g.p-sc*6,f:g.f+sc*2,c:g.c-sc*4};delete S.wins[r];evalDay();const won2=[ragState(),!!S.wins[r]];
  out['s'+sc]={n:K.n,rest:[...K.rest].sort(),days,rag,won,won2}}
 return out});
const PERIODIC_RUN=String(async function(){const out={};const r=realToday();const calls=[];boom=k=>calls.push(k);S.wins={};
 for(let i=1;i<=40;i++)if(i%5!==0)S.wins[addDays(r,-i)]=1;
 for(const thr of [50,80,90]){S.setup.thr=thr;calls.length=0;S.lastW=addDays(r,-10);S.lastM=addDays(r,-35).slice(0,7);periodic();await new Promise(z=>setTimeout(z,1400));out['thr'+thr]={calls:[...calls],lastW:S.lastW,lastM:S.lastM}}
 return out});

const CYCLE_RUN=String(function(){
 let s=23;const rnd=()=>(s=(s*16807)%2147483647)/2147483647;const r=realToday(),out={};
 for(let sc=0;sc<6;sc++){const p=[];let d=addDays(r,-200-Math.floor(rnd()*20));const base=[28,31,24,35,27,29][sc];
  while(d<=r){const len=base+Math.round((rnd()-.5)*[2,8,3,12,0,4][sc]);const pl=3+Math.floor(rnd()*4);const e=rnd()<.85?addDays(d,pl-1):undefined;p.push({s:d,e});d=addDays(d,len)}
  if(sc===2)p.length=1;if(sc===4){p[p.length-1].e=undefined}
  const dd={};p.forEach(x=>{if(rnd()<.7){for(let k=1;k<=8;k++)if(rnd()<.5)dd[addDays(x.s,-k)]={sy:[rnd()<.2?'Good energy':'Cramps']}}});
  S.cyc={on:true,p,d:dd,len:sc===3?30:undefined,fd:sc%2?1:0,hc:sc===5?'y':undefined};S.setup.k=2000+sc*100;S.setup.f=70;S.setup.c=220;S.setup.done=true;delete S.cyT;PMSL=null;
  const st=cycStats(),now={},ph={};for(let i=-45;i<=45;i+=3){const x=addDays(r,i);const n=cycNow(x);now[x]=n&&{day:n.day,next:n.next,ov:n.ov,ph:n.ph,toNext:n.toNext,ongoing:n.ongoing};ph[x]=cyPhaseOf(x)}
  const prof=cyProfile().map(x=>[x.ph,x.a]);const adj=cyAdjToday();cyTApply();
  out['s'+sc]={st:{len:st.len,pl:st.pl,L:st.L,n:st.n,sd:Math.round(st.sd*1e6)/1e6},pms:pmsLen(),now,ph,prof,adj:adj&&{a:adj.a,ph:adj.ph,day:adj.day},setup:[S.setup.k,S.setup.f,S.setup.c],cyT:S.cyT}}
 return out});
const METAB_RUN=String(function(){
 let s=31;const rnd=()=>(s=(s*16807)%2147483647)/2147483647;const out={est:[],adapt:[],use:[]};const r=realToday();
 for(let i=0;i<40;i++){S.setup.u=rnd()<.3?'lb':'kg';S.setup.h=150+Math.round(rnd()*45);S.setup.bmrM=rnd()<.2?1200+Math.round(rnd()*800):undefined;
  S.setup.est=rnd()<.5?{steps:[3000,6500,10000,14000][Math.floor(rnd()*4)],job:['desk','feet','phys'][Math.floor(rnd()*3)],wk:[0,2,3.5,5.5][Math.floor(rnd()*4)],type:['weights','cardio','mixed'][Math.floor(rnd()*3)],min:[30,45,60,90][Math.floor(rnd()*4)],bf:rnd()<.3?12+Math.round(rnd()*25):undefined}:undefined;
  const E={w:S.setup.u==='lb'?120+Math.round(rnd()*150):50+Math.round(rnd()*70),age:18+Math.floor(rnd()*55),sex:rnd()<.5?'Male':'Female',days:i===7?'':Math.floor(rnd()*8),life:['sit','feet','phys'][Math.floor(rnd()*3)],goal:['lose','maintain','recomp','gain'][Math.floor(rnd()*4)],rate:[.25,.5,.75][Math.floor(rnd()*3)]};
  out.est.push([E,calcEst(E),burnParts(E)])}
 for(let i=0;i<10;i++){S.setup.u=i%3?'kg':'lb';S.macros={};S.bm={};S.cyc=i===4?{on:true,p:[{s:addDays(r,-70),e:addDays(r,-66)},{s:addDays(r,-40),e:addDays(r,-36)},{s:addDays(r,-9),e:addDays(r,-5)}],d:{}}:undefined;PMSL=null;
  const days=[10,20,30,45,28,40,26,35,50,30][i];const w0=(S.setup.u==='lb'?180:80)+rnd()*5,slope=(rnd()-.5)*.15;
  for(let k=1;k<=days;k++){const d=addDays(r,-k);if(rnd()<.85)S.macros[d]={k:i===9&&k%2?500:1800+Math.round(rnd()*800)};if(rnd()<[.3,.1,.5,.2,.4,.6,.15,.3,.25,.4][i])S.bm[d]={w:Math.round((w0-slope*k+(rnd()-.5)*1.2)*10)/10}}
  const a=adaptKcal();out.adapt.push(a);
  if(a.tdee){for(const gt of ['Lose weight','Gain muscle','Maintain']){S.goal2={type:gt};S.setup.k=2000;S.setup.p=150;S.setup.f=70;S.setup.c=200;const b=document.createElement('button');b.dataset.a='aduse';document.body.appendChild(b);b.click();b.remove();out.use.push([gt,S.setup.k,S.setup.f,S.setup.c,S.adSeen])}}}
 try{sheet(null)}catch(_){}return out});
export const AREAS={
 cycle:[
  {name:'winter',clock:'2026-12-17T10:30:00Z',run:CYCLE_RUN},
  {name:'clocks go forward',clock:'2026-03-29T09:00:00Z',run:CYCLE_RUN},
  {name:'clocks go back',clock:'2026-10-25T23:30:00Z',run:CYCLE_RUN}],
 metabolism:[
  {name:'winter',clock:'2026-12-17T10:30:00Z',run:METAB_RUN},
  {name:'summer',clock:'2026-07-02T22:45:00Z',run:METAB_RUN}],
 streaks:[
  {name:'winter morning',clock:'2026-12-17T10:30:00Z',run:STREAKS_RUN},
  {name:'just after midnight',clock:'2026-12-18T00:20:00Z',run:STREAKS_RUN},
  {name:'clocks go forward',clock:'2026-03-29T09:00:00Z',run:STREAKS_RUN},
  {name:'clocks go back',clock:'2026-10-25T23:30:00Z',run:STREAKS_RUN},
  {name:'periodic, new week and month',clock:'2027-01-04T09:00:00Z',run:PERIODIC_RUN},
  {name:'periodic, mid month',clock:'2026-12-17T09:00:00Z',run:PERIODIC_RUN}],
 recovery:[
  {name:'winter morning',clock:'2026-12-17T10:30:00Z',run:RECOVERY_RUN},
  {name:'just after midnight',clock:'2026-12-18T00:20:00Z',run:RECOVERY_RUN},
  {name:'clocks go forward',clock:'2026-03-29T09:00:00Z',run:RECOVERY_RUN},
  {name:'summer evening',clock:'2026-07-02T22:45:00Z',run:RECOVERY_RUN}]};
