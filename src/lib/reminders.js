// Reminders: what should fire when over the next week (2.0 Phase 2, from v32, v48, v50, v77, v111, v120 and v135).
// Pure: the app gathers the facts (remCtx in src/app/012) and this returns the list to schedule, each
// {k: a key that stays the same while the reminder is unchanged, t: the server message type, at: Date, p: details}.
// The server (netlify/functions/remind.mjs) writes every word; the app only picks the type and time.
// Research (from those blocks' notes): reminders tied to the moment a habit happens work better than fixed times
// (implementation intentions, Gollwitzer and Sheeran 2006), so workout nudges come before your usual training time and
// log nudges at the hour you usually log; medicine names never show on the lock screen (NHS app guidance).
import {addDays} from './dates.js';
export const MONTHS=['January','February','March','April','May','June','July','August','September','October','November','December'];
const pad2=n=>String(n).padStart(2,'0');
export const toMin=t=>{const [h,m]=String(t||'0:0').split(':').map(Number);return(h||0)*60+(m||0)};
export const hhmm=m=>pad2(Math.floor(((m%1440)+1440)%1440/60))+':'+pad2(((m%60)+60)%60);
export const hm12=m=>{m=((m%1440)+1440)%1440;let h=Math.floor(m/60);const mm=m%60,ap=h>=12?'pm':'am';h=h%12||12;return h+(mm?':'+pad2(mm):'')+ap};
export const hm12f=m=>{m=((m%1440)+1440)%1440;let h=Math.floor(m/60);const mm=m%60,ap=h>=12?'pm':'am';h=h%12||12;return h+':'+pad2(mm)+ap};
// a local time on a day ('YYYY-MM-DD', 'HH:MM'); on the night the clocks go forward a time that doesn't exist moves on an hour
export function at(d,hm){const [h,m]=(hm||'08:00').split(':').map(Number),x=new Date(d+'T00:00:00');x.setHours(h||0,m||0,0,0);return x}
export const TRAIN={morning:['Morning',7*60],afternoon:['Afternoon',13*60],evening:['Evening',18*60]};
const soon=(L,now)=>L.filter(x=>x.at.getTime()>now+60e3);

// ctx: {P: which types are on, today, now, eat: meal times [{n,t}], eodT, wkEnd, hasPlan,
//  days: 7 × {d, sch (index into the plan or undefined), dayName, logged (meals today), water: {on, goal} (first 2 days,
//  when water is on), sup: {due: [{id,n,t}], taken: [ids]} (first 3 days, when supplements are on), caf: [planned
//  coffees] (first 2, when caffeine is on), trainStart (minutes or null)},
//  water: {from,to,ev}, sleep: {bed, lead, eff} (when bedtime is on), trainAt, usage: {batch, logHour}, adapt,
//  cafCutoff (minutes, when caffeine is on), cycle: {heads, pms, now: {ph,toNext,next}, pmsLen} or null,
//  meds: [medicine names], fast: {on, rem, long: {st,h}, start, plan}}
export const SUGGESTED={miss:0,wrap:1,week:2,mealb:3,log:4};
const dayOf=x=>{const d=x.at;return d.getFullYear()+'-'+pad2(d.getMonth()+1)+'-'+pad2(d.getDate())};
// keeps reminders you set, and only the highest-ranked suggested nudge on each local day
export function onePerDay(R){const best={};R.forEach((x,i)=>{const r=SUGGESTED[x.t];if(r==null)return;const d=dayOf(x);if(!(d in best)||r<SUGGESTED[R[best[d]].t])best[d]=i});
 return R.filter((x,i)=>SUGGESTED[x.t]==null||best[dayOf(x)]===i)}
