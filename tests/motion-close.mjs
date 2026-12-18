import {open,seedUser} from '/home/claude/forged/tests/lib/app.mjs';
const root=process.env.R||undefined;const res={};
const cases={
 'from a Home widget':{seed:{nat:'basalt',lay:[{id:'water',w:2,h:1},{id:'sleep',w:1,h:1}]},go:"tab='home';render();fsOpen('water')"},
 'from Workout (Recovery)':{seed:{nat:'basalt'},go:"tab='plan';render();fsOpen('musc')"},
 'widget scrolled away':{seed:{nat:'basalt',lay:[{id:'macros',w:2,h:2},{id:'work',w:2,h:2},{id:'musc',w:2,h:2},{id:'goal',w:2,h:2},{id:'water',w:2,h:1}]},go:"tab='home';render();fsOpen('water')"},
 'Reduce Motion':{seed:{nat:'basalt'},go:"tab='home';render();fsOpen('water')",rm:true}};
for(const [name,c] of Object.entries(cases)){const a=await open({seed:seedUser(c.seed),root});const {p}=a;
 if(c.rm)await p.emulateMedia({reducedMotion:'reduce'});
 await p.evaluate(go=>{document.querySelectorAll('.ftip').forEach(e=>e.remove());TIPT=Date.now()+1e9;new Function(go)()},c.go);await p.waitForTimeout(900);
 const r=await p.evaluate(async()=>{const log=[];const A=Element.prototype.animate;Element.prototype.animate=function(k,o){const t=this.id||this.className||this.tagName;log.push([String(t).split(' ')[0].slice(0,14),Array.isArray(k)?k.length:0,typeof o==='number'?o:o&&o.duration,o&&o.easing||'']);return A.apply(this,arguments)};
  const snap=()=>({fs:!!document.querySelector('#fs'),out:!!document.querySelector('#fsout'),ghost:!!document.querySelector('.fsghost'),FS:FS});
  const s=[];fsClose();s.push(snap());await new Promise(r=>setTimeout(r,250));s.push(snap());await new Promise(r=>setTimeout(r,450));s.push(snap());Element.prototype.animate=A;return {anims:log.filter(x=>!/^(fx|nav|wd2|okt)/.test(x[0])),s}});
 res[name]=r;await a.close()}
console.log(JSON.stringify(res));
