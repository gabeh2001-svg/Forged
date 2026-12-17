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
export const AREAS={
 recovery:[
  {name:'winter morning',clock:'2026-12-17T10:30:00Z',run:RECOVERY_RUN},
  {name:'just after midnight',clock:'2026-12-18T00:20:00Z',run:RECOVERY_RUN},
  {name:'clocks go forward',clock:'2026-03-29T09:00:00Z',run:RECOVERY_RUN},
  {name:'summer evening',clock:'2026-07-02T22:45:00Z',run:RECOVERY_RUN}]};
