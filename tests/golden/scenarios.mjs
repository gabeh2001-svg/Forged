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

const PRODUCT_RUN=String(function(){
 let s=41;const rnd=()=>(s=(s*16807)%2147483647)/2147483647,pick=a=>a[Math.floor(rnd()*a.length)],maybe=(v,p=.85)=>rnd()<p?v:null;
 const adds=Object.keys(ADD),out={score:[],from:[],ns:[],doses:[]};
 const names=['Oat bar','Cola','Diet cola','Whey isolate vanilla','Clear whey','Vitamin D3 25 µg tablets','Magnesium oxide 500mg','Creatine monohydrate','Fish oil','Mineral water','Cheddar cheese','Pre-workout caffeine 300mg','Multivitamin','Iron 14mg ferrous fumarate','Zinc 50 mg','Vitamin D 4000 IU'];
 for(let i=0;i<70;i++){const kind=pick(['food','food','drink','protein','supp']);const nm=pick(names);
  const R={n:nm,b:'B',img:'',cat:[],kind,drink:kind==='drink',water:kind==='drink'&&rnd()<.1,kcal:maybe(Math.round(rnd()*500)),sug:maybe(Math.round(rnd()*400)/10),sf:maybe(Math.round(rnd()*150)/10),salt:maybe(Math.round(rnd()*30)/10),fib:maybe(Math.round(rnd()*120)/10),
   prot:maybe(Math.round(rnd()*900)/10),fat:maybe(Math.round(rnd()*400)/10),carb:maybe(Math.round(rnd()*700)/10),fv:Math.round(rnd()*100),ns:rnd()<.3?Math.round(rnd()*30-8):null,srv:rnd()<.4?Math.round(rnd()*80):null,ng:rnd()<.3?pick(['a','b','c','d','e']):'',nova:pick([1,2,3,4,null]),
   add:Array.from({length:Math.floor(rnd()*4)},()=>pick(adds)).concat(rnd()<.1?['e999']:[]),lab:pick(['','en:organic','en:informed-sport','']),ing:pick(['','whey, glycine, taurine','sugar, oats','vitamin d3 (cholecalciferol) 25 µg, magnesium citrate 200 mg','proprietary blend','creatine hcl','zinc 50 mg, vitamin b6 30 mg']),nm,sw:rnd()<.2,cheese:nm==='Cheddar cheese',lbl:rnd()<.1?1:0,edited:rnd()<.1?1:0};
  if(R.kcal!=null)R.kj=R.kcal*4.184;else R.kj=null;
  const r=rtScore(R);out.score.push({score:r.score,note:r.note,parts:r.parts,neg:r.neg.map(x=>[x.k,x.lv,x.sub,x.v]),pos:r.pos.map(x=>[x.k,x.lv,x.sub,x.v]),miss:r.miss,adds:r.adds.map(a=>[a.c,a.r])});
  out.ns.push([nsCalc({...R,sug:R.sug??0,sf:R.sf??0,salt:R.salt??0,fib:R.fib??0,prot:R.prot??0,kj:R.kj??0}),nsTo100(i%20-8,pick(['a','b','c','d','e']),R.drink)])}
 for(let i=0;i<25;i++){const P={product_name:pick(names),brands:'Brand,Other',categories_tags:[pick(['en:beverages','en:sodas','en:mineral-waters','en:cheeses','en:protein-powders','en:dietary-supplements','en:plant-milks','en:snacks'])],nutriments:{'energy-kcal_100g':rnd()<.7?Math.round(rnd()*500):undefined,energy_100g:Math.round(rnd()*2000),sugars_100g:Math.round(rnd()*40),proteins_100g:Math.round(rnd()*90),'saturated-fat_100g':rnd()*10,sodium_100g:rnd()<.5?rnd():undefined,salt_100g:rnd()<.5?rnd()*3:undefined,fiber_100g:rnd()*10},additives_tags:['en:e951','en:E330'].slice(0,Math.floor(rnd()*3)),labels_tags:['en:organic'],ingredients_text:'water, sugar',nutriscore_score:rnd()<.5?5:undefined,nutriscore_grade:'C',nova_group:4,serving_quantity:30};
  const R=rtFrom(P);out.from.push(R)}
 ['Vitamin D3 25 µg','vitamin d 4000 IU','Magnesium citrate 400 mg','zinc 15mg and b12 500mcg','vitamin e 400 iu','vitamin a 3000 iu','folic acid 400 µg','iron 14mg','calcium 1,2 mg'].forEach(t=>out.doses.push([t,supDoses(t)]));
 return out});
