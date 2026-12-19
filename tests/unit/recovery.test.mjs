// src/lib/recovery.js. Hand-worked numbers; the before-and-after check (tests/golden) pins the rest to the old app.
import test from 'node:test';
import assert from 'node:assert';
import * as R from '../../src/lib/recovery.js';
const H=36e5,now=Date.UTC(2026,11,17,10,30);
test('every muscle has a name, a section and a recovery time; every pattern names real muscles',()=>{for(const [k,v] of Object.entries(R.MUSCLES)){assert.ok(v[0]&&R.SECTIONS.includes(v[1]),k);assert.ok([48,60,72].includes(v[2]),k)}
 for(const [,p,s] of R.NAME_MAP)for(const k of (p+' '+s).split(' ').filter(Boolean))assert.ok(R.MUSCLES[k],k)});
test('names: specific patterns win over general ones',()=>{assert.deepEqual(R.auto('Close grip bench'),{p:['tri','chest'],s:['fdelt']});assert.deepEqual(R.auto('Bench press').p,['chest']);
 assert.deepEqual(R.auto('Romanian deadlift').p,['ham','glu']);assert.deepEqual(R.auto('Hammer curl').p,['bic','fore']);assert.equal(R.auto('Mystery move'),null)});
test('an exercise uses its own muscles if set; cardio works none',()=>{assert.deepEqual(R.of({n:'Bench press',mu:{p:['calf'],s:[]}}).p,['calf']);assert.equal(R.of({n:'Bench press',eq:'Cardio'}),null);assert.equal(R.of(null),null)});
test('3 sets of chest 24 hours ago: 72 h × 0.82 = 59 h to recover, so 59% still to go',()=>{const M=R.levels([{t:now-24*H,sets:3,fail:false,m:{p:['chest'],s:[]}}],now);
 const T=72*.82;assert.ok(Math.abs(M.m.chest.lv-(T-24)/T)<1e-9);assert.equal(M.m.chest.ready,now-24*H+T*H);assert.equal(M.wk.chest,3)});
test('secondary muscles count half; failure adds 30%; volume is capped at 1.5×',()=>{const a=R.levels([{t:now,sets:4,fail:false,m:{p:['chest'],s:['tri']}}],now);assert.equal(a.wk.tri,2);
 const f=R.levels([{t:now-10*H,sets:3,fail:true,m:{p:['bic'],s:[]}}],now),T=48*.82*1.3;assert.ok(Math.abs(f.m.bic.lv-(T-10)/T)<1e-9);
 const big=R.levels([{t:now-H,sets:40,fail:false,m:{p:['calf'],s:[]}}],now);assert.equal(big.m.calf.ready,now-H+48*1.5*H)});
test('fully recovered is 0, never below; sessions over a week old leave the weekly count',()=>{const M=R.levels([{t:now-8*864e5,sets:3,fail:false,m:{p:['quad'],s:[]}}],now);assert.equal(M.m.quad.lv,0);assert.equal(M.wk.quad,undefined)});
test('two overlapping sessions add 15% of the smaller',()=>{const s=t=>({t,sets:3,fail:false,m:{p:['lats'],s:[]}}),one=R.levels([s(now-30*H)],now).m.lats.lv,two=R.levels([s(now-30*H),s(now-30*H)],now).m.lats.lv;assert.ok(Math.abs(two-(one+.15*one))<1e-9)});
test('fit: share of work on fresh muscle, and main muscles at 60%+ listed worst first',()=>{const M={m:{chest:{lv:.9,ready:5},tri:{lv:.2,ready:2}}};const f=R.fit({ex:[{n:'Bench press',s:3}]},M);
 // chest 3 sets at 0.9, front delts 1.5 at 0, triceps 1.5 at 0.2: fresh (0.3+1.5+1.2)/6 = 50%
 assert.equal(f.score,50);assert.deepEqual(f.red,['chest']);assert.equal(f.ready,5);assert.equal(R.fit({ex:[{n:'Rowing',eq:'Cardio'}]},M),null)});
test('best skips the given day and picks the freshest',()=>{const M={m:{chest:{lv:1,ready:1}}},p={days:[{name:'Push',ex:[{n:'Bench press'}]},{name:'Legs',ex:[{n:'Squat'}]}]};assert.equal(R.best(p,M,p.days[1]).i,0);assert.equal(R.best(p,M).d.name,'Legs')});
test('names read naturally',()=>{assert.equal(R.names(['chest','uchest']),'chest');assert.equal(R.names(['chest','tri']),'chest and triceps');assert.equal(R.names(['chest','tri','bic','quad']),'chest, triceps, biceps and more')});
test('ready text: hours, tomorrow, a weekday; local time across midnight',()=>{assert.equal(R.readyText(now-H,now),'ready');assert.equal(R.readyText(now+5*H,now),'~5h');assert.equal(R.readyText(now+25*H,now),'tomorrow');assert.equal(R.readyText(now+60*H,now),'Sat')});
test('colour runs slate, amber, orange, red',()=>{assert.equal(R.colour(0),'#3E4B5C');assert.equal(R.colour(.35),'#e9b44c');assert.equal(R.colour(1),'#e5484d')});
