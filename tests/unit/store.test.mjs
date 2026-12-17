// The store (src/store.js): the only code that reads or writes LocalStorage.
import test from 'node:test';
import assert from 'node:assert';
import {createStore,memoryStorage,KEY} from '../../src/store.js';
// a storage that fills up after a set number of characters, like a phone that's out of room
const tiny=cap=>{const m=memoryStorage(),set=m.setItem;m.setItem=(k,v)=>{let n=0;for(let i=0;i<m.length;i++){const kk=m.key(i);if(kk!==k)n+=m.getItem(kk).length}if(n+String(v).length>cap){const e=new Error('QuotaExceededError');e.name='QuotaExceededError';throw e}set(k,v)};return m};

test('loads what was saved, and an empty record when there is nothing or it is broken',()=>{const ls=memoryStorage(),st=createStore(ls);
 assert.deepEqual(st.load(),{});st.save({user:'Gabe',w:{a:1}});assert.deepEqual(st.load(),{user:'Gabe',w:{a:1}});assert.equal(ls.getItem(KEY),'{"user":"Gabe","w":{"a":1}}');
 ls.setItem(KEY,'{broken');assert.deepEqual(st.load(),{})});
test('works with no storage at all (private browsing): nothing kept, nothing thrown',()=>{const st=createStore(null);assert.ok(st.save({a:1}));assert.deepEqual(st.load(),{a:1})});
test('a save while held (a restore underway) writes nothing',()=>{const ls=memoryStorage(),st=createStore(ls);st.save({v:1});st.hold=true;assert.equal(st.save({v:2}),false);assert.deepEqual(st.load(),{v:1});assert.equal(st.sync({v:3}).r,'held');assert.deepEqual(st.load(),{v:1})});
test('a full phone: save says no and keeps the last good copy; sync reports full',()=>{const ls=tiny(40),st=createStore(ls);assert.ok(st.save({a:'x'}));
 assert.equal(st.save({a:'x'.repeat(80)}),false);assert.deepEqual(st.load(),{a:'x'});assert.equal(st.sync({a:'y'.repeat(80)}).r,'full');assert.equal(st.sync({a:'x'}).r,'same')});
test('small keys and JSON keys',()=>{const st=createStore(memoryStorage());assert.equal(st.get('swDay'),null);st.set('swDay','2026-12-17');assert.equal(st.get('swDay'),'2026-12-17');
 assert.equal(st.getJSON('swRes'),null);st.setJSON('swRes',{t:1});assert.deepEqual(st.getJSON('swRes'),{t:1});st.set('bad','{');assert.equal(st.getJSON('bad','d'),'d')});
test('all and replaceAll copy every key exactly',()=>{const a=createStore(memoryStorage());a.save({u:1});a.set('swDay','x');const snap=a.all();const b=createStore(memoryStorage());b.set('junk','1');b.replaceAll(snap);assert.deepEqual(b.all(),snap)});
test('putting a copy back on a full phone fails cleanly and leaves what was there',()=>{const ls=tiny(60),st=createStore(ls);st.save({mine:'today'});const before=st.all();
 assert.throws(()=>st.replaceAll({[KEY]:JSON.stringify({old:'z'.repeat(100)})}));assert.deepEqual(st.all(),before)});
