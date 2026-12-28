// Journey tests: the things people actually do, end to end in headless Chromium. Written against the app as it is
// (the existing app is the specification), so later phases can't change them without anyone noticing.
//   node tests/journeys.mjs            run all
//   node tests/journeys.mjs water calm run some by name
import fs from 'fs';
import os from 'os';
import path from 'path';
import {open,seedUser} from './lib/app.mjs';

const J={};const ok=(c,m)=>{if(!c)throw new Error(m)};
const act=(p,a,i,root='')=>p.evaluate(([a,i,root])=>{const b=[...document.querySelectorAll(`${root} [data-a="${a}"]`)].find(x=>i==null||x.dataset.i==String(i));if(b){b.click();return true}return false},[a,i,root]);
const fake=(p,a,i)=>p.evaluate(([a,i])=>{const b=document.createElement('button');b.dataset.a=a;if(i!=null)b.dataset.i=i;document.querySelector('#app').appendChild(b);b.click();b.remove()},[a,i]);
const wait=ms=>new Promise(r=>setTimeout(r,ms));

J.tabs=async({p})=>{for(const t of ['home','diet','plan','timer']){await p.evaluate(t=>{tab=t;render()},t);await wait(350);const n=await p.evaluate(()=>document.querySelectorAll('#app .card,#app .wd').length);ok(n>0,`${t} shows nothing`)}};

J.water=async({p})=>{const before=await p.evaluate(()=>+((S.water||{})[today()]||0));ok(await act(p,'wadd',null,'#app .wd[data-id=water]'),'no add button on the Water widget');await wait(300);
 const after=await p.evaluate(()=>+((S.water||{})[today()]||0));ok(after>before,`water didn't go up (${before} -> ${after})`);
 const undo=await p.evaluate(()=>{const t=document.querySelector('.sw-pill.u:not(.out) button');if(t){t.click();return true}return false});ok(undo,'no Undo pill after adding water');await wait(300);
 ok(await p.evaluate(()=>+((S.water||{})[today()]||0))===before,'Undo didn’t take the water back off')};

// since 2.0 Phase 4 a meal is described in the one Log box: tap it, type a sentence, press Enter
J.describe=async({p})=>{await p.evaluate(()=>{tab='diet';render()});await wait(300);
 ok(await act(p,'lgopen',null,'#app'),'no Log box on Diet');await wait(300);
 await p.fill('#sheet [data-lgq]','two eggs on toast with butter');await wait(150);
 ok(await p.evaluate(()=>!!document.querySelector('#sheet .lgr.est')),'a sentence should offer Estimate first');
 await p.press('#sheet [data-lgq]','Enter');
 let use=false;for(let i=0;i<40&&!use;i++){await wait(250);use=await p.evaluate(()=>!!document.querySelector('[data-a=dsuse]'))}ok(use,'no estimate appeared within 10 seconds');
 const items=await p.evaluate(()=>document.querySelectorAll('.dsr .dsi').length);ok(items>=2,`expected eggs, toast and butter, saw ${items} items`);
 // Use fills in the Log a meal form; Add meal logs it
 await act(p,'dsuse');await wait(500);ok(await p.evaluate(()=>M&&M.k>200&&/eggs/i.test(M.n||'')),'Use didn’t fill in the meal');
 const s0=await p.evaluate(()=>JSON.stringify(S).length);ok(await act(p,'addm',null,'#app'),'no Add meal button');await wait(500);
 ok(await p.evaluate(()=>JSON.stringify(S).length)>s0&&await p.evaluate(()=>JSON.stringify(S).includes('Two eggs on toast')),'the meal wasn’t logged')};

