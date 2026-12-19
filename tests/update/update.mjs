import {chromium} from '/opt/npm-tools/node_modules/playwright/index.mjs';
import fs from 'fs';
const sw=v=>fs.symlinkSync(process.env.SRV+'/'+v,process.env.SRV+'/live.tmp')||fs.renameSync(process.env.SRV+'/live.tmp',process.env.SRV+'/live');
const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:390,height:844},serviceWorkers:'allow'});const errs=[];
const seed0={user:'Test',full:'Test User',seenA2HS:1,tourDone:1,npAsked:1,seenVer:'2026.11.24',setup:{done:true,freq:4,h:180,w:80,age:30,sex:'f',act:1.55,k:2200,p:150,f:70,c:250},plans:[],testMark:'keep-me'};
await ctx.addInitScript(s=>{if(!localStorage.getItem('forge.v1'))localStorage.setItem('forge.v1',JSON.stringify(s))},seed0);
const open=async()=>{const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));await p.goto('http://localhost:8123/');await p.waitForTimeout(3000);return p};
const ver=p=>p.evaluate(()=>({app:APP_VER,v:typeof VERSION!=='undefined'?VERSION:'old',ctrl:!!navigator.serviceWorker.controller}));
const seed={user:'Test',full:'Test User',seenA2HS:1,tourDone:1,npAsked:1,seenVer:'2026.11.24',setup:{done:true,freq:4,h:180,w:80,age:30,sex:'f',act:1.55,k:2200,p:150,f:70,c:250},plans:[],log:{},testMark:'keep-me'};
// A: the live version
sw('A');let p=await open();console.log('A data',await p.evaluate(()=>S.user+' '+S.testMark));
console.log('A first',await ver(p));await p.close();p=await open();console.log('A cached',await ver(p));
// publish 2.0
sw('B');await p.close();p=await open();console.log('B open 1',await ver(p));await p.close();p=await open();console.log('B open 2',await ver(p));
console.log('caches',await p.evaluate(()=>caches.keys()));
console.log('data kept',await p.evaluate(()=>JSON.parse(localStorage.getItem('forge.v1')).testMark),'dataVer',await p.evaluate(()=>S.dataVer));
await p.waitForTimeout(1500);console.log('snapshots',await p.evaluate(async()=>(await snapMeta()).map(x=>x.why)));
// publish 2.1, with a sheet open (busy) first
sw('C');await p.evaluate(()=>{settingsSheet()});await p.evaluate(()=>updCheck(true));await p.waitForTimeout(3500);
console.log('2.1 waiting, busy: line shown?',await p.evaluate(()=>!!document.querySelector('#updl')),'ready',await p.evaluate(()=>UPD.ready));
await p.evaluate(()=>{document.querySelectorAll('#wn,#sheet,#req').forEach(e=>e.remove());S.reqDone=1;updShow()});await p.waitForTimeout(400);console.log('sheet',await p.evaluate(()=>($('#sheet')||{}).textContent?.slice(0,160)));console.log('busy parts',await p.evaluate(()=>JSON.stringify({AW:!!AW,sheet:!!$('#sheet'),br:!!$('#br'),rt:!!$('#rt'),aw:!!$('#aw'),TU,wn:!!$('#wn'),req:!!$('#req'),splash:!!$('#splash'),ae:document.activeElement&&document.activeElement.tagName,go:UPD.go,ready:UPD.ready})));console.log('not busy: line shown?',await p.evaluate(()=>!!document.querySelector('#updl')));

await Promise.all([p.waitForNavigation({timeout:8000}).catch(()=>{}),p.click('#updl button')]);await p.waitForTimeout(3000);console.log('after Update',await ver(p),await p.evaluate(()=>caches.keys()));
console.log('data kept',await p.evaluate(()=>JSON.parse(localStorage.getItem('forge.v1')).testMark));
// offline cold open
await p.close();await ctx.setOffline(true);p=await open();console.log('offline open',await ver(p),await p.evaluate(()=>document.querySelectorAll('#app .wd,#app .card').length));await ctx.setOffline(false);
// put back
console.log('snaps',await p.evaluate(async()=>(await snapMeta()).map(x=>x.why)));
await p.evaluate(()=>{S.testMark='changed';save()});const id=await p.evaluate(()=>SNAPS[SNAPS.length-1].id);
await p.evaluate(()=>putSheet());await p.waitForTimeout(500);const btn=`#sheet [data-a=snput][data-i="${id}"]`;await p.click(btn);console.log('confirm text',await p.textContent(btn));
await Promise.all([p.waitForNavigation({timeout:8000}).catch(()=>{}),p.click(btn)]);await p.waitForTimeout(2500);console.log('after put back',await p.evaluate(()=>S.testMark));
console.log('errs',errs);await b.close();