const NUTRI_RUN=String(function(){
 let s=53;const rnd=()=>(s=(s*16807)%2147483647)/2147483647,pick=a=>a[Math.floor(rnd()*a.length)];const r=realToday(),out={};
 const sups=[{id:'a',n:'Vitamin D',dose:'25 µg'},{id:'b',n:'Multivitamin'},{id:'c',n:'Magnesium 2 capsules',dose:'375 mg'},{id:'d',n:'Iron',dose:''},{id:'e',n:'Vitamin E 400 IU'},{id:'f',n:'Zinc',dose:'50mg'},{id:'g',n:'Kelp iodine 150 mcg'}];
 for(const sex of ['m','f']){S.setup.sex=sex;S.sup={t:'08:00',list:sups};S.supl={};S.meals={};S.drk={};S.cafl={};
  for(let i=0;i<10;i++){const d=addDays(r,-i);S.supl[d]=sups.filter(()=>rnd()<.5).map(x=>x.id);S.meals[d]=Array.from({length:Math.floor(rnd()*5)},()=>{const m={n:pick(['Chicken salad','Diet coke','Coke zero','Porridge','Steak']),k:Math.round(rnd()*700)};if(rnd()<.7){m.mi={};MNK.concat(['na']).forEach(k=>{if(rnd()<.6)m.mi[k]=Math.round(rnd()*(k==='na'?3000:MN[k]?(Array.isArray(MN[k][2])?MN[k][2][0]:MN[k][2]):1)*100)/100})}if(rnd()<.5)m.sug=Math.round(rnd()*60);if(rnd()<.5)m.sf=Math.round(rnd()*25);if(/coke/i.test(m.n))m.drink=1;return m});
   if(rnd()<.3)S.drk[d]=[{n:'Pepsi max',ml:330,sw:1}];if(rnd()<.3)S.cafl[d]=[{scan:1,sw:1}]}
  const days=Array.from({length:7},(_,i)=>addDays(r,-i)),rr=x=>JSON.parse(JSON.stringify(x,(k,v)=>typeof v==='number'?Math.round(v*1e6)/1e6:v));
  out[sex]={sup:sups.map(x=>supMi(x)),days:days.map(d=>rr(dayMi(d))),range:rr(miRange(days)),watch:days.map(d=>watchList(d)),sweet:days.map(d=>sweetToday(d).n),pct:MNK.map(k=>[k,rni(k),miPct(k,rni(k)*.5)]),rows:rr(mnRows(miRange(days).per))}}
 return out});

const REMIND_RUN=String(function(){
 let s=67;const rnd=()=>(s=(s*16807)%2147483647)/2147483647,pick=a=>a[Math.floor(rnd()*a.length)];const r=realToday(),out={};
 for(let sc=0;sc<8;sc++){
  S.np={};NT.forEach(([k])=>S.np[k]=sc===0?true:rnd()<.6);
  S.eat=rnd()<.7?[{n:'Breakfast',t:'08:00'},{n:'Lunch',t:'12:30'},{n:'Dinner',t:pick(['18:30','19:00'])}]:[];
  S.eodT=pick([undefined,'21:00','22:15']);S.wkEnd=pick([undefined,0,5,6]);
  S.wat={glass:250,btl:{n:'Bottle',ml:750},ev:pick([1,2,3]),from:pick(['08:00','09:00']),to:pick(['20:00','21:00']),goal:rnd()<.3?2000:undefined};
  S.water={};S.water[r]=pick([0,500,2500]);
  S.sup={t:'08:00',list:[{id:'a',n:'Vitamin D',t:'08:00'},{id:'b',n:'Omega 3',t:'20:00'},{id:'c',n:'Sertraline',med:1},{id:'e',n:'Iron',days:[1,3,5]}].filter(()=>rnd()<.8)};S.supl={};S.supl[r]=rnd()<.5?['a']:[];
  S.slp={goal:480,lead:pick([15,30,45]),bed:rnd()<.7?pick(['22:30','23:15','00:30']):undefined,ease:rnd()<.5?false:undefined};
  S.trainAt=pick([undefined,'varies','morning','afternoon','evening']);S.trainT=rnd()<.3?'06:15':undefined;
  S.logH=rnd()<.5?Array.from({length:12},()=>pick([19,20,21,8,13])):[];S.adapt=rnd()<.2?false:undefined;
  S.meals={};if(rnd()<.5)S.meals[r]=[{n:'x',k:100}];
  S.fast=rnd()<.4?{on:1,plan:'16:8',start:pick(['12:00','10:30']),rem:1,long:rnd()<.3?{st:Date.now()-5*36e5,h:24}:null}:{on:0,plan:'16:8',start:'12:00',rem:1,long:null};
  S.cyc=rnd()<.5?{on:true,p:[{s:addDays(r,-40),e:addDays(r,-36)},{s:addDays(r,-12-Math.floor(rnd()*14)),e:undefined}],d:{},rem:rnd()<.8?undefined:false,pmsr:undefined}:undefined;PMSL=null;
  try{ensureSched()}catch(_){}
  out['s'+sc]=remPlan().map(x=>[x.k,x.t,x.at.toISOString(),x.p||null])}
 return out});