J.findfood=async({p})=>{await p.evaluate(()=>{tab='diet';render()});await wait(300);
 ok(await act(p,'lgopen',null,'#app'),'no Log box on Diet');await wait(300);
 await p.fill('#sheet [data-lgq]','scrambled eggs');let n=0;for(let i=0;i<40&&!n;i++){await wait(150);n=await p.evaluate(()=>document.querySelectorAll('#sheet [data-a=lgf]').length)}
 ok(n>0,'typing a food shows no Foods from the food table');
 ok(await p.evaluate(()=>/scrambled/i.test(document.querySelector('#sheet [data-a=lgf] b').textContent)),'first food isn’t scrambled egg');
 const k0=await p.evaluate(()=>((S.meals||{})[today()]||[]).length);
 await p.click('#sheet [data-a=lgf]');await wait(300);ok(await p.evaluate(()=>!!document.querySelector('#sheet [data-lfg]')),'no weight sheet');
 await p.fill('#sheet [data-lfg]','150');await wait(100);ok(await p.evaluate(()=>+document.querySelector('#sheet [data-v=k]').textContent>150),'kcal didn’t update for 150 g');
 await p.click('#sheet [data-a=lfadd]');await wait(400);
 const m=await p.evaluate(()=>((S.meals||{})[today()]||[]).slice(-1)[0]);ok(await p.evaluate(()=>((S.meals||{})[today()]||[]).length)===k0+1&&/150 g/.test(m.n)&&m.k>150&&m.mi,'food not logged with its weight and nutrients');
 ok(await p.evaluate(()=>!!document.querySelector('.sw-pill.u button')),'no Undo after adding');};
J.builder=async({p})=>{await p.evaluate(()=>{tab='plan';render();const pl=S.plans[0];D=JSON.parse(JSON.stringify(pl));D.total=D.days.length;D.sel=0;D.eid=pl.id;X={eq:'Bar',t:'Target Reps',bar:20};view='builder';render()});await wait(400);
 const g=()=>p.evaluate(()=>D.days[0].ex.map(e=>e.g?'s':'-').join(''));
 await p.click('#app [data-a=sslk]');await wait(300);ok((await g()).startsWith('ss'),'linking didn’t make a superset');
 await p.click('#app [data-a=sslk].on');await wait(300);ok(!(await g()).includes('s'),'unlinking didn’t split the superset');
 await p.fill('.xf [data-b="X.n"]','Goblet squat');await p.click('.xf [data-a=xeq][data-i=KB]');await wait(150);await p.click('.xf [data-a=xdn][data-i="1"]');await wait(150);
 await p.evaluate(()=>{X.s='3';X.v='10';X.w='16'});await p.click('.xf [data-a=addx2]');await wait(500);
 const e=await p.evaluate(()=>D.days[0].ex.slice(-1)[0]);ok(e.n==='Goblet squat'&&e.kb===1&&e.dn===1,'one kettlebell not saved');
 ok(await p.evaluate(()=>/Kettlebell\s*16kg, just one/.test(document.querySelector('#app .card .sr:last-of-type .kv,#app .sr:last-child .kv')?.textContent||[...document.querySelectorAll('#app .kv')].map(x=>x.textContent).join('|'))),'one kettlebell shown wrong');
 ok(await p.evaluate(()=>!/Each hand/.test(document.querySelector('#app').textContent)),'still says Each hand');
 await p.click('#app [data-a=cpday]');await wait(300);await p.click('#sheet [data-a=cpto][data-i="1"]');await wait(300);
 ok(await p.evaluate(()=>D.sel===1&&D.days[1].ex.some(x=>x.n==='Goblet squat')),'copy into Lower didn’t copy');
 await p.click('.sw-pill.u button');await wait(300);ok(await p.evaluate(()=>!D.days[1].ex.some(x=>x.n==='Goblet squat')),'Undo didn’t put Lower back');};
J.workout=async({p})=>{await p.evaluate(()=>{W.k='p1|0'});await fake(p,'awgo');await wait(700);ok(await p.evaluate(()=>!!AW&&!!document.querySelector('#aw')),'guided workout didn’t open');
 await act(p,'wuskip');await wait(700);ok(await p.evaluate(()=>AW.ph)==='go','not on the first exercise after skipping the warm-up');
 await act(p,'awn');await wait(700);await act(p,'awn');await wait(700);ok(await p.evaluate(()=>AW.ph)==='set','not logging a set');
 await act(p,'awn');await wait(700);ok(await p.evaluate(()=>AW.ph)==='rest','no rest after completing a set');
 // leave and resume from Home
 await act(p,'awleave');await wait(700);ok(await p.evaluate(()=>!document.querySelector('#aw')&&!!S.awp),'leaving didn’t keep the workout to resume');
 await p.evaluate(()=>{tab='home';render()});await wait(400);ok(await act(p,'awres')||await act(p,'awhomeres')||await p.evaluate(()=>{const b=[...document.querySelectorAll('#app [data-a]')].find(x=>/resume/i.test(x.textContent));if(b){b.click();return true}return false}),'no Resume on Home');
 await wait(800);ok(await p.evaluate(()=>!!document.querySelector('#aw')),'Resume didn’t reopen the workout');
 // end early, with the confirm
 await act(p,'awend');await wait(400);ok(await p.evaluate(()=>!!document.querySelector('[data-a=awendy]')),'End workout didn’t ask to confirm');
 await act(p,'awendy');await wait(700);const w=await p.evaluate(()=>(S.wlog||[])[0]);ok(w&&w.early,'ending early wasn’t logged as ended early');ok(await p.evaluate(()=>!AW&&!S.awp),'workout still open after ending')};

