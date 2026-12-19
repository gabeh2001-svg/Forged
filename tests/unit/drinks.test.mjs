// src/lib/drinks.js
import test from 'node:test';
import assert from 'node:assert';
import * as D from '../../src/lib/drinks.js';
test('water is only water',()=>{assert.deepEqual(D.split('water',500),{water:500,mg:0,food:null,units:0,sw:false})});
test('a can of cola: water, a little caffeine, and food',()=>{const r=D.split('cola',330);assert.equal(r.water,330);assert.equal(r.mg,33);assert.equal(r.food.k,139);assert.equal(r.food.c,35);assert.equal(r.food.drink,1)});
test('diet cola: water and caffeine, no food, marked as sweetened',()=>{const r=D.split('diet',330);assert.equal(r.food,null);assert.equal(r.mg,36);assert.ok(r.sw)});
test('a pint of lager: food and units, not water',()=>{const r=D.split('lager',568);assert.equal(r.water,0);assert.equal(r.food.k,244);assert.equal(r.units,2.3)});
test('milk counts as water and food with protein',()=>{const r=D.split('milk',300);assert.equal(r.water,300);assert.equal(r.food.p,10.5)});
test('nothing for an unknown drink or no amount',()=>{assert.equal(D.split('nope',100),null);assert.equal(D.split('water',0),null)});
test('every drink has a name, a group and sizes; size names',()=>{for(const [k,d] of Object.entries(D.DRINKS))assert.ok(d.n&&d.g&&d.sizes.length,k);assert.equal(D.sizeName('cola',330),'Can');assert.equal(D.sizeName('wine',250),'Large glass');assert.equal(D.sizeName('water',400),'400 ml')});
