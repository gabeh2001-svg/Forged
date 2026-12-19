// Unit tests run with Node's own runner: node --test tests/unit/
// Phase 2 adds a file here for each module in src/lib (nutrition, metabolism, recovery, streaks, units, cycle, reminders).
import test from 'node:test';
import assert from 'node:assert';
import {execFileSync} from 'child_process';
import fs from 'fs';
test('index.html is what the sources build',()=>{execFileSync('node',['tools/build.mjs','--check'],{stdio:'pipe'})});
test('the version matches in index.html, sw.js and version.json',()=>{const i=fs.readFileSync('index.html','utf8').match(/const VERSION=["']([\d.]+)["']/)[1],s=fs.readFileSync('sw.js','utf8').match(/const VERSION='([\d.]+)'/)[1],j=JSON.parse(fs.readFileSync('version.json','utf8')).v;assert.equal(i,s);assert.equal(i,j)});
test('every place in src/places.js has a name, a tab and a way to open it',async()=>{const {PLACES}=await import('../../src/places.js');const ids=new Set();for(const p of PLACES){assert.ok(p.id&&p.name&&p.tab,p.id);assert.ok(!ids.has(p.id),'duplicate '+p.id);ids.add(p.id)}});
