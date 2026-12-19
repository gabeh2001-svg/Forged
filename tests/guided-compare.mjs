// Guided workout (2.0 Phase 7): the screen's text, buttons and the animations started at each point of a session,
// to compare two builds.  node tests/guided-compare.mjs > new.json ; R=<old checkout> node tests/guided-compare.mjs > old.json
import {open,seedUser} from './lib/app.mjs';
const root=process.env.R||undefined;
const a=await open({seed:seedUser({}),root,clock:'2026-12-17T10:30:00Z'});const {p}=a;
await p.evaluate(()=>{window.__an=[];const A=Element.prototype.animate;Element.prototype.animate=function(k,o){const t=this.id||String(this.className||this.tagName).split(' ')[0];window.__an.push([t.slice(0,12),Array.isArray(k)?k.length:0,typeof o==='number'?o:o&&o.duration,o&&o.delay||0]);return A.apply(this,arguments)}});
const snap=async label=>{await p.waitForTimeout(800);return p.evaluate(label=>{const o=document.querySelector('#aw');const r={label,ph:AW&&AW.ph,text:o?o.innerText.replace(/\s+/g,' ').trim().slice(0,600):'(closed)',acts:o?[...new Set([...o.querySelectorAll('[data-a]')].map(x=>x.dataset.a))].sort():[],anims:window.__an.length};window.__an=[];return r},label)};
const act=a2=>p.evaluate(a2=>{const b=document.querySelector(`[data-a="${a2}"]`);if(b)b.click();return !!b},a2);
const out=[];
await p.evaluate(()=>{W.k='p1|0';const b=document.createElement('button');b.dataset.a='awgo';document.querySelector('#app').append(b);b.click();b.remove()});out.push(await snap('opened (warm-up)'));
for(const [x,l] of [['wuskip','first exercise'],['awn','next'],['awn','logging a set'],['awn','resting'],['awskip','after rest'],['awn','second set'],['awleave','left']])
 {await act(x);out.push(await snap(l))}
console.log(JSON.stringify(out));await a.close();