export function plan(ctx){const {P,today:t,now}=ctx,L=[];
 // 1. workouts, meals, the evening log, the weekly check-in, a missed-days nudge, Wrapped (v32)
 ctx.days.forEach((x,i)=>{const d=x.d;
  if(P.workout&&ctx.hasPlan&&x.sch!==undefined)L.push({k:'workout|'+d,t:'workout',at:at(d,'08:00'),p:{n:x.dayName}});
  if(P.meal)(ctx.eat||[]).forEach(m=>L.push({k:'meal|'+d+'|'+m.n+'|'+m.t,t:'meal',at:at(d,m.t),p:{n:m.n}}));
  if(P.log&&i>0||P.log&&!x.logged)L.push({k:'log|'+d,t:'log',at:at(d,ctx.eodT||'21:00')})});
 // (the Sunday check-in from v32 is replaced below by one on the last day of your week)
 if(P.miss)L.push({k:'miss',t:'miss',at:at(addDays(t,3),'18:00')});
 if(P.wrap){const nx=addDays(t.slice(0,7)+'-28',7).slice(0,7)+'-01';L.push({k:'wrap|'+nx,t:'wrap',at:at(nx,'10:00'),p:{m:MONTHS[+t.slice(5,7)-1]}})}
 let R=soon(L,now);
 // 2. weekly check-in on your week's last day, water through the day, supplements by time, bedtime (v48)
 ctx.days.forEach((x,i)=>{const d=x.d,dow=new Date(d+'T12:00').getDay();
  if(P.week&&dow===(ctx.wkEnd==null?0:+ctx.wkEnd))R.push({k:'week|'+d,t:'week',at:at(d,'10:00')});
  if(P.water&&i<2&&!(i===0&&x.water.on>=x.water.goal)){const w=ctx.water,a=toMin(w.from),b=toMin(w.to);for(let m=a;m<=b;m+=w.ev*60)R.push({k:'water|'+d+'|'+m,t:'water',at:at(d,pad2(Math.floor(m/60))+':'+pad2(m%60))})}
  if(P.supp&&i<3){const tk=i===0?x.sup.taken:[],by={};x.sup.due.filter(s=>!tk.includes(s.id)).forEach(s=>{(by[s.t]=by[s.t]||[]).push(s.n)});Object.entries(by).forEach(([tm,ns])=>R.push({k:'supp|'+d+'|'+tm+'|'+ns.join(','),t:'supp',at:at(d,tm),p:{n:ns.slice(0,3).join(', ')}}))}
  // bedtime (fixed in 2.0): the time is worked out once, from the eased-in bedtime, on the right night. A bedtime after
  // midnight belongs to the next calendar day, so tonight's nudge is no longer lost.
  if(P.bed&&ctx.sleep.bed){const bm=ctx.sleep.eff??toMin(ctx.sleep.bed),m=bm-ctx.sleep.lead,dd=(((m%1440)+1440)%1440)<12*60?addDays(d,1):d;R.push({k:'bed|'+d+'|'+m,t:'bed',at:at(dd,hhmm(m)),p:{n:hm12f(bm)}})}});
 R=soon(R,now).sort((a,b)=>a.at-b.at);
 // 3. bedtime follows the eased-in time; workouts only on workout days, before your usual training time; evening
 //    loggers get one nudge instead of one per meal; caffeine windows and the last call (v50)
 const u=ctx.usage||{},on=ctx.adapt;
 R=R.filter(x=>x.t!=='workout'||(ctx.days.find(y=>y.d===x.k.split('|')[1])||{}).sch!=null);
 if(ctx.trainAt&&ctx.trainAt!=='varies')R=R.map(x=>{if(x.t!=='workout')return x;const d=x.k.split('|')[1],st=(ctx.days.find(y=>y.d===d)||{}).trainStart??TRAIN[ctx.trainAt][1],m=ctx.trainAt==='morning'?Math.max(6*60+30,st-30):st-90;return{...x,at:at(d,hhmm(m))}});
 if(on&&u.batch){const days=new Set();R=R.filter(x=>{if(x.t==='meal'&&x.at.getHours()<17){days.add(x.k.split('|')[1]);return false}return true});
  days.forEach(d=>R.push({k:'mealb|'+d,t:'mealb',at:at(d,hhmm((u.logHour??20)*60))}))}
 if(on&&u.logHour!=null)R=R.map(x=>x.t==='log'?{...x,at:at(x.k.split('|')[1],hhmm(Math.max(u.logHour,18)*60+30))}:x);
 if(P.caf){for(let i=0;i<2;i++){const d=addDays(t,i);(ctx.days[i].caf||[]).filter(p=>!p.skip&&!p.done).forEach(p=>R.push({k:'caf|'+d+'|'+p.k+'|'+p.t,t:p.k==='pre'?'cafp':'cafw',at:at(d,hhmm(p.t)),p:{n:p.mg+' mg'}}));const c=ctx.cafCutoff;R.push({k:'cafl|'+d+'|'+c,t:'cafl',at:at(d,hhmm(c-30)),p:{n:hm12(c)}})}}
 R=soon(R,now).sort((a,b)=>a.at-b.at);
 // 4. a period heads-up two days before (v77) and a PMS heads-up (v111), worded discreetly by the server
 const cy=ctx.cycle;
 if(cy&&cy.heads){const n=cy.now;if(n&&n.ph!=='period'&&n.toNext>=2){const d=addDays(n.next,-2),x=at(d,'09:00');if(x.getTime()>now)R.push({k:'cyc|'+d,t:'cyc',at:x,p:{}})}}
 if(cy&&cy.pms){const n=cy.now;if(n&&n.ph!=='period'&&n.ph!=='late'){const d=addDays(n.next,-cy.pmsLen),x=at(d,'09:00');if(d>t&&x.getTime()>now)R.push({k:'pms|'+d,t:'pms',at:x,p:{}})}}
 // 5. medicines are never named on the lock screen (v120)
 const meds=new Set(ctx.meds||[]);if(meds.size)R.forEach(x=>{if(x.t==='supp'&&x.p&&x.p.n){const ns=String(x.k||'').split('|').slice(3).join('|').split(',').filter(Boolean);if(!ns.length)ns.push(...x.p.n.split(', '));const hasMed=ns.some(n=>meds.has(n)),keep=ns.filter(n=>!meds.has(n));x.p.n=(keep.length?keep.slice(0,3).join(', ')+(hasMed?' and your medicine':''):'your medicine')}});
 // 6. fasting: the eating window opening, or a long fast's end (v135)
 const F=ctx.fast;if(F&&F.on&&F.rem){if(F.long){const end=F.long.st+F.long.h*36e5;if(end>now)R.push({k:'fastl|'+end,t:'fastl',at:new Date(end),p:{h:F.long.h}})}
  else for(let i=0;i<2;i++){const d=addDays(t,i),x=at(d,F.start);if(x.getTime()>now)R.push({k:'fast|'+d,t:'fast',at:x,p:{plan:F.plan}})}}
 // 7. at most one suggested nudge a day (2.0 Phase 6, from the overhaul brief). Reminders you set at a time (meals, water,
 //    supplements and medicines, bedtime, caffeine, fasting, period and PMS heads-ups, workout days) always come. Swell's
 //    own nudges (log your day, the evening catch-up, missed days, the weekly check-in, Wrapped) are capped at one per day,
 //    keeping the rarest: missed days, then Wrapped, then the check-in, then the catch-up, then the log nudge.
 //    Research: Bidargaddi et al. 2018 (JMIR mHealth 6:e10123, a micro-randomised trial sending at most one tailored
 //    prompt a day, which raised engagement over the next 24 hours, with the effect fading over time) and Bell et al. 2023
 //    (JMIR mHealth 11:e38342, Drink Less, one daily notification raised app opening; the authors warn of the burden of
 //    less helpful notifications building up).
 R=onePerDay(R);
 // never more than 40 (the server takes the first 40): when there are more, the least important go first (water, then
 // coffee, meal and log nudges, latest first), so period, PMS, fasting, medicine and workout reminders always get through
 // (fixed in 2.0: they used to be added last and could be cut)
 if(R.length>40){const rank={water:0,cafw:1,cafp:1,cafl:1,mealb:2,meal:2,log:3,miss:3,week:4,wrap:4,bed:5,supp:6,workout:7,cyc:8,pms:8,fast:8,fastl:8};
  R=R.map((x,i)=>({x,i})).sort((a,b)=>(rank[b.x.t]??5)-(rank[a.x.t]??5)||a.x.at-b.x.at||a.i-b.i).slice(0,40).sort((a,b)=>a.i-b.i).map(o=>o.x)}
 return R}
