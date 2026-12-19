// src/lib/metabolism.js
import test from 'node:test';
import assert from 'node:assert';
import * as M from '../../src/lib/metabolism.js';
import {addDays} from '../../src/lib/dates.js';
const ctx={unit:'kg',h:180};
test('Mifflin-St Jeor: 80 kg, 180 cm, 30, male is 1,780 kcal at rest',()=>{const r=M.estimate({w:80,age:30,sex:'Male',days:4,goal:'maintain'},ctx);assert.equal(r.bmr,1780);
 assert.ok(Math.abs(r.mult-(1.45*.25+1.55*.5+1.6*.25))<1e-12);assert.equal(r.tdee,Math.round(1780*r.mult/10)*10);assert.equal(r.k,r.tdee);assert.equal(r.p,144)});
test('nothing until weight, height, age, sex and workouts are known',()=>{assert.equal(M.estimate({w:80,age:30,sex:'Male',days:''},ctx),null);assert.equal(M.estimate({w:80,age:30,days:3},ctx),null);assert.equal(M.estimate({w:80,age:30,sex:'Male',days:3},{unit:'kg'}),null)});
test('losing: 0.5 kg a week is 550 under, capped at a quarter of burn; floors 1,500 and 1,200',()=>{const r=M.estimate({w:80,age:30,sex:'Male',days:4,goal:'lose',rate:.5},ctx);assert.equal(r.k,Math.round((r.tdee-550)/10)*10);
 const f=M.estimate({w:45,age:60,sex:'Female',days:0,goal:'lose',rate:.75},{unit:'kg',h:150});assert.equal(f.k,1200);assert.ok(f.floored)});
test('pounds are converted',()=>{const a=M.estimate({w:176.4,age:30,sex:'Male',days:4,goal:'maintain'},{unit:'lb',h:180}),b=M.estimate({w:176.4*M.LB,age:30,sex:'Male',days:4,goal:'maintain'},ctx);assert.equal(a.k,b.k)});
test('a measured BMR replaces the formula and keeps the activity',()=>{const a=M.estimate({w:80,age:30,sex:'Male',days:4,goal:'maintain'},{...ctx,bmrM:1500});assert.equal(a.bmr,1500);assert.equal(a.own,1);assert.ok(a.tdee<M.estimate({w:80,age:30,sex:'Male',days:4,goal:'maintain'},ctx).tdee)});
test('burn from parts adds up, with 10% for digestion',()=>{const b=M.burnParts({w:80,age:30,sex:'Male'},{...ctx,est:{steps:10000,job:'desk',wk:3.5,type:'weights',min:60}});assert.equal(b.stepK,400);assert.equal(b.jobK,0);
 assert.equal(b.tdee,Math.round((1780+400+3.5*60*4*3.5*80/200/7)/.9/10)*10);const r=M.estimate({w:80,age:30,sex:'Male',days:4,goal:'maintain'},{...ctx,est:{steps:10000,job:'desk',wk:3.5,type:'weights',min:60}});assert.equal(r.tdee,b.tdee);assert.ok(r.parts)});
test('learning maintenance: steady weight means maintenance is what you ate',()=>{const t='2026-12-17',macros={},bm={};for(let i=1;i<28;i++){macros[addDays(t,-i)]={k:2300};if(i%4===0)bm[addDays(t,-i)]={w:80}}
 const a=M.adapt({today:t,macros,bm});assert.equal(a.tdee,2300);assert.equal(a.kgwk,0)});
test('losing 0.5 kg a week on 2,000 means about 2,550 holds you steady',()=>{const t='2026-12-17',macros={},bm={};for(let i=1;i<28;i++){macros[addDays(t,-i)]={k:2000};if(i%3===0)bm[addDays(t,-i)]={w:80+i*.5/7}}
 const a=M.adapt({today:t,macros,bm});assert.equal(a.kgwk,-.5);assert.equal(a.tdee,2550)});
test('not enough yet: fewer than 14 days, 4 weigh-ins or a 14-day span; under 600 kcal days are skipped',()=>{const t='2026-12-17',macros={},bm={};for(let i=1;i<28;i++)macros[addDays(t,-i)]={k:i%2?500:2000};for(let i=1;i<=4;i++)bm[addDays(t,-i)]={w:80};
 const a=M.adapt({today:t,macros,bm});assert.equal(a.tdee,undefined);assert.equal(a.days,13);assert.equal(a.span,3)});
test('a cycle widens the window to one full cycle plus a week (28 to 45 days)',()=>{assert.equal(M.adapt({today:'2026-12-17',cycleLen:32}).win,39);assert.equal(M.adapt({today:'2026-12-17',cycleLen:60}).win,45);assert.equal(M.adapt({today:'2026-12-17'}).win,28)});
test('new target from maintenance by goal',()=>{assert.deepEqual(M.fromMaintenance(2500,'Lose weight',150),{k:2100,f:63,c:233});assert.equal(M.fromMaintenance(2500,'Gain muscle',150).k,2750);assert.equal(M.fromMaintenance(1300,'Lose weight',100).k,1200)});
