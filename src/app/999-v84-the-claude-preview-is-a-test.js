/* ===== v84: the Claude preview is a test bench: no intro, tips or pop-ups, every feature switched on, demo data ===== */
// The live site is unaffected (PREVIEW is false on netlify.app and localhost).
if(PREVIEW){
 (function(){const st=document.createElement('style');st.textContent='.ftip,#splash,#wn,#req{display:none!important}body.spon{overflow:auto!important}';document.head.appendChild(st)})();
 document.querySelectorAll('#splash').forEach(e=>e.remove());document.body.classList.remove('spon');
 splash=function(){};wnShow=function(){};reqShow=function(){const o=$('#req');o&&o.remove()};tipCheck=function(){};
 Object.assign(S,{tourDone:1,npAsked:1,seenA2HS:1,wqUsed:1,seenVer:APP_VER});
 try{if(!S.nat)S.nat='basalt';const L=NAT[S.nat];if(L&&!S.natSeeded){S.p=L.p;S.s=L.s;S.tone=L.tone;S.lights=null;S.natSeeded=1}}catch(_){}
 // every widget on Home, including the new ones
 if(!S.prevW){S.prevW=1;S.lay=S.lay||[];[{id:'water',w:1,h:1},{id:'caf',w:1,h:1},{id:'macros',w:2,h:1},{id:'shop',w:2,h:1},{id:'micro',w:1,h:1},{id:'cyc',w:1,h:1},{id:'sleep',w:1,h:1},{id:'supp',w:1,h:1}].forEach(x=>{if(!S.lay.some(l=>l.id===x.id))S.lay.push(x)})}
 // cycle tracking on with a few months of history
 const t=realToday();S.cyc=S.cyc||{};if(!S.cyc.on){S.cyc.on=1;NM.cyc='Cycle'}
 if(!(S.cyc.p||[]).length){S.cyc.p=[{s:addDays(t,-88),e:addDays(t,-84)},{s:addDays(t,-59),e:addDays(t,-55)},{s:addDays(t,-30),e:addDays(t,-25)},{s:addDays(t,-1),e:null}];S.cyc.d={[addDays(t,-30)]:{fl:'h',sy:['Cramps','Tired']},[addDays(t,-59)]:{fl:'m',sy:['Cramps']},[t]:{fl:'m',sy:['Cramps','Bloating']}}}
 // a day that's nearly done, so the water can overflow when you add a glass
 if(!S.prevSeed){S.prevSeed=1;S.water=S.water||{};S.water[t]=Math.max(0,(typeof watGoal==='function'?watGoal(t):2000)-150);S.meals=S.meals||{};if(!(S.meals[t]||[]).length){S.meals[t]=[{n:'Overnight oats',k:501,p:18,f:9,c:86},{n:'Chicken burrito bowl',k:512,p:62,f:6,c:53}];}if(!S.macros[t]||!+S.macros[t].k)S.macros[t]={k:1013,p:80,f:15,c:139};
  S.cafl=S.cafl||{};if(!(S.cafl[t]||[]).length)S.cafl[t]=[{t:480,mg:126,n:'Flat white',k:0}];
  if(!(S.recipes||[]).length)S.recipes=[{id:'rdemo1',n:'Chicken burrito bowl',sv:4,items:[{q:'680 g chicken breast',nm:'Chicken breast',g:680,k:1027,p:211,f:21,c:0,ri:null},{q:'185 g basmati rice',nm:'Rice',g:185,k:650,p:14,f:2,c:145,ri:null},{q:'1 can black beans',nm:'Black beans',g:240,k:310,p:21,f:1,c:56,ri:null},{q:'2 peppers',nm:'Peppers',g:300,k:60,p:3,f:1,c:12,ri:null}],steps:['Cook the rice.','Grill the chicken and slice it.','Warm the beans and divide everything between four bowls.']},{id:'rdemo2',n:'Overnight oats',sv:1,items:[{q:'80 g oats',nm:'Oats',g:80,k:300,p:10,f:6,c:50,ri:null},{q:'200 ml semi-skimmed milk',nm:'Milk',g:200,k:94,p:7,f:3,c:9,ri:null},{q:'1 banana',nm:'Banana',g:120,k:107,p:1,f:0,c:27,ri:null}],steps:['Mix everything in a jar and leave it in the fridge overnight.']}];
  const D=SHD();if(!D.stores.length){D.stores.push({id:'sdemo',n:'Tesco',items:[]});D.cur='sdemo'}
  try{const ws=fpWs(0);FP().d[ws]=[{r:'rdemo2',sv:1},{r:'rdemo1',sv:1}];FP().d[addDays(ws,1)]=[{r:'rdemo2',sv:1},{r:'rdemo1',sv:1}];fpSync()}catch(_){}}
 if(!S.prevW2){S.prevW2=1;try{ensureSched();const a=activePlan();if(a){S.sch[t]=0;a.days[0].ex=[{n:'Bench press',eq:'Barbell',s:3,t:'Reps',v:8},{n:'Overhead press',eq:'Barbell',s:3,t:'Reps',v:8},{n:'Incline dumbbell press',eq:'Dumbbell',s:3,t:'Reps',v:10},{n:'Lateral raise',eq:'Dumbbell',s:3,t:'Reps',v:15},{n:'Tricep pushdown',eq:'Cable',s:3,t:'Reps',v:12}]}}catch(_){}}
 save();
}

render();periodic();reqShow();
