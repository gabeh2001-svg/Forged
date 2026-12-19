// Redraw motion (2.0 Phase 7): logs every animation started during common redraws, to compare two builds.
//   node tests/motion-redraw.mjs > new.json ; R=<old checkout> node tests/motion-redraw.mjs > old.json
import {open,seedUser} from './lib/app.mjs';
const root=process.env.R||undefined;const res={};
const acts={
 'switch tab Home to Diet':"TABFROM='home';tab='diet';render()",
 'pick another day':"VDFROM=today();VDT=Date.now();VD=addDays(realToday(),-1);render()",
 'same screen: add water':"const t=today();S.water=S.water||{};S.water[t]=(S.water[t]||0)+250;render()",
 'quiet session switch':"tab='plan';render();QFX=Date.now();render()",
 'swipe (no animation)':"NOFX=true;tab='diet';render();NOFX=false",
 'new screen after closing a page':"FXQ=Date.now();render()"};
for(const [name,js] of Object.entries(acts)){const a=await open({seed:seedUser({nat:'basalt'}),root});const {p}=a;
 await p.evaluate(()=>{document.querySelectorAll('.ftip').forEach(e=>e.remove());TIPT=Date.now()+1e9;tab='home';render()});await p.waitForTimeout(700);
 res[name]=await p.evaluate(async js=>{const log=[];const A=Element.prototype.animate;Element.prototype.animate=function(k,o){const t=this.id||String(this.className||this.tagName).split(' ')[0];log.push([t.slice(0,12),Array.isArray(k)?k.map(f=>Object.keys(f).sort().join('+')).join('>'):'',typeof o==='number'?o:o&&o.duration,o&&o.delay||0,o&&o.easing||'']);return A.apply(this,arguments)};
  new Function(js)();await new Promise(r=>setTimeout(r,120));Element.prototype.animate=A;return log},js);await a.close()}
console.log(JSON.stringify(res));
