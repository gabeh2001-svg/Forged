/* ---------- Reminders: one page for every notification (2.0 Phase 6) ----------
 Replaces the Notifications sheet and the four blocks that patched it (v32, v48, v50, v51).
 Three groups, in the order people think about them:
  1. At times you set: these always come (meals, water, supplements and medicines, bedtime, caffeine, fasting,
     period and PMS heads-ups, workout days). Each row says when it next fires, worked out by the same planner the
     server schedules from (SWL.reminders.plan), so what you read is what you get.
  2. Swell's nudges: at most one a day (the rule lives in src/lib/reminders.js, onePerDay).
  3. While you train: the rest timer.
 Research: showing the next time a reminder fires makes the system's behaviour visible, one of Nielsen's usability
 heuristics ("visibility of system status", Nielsen 1994, from memory). One suggested nudge a day follows
 Bidargaddi et al. 2018 (JMIR mHealth 6:e10123) and Bell et al. 2023 (JMIR mHealth 11:e38342); reminders tied to a time
 the person chose follow implementation intentions (Gollwitzer and Sheeran 2006, from memory). */

const RM_SET=[
 ['workout','Workout days',()=>!!activePlan(),()=>S.trainAt&&S.trainAt!=='varies'?`Before your usual ${TRB[S.trainAt][0].toLowerCase()} session.`:'At 8am on days with a planned workout.','workout','Change training time'],
 ['meal','Change times',()=>true,()=>(S.eat||[]).length?'At each time in your eating schedule.':'Add your usual meal times first.','meal','Change times'],
 ['water','Water',()=>true,()=>'Through the day until you reach your goal.','water','Change times'],
 ['supp','Supplements and medicines',()=>true,()=>'At each one’s time, unless you’ve ticked it off. Medicines are never named on the lock screen.','supp','Change times'],
 ['bed','Bedtime',()=>true,()=>SLP().bed?'A nudge before your bedtime.':'Set a bedtime on the Sleep page first.','sleep','Change bedtime'],
 ['caf','Open Caffeine',()=>npGet().caf||(S.lay||[]).some(l=>l.id==='caf'),()=>'Your first-coffee window, a pre-workout dose and a last call.','caf','Open Caffeine'],
];
const RM_NUDGE=[
 ['log','Log your day','In the evening if you haven’t logged any food.'],
 ['miss','Haven’t seen you','If you haven’t opened Swell for 3 days.'],
 ['week','Weekly check-in',()=>`${WK7[S.wkEnd==null?0:+S.wkEnd]} mornings, to weigh in and look back.`],
 ['wrap','Your Wrapped','When your monthly or yearly Wrapped is ready.'],
 ['news','News and updates','When there’s something new in Swell.'],
];
// plan types shown on each row
const RM_TYPES={workout:['workout'],meal:['meal'],water:['water'],supp:['supp'],bed:['bed'],caf:['cafw','cafp','cafl'],fast:['fast','fastl'],cyc:['cyc'],pms:['pms'],log:['log','mealb'],miss:['miss'],week:['week'],wrap:['wrap']};
function rmWhen(x){if(!x)return'';const d=x.at,t=realToday(),dd=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'),tm=hm12(d.getHours()*60+d.getMinutes());
 if(dd===t)return'Next: today at '+tm;if(dd===addDays(t,1))return'Next: tomorrow at '+tm;
 const n=Math.round((new Date(dd+'T12:00')-new Date(t+'T12:00'))/864e5);if(n<7)return'Next: '+WK7[d.getDay()]+' at '+tm;
 return'Next: '+dd.slice(8)+'/'+dd.slice(5,7)+'/'+dd.slice(0,4)}