J.widgets=async({p})=>{await p.evaluate(()=>{tab='home';render()});await wait(300);const had=await p.evaluate(()=>S.lay.some(l=>l.id==='caf'));ok(!had,'test needs Caffeine off Home to start');
 await fake(p,'wgal');await wait(500);ok(await p.evaluate(()=>!!document.querySelector('[data-a=wgadd][data-i=caf]')),'the widget gallery has no Caffeine to add');
 await act(p,'wgadd','caf');await wait(500);ok(await p.evaluate(()=>S.lay.some(l=>l.id==='caf')),'adding Caffeine didn’t put it on Home');
 await p.evaluate(()=>{try{sheet(null)}catch(_){}ED=true;render()});await wait(400);ok(await act(p,'rmw',null,'#app .wd[data-id=caf]'),'no remove button in edit mode');await wait(500);
 ok(await p.evaluate(()=>!S.lay.some(l=>l.id==='caf')),'removing Caffeine didn’t take it off Home');await p.evaluate(()=>{ED=false;render()})};

J.calm=async({p})=>{await p.evaluate(()=>{tab='timer';render()});await wait(300);ok(await act(p,'bropen',null,'#app'),'no Calm row on the Timer page');await wait(500);
 ok(await p.evaluate(()=>!!document.querySelector('#sheet [data-a=brgo]')),'the Calm list didn’t open');await act(p,'brgo','sigh');await wait(900);
 ok(await p.evaluate(()=>!!document.querySelector('#br')),'the breathing session didn’t start');await p.evaluate(()=>brClose());await wait(700);ok(await p.evaluate(()=>!document.querySelector('#br')),'the session didn’t close')};

J.backup=async({p})=>{await p.evaluate(()=>{S.testMark='backup-check';S.water=S.water||{};S.water['2026-01-01']=1234;save()});
 const [dl]=await Promise.all([p.waitForEvent('download',{timeout:8000}),p.evaluate(()=>backupNow())]);const f=path.join(os.tmpdir(),'swell-backup-test.json');await dl.saveAs(f);
 const d=JSON.parse(fs.readFileSync(f,'utf8'));ok(d.app==='swell'&&d.S&&d.S.testMark==='backup-check','the backup file is missing data');
 await p.evaluate(()=>{S.testMark='changed';S.water['2026-01-01']=0;save()});
 const [fc]=await Promise.all([p.waitForEvent('filechooser',{timeout:5000}),p.evaluate(()=>restorePick())]);await fc.setFiles(f);await wait(500);
 ok(await p.evaluate(()=>!!document.querySelector('[data-a=rsgo]')),'restore didn’t ask to confirm');
 await Promise.all([p.waitForNavigation({timeout:8000}),act(p,'rsgo')]);await wait(1500);
 const back=await p.evaluate(()=>[S.testMark,S.water['2026-01-01']]);ok(back[0]==='backup-check'&&back[1]===1234,`restore didn’t bring the data back (${back})`)};

J.settings=async({p})=>{await p.evaluate(()=>settingsSheet());await wait(500);const s=await p.evaluate(()=>[...document.querySelectorAll('#sheet .setl [data-a]')].map(b=>b.dataset.a));
 for(const k of ['bkup','rspick','datakeep','aboutsw'])ok(s.includes(k),`Settings is missing ${k}`);await act(p,'aboutsw');await wait(400);ok(await p.evaluate(()=>/2\.\d/.test((document.querySelector('#sheet .abt')||{}).textContent||'')),'About doesn’t show the version')};