const DIET_RUN=String(function(){
 const t=realToday();S.fold={'diet:Nutrition':0,'diet:Body and habits':0};S.meals={};S.meals[t]=[{n:'Porridge',k:350,p:12,f:8,c:55,fb:6},{n:'Chicken salad',k:450,p:40,f:18,c:20,rough:1}];
 S.macros={};S.macros[t]={k:800,p:52,f:26,c:75,fb:6};S.saved=[{n:'Porridge',k:350,p:12,f:8,c:55}];S.recipes=[{n:'Chilli',sv:4,items:[{n:'Beef mince',g:500,k:1250,p:100,f:90,c:0}]}];
 S.bc={'5000159459228':{n:'Oat bar',b:'Brand',k100:420,at:1}};S.burn={};S.burn[t]=300;S.rsave=[{c:'5000159459228',n:'Oat bar',b:'Brand',s:55,R:{n:'Oat bar'},at:1}];
 tab='diet';render();
 const out=[];[...document.querySelectorAll('#app>*')].forEach(e=>{if(e.matches('nav,.navfade'))return;const h=e.querySelector(':scope>h2,:scope>.mnh h2,:scope>.mfh span,:scope>.dlab,:scope>.lab,:scope .lab');
  out.push([e.tagName.toLowerCase(),[...e.classList].filter(c=>!/^(fhid|shut|fd|glide2)$/.test(c)).sort().join('.'),(e.matches('h3')?e.dataset.t||e.textContent:h?h.textContent:'').trim().replace(/\s+/g,' ').slice(0,40)])});
 const acts=[...new Set([...document.querySelectorAll('#app [data-a]')].map(e=>e.dataset.a))].sort();
 return{cards:out,actions:acts,hero:(document.querySelector('#app .dp')||{}).textContent.replace(/\s+/g,' ').trim().slice(0,200)}});

