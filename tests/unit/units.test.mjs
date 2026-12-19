// src/lib/units.js
import test from 'node:test';
import assert from 'node:assert';
import * as U from '../../src/lib/units.js';
const near=(a,b,e=1e-9)=>assert.ok(Math.abs(a-b)<e,`${a} vs ${b}`);
test('weight',()=>{near(U.lbToKg(100),45.36);near(U.kgToLb(45.36),100);assert.equal(U.toKg(80,'kg'),80);near(U.toKg(176.37,'lb'),80,.01);assert.equal(U.toKg('80','kg'),80)});
test('food energy: 100 kcal is 418.4 kJ',()=>{near(U.kcalToKj(100),418.4);near(U.kjToKcal(418.4),100)});
test('height',()=>{assert.deepEqual(U.cmToFtIn(180),{total:71,ft:5,inch:11});assert.deepEqual(U.cmToFtIn(0),{total:0,ft:0,inch:0});near(U.inchesToCm(71),180.34);
 assert.equal(U.heightText(180,'cm'),'180 cm');assert.equal(U.heightText(180,'ft'),'5 ft 11 in');assert.equal(U.heightText(0,'cm'),'not set');assert.equal(U.heightText(152.4,'ft'),'5 ft 0 in')});
test('ounces',()=>{assert.equal(U.G_PER_OZ*4,113.4)});