J.recovery=async({p})=>{const r=await p.evaluate(()=>{const t=realToday(),y=addDays(t,-1),sid=Date.now()-5*36e5;S.xh={};
  ['Bench press','Lat pulldown','Shoulder press'].forEach(n=>{S.xh[n.toLowerCase()]=[{d:y,sid,s:[{w:40,r:8},{w:40,r:8},{w:40,r:8},{w:40,r:8}]}]});
  S.nat=Object.keys(NAT)[0];ensureSched();const L=activePlan().days.length,cur=S.sch[t]!=null?S.sch[t]:0;S.sch[t]=cur-((cur%L+L)%L);S.sch[addDays(t,1)]=S.sch[t]+1;save();tab='home';render();
  const A=muAdvice();return A&&{red:A.f.red,alt:A.alt&&A.alt.d.name,today:dayWork(t).name}});
 ok(r&&r.red.length,'yesterday’s upper session didn’t leave any muscles recovering');ok(r.today==='Upper','test setup: today should be Upper');ok(r.alt==='Lower',`expected Lower as the fresher session, got ${r.alt}`);
 // Known issue (STATUS.md): the warning is built but no Home layout shows it today (the workout widget drops it), so
 // the swap is pressed the way the warning's button would press it. Phase 5 makes it visible and tests the button.
 ok(await p.evaluate(()=>/class="wfit"/.test(wHero())),'the workout card doesn’t build the recovery warning');
 await p.evaluate(()=>{const A=muAdvice(),b=document.createElement('button');b.dataset.a='muswap';b.dataset.i=A.alt.i;document.querySelector('#app').appendChild(b);b.click();b.remove()});await wait(500);ok(await p.evaluate(()=>dayWork(realToday()).name)==='Lower','swapping didn’t make today Lower')};

// the recovery body (v146): drawn with WebGL from the real model, a tap on a muscle zooms to it, "Whole body" comes back
J.body=async({p})=>{await p.evaluate(()=>{tab='plan';render()});await wait(400);await p.evaluate(()=>document.querySelector('.mucard .m3').scrollIntoView({block:'center'}));await wait(3000);
 const st=await p.evaluate(()=>({gl:document.querySelector('.m3').classList.contains('gl'),mesh:!!(M3&&M3.P),n:M3&&M3.nV}));ok(st.gl,'the body didn’t start WebGL (it fell back to the simple figure)');ok(st.mesh&&st.n>10000,'the body model didn’t load');
 const pt=await p.evaluate(()=>{const I=M3S.inst,c=M3.info.chest[1].c,q=m3Proj(I.v)(c[0],c[1],c[2]+1),r=I.c.getBoundingClientRect();return{x:r.left+q[0],y:r.top+q[1]}});
 await p.mouse.click(pt.x,pt.y);await wait(1500);ok(await p.evaluate(()=>M3S.sel==='chest'),'tapping the chest didn’t zoom to it');
 ok(await p.evaluate(()=>!!document.querySelector('.mucard .muxpn')),'no readout after zooming');
 await p.evaluate(()=>document.querySelector('.mucard .muxbk').click());await wait(800);ok(await p.evaluate(()=>!M3S.sel),'Whole body didn’t come back')};

// Home (src/views/home.js): one suggestion at most, the paused workout card, edit mode
J.home=async({p})=>{const q=sel=>p.evaluate(s=>document.querySelectorAll('#app '+s).length,sel);
 await p.evaluate(()=>{S.eodT='23:59';S.cyc={on:false};delete S.cyc.asked;S.lay=[{id:'water',w:1,h:1},{id:'caf',w:1,h:1},{id:'goal',w:2,h:1}];delete S.motion;window.LIQUID=window.LIQUID||1;tab='home';render()});await wait(300);
 const offers=await p.evaluate(()=>['.cyoffer','.motc','.nud','.wofr'].map(s=>document.querySelectorAll('#app '+s).length));
 ok(offers.reduce((a,b)=>a+b,0)===1,`expected one suggestion on Home, saw ${offers}`);ok(offers[0]===1,'the cycle offer should win');
 await p.evaluate(()=>{S.cyc.asked=1;render()});await wait(200);ok(await q('.motc')===1&&await q('.cyoffer')===0,'with cycle answered, the water-motion offer is next');
 await p.evaluate(()=>{S.awp={d:realToday(),dn:'Upper',n:3,aw:{ph:'set',e:1,s:2}};render()});await wait(200);ok(await q('.awrc')===1,'no paused-workout card');
 ok(await p.evaluate(()=>document.querySelector('#app .awrc').textContent.includes('Exercise 2 of 3, set 2')),'paused card says where you were');
 const order=await p.evaluate(()=>[...document.querySelectorAll('#app>*')].map(e=>e.className.split(' ').find(c=>['cal','awrc','grid','motc','pills2'].includes(c))).filter(Boolean));
 ok(order.join()==='cal,awrc,motc,grid,pills2',`Home order was ${order}`);
 await p.evaluate(()=>{ED=true;render()});await wait(300);ok(await q('.grid.edit')===1,'edit mode grid');ok(await p.evaluate(()=>!!document.querySelector('[data-a=edone]')),'no Done in edit mode');
 ok(await q('.awrc')===0&&await q('.motc')===0,'no cards in edit mode');
 await p.evaluate(()=>document.querySelector('#app [data-a=rmw][data-i=goal]').click());await wait(300);ok(await p.evaluate(()=>!S.lay.some(l=>l.id==='goal')),'widget not removed');
 ok(await p.evaluate(()=>{const b=document.querySelector('.sw-pill.u:not(.out) button');if(b)b.click();return!!b}),'no Undo after removing a widget');await wait(300);
 ok(await p.evaluate(()=>S.lay.findIndex(l=>l.id==='goal')===2),'Undo didn’t put the widget back where it was');await p.evaluate(()=>{ED=false;render()})};