const TRAIN_RUN=String(function(){
 let s=71;const rnd=()=>(s=(s*16807)%2147483647)/2147483647,pick=a=>a[Math.floor(rnd()*a.length)];const t=realToday(),out={plans:[],pr:[],st:null,e1:[]};
 const EQ=['Barbell','Dumbbell','Machine','Cable','Body Weight','Kettlebell','Smith machine','Cardio'],TY=['Rep Range','Target Reps','Reps','Until Failure','Time Under Tension'];
 for(const unit of ['kg','lb']){S.setup.u=unit;S.xh={};S.pr={};
  for(let i=0;i<30;i++){const n=pick(['Bench press','Back squat','Deadlift','Overhead press','Barbell row','Incline dumbbell press','Lat pulldown','Leg press','Bicep curl','Romanian deadlift'])+' '+i;
   const e={n,eq:pick(EQ),t:pick(TY),s:1+Math.floor(rnd()*5),w:Math.round(rnd()*80),v:pick(['8-12','10','6 - 8','12','45',''])};if(e.t==='Until Failure'&&rnd()<.6){e.flo=8;e.fhi=12}
   const k=n.toLowerCase();S.xh[k]=[];for(let j=0;j<Math.floor(rnd()*3);j++){const d=addDays(t,-(j*3+1)-Math.floor(rnd()*3)),lw=Math.round(rnd()*60)+10;S.xh[k].push({d,s:Array.from({length:1+Math.floor(rnd()*5)},()=>({w:rnd()<.8?lw:lw-5,r:6+Math.floor(rnd()*8)}))})}
   if(rnd()<.2)S.xh[k].push({d:t,s:[{w:50,r:5}]});S.xh[k].sort((a,b)=>a.d<b.d?-1:1);
   const p=xPlan(e);out.plans.push([unit,e.t,e.eq,e.v,p.w,p.r,p.sug,p.need??null,p.last?p.last.d:null,xTop(e),xStep(e),xLastTxt(e)])}
  AW={};for(let i=0;i<25;i++){const ex={n:pick(['Bench press','Squat','Deadlift','Overhead press','Pull up'])};const set={w:rnd()<.2?0:Math.round(rnd()*120),r:1+Math.floor(rnd()*15)};const k=ex.n.toLowerCase();S.xh[k]=S.xh[k]||[{d:addDays(t,-5),s:[{w:40,r:5}]}];delete AW.prm;prCheck(ex,set);out.pr.push([unit,ex.n,set,AW.prm||null,JSON.parse(JSON.stringify(S.pr[k]))])}
  S.setup.w=unit==='lb'?180:80;S.setup.sex=unit==='lb'?'f':'m';out['st_'+unit]=[stBest(),stSection().replace(/\s+/g,' ').slice(0,1500)]}
 [[100,1],[100,5],[100,10],[100,12],[100,13],[0,5],[60,0]].forEach(([w,r])=>out.e1.push(e1rm(w,r)));AW=null;return out});

const WORKOUT_RUN=String(function(){S.fold={'plan:Your plans':0,'plan:Reports':0};S.wlog=[{n:'Upper',done:3,of:3,d:addDays(realToday(),-2)}];tab='plan';D=null;render();
 const out=[];[...document.querySelectorAll('#app>*')].forEach(e=>{if(e.matches('nav,.navfade'))return;const h=e.querySelector(':scope>h2,:scope b,:scope .lab');out.push([e.tagName.toLowerCase(),[...e.classList].filter(c=>!/^(fhid|shut|fd|glide2)$/.test(c)).sort().join('.'),(e.matches('h3')?e.dataset.t||e.textContent:h?h.textContent:'').trim().replace(/\s+/g,' ').slice(0,40)])});
 return{cards:out,actions:[...new Set([...document.querySelectorAll('#app [data-a]')].map(e=>e.dataset.a))].sort()}});

// Diet in depth (2.0 Phase 7): before Diet is rebuilt as one view, every block's full text and every button it offers,
// in six situations. Text is the visible text (innerText), so hidden or folded content doesn't count.
const DIETX_DUMP=String.raw`;const out=[];[...document.querySelectorAll('#app>*')].forEach(e=>{if(e.matches('nav,.navfade,script,style'))return;const cs=getComputedStyle(e);if(cs.display==='none')return;
 out.push({el:e.tagName.toLowerCase()+'.'+[...e.classList].filter(c=>!/^(fhid|shut|fd|glide2|in|on|op)$/.test(c)).sort().join('.'),text:(e.innerText||'').replace(/\s+/g,' ').trim().slice(0,600),
  acts:[...new Set([...e.querySelectorAll('[data-a]')].filter(x=>getComputedStyle(x).display!=='none').map(x=>x.dataset.a+(x.dataset.i!=null?':'+x.dataset.i:'')))].sort()})});return out`;
