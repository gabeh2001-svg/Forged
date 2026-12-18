// No two handlers on one control (2.0 Phase 3). Taps every control on a screen and records which tap listeners
// actually did something: changed the data, changed the page, opened something, or claimed the tap. More than one
// acting on a single tap means two handlers are fighting over it. Pointer listeners count only when they change the
// data: long-press timers and ripples are a different gesture on the same control. Changes only to an element's look
// (its class or style, like the tab bar's sliding highlight) are decoration, not handling. Listeners that act on almost every tap (haptics,
// the press tick, swipe guards) are shared helpers and are listed separately.
//   node tests/taps.mjs [home]
import {open,seedUser} from './lib/app.mjs';
const SCREENS={home:{seed:{lay:[{id:'work',w:2,h:2},{id:'water',w:1,h:1},{id:'caf',w:1,h:1},{id:'macros',w:2,h:1},{id:'musc',w:2,h:2},{id:'goal',w:2,h:1},{id:'sleep',w:1,h:1},{id:'supp',w:1,h:1}]},go:()=>{tab='home';ED=false;render()}},
 diet:{seed:{meals:{[new Date().toISOString().slice(0,10)]:[{n:'Porridge',k:350,p:12,f:8,c:55},{n:'Chicken salad',k:450,p:40,f:18,c:20}]},saved:[{n:'Porridge',k:350,p:12,f:8,c:55}]},go:()=>{tab='diet';ED=false;try{FOLD={}}catch(_){}render()}},
 workout:{seed:{},go:()=>{tab='plan';ED=false;D=null;render()}},
 timer:{seed:{timers:[{n:'Squat',s:4,r:150000}]},go:()=>{tab='timer';ED=false;TNEW=false;N={};render()}},
 settings:{seed:{},root:'#sheet .setl',go:()=>{tab='home';render();settingsSheet()}},
 reminders:{seed:{},root:'#sheet',go:()=>{tab='home';render();notifSheet()}}};
const want=process.argv[2]||'home';let bad=0;
for(const [name,sc] of Object.entries(SCREENS)){if(want!==name)continue;
 const b=await open({seed:seedUser(sc.seed),init:()=>{
  const T=new Set(['click','pointerup','pointerdown','touchend']);let n=0;window.__acts=[];window.__mo=null;
  const add=EventTarget.prototype.addEventListener;
  EventTarget.prototype.addEventListener=function(type,fn,opt){if(!T.has(type)||typeof fn!=='function')return add.call(this,type,fn,opt);
   const id=type+'#'+(++n)+':'+(new Error().stack.split('\n')[2]||'').replace(/.*\//,'').replace(/\)$/,'');
   const w=function(e){if(!window.__watch||!e.isTrusted&&!e.__sw)return fn.apply(this,arguments);
    const s0=JSON.stringify(window.S),dp=e.defaultPrevented;let stop=false;const si=e.stopImmediatePropagation,sp=e.stopPropagation;e.stopImmediatePropagation=function(){stop=true;return si.call(e)};e.stopPropagation=function(){stop=true;return sp.call(e)};
    window.__mo.takeRecords();const r=fn.apply(this,arguments);const m=window.__mo.takeRecords().filter(x=>x.type!=='attributes').filter(x=>!((x.target.closest&&x.target.closest('.okt,.sw-pill,.fx-rip'))||[...x.addedNodes,...x.removedNodes].some(nd=>nd.classList&&(nd.classList.contains('fx-rip')||nd.classList.contains('okt'))))).length;
    const ch=JSON.stringify(window.S)!==s0;if(e.type==='click'?(ch||m||stop||(!dp&&e.defaultPrevented)):ch)window.__acts.push({id,type:e.type,changed:JSON.stringify(window.S)!==s0,dom:m,stop});return r};
   return add.call(this,type,w,opt)}}});
 const {p:q}=b;await q.evaluate(()=>{window.__mo=new MutationObserver(()=>{});window.__mo.observe(document.documentElement,{subtree:true,childList:true,attributes:true,characterData:true})});
 await q.evaluate(sc.go.toString().replace(/^\(\)=>/,'()=>')? new Function('('+sc.go.toString()+')()'):null);await q.waitForTimeout(400);
 const ctrls=await q.evaluate(R=>{const seen=new Set();return[...document.querySelectorAll(R+' [data-a]')].filter(e=>{const r=e.getBoundingClientRect();return r.width&&r.height}).map(e=>({a:e.dataset.a,i:e.dataset.i??null})).filter(c=>{const k=c.a+'|'+c.i;if(seen.has(k))return false;seen.add(k);return true})},sc.root||'#app');
 const snap=await q.evaluate(()=>JSON.stringify(S));const res=[];
 for(const c of ctrls){const r=await q.evaluate(async([c,snap,go,R])=>{Object.keys(S).forEach(k=>delete S[k]);Object.assign(S,JSON.parse(snap));try{sheet(null)}catch(_){}document.querySelectorAll('#fs,#mw,#aw,#tour,.ftip,.sw-pill').forEach(x=>x.remove());try{FS=null}catch(_){}
   new Function('('+go+')()')();await new Promise(z=>setTimeout(z,60));
   const el=[...document.querySelectorAll(`${R} [data-a="${c.a}"]`)].find(e=>(e.dataset.i??null)===c.i);if(!el)return null;
   window.__acts=[];window.__watch=1;const r=el.getBoundingClientRect(),o={bubbles:true,cancelable:true,clientX:r.left+r.width/2,clientY:r.top+r.height/2,pointerId:1,isPrimary:true};
   for(const [T,t] of [[PointerEvent,'pointerdown'],[PointerEvent,'pointerup'],[MouseEvent,'click']]){const ev=new T(t,o);ev.__sw=1;el.dispatchEvent(ev);await new Promise(z=>setTimeout(z,20))}
   window.__watch=0;return window.__acts},[c,snap,sc.go.toString(),sc.root||'#app']);if(r)res.push({c,acts:r})}
 // shared helpers: listeners acting on most controls
 const freq={};res.forEach(x=>new Set(x.acts.map(a=>a.id)).forEach(id=>freq[id]=(freq[id]||0)+1));const shared=new Set(Object.keys(freq).filter(id=>freq[id]>=res.length*.6));
 console.log(`${name}: ${res.length} controls tapped; shared helpers: ${[...shared].map(s=>s.split(':')[1]).join(', ')||'none'}`);
 for(const x of res){const own=[...new Set(x.acts.filter(a=>!shared.has(a.id)).map(a=>a.id))];if(own.length>1){bad++;console.log(`  FAIL  ${x.c.a}${x.c.i!=null?' ('+x.c.i+')':''}: ${own.length} handlers act: ${own.map(s=>s.split(':').slice(1).join(':')).join(' | ')}`)}}
 if(!bad)console.log('  pass  every control has one handler');await b.close()}
process.exit(bad?1:0);