// a new person's Home is chosen from their goal (four widgets); the sign-up journey itself is pinned in Phase 6
J.newhome=async({p})=>{const r=await p.evaluate(()=>{OB.goal='muscle';OB.w=70;OB.age=30;OB.sex='m';OB.h=180;obFinish();return S.lay.map(l=>l.id).join()});ok(r==='work,macros,musc,water',`new Home was ${r}`)};

// the classic look is retired (data version 2): anyone on it moves to Basalt, old colours kept in classicLook
J.noclassic=async({p})=>{const r=await p.evaluate(()=>({nat:S.nat,dv:S.dataVer,look:document.documentElement.dataset.look,kept:!!S.classicLook}));
 ok(r.nat==='basalt'&&r.look==='basalt'&&r.dv>=2&&r.kept,`classic not moved to Basalt: ${JSON.stringify(r)}`);await p.evaluate(()=>natSet(null));ok(await p.evaluate(()=>S.nat==='basalt'),'choosing no look brought classic back')};

// the Log sheet: usuals with nothing typed, your meals as you type, one tap logs (through the portion sheet)
J.log=async({p})=>{await p.evaluate(()=>{const d=addDays(realToday(),-1);S.meals=S.meals||{};S.meals[d]=[{n:'Porridge with banana',k:380,p:12,f:8,c:60,h:new Date().getHours()}];tab='diet';render()});await wait(200);
 ok(await act(p,'lgopen',null,'#app'),'no Log box');await wait(300);ok(await p.evaluate(()=>/Porridge with banana/.test(document.querySelector('#sheet .lgres').textContent)),'yesterday’s porridge isn’t offered');
 await p.fill('#sheet [data-lgq]','porr');await wait(150);ok(await p.evaluate(()=>document.querySelector('#sheet .lgr[data-a=lgm]').dataset.i)==='Porridge with banana','typing doesn’t find it');
 ok(await p.evaluate(()=>!document.querySelector('#sheet .lgr.est')),'a name shouldn’t make Estimate the main action');
 // Amount opens the portion choice; tapping the row logs one portion straight away, with Undo
 await p.evaluate(()=>document.querySelector('#sheet [data-a=lgma]').click());await wait(300);ok(await p.evaluate(()=>!!document.querySelector('#sheet [data-a=mfadd]')),'Amount should offer portions');await p.evaluate(()=>logOpen('porr'));await wait(200);
 const n0=await p.evaluate(()=>((S.meals||{})[today()]||[]).length);await p.evaluate(()=>document.querySelector('#sheet .lgr[data-a=lgm]').click());await wait(300);
 ok(await p.evaluate(()=>((S.meals||{})[today()]||[]).length)===n0+1,'one tap didn’t log it');ok(await p.evaluate(()=>!!document.querySelector('.sw-pill.u')),'no Undo after logging');
 await p.evaluate(()=>document.querySelector('.sw-pill.u:not(.out) button').click());await wait(300);ok(await p.evaluate(()=>((S.meals||{})[today()]||[]).length)===n0,'Undo didn’t remove it')};