const dx=body=>String(function(){/*B*/}).replace('/*B*/',body+DIETX_DUMP);
const DX_RICH="const t=realToday();S.fold={'diet:Nutrition':0,'diet:Body and habits':0};S.meals={};S.meals[t]=[{n:'Porridge',k:350,p:12,f:8,c:55,fb:6},{n:'Chicken salad',k:450,p:40,f:18,c:20,rough:1}];S.macros={};S.macros[t]={k:800,p:52,f:26,c:75,fb:6};S.saved=[{n:'Porridge',k:350,p:12,f:8,c:55}];S.burn={};S.burn[t]=300;";
const DX_HEAVY=DX_RICH+"S.eat=[{n:'Breakfast',t:'08:00'},{n:'Lunch',t:'12:30'},{n:'Dinner',t:'19:00'}];S.fast={on:1,plan:'16:8',start:'12:00',rem:1,long:null};S.cyc={on:true,asked:1,p:[{s:addDays(t,-12)}],d:{}};S.bm={};[1,3,5,8,12].forEach(i=>{S.bm[addDays(t,-i)]={w:82+i*.1}});S.fp={d:{},skip:{}};S.fp.d[addDays(t,1)]=[{n:'Chilli',k:600,p:40,f:20,c:50}];S.prep={};S.water={};S.water[t]=1250;S.recipes=[{n:'Chilli',sv:4,items:[{n:'Beef mince',g:500,k:1250,p:100,f:90,c:0}]}];S.rth=[{n:'Oat bar',s:55}];S.rsave=[{c:'5000159459228',n:'Oat bar',b:'Brand',s:55,R:{n:'Oat bar'},at:1}];";
const DIETX_AREA=[
 {name:'new user, nothing logged',clock:'2026-12-17T13:10:00Z',run:dx("S.meals={};S.macros={};S.fold={};tab='diet';render();")},
 {name:'a day with food',clock:'2026-12-17T13:10:00Z',run:dx(DX_RICH+"tab='diet';render();")},
 {name:'sections folded',clock:'2026-12-17T13:10:00Z',run:dx(DX_RICH.replace("S.fold={'diet:Nutrition':0,'diet:Body and habits':0}","S.fold={}")+"tab='diet';render();")},
 {name:'heavy user',clock:'2026-12-17T13:10:00Z',run:dx(DX_HEAVY+"tab='diet';render();")},
 {name:'heavy user in pounds',clock:'2026-12-17T13:10:00Z',run:dx(DX_HEAVY+"S.setup.u='lb';tab='diet';render();")},
 {name:'looking at yesterday',clock:'2026-12-17T13:10:00Z',run:dx(DX_HEAVY+"S.meals[addDays(t,-1)]=[{n:'Toast',k:250,p:8,f:6,c:40}];VD=addDays(t,-1);tab='diet';render();")}];

// Settings in depth (2.0 Phase 7): before Settings is built in one place, every group, row, subtitle and switch
const SET_DUMP=String.raw`;settingsSheet();await new Promise(r=>setTimeout(r,400));const L=document.querySelector('#sheet .setl');const out=[];let g='';
 [...L.children].forEach(e=>{if(e.matches('p.setg')){g=e.textContent;return}const rows=e.matches('.sgrp')?[...e.children]:[e];rows.forEach(b=>{if(!b.dataset||!b.dataset.a)return;const sm=b.querySelector('small');
  out.push([g,b.dataset.a,(b.querySelector('span')?.firstChild?.textContent||'').trim(),sm?sm.textContent:'',b.classList.contains('tog')?(b.classList.contains('on')?'switch on':'switch off'):'row'])})});
 out.push(['sheet',[...document.querySelectorAll('#sheet .mwc>[data-a]')].map(x=>x.dataset.a).join(',')]);return out`;
const sx=body=>String(async function(){/*B*/}).replace('/*B*/',body+SET_DUMP);
const SETX_AREA=[
 {name:'default',clock:'2026-12-17T13:10:00Z',run:sx("")},
 {name:'most things changed',clock:'2026-12-17T13:10:00Z',run:sx("S.tipsOff=true;S.wuOff=true;S.setup.u='lb';S.motion='yes';S.liquid=false;S.trainAt='evening';S.trainT='18:30';S.wkEnd=5;S.lastBk=Date.now()-3*864e5;S.cyc={on:true,asked:1,p:[],d:{}};S.setup.diet='veg';S.nat='matcha';natSet('matcha');")}];

