// src/lib/foodsearch.js
import test from 'node:test';
import assert from 'node:assert';
import * as F from '../../src/lib/foodsearch.js';
test('a sentence is a meal to estimate; a name is a search',()=>{for(const q of ['two eggs on toast','2 slices of toast','chicken with rice','bowl of porridge','big bowl of chilli con carne'])assert.ok(F.looksLikeMeal(q),q);
 for(const q of ['banana','greek yoghurt','nandos','chicken','']) assert.ok(!F.looksLikeMeal(q),q)});
test('matching: start, word start, all words in any order, small typos at the end',()=>{assert.equal(F.score('Greek yoghurt','gre'),3);assert.equal(F.score('Greek yoghurt','yog'),2);assert.equal(F.score('Chicken and rice','rice chick'),1);
 assert.equal(F.score("Nando's",'nandos'),3);assert.equal(F.score('Porridge','porridgx'),1);assert.equal(F.score('Porridge','xyz'),0);assert.equal(F.score('Café latte','cafe'),3)});
test('nothing typed: usuals, then recent meals that are not already usuals',()=>{const r=F.search('',{meals:[{n:'Oats'},{n:'Toast'},{n:'Soup'}],usuals:[{n:'Toast'}]});assert.deepEqual(r.usual.map(x=>x.n),['Toast']);assert.deepEqual(r.recent.map(x=>x.n),['Oats','Soup'])});
test('typing searches every source, best match first, keeping the order of your own list for ties',()=>{const r=F.search('chi',{meals:[{n:'Beef chilli'},{n:'Chicken salad'},{n:'Toast'}],recipes:[{n:'Chilli con carne'}],products:[{code:'1',p:{n:'Chia seeds'}}],chains:[{id:'c',n:'Chiquito'},{id:'n',n:"Nando's"}]});
 assert.deepEqual(r.meals.map(x=>x.n),['Chicken salad','Beef chilli']);assert.deepEqual(r.recipes.map(x=>x.n),['Chilli con carne']);assert.deepEqual(r.products.map(x=>x.code),['1']);assert.deepEqual(r.places.map(x=>x.id),['c']);assert.equal(r.meal,false)});
test('at most six of each',()=>{const meals=Array.from({length:20},(_,i)=>({n:'Rice '+i}));assert.equal(F.search('rice',{meals}).meals.length,6)});