// the brief's measure: logging a usual food takes at most 3 taps from Home (Diet tab, Log box, the food)
J.threetaps=async({p})=>{await p.evaluate(()=>{const d=addDays(realToday(),-1);S.meals=S.meals||{};S.meals[d]=[{n:'Porridge with banana',k:380,p:12,f:8,c:60,h:new Date().getHours()}];tab='home';render()});await wait(300);
 const n0=await p.evaluate(()=>((S.meals||{})[today()]||[]).length);let taps=0;const tap=async sel=>{const el=await p.$(sel);ok(el,'nothing to tap: '+sel);await el.click();taps++;await wait(350)};
 await tap('#app .nav [data-a=tab][data-i=diet]');await tap('#app [data-a=lgopen]');await tap('#sheet .lgr[data-a=lgm]');
 ok(await p.evaluate(()=>((S.meals||{})[today()]||[]).length)===n0+1&&taps<=3,`took ${taps} taps and logged ${await p.evaluate(()=>((S.meals||{})[today()]||[]).length)-n0}`)};

// drinks (src/views/drinks.js): a can of cola counts as water, caffeine and food at once; one Undo takes it all back
J.drinks=async({p})=>{const st=()=>p.evaluate(()=>({w:watOn(today()),caf:((S.cafl||{})[today()]||[]).length,m:((S.meals||{})[today()]||[]).length}));const b=await st();
 await p.evaluate(()=>{tab='diet';render();logOpen('cola')});await wait(200);ok(await p.evaluate(()=>!!document.querySelector('#sheet [data-a=dkopen][data-i=cola]')),'typing cola doesn’t offer the drink');
 await p.evaluate(()=>document.querySelector('#sheet [data-a=dkopen][data-i=cola]').click());await wait(250);await p.evaluate(()=>document.querySelector('#sheet [data-a=dkadd][data-i="cola|330"]').click());await wait(300);
 const a=await st();ok(a.w===b.w+330&&a.caf===b.caf+1&&a.m===b.m+1,`a can of cola should count three ways, got ${JSON.stringify([b,a])}`);
 await p.evaluate(()=>document.querySelector('.sw-pill.u:not(.out) button').click());await wait(300);ok(JSON.stringify(await st())===JSON.stringify(b),'Undo didn’t take it all back');
 await p.evaluate(()=>{drinkOpen('wine')});await wait(200);await p.evaluate(()=>document.querySelector('#sheet [data-a=dkadd][data-i="wine|175"]').click());await wait(300);const w=await st();ok(w.w===b.w&&w.m===b.m+1,'wine should be calories, not water')};

// nutrients, overview first: the week, only what stands out, the rest behind Show all
J.nutrients=async({p})=>{await p.evaluate(()=>{const t=today();S.meals=S.meals||{};S.meals[t]=[{n:'F',k:500,mi:Object.fromEntries(MNK.map(k=>[k,rni(k)*1.05]))}];S.meals[t][0].mi.vd=1;tab='diet';DGO.mn=false;render()});await wait(300);
 const n=await p.evaluate(()=>document.querySelectorAll('#app .mnc .mnb').length);const which=await p.evaluate(()=>[...document.querySelectorAll('#app .mnc .mnb span')].map(x=>x.textContent).join());ok(n===1,`expected just vitamin D to stand out, saw ${which}`);
 ok(await p.evaluate(()=>MNV==='w'),'should open on 7 days');await p.evaluate(()=>document.querySelector('#app .mnc [data-a=mnmore]').click());await wait(200);
 ok(await p.evaluate(()=>document.querySelectorAll('#app .mnc .mnb').length===MNK.length),'Show all should list everything')};

// the one Progress view: from Workout, totals, strength levels, bests sorted by estimated max, the rest folded
J.progress=async({p})=>{await p.evaluate(()=>{S.pr={'bench press':{w:90,e1:105},'deadlift':{w:150,e1:175},'curl':{w:16,e1:20},'row':{w:60,e1:70},'press':{w:50,e1:60},'fly':{w:20,e1:24}};S.setup.w=80;tab='plan';render()});await wait(300);
 ok(await act(p,'achopen',null,'#app'),'no Progress button on Workout');await wait(700);const r=await p.evaluate(()=>{const h=[...document.querySelectorAll('h1')].map(x=>x.textContent);const rows=[...document.querySelectorAll('.prg .card .row3 b')].map(x=>x.textContent);return{h,rows,lift:document.querySelectorAll('.prg .lift').length,more:!!document.querySelector('.prg details summary')}});
 ok(r.h.includes('Progress'),'Progress view didn’t open');ok(r.lift===2,`expected bench and deadlift levels, saw ${r.lift}`);ok(r.rows[0]==='deadlift'||/deadlift/i.test(r.rows[0]),`strongest first, got ${r.rows[0]}`);ok(r.more,'six bests should fold after five')};