// Workout in depth (2.0 Phase 7): every block's visible text and buttons, before the page is built in one place
const wx=body=>String(function(){/*B*/}).replace('/*B*/',body+"tab='plan';render();"+DIETX_DUMP);
const WX_DAY="ensureSched();const t=realToday();S.sch=S.sch||{};S.sch[t]=0;";
const WORKX_AREA=[
 {name:'no plans',clock:'2026-12-17T10:30:00Z',run:wx("S.plans=[];S.active=null;S.sch={};")},
 {name:'rest day',clock:'2026-12-17T10:30:00Z',run:wx("ensureSched();S.sch[realToday()]=undefined;delete S.sch[realToday()];")},
 {name:'workout day',clock:'2026-12-17T10:30:00Z',run:wx(WX_DAY)},
 {name:'heavy user',clock:'2026-12-17T10:30:00Z',run:wx(WX_DAY+"S.plans.push({id:'p2',name:'Full body',days:[{name:'Full',ex:[{n:'Deadlift',s:3,r:'5',w:100}]}],perWeek:3});S.clog={};S.clog[addDays(t,-1)]=[{k:'run',m:30,e:6}];S.wlog=[{n:'Upper',done:3,of:3,d:addDays(t,-2)}];S.xh={'bench press':[{d:addDays(t,-2),sid:1,s:[{w:40,r:8},{w:40,r:8}]}]};S.trainAt='evening';")},
 {name:'past day',clock:'2026-12-17T10:30:00Z',run:wx(WX_DAY+"VD=addDays(realToday(),-1);")},
 {name:'heavy user, sections open',clock:'2026-12-17T10:30:00Z',run:wx(WX_DAY+"S.plans.push({id:'p2',name:'Full body',days:[{name:'Full',ex:[{n:'Deadlift',s:3,r:'5',w:100}]}],perWeek:3});S.clog={};S.clog[addDays(t,-1)]=[{k:'run',m:30,e:6}];S.wlog=[{n:'Upper',done:3,of:3,d:addDays(t,-2)}];S.fold={'plan:Your plans':0,'plan:Reports':0,'plan:Today':0,'plan:Recovery':0};")},
 {name:'no plans, sections open',clock:'2026-12-17T10:30:00Z',run:wx("S.plans=[];S.active=null;S.sch={};S.fold={'plan:Your plans':0,'plan:Reports':0,'plan:Today':0};")}];

// Full-screen pages in depth (2.0 Phase 7): Water, Caffeine, Sleep and Supplements, empty and in use
const FS_DUMP=String.raw`;await new Promise(r=>setTimeout(r,300));const W=document.querySelector('#fs .fsw');const out=[];[...W.children].forEach(e=>{const cs=getComputedStyle(e);if(cs.display==='none')return;
 out.push({el:e.tagName.toLowerCase()+'.'+[...e.classList].filter(c=>!/^(fx|in|on|open)$/.test(c)).sort().join('.'),text:(e.innerText||'').replace(/\s+/g,' ').trim().slice(0,500),acts:[...new Set([...e.querySelectorAll('[data-a]')].filter(x=>getComputedStyle(x).display!=='none').map(x=>x.dataset.a+(x.dataset.i!=null?':'+x.dataset.i:'')))].sort()})});return out`;
const fx=(k,body)=>String(async function(){/*B*/}).replace('/*B*/',body+"fsOpen('"+k+"');"+FS_DUMP);
const FS_USE="const t=realToday();S.water={};S.water[t]=1250;S.water[addDays(t,-1)]=2100;S.water[addDays(t,-3)]=1800;S.sleep={};S.sleep[t]={a:23*60-1440,b:7*60};S.sleep[addDays(t,-1)]={a:-60,b:6.5*60};S.slp={bed:'23:00',lead:30,goal:480};S.cafl={};S.cafl[t]=[{mg:95,t:Date.now()-3*36e5,n:'Flat white'}];S.sup={list:[{id:'a',n:'Vitamin D',dose:'1000 IU',t:'08:00',days:[0,1,2,3,4,5,6]},{id:'b',n:'Creatine',dose:'5 g',t:'12:00',days:[0,1,2,3,4,5,6]}],taken:{}};S.sup.taken[t]=['a'];";
const FSX_AREA=[];
for(const k of ['water','caf','sleep','supp']){FSX_AREA.push({name:k+' empty',clock:'2026-12-17T13:10:00Z',run:fx(k,"")},{name:k+' in use',clock:'2026-12-17T13:10:00Z',run:fx(k,FS_USE)})}

