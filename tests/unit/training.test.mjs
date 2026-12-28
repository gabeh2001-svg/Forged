// src/lib/training.js
import test from 'node:test';
import assert from 'node:assert';
import * as T from '../../src/lib/training.js';
const t='2026-12-17',H=sets=>[{d:'2026-12-14',s:sets}];
test('equipment groups',()=>{assert.equal(T.group({eq:'Dumbbell'}),'Free Weights');assert.equal(T.group({eq:'Cable'}),'Machine');assert.equal(T.group({eq:'Body Weight'}),'Body Weight');assert.equal(T.group({},'Bar'),'Bar');assert.ok(T.weighted('Bar'));assert.ok(!T.weighted('Body Weight'))});
test('reps to aim for',()=>{assert.deepEqual(T.top({t:'Rep Range',v:'8-12'}),{lo:8,hi:12,range:1});assert.deepEqual(T.top({t:'Rep Range',v:'6 – 8'}),{lo:6,hi:8,range:1});assert.deepEqual(T.top({t:'Target Reps',v:'10'}),{lo:10,hi:10,range:0});
 assert.deepEqual(T.top({t:'Until Failure',flo:8,fhi:12}),{lo:8,hi:12,range:1,fail:1});assert.equal(T.top({t:'Until Failure'}),null);assert.equal(T.top({t:'Time Under Tension',v:'45'}),null)});
test('steps: 2 kg on free weights, 2.5 kg on a bar or machine, 5 lb either way',()=>{assert.equal(T.step('Free Weights','kg'),2);assert.equal(T.step('Bar','kg'),2.5);assert.equal(T.step('Machine','lb'),5)});
test('no history: the plan’s weight and the bottom of the range',()=>{assert.deepEqual(T.plan({t:'Rep Range',v:'8-12',w:40,s:3},[],t,'kg','Bar'),{w:40,r:8,last:null,sug:null})});
test('every set at the top of the range: go up one step',()=>{const p=T.plan({t:'Rep Range',v:'8-12',w:40,s:3},H([{w:60,r:12},{w:60,r:12},{w:60,r:13}]),t,'kg','Bar');assert.equal(p.sug,62.5);assert.equal(p.w,62.5);assert.equal(p.r,8)});
test('one set short, or fewer sets than planned: stay at last time’s weight',()=>{assert.equal(T.plan({t:'Rep Range',v:'8-12',s:3},H([{w:60,r:12},{w:60,r:11},{w:60,r:12}]),t,'kg','Bar').sug,null);
 const p=T.plan({t:'Rep Range',v:'8-12',s:3},H([{w:60,r:12},{w:60,r:12}]),t,'kg','Bar');assert.equal(p.sug,null);assert.equal(p.w,60)});
test('exact targets need one more rep than the target; body weight never gets a weight suggestion',()=>{assert.equal(T.plan({t:'Target Reps',v:'10',s:2},H([{w:20,r:10},{w:20,r:10}]),t,'kg','Free Weights').sug,null);
 assert.equal(T.plan({t:'Target Reps',v:'10',s:2},H([{w:20,r:11},{w:20,r:11}]),t,'kg','Free Weights').sug,22);assert.equal(T.plan({t:'Target Reps',v:'10',s:1},H([{w:0,r:15}]),t,'kg','Body Weight').sug,null)});
test('today’s own sets are not "last time"',()=>{assert.equal(T.last([{d:'2026-12-14',s:[{w:1,r:1}]},{d:t,s:[{w:2,r:2}]}],t).d,'2026-12-14');assert.equal(T.last([{d:'2026-12-14',s:[]}],t),null)});
test('estimated one-rep max: Epley up to 12 reps',()=>{assert.ok(Math.abs(T.e1rm(100,10)-133.3333)<1e-3);assert.equal(T.e1rm(100,13),0);assert.equal(T.e1rm(0,5),0)});
test('personal bests: heaviest, then best set by estimated max, then most reps for body weight',()=>{let b=T.best(null,{w:100,r:5},'Squat','kg');assert.equal(b.msg,'Heaviest Squat yet: 100kg');assert.equal(b.cur.e1,116.7);
 b=T.best(b.cur,{w:90,r:10},'Squat','kg');assert.equal(b.msg,'Best Squat set yet: 90kg × 10');b=T.best(b.cur,{w:50,r:5},'Squat','kg');assert.equal(b.msg,null);
 b=T.best(null,{w:0,r:12},'Pull up','kg');assert.equal(b.msg,'Most Pull up reps yet: 12')});
test('strength levels by body-weight ratio, scaled for women',()=>{assert.equal(T.level('bench',100,80,false).lv,2);assert.equal(T.level('bench',100,80,true).lv,3);assert.equal(T.level('dead',300,100,false).lv,4);assert.equal(T.level('bench',100,0,false).pos,0);
 assert.deepEqual(T.lifts({'bench press':{e1:100},'incline bench press':{e1:120},'back squat':{e1:140}}),{bench:{e1:100,k:'bench press'},squat:{e1:140,k:'back squat'}})});

test('ssToggle: link, extend, unlink, singles dropped', () => {
  let n = 0; const id = () => 'n' + (++n);
  const L = [{n:'A'},{n:'B'},{n:'C'},{n:'D'}];
  T.ssToggle(L, 0, id); assert.deepEqual(L.map(e => e.g || '-'), ['n1','n1','-','-']);
  T.ssToggle(L, 1, id); assert.deepEqual(L.map(e => e.g || '-'), ['n1','n1','n1','-']);
  T.ssToggle(L, 0, id); assert.deepEqual(L.map(e => e.g || '-'), ['-','n2','n2','-']);
  T.ssToggle(L, 1, id); assert.deepEqual(L.map(e => e.g || '-'), ['-','-','-','-']);
  const M = [{n:'A',g:'x'},{n:'B',g:'x'},{n:'C',g:'y'},{n:'D',g:'y'}];
  T.ssToggle(M, 1, id); assert.deepEqual(M.map(e => e.g), ['x','x','x','x']);
  assert.equal(T.ssToggle(M, 3, id), M);
});