// the body's battery budget: it stops drawing once it has settled (8 s after the last touch), instead of swaying forever
J.bodyidle=async({p})=>{await p.evaluate(()=>{M3S.seen=Date.now();tab='plan';render();document.querySelector('.mucard .m3').scrollIntoView({block:'center'});window.__paints=0;const g=WebGLRenderingContext.prototype.drawElements;WebGLRenderingContext.prototype.drawElements=function(){window.__paints++;return g.apply(this,arguments)}});
 await wait(1200);ok(await p.evaluate(()=>window.__paints)>0,'the body never drew');await wait(9500);await p.evaluate(()=>window.__paints=0);await wait(2500);
 const n=await p.evaluate(()=>window.__paints);ok(n===0,`still drawing ${n} frames while idle`)};

// ---- runner
const want=process.argv.slice(2);let pass=0,failN=0;const t0=Date.now();
// Reminders: one page from Settings; every row on says when it next fires; switches change the right setting
J.reminders=async({p})=>{await p.evaluate(()=>{S.eat=[{n:'Lunch',t:'12:30'}];S.np=Object.assign(npGet(),{meal:true,water:true});S.cyc={on:true,asked:1,p:[{s:addDays(today(),-10)}],d:{}};save()});
 await fake(p,'settings');await wait(300);ok(await act(p,'npopen',null,'#sheet'),'no Reminders row in Settings');await wait(300);
 ok(await p.evaluate(()=>document.querySelector('#sheet h2').textContent==='Reminders'),'Reminders page didn’t open');
 const rows=await p.evaluate(()=>[...document.querySelectorAll('#sheet .rmr')].map(r=>({k:r.querySelector('.tg').dataset.i,on:r.querySelector('.tg').classList.contains('on'),nx:!!r.querySelector('.rmnx')})));
 ok(await p.evaluate(()=>document.querySelector('#sheet .tg[data-i=meal]').closest('.rmr').querySelector('b').textContent==='Meal times'),'meal row misnamed');
 ok(rows.find(r=>r.k==='meal').nx&&rows.find(r=>r.k==='water').nx,'meal or water has no Next line');
 ok(rows.some(r=>r.k==='cyc')&&rows.some(r=>r.k==='pms'),'cycle heads-ups missing while tracking');
 await act(p,'rmt','water','#sheet');await wait(200);
 ok(await p.evaluate(()=>S.np.water===false&&!document.querySelector('#sheet .tg[data-i=water]').classList.contains('on')),'water switch didn’t turn off');
 ok(await p.evaluate(()=>!document.querySelector('#sheet .tg[data-i=water]').closest('.rmr').querySelector('.rmnx')),'water still shows a Next line when off');
 await act(p,'rmc','pms','#sheet');await wait(200);ok(await p.evaluate(()=>S.cyc.pmsr===false&&S.cyc.rem!==false),'PMS switch changed the wrong setting');
 await act(p,'rmgo','water','#sheet');await wait(500);ok(await p.evaluate(()=>!document.querySelector('#sheet')&&FS==='water'),'Change times didn’t open Water')};
