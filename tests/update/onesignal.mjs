// OneSignal shares sw.js but registers it with its own query (?appId=…&sdkVersion=…). Before 2.1 the app also
// registered plain sw.js on every open, so the two kept replacing each other and the Update line never went away.
// This mimics OneSignal's register on every open and checks the line settles after at most one tap.
import fs from 'fs';
import {chromium} from '/opt/npm-tools/node_modules/playwright/index.mjs';
const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:390,height:844},serviceWorkers:'allow'});const errs=[];
const seed={user:'Test',full:'Test User',seenA2HS:1,tourDone:1,npAsked:1,seenVer:'2099.01.01',reqDone:1,setup:{done:true,freq:4,h:180,w:80,age:30,sex:'f',act:1.55,k:2200,p:150,f:70,c:250},plans:[]};
await ctx.addInitScript(s=>{if(!localStorage.getItem('forge.v1'))localStorage.setItem('forge.v1',JSON.stringify(s))},seed);
const open=async()=>{const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));await p.goto('http://localhost:8123/');await p.waitForTimeout(1500);
 await p.evaluate(()=>navigator.serviceWorker.register('sw.js?appId=test&sdkVersion=160400',{scope:'/'}).catch(()=>{}));await p.waitForTimeout(3500);
 await p.evaluate(()=>{document.querySelectorAll('#wn,#sheet,#req').forEach(e=>e.remove());updCheck(true)});await p.waitForTimeout(3000);return p};
const shown=[];let taps=0;
// with A (the live version) served too: two opens on A, then the new version arrives
const hasA=fs.existsSync(process.env.SRV+'/A');const live=v=>{fs.symlinkSync(process.env.SRV+'/'+v,process.env.SRV+'/live.tmp');fs.renameSync(process.env.SRV+'/live.tmp',process.env.SRV+'/live')};
const N=hasA?7:5;for(let i=0;i<N;i++){if(hasA)live(i<2?'A':'B');const p=await open();const s=await p.evaluate(()=>!!document.querySelector('#updl'));shown.push(s);
 if(s){taps++;await Promise.all([p.waitForNavigation({timeout:8000}).catch(()=>{}),p.click('#updl button')]);await p.waitForTimeout(2500)}await p.close()}
console.log('line shown per open',shown.join(','),'taps',taps,'errs',errs);
await b.close();
const bad=shown.slice(hasA?4:2).some(x=>x);if(bad){console.log('FAIL: Update line keeps coming back');process.exit(1)}console.log('PASS');
