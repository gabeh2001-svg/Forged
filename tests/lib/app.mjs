// Opens Swell in headless Chromium as a returning user, served from the repo (no network, no service worker).
// Use: const {open}=await import('./lib/app.mjs'); const a=await open({viewport,seed,preview});
import fs from 'fs';
import path from 'path';
import {createRequire} from 'module';
const require=createRequire(import.meta.url);
let pw;for(const p of ['playwright','/opt/npm-tools/node_modules/playwright']){try{pw=require(p);break}catch(_){}}
export const ROOT=path.resolve(path.dirname(new URL(import.meta.url).pathname),'../..');
const T=n=>{const d=new Date();d.setDate(d.getDate()+n);return d.toISOString().slice(0,10)};
// a returning user with a plan, a workout logged yesterday and today's food, so most screens have something to show
export function seedUser(o={}){return Object.assign({user:'Test',full:'Test User',seenA2HS:1,tourDone:1,npAsked:1,seenVer:'2099.01.01',cuAsk:'2099.01.01',reqDone:1,wqUsed:1,
 setup:{done:true,freq:4,h:175,w:72,age:30,sex:'f',act:1.55,k:2100,p:140,f:70,c:230,unit:'kg',diet:'omni'},dietAsk:1,
 plans:[{id:'p1',name:'Upper Lower',days:[{name:'Upper',ex:[{n:'Bench press',s:3,r:'8',w:40},{n:'Lat pulldown',s:3,r:'10',w:35},{n:'Shoulder press',s:3,r:'10',w:20}]},{name:'Lower',ex:[{n:'Squat',s:3,r:'8',w:50},{n:'Romanian deadlift',s:3,r:'10',w:40},{n:'Calf raise',s:3,r:'12',w:30}]}]}],active:'p1',
 log:{},water:{},cyc:{on:false,asked:1}},o)}
export async function open({viewport={width:390,height:844},seed=seedUser(),preview=false,offline=false,latency=0,ctx:given,clock=null,root=ROOT,init=null}={}){
 const browser=given?null:await pw.chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'],executablePath:fs.existsSync('/opt/pw-browsers/chromium-1243/chrome-linux/chrome')?'/opt/pw-browsers/chromium-1243/chrome-linux/chrome':undefined});
 const ctx=given||await browser.newContext({viewport,serviceWorkers:'block',timezoneId:'Europe/London',locale:'en-GB'});
 const host=preview?'http://preview.test':'http://localhost:8199';const errs=[];
 await ctx.route('**/*',async r=>{const u=new URL(r.request().url());if(offline&&u.hostname!=='localhost'&&u.hostname!=='preview.test')return r.abort();
  if(u.origin!==host)return r.abort();if(latency)await new Promise(z=>setTimeout(z,latency));
  let f=decodeURIComponent(u.pathname);if(f==='/')f='/index.html';const fp=path.join(root,f);if(!fp.startsWith(root)||!fs.existsSync(fp))return r.fulfill({status:404,body:''});
  const ct=f.endsWith('.html')?'text/html':f.endsWith('.json')?'application/json':f.endsWith('.js')?'text/javascript':f.endsWith('.png')?'image/png':'application/octet-stream';
  return r.fulfill({status:200,contentType:ct,body:fs.readFileSync(fp)})});
 // every real person has a look (sign-up picks one, and 2.0's migration moved Classic users to Basalt), so a seed
 // without one gets Basalt rather than testing the retired Classic paths (2.0 Phase 7)
 if(seed&&seed.user&&!('nat' in seed))seed={...seed,nat:'basalt'};
 if(seed&&!preview)await ctx.addInitScript(s=>{if(!sessionStorage.getItem('__seeded')){localStorage.setItem('forge.v1',JSON.stringify(s));sessionStorage.setItem('__seeded','1')}},seed);
 const p=await ctx.newPage();if(init)await p.addInitScript(init);if(clock)await p.clock.setFixedTime(new Date(clock));p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error'&&!/Failed to load resource|ERR_|net::/.test(m.text()))errs.push('console: '+m.text())});
 await p.goto(host+'/');await p.waitForTimeout(1800);
 // clear anything that pops up on open (what's new, questions, offers) so journeys start on a calm Home
 // a look is picked the way the app picks it (natSet also sets the page tone and colours), not just named
 await p.evaluate(()=>{try{if(S.nat&&typeof NAT!=='undefined'&&NAT[S.nat]&&!S.tone)natSet(S.nat)}catch(_){}});
 await p.evaluate(()=>{document.querySelectorAll('#wn,#req,#splash').forEach(e=>e.remove());document.body.classList.remove('spon');try{sheet(null)}catch(_){}});await p.waitForTimeout(300);
 return {browser,ctx,p,errs,host,async close(){if(browser)await browser.close()}}}
