// src/lib/reminders.js (run in London time)
import test from 'node:test';
import assert from 'node:assert';
import * as R from '../../src/lib/reminders.js';
import {addDays} from '../../src/lib/dates.js';
const off=P=>Object.assign({workout:0,meal:0,log:0,week:0,miss:0,wrap:0,water:0,supp:0,bed:0,caf:0},P);
const ctx=(o={})=>{const t=o.today||'2026-12-17';return Object.assign({P:off(o.P||{}),today:t,now:new Date(t+'T07:00:00').getTime(),eat:[],hasPlan:true,adapt:true,usage:{},
 days:Array.from({length:7},(_,i)=>({d:addDays(t,i),logged:0,sch:undefined,water:{on:0,goal:2000},sup:{due:[],taken:[]},caf:[]}))},o,{P:off(o.P||{})})};
const kinds=L=>L.map(x=>x.t);
test('times are local, and the night the clocks go forward a missing time moves on an hour',()=>{assert.equal(R.at('2026-12-17','08:30').toISOString(),'2026-12-17T08:30:00.000Z');assert.equal(R.at('2026-07-01','08:30').toISOString(),'2026-07-01T07:30:00.000Z');
 assert.equal(R.at('2026-03-29','01:30').getHours(),2);assert.equal(R.at('2026-10-25','01:30').toISOString(),'2026-10-25T00:30:00.000Z')});
test('nothing is on, nothing fires',()=>{assert.deepEqual(R.plan(ctx()),[])});
test('workouts only on planned days, at 8am, or before your usual training time',()=>{const c=ctx({P:{workout:1}});c.days[1].sch=0;c.days[1].dayName='Push';c.days[3].sch=1;const L=R.plan(c);assert.deepEqual(L.map(x=>[x.k,x.at.getHours()]),[['workout|2026-12-18',8],['workout|2026-12-20',8]]);assert.equal(L[0].p.n,'Push');
 c.trainAt='evening';c.days[1].trainStart=18*60;assert.equal(R.plan(c)[0].at.getHours(),16);c.trainAt='morning';c.days[1].trainStart=6*60;assert.equal(R.hhmm(R.plan(c)[0].at.getHours()*60+R.plan(c)[0].at.getMinutes()),'06:30')});
test('the evening log nudge skips today once something is logged; evening loggers get it after their usual hour',()=>{const c=ctx({P:{log:1}});c.days[0].logged=1;let L=R.plan(c);assert.equal(L.length,6);assert.equal(L[0].k,'log|2026-12-18');assert.equal(L[0].at.getHours(),21);
 c.usage={logHour:22};L=R.plan(c);assert.equal(R.hhmm(L[0].at.getHours()*60+L[0].at.getMinutes()),'22:30')});
test('people who log meals in one go get one evening nudge instead of one per meal',()=>{const c=ctx({P:{meal:1},eat:[{n:'Lunch',t:'12:30'},{n:'Dinner',t:'19:00'}],usage:{batch:1,logHour:21}});const L=R.plan(c);
 assert.equal(L.filter(x=>x.t==='meal').length,7);assert.equal(L.filter(x=>x.t==='mealb').length,7);assert.ok(L.every(x=>x.t!=='meal'||x.at.getHours()>=17))});
test('water every so often through the day, today and tomorrow, not once today is done',()=>{const c=ctx({P:{water:1},water:{from:'09:00',to:'21:00',ev:3}});assert.equal(R.plan(c).length,10);c.days[0].water={on:2500,goal:2000};assert.equal(R.plan(c).length,5)});
test('supplements grouped by time, skipping ones already taken; medicines never named',()=>{const c=ctx({P:{supp:1},meds:['Sertraline']});const due=[{id:'a',n:'Vitamin D',t:'08:00'},{id:'b',n:'Sertraline',t:'08:00'},{id:'c',n:'Omega 3',t:'20:00'}];
 for(let i=0;i<3;i++)c.days[i].sup={due,taken:i===0?['a']:[]};const L=R.plan(c);assert.deepEqual(L.slice(0,3).map(x=>x.p.n),['your medicine','Omega 3','Vitamin D and your medicine']);assert.equal(L.length,6)});