// Timer: one rest card with sets inside, Undo for +1 set, presets, stopwatch, a saved timer made, run, edited, deleted
J.timer=async({p})=>{await p.evaluate(()=>{tab='timer';render()});await wait(300);const t=()=>p.evaluate(()=>(S.tal||{})[today()]||0);
 ok(await p.evaluate(()=>!!document.querySelector('#app .tmrest [data-a=tal]')&&!document.querySelector('#app [data-a=talm]')),'sets not inside the rest card');
 await act(p,'tal');await wait(200);ok(await t()===1,'+1 set didn’t count');ok(await p.evaluate(()=>!!document.querySelector('.sw-pill.u:not(.out) button')),'no Undo after +1 set');
 await p.evaluate(()=>document.querySelector('.sw-pill.u:not(.out) button').click());await wait(200);ok(await t()===0,'Undo didn’t take the set back');
 await act(p,'auto');await wait(150);await act(p,'tal');await wait(150);ok(await p.evaluate(()=>T.r.run===true),'rest didn’t start after a set with auto on');await act(p,'rrs');await wait(100);
 await act(p,'tmpre','120');await wait(150);ok(await p.evaluate(()=>T.r.ms===120000),'2:00 preset didn’t set the rest');
 await act(p,'rgo');await wait(150);ok(await p.evaluate(()=>T.r.run&&document.querySelector('#app [data-a=rgo]').textContent==='Pause'),'rest didn’t start');await act(p,'rgo');await wait(100);ok(await p.evaluate(()=>!T.r.run),'rest didn’t pause');
 await act(p,'sgo');await wait(250);ok(await p.evaluate(()=>T.sw.run),'stopwatch didn’t start');await act(p,'srs');await wait(100);
 ok(await p.evaluate(()=>!document.querySelector('#app [data-a=savt]')),'form shows before New timer');
 await act(p,'tnew');await wait(200);await p.evaluate(()=>{const s=(k,v)=>{const i=document.querySelector(`#app [data-b="N.${k}"]`);i.value=v;i.dispatchEvent(new Event('input',{bubbles:true}));i.dispatchEvent(new Event('change',{bubbles:true}))};s('n','Squat');s('s','4');s('m','2');s('c','30')});
 await act(p,'savt');await wait(250);ok(await p.evaluate(()=>(S.timers||[]).length===1&&S.timers[0].r===150000&&!document.querySelector('#app [data-a=savt]')),'timer didn’t save or form stayed open');
 await act(p,'runt','0');await wait(200);ok(await p.evaluate(()=>!!document.querySelector('#app .tmrun')&&TR.sets===4),'saved timer didn’t run');await act(p,'tend');await wait(150);
 await act(p,'edt','0');await wait(200);ok(await p.evaluate(()=>!!document.querySelector('#app [data-a=xdelt]')),'no Delete while editing');
 await act(p,'xdelt');await wait(250);ok(await p.evaluate(()=>(S.timers||[]).length===0),'timer not deleted');
 await p.evaluate(()=>document.querySelector('.sw-pill.u:not(.out) button').click());await wait(200);ok(await p.evaluate(()=>(S.timers||[]).length===1),'Undo didn’t bring the timer back: '+await p.evaluate(()=>JSON.stringify(S.timers)+[...document.querySelectorAll('.sw-pill')].map(x=>x.className+':'+x.textContent).join(' | ')))};
// Settings switches flip and stay right after a tap (2.0 Phase 7: drawn from the setting, no page-wide observer)
J.setswitch=async({p})=>{await p.evaluate(()=>settingsSheet());await wait(400);
 const st=a=>p.evaluate(a=>{const b=document.querySelector(`#sheet [data-a=${a}]`);return b?b.classList.contains('on')+'|'+b.getAttribute('aria-checked')+'|'+b.querySelector('small').textContent:'missing'},a);
 for(const [a,k,inv] of [['tipst','tipsOff',1],['wutog','wuOff',1],['lqset','liquid',0]]){const before=await st(a);await act(p,a,null,'#sheet');await wait(250);const after=await st(a);
  ok(before!==after,`${a} didn’t change: ${after}`);const v=await p.evaluate(k=>S[k],k);const on=after.startsWith('true');ok(inv?on===!v:on===(v!==false),`${a} shows ${on?'on':'off'} but the setting is ${v}`);
  ok(await p.evaluate(()=>document.querySelector('#sheet .setv>h2')?.textContent==='Settings'),`${a} left Settings`)}
 const u0=await p.evaluate(()=>U());await act(p,'setunit',null,'#sheet');await wait(300);ok(await p.evaluate(u0=>U()!==u0&&document.querySelector('#sheet [data-a=setunit] small').textContent===(U()==='lb'?'Pounds (lb)':'Kilograms (kg)'),u0),'units row didn’t switch')};
for(const [name,fn] of Object.entries(J)){if(want.length&&!want.includes(name))continue;const a=await open({seed:name==='noclassic'?seedUser({nat:null}):seedUser()});
 try{await fn(a);ok(!a.errs.length,'errors on the page: '+a.errs.slice(0,3).join(' | '));pass++;console.log(`  pass  ${name}`)}
 catch(e){failN++;console.log(`  FAIL  ${name}: ${e.message}`);try{fs.mkdirSync(path.join(os.tmpdir(),'swell-fail'),{recursive:true});await a.p.screenshot({path:path.join(os.tmpdir(),'swell-fail',name+'.png')})}catch(_){}}
 await a.close()}
console.log(`${pass} passed, ${failN} failed (${((Date.now()-t0)/1000).toFixed(0)} s)`);process.exit(failN?1:0);