function rmRow(k,h,p,on,next,go,goLabel,act){return`<div class="npr rmr"><div><b>${h}</b><small>${p}</small>${on&&next?`<small class="rmnx">${next}</small>`:''}${go?`<button class="rmgo" data-a="rmgo" data-i="${go}">${goLabel}</button>`:''}</div><button class="tg ${on?'on':''}" data-a="${act||'rmt'}" data-i="${k}" role="switch" aria-checked="${!!on}" aria-label="${h}"></button></div>`}
function remPage(){
 if($('#sheet [data-pn]')){sheet(null);toast('Notifications are on, so your reminder is set.');return}
 const st=pushState(),P=npGet(),col={on:'var(--G)',off:'var(--A)',blocked:'var(--R)',home:'var(--A)',none:'var(--R)'}[st],
  msg={on:'Notifications are on.',off:'Notifications are off. Choose what you’d like, then turn them on.',blocked:'Notifications are switched off for Swell in your phone’s settings.',home:'Add Swell to your Home Screen and open it from there to use notifications.',none:'This phone or browser doesn’t support notifications. iPhones need iOS 16.4 or later.'}[st];
 let L=[];try{L=remPlan()}catch(_){}
 const next=k=>rmWhen(L.find(x=>(RM_TYPES[k]||[]).includes(x.t)));
 let set=RM_SET.filter(r=>r[2]()).map(([k,h,,p,go,gl])=>rmRow(k,h,p(),P[k],next(k),go,gl)).join('');
 try{const F=FST();if(F.on)set+=rmRow('fast','Fasting',F.long?'When your long fast ends.':'When your eating window opens.',!!F.rem,next('fast'),'fast','Change window','rmf')}catch(_){}
 try{if(cycOn()){const c=CYC();set+=rmRow('cyc','Before your period','Two days before, worded discreetly.',c.rem!==false,next('cyc'),'cyc','Open Cycle','rmc')+rmRow('pms','Before PMS','When your usual PMS days are near.',c.pmsr!==false,next('pms'),null,null,'rmc')}}catch(_){}
 const u=usage(),lines=[];if(u.batch)lines.push(`You log most meals in the evening, so one reminder comes at ${hm12((u.logHour??20)*60)}.`);if(u.logHour!=null)lines.push(`Log your day moves to ${hm12(Math.max(u.logHour,18)*60+30)}, just after you usually check in.`);
 if(S.slp&&S.slp.step!=null&&S.slp.ease!==false)lines.push(`Bedtime is easing you towards ${hm12f(toMin(S.slp.bed))}.`);
 const nudge=RM_NUDGE.map(([k,h,p])=>rmRow(k,h,typeof p==='function'?p():p,P[k],next(k))).join('');
 const keep=$('#sheet .mwc')&&$('#sheet .rmp')?$('#sheet .mwc').scrollTop:null;
 sheet(`<div class="rmp"><h2>Reminders</h2><div class="npst"><i style="background:${col}"></i><span>${msg}</span></div>
 ${st==='off'?'<button class="btn big on" data-a="pushask">Turn on notifications</button>':''}
 <h3 class="rmh">At times you set</h3><p class="sm rms">These always come.</p><div class="npl">${set}</div>
 <h3 class="rmh">Swell’s nudges</h3><p class="sm rms">At most one a day. If two land on the same day, the other waits.</p><div class="npl">${nudge}
 ${rmRow('adapt','Fit reminders to my day',S.adapt===false?'Off. Reminders stay exactly as set.':lines.length?lines.join(' '):'Swell is learning when you use it. After a week or so, nudges shift to match.',S.adapt!==false,null,null,null,'adapt')}</div>
 <h3 class="rmh">While you train</h3><div class="npl">${rmRow('rest','Rest timer','When your rest is over, even with your phone locked.',P.rest,null)}</div>
 ${st==='on'?'<button class="btn" data-a="nptest">Send me a test</button>':''}
 <button class="btn big" data-a="shx">Done</button></div>`);
 if(keep!=null){const m=$('#sheet .mwc');if(m)m.scrollTop=keep}}
const notifSheet=remPage;
document.addEventListener('click',e=>{const el=e.target.closest('#sheet .rmp [data-a]');if(!el)return;const a=el.dataset.a,k=el.dataset.i;
 if(a==='rmt'){const P=npGet();P[k]=!P[k];save();if(k==='news')npNewsTag();if(k==='rest'&&!P.rest)restCancel();remSync(true);remPage();e.stopImmediatePropagation();return}
 if(a==='rmc'){const c=CYC(),f=k==='cyc'?'rem':'pmsr';c[f]=c[f]===false;save();remSync(true);remPage();e.stopImmediatePropagation();return}
 if(a==='rmf'){const F=FST();F.rem=F.rem?0:1;save();remSync(true);remPage();e.stopImmediatePropagation();return}
 if(a==='rmgo'){e.stopImmediatePropagation();sheet(null);
  if(k==='water'||k==='supp'||k==='sleep'||k==='caf'||k==='cyc'){if(k==='cyc')tab='home';fsOpen(k);return}
  if(k==='fast'){tab='diet';render();setTimeout(()=>{const b=document.createElement('button');b.dataset.a='fstset';b.hidden=true;$('#app').append(b);b.click();b.remove()},0);return}
  if(k==='meal'){tab='diet';render();setTimeout(()=>{const b=$('[data-a=adde]');if(b){b.scrollIntoView({block:'center',behavior:MRM()?'auto':'smooth'})}},60);return}
  if(k==='workout'){tab='plan';render();setTimeout(()=>{const b=document.createElement('button');b.dataset.a='pgset';b.hidden=true;$('#app').append(b);b.click();b.remove()},0);return}}
},true);
// What's new
{const r=RELEASES.find(x=>x.v===APP_VER);if(r)r.items.push({i:'<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.9 1.9 0 0 0 3.4 0"/>',h:'One Reminders page',p:'Every reminder in one place, showing when each one comes next. Swell’s own nudges are now capped at one a day. Reminders you set always come.'})}