test('bedtime: lead time before bed, after midnight lands on the next day, follows the eased-in time',()=>{const c=ctx({P:{bed:1},sleep:{bed:'00:30',lead:30,eff:null}});const L=R.plan(c);
 // tonight's nudge (midnight going into the 18th) is kept: fixed in 2.0
 assert.equal(L.length,7);assert.equal(L[0].at.toISOString(),'2026-12-18T00:00:00.000Z');assert.equal(L[0].p.n,'12:30am');
 c.sleep.eff=23*60;const E=R.plan(c);assert.equal(E[0].at.toISOString(),'2026-12-17T22:30:00.000Z');assert.equal(E[0].p.n,'11:00pm')});
test('the weekly check-in falls on the last day of your week',()=>{const c=ctx({P:{week:1}});assert.equal(R.plan(c)[0].k,'week|2026-12-20');c.wkEnd=5;assert.equal(R.plan(c)[0].k,'week|2026-12-18')});
test('Wrapped on the 1st of next month, a missed-days nudge in 3 days',()=>{const L=R.plan(ctx({P:{wrap:1,miss:1}}));assert.deepEqual(L.map(x=>[x.k,x.p&&x.p.m]),[['miss',undefined],['wrap|2027-01-01','December']])});
test('period heads-up 2 days before; PMS heads-up at your usual PMS start',()=>{const c=ctx({cycle:{heads:1,pms:1,now:{ph:'luteal',toNext:9,next:'2026-12-26'},pmsLen:6}});assert.deepEqual(kinds(R.plan(c)),['cyc','pms']);assert.deepEqual(R.plan(c).map(x=>x.k),['cyc|2026-12-24','pms|2026-12-20']);
 c.cycle.now.ph='period';assert.deepEqual(R.plan(c),[])});
test('fasting: the eating window opening today and tomorrow, or a long fast ending',()=>{const c=ctx({fast:{on:1,rem:1,start:'12:00',plan:'16:8'}});assert.deepEqual(R.plan(c).map(x=>x.k),['fast|2026-12-17','fast|2026-12-18']);
 c.fast.long={st:c.now-36e5,h:24};assert.equal(R.plan(c)[0].t,'fastl')});
test('anything in the past or within a minute is left out',()=>{const c=ctx({P:{meal:1},eat:[{n:'Breakfast',t:'07:00'}]});assert.equal(R.plan(c).length,6)});
test('never more than 40: water and coffee give way, period, fasting and medicine reminders always get through',()=>{const c=ctx({P:{water:1,supp:1,meal:1},water:{from:'06:00',to:'23:00',ev:1},eat:[{n:'Breakfast',t:'08:00'},{n:'Lunch',t:'12:30'},{n:'Dinner',t:'19:00'}],
 cycle:{heads:1,pms:1,now:{ph:'luteal',toNext:9,next:'2026-12-26'},pmsLen:6},fast:{on:1,rem:1,start:'12:00',plan:'16:8'},meds:['Sertraline']});
 for(let i=0;i<3;i++)c.days[i].sup={due:[{id:'m',n:'Sertraline',t:'08:00'}],taken:[]};const L=R.plan(c),k=kinds(L);
 assert.equal(L.length,40);for(const t of ['cyc','pms','fast','supp','meal'])assert.ok(k.includes(t),t);assert.equal(k.filter(t=>t==='meal').length,21);assert.ok(k.filter(t=>t==='water').length<36)});

test('at most one suggested nudge a day, set reminders always come', async()=>{
 const {onePerDay}=await import('../../src/lib/reminders.js');
 const A=(t,hm,d='2026-12-20')=>({k:t+'|'+d,t,at:new Date(d+'T'+hm+':00')});
 const R=[A('week','10:00'),A('meal','12:30'),A('mealb','20:00'),A('log','21:00'),A('supp','08:00'),A('log','21:00','2026-12-21'),A('bed','22:30')];
 const out=onePerDay(R).map(x=>x.t+'@'+x.k.split('|')[1]);
 assert.deepEqual(out,['week@2026-12-20','meal@2026-12-20','supp@2026-12-20','log@2026-12-21','bed@2026-12-20']);
 // missed days beats everything on its day
 assert.deepEqual(onePerDay([A('log','21:00'),A('miss','18:00')]).map(x=>x.t),['miss']);
});