// Widgets in depth (2.0 Phase 7): the exact HTML each Home widget draws, every size, empty and in use
const WIDS=['next','macros','goal','work','bring','water','supp','sleep','caf','cyc','micro','shop','food','prep','musc','mood','ach'];
const WD_DUMP=String.raw`;const out={};for(const id of WIDS)for(const [w,h] of [[1,1],[2,1],[2,2]]){let r;try{r=wd({id,w,h})}catch(e){r='ERROR '+e.message}out[id+' '+w+'x'+h]=String(r).replace(/\s+/g,' ')}return out`;
const wdx=body=>String(function(){/*B*/}).replace('/*B*/',"const WIDS="+JSON.stringify(WIDS)+";"+body+WD_DUMP);
const WD_USE="const t=realToday();S.macros={};S.macros[t]={k:1200,p:80,f:40,c:120,fb:12};S.meals={};S.meals[t]=[{n:'Porridge',k:350,p:12,f:8,c:55}];S.water={};S.water[t]=1250;S.cafl={};S.cafl[t]=[{mg:95,t:Date.now()-3*36e5,n:'Flat white'}];S.sleep={};S.sleep[addDays(t,-1)]={a:-60,b:420};S.sleep[t]={a:-30,b:450};S.slp={bed:'23:00',lead:30,goal:480};S.wlog=[{n:'Upper',done:3,of:3,d:addDays(t,-2)}];S.prl=[{t:'Bench press 60 kg',d:addDays(t,-2)}];S.pr={'bench press':{w:60,r:5}};S.md={};S.md[t]={m:4,e:3};ensureSched();S.sch[t]=0;";
const WIDX_AREA=[
 {name:'new person',clock:'2026-12-17T13:10:00Z',run:wdx("S.macros={};S.meals={};S.water={};S.cafl={};S.sleep={};S.wlog=[];S.prl=[];S.pr={};")},
 {name:'in use',clock:'2026-12-17T13:10:00Z',run:wdx(WD_USE)},
 {name:'in use, liquid off, goal set, cycle on',clock:'2026-12-17T13:10:00Z',run:wdx(WD_USE+"S.liquid=false;S.goal2={type:'Lose weight',name:'Lose 5 kg',sd:addDays(t,-30),due:addDays(t,60),sv:85,tv:80};S.cyc={on:true,asked:1,p:[{s:addDays(t,-3)}],d:{}};")},
 {name:'rest day, sleep page on',clock:'2026-12-17T13:10:00Z',run:wdx(WD_USE+"delete S.sch[t];S.slp.on=true;")}];
export const AREAS={
 widgetsx:WIDX_AREA,
 pagesx:FSX_AREA,
 workoutx:WORKX_AREA,
 settingsx:SETX_AREA,
 dietx:DIETX_AREA,
 workout:[{name:'a plan and a recent workout',clock:'2026-12-17T10:30:00Z',run:WORKOUT_RUN}],
 training:[{name:'winter',clock:'2026-12-17T10:30:00Z',run:TRAIN_RUN}],
 diet:[{name:'a day with food',clock:'2026-12-17T13:10:00Z',run:DIET_RUN},{name:'sections folded',clock:'2026-12-17T13:10:00Z',run:DIET_RUN.replace("S.fold={'diet:Nutrition':0,'diet:Body and habits':0}","S.fold={}")}],
 reminders:[
  {name:'winter morning',clock:'2026-12-17T07:10:00Z',run:REMIND_RUN},
  {name:'late evening',clock:'2026-12-17T23:30:00Z',run:REMIND_RUN},
  {name:'before clocks go forward',clock:'2026-03-27T20:00:00Z',run:REMIND_RUN},
  {name:'before clocks go back',clock:'2026-10-23T20:00:00Z',run:REMIND_RUN}],
 product:[{name:'scores',clock:'2026-12-17T10:30:00Z',run:PRODUCT_RUN}],
 nutrition:[{name:'winter',clock:'2026-12-17T10:30:00Z',run:NUTRI_RUN},{name:'clocks go forward',clock:'2026-03-29T09:00:00Z',run:NUTRI_RUN}],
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
