// The every-screen check: opens every place in src/places.js in four phone layouts and every look, and on each one
// looks for: anything scrolling sideways, button words wrapping onto two lines, a single word left alone on the last
// line, the end of the page hidden under the tab bar, text below WCAG AA contrast, and errors on the page.
//   node tests/screens.mjs           four layouts in the default look, then every look at 390 x 844
//   node tests/screens.mjs --quick   390 x 844, default look only
// Failures are listed and screenshotted to /tmp/swell-screens/. Phase 1 lists them; later phases fix them.
import fs from 'fs';
import {open,seedUser} from './lib/app.mjs';
import {PLACES} from '../src/places.js';

const quick=process.argv.includes('--quick'),only=process.argv.find(a=>a.startsWith('--only='));
const SIZES=[['SE',375,667],['iPhone',390,844],['Max',430,932],['sideways',844,390]];
const OUT='/tmp/swell-screens';fs.rmSync(OUT,{recursive:true,force:true});fs.mkdirSync(OUT,{recursive:true});
const wait=ms=>new Promise(r=>setTimeout(r,ms));

// runs in the page: returns a list of problems on the screen as it is now
function audit(){const vw=innerWidth,vh=innerHeight,out=[],seen=new Set();const add=(k,el,m)=>{const key=k+m;if(seen.has(key))return;seen.add(key);out.push({k,m})};
 const vis=el=>{const r=el.getBoundingClientRect();if(!r.width||!r.height)return false;const cs=getComputedStyle(el);return cs.visibility!=='hidden'&&cs.display!=='none'&&+cs.opacity>0.05};
 const label=el=>{const t=(el.getAttribute('aria-label')||el.textContent||'').trim().replace(/\s+/g,' ').slice(0,40);return `${el.tagName.toLowerCase()}${el.className&&typeof el.className==='string'?'.'+el.className.split(' ')[0]:''} “${t}”`};
 const top=document.querySelector('#aw,#br,#sheet,#fs,#lx,#lx2,#mw,#wr,#rt')||document.querySelector('#app');
 // 1. sideways scroll
 if(document.scrollingElement.scrollWidth>vw+1)add('sideways',null,`page is ${document.scrollingElement.scrollWidth}px wide`);
 const clipped=el=>{for(let a=el.parentElement;a&&a!==document.body;a=a.parentElement){const o=getComputedStyle(a).overflowX;if(o!=='visible')return true}return false};
 top.querySelectorAll('button,p,h1,h2,h3,input,select,.card,.wd').forEach(el=>{if(!vis(el)||clipped(el))return;const r=el.getBoundingClientRect();if(r.right>vw+1||r.left<-1)add('sideways',el,`${label(el)} goes off the side`)});
 // 2. button words wrap
 top.querySelectorAll('button,.btn,.chip').forEach(el=>{if(!vis(el))return;const t=el.textContent.trim();if(!t||t.length>40||el.querySelector('small,span>b,div'))return;
  // laid out on purpose over two lines (icon above label, name above value): skip
  if([...el.children].some(c=>{const d=getComputedStyle(c).display;return d==='block'||d==='flex'||d==='grid'})||getComputedStyle(el).flexDirection==='column')return;
  const tops=new Set();const tw=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);for(let n;n=tw.nextNode();){if(!n.textContent.trim())continue;const rg=document.createRange();rg.selectNodeContents(n);[...rg.getClientRects()].filter(r=>r.width>2).forEach(r=>tops.add(Math.round(r.top/6)))}
  if(tops.size>1)add('wrap',el,`${label(el)} wraps onto two lines`)});
 // 3. one word alone on the last line
 top.querySelectorAll('p,h2,h3,small,.sm').forEach(el=>{if(!vis(el))return;const tn=[...el.childNodes].filter(n=>n.nodeType===3&&n.textContent.trim());if(!tn.length)return;const n=tn[tn.length-1],txt=n.textContent;const words=[...txt.matchAll(/\S+/g)];if(words.length<4)return;
  const r=w=>{const rg=document.createRange();rg.setStart(n,w.index);rg.setEnd(n,w.index+w[0].length);const b=rg.getBoundingClientRect();return b.top},a=r(words[words.length-1]),b=r(words[words.length-2]);if(a>b+4)add('orphan',el,`${label(el)} leaves “${words[words.length-1][0]}” alone on its last line`)});
 // 4. contrast (only where a solid background can be found)
 const rgb=s=>{const m=s.match(/rgba?\(([^)]+)\)/);if(!m)return null;const v=m[1].split(/[ ,/]+/).filter(Boolean).map(Number);return{r:v[0],g:v[1],b:v[2],a:v[3]==null?1:v[3]}};
 const lum=c=>{const f=x=>{x/=255;return x<=.03928?x/12.92:Math.pow((x+.055)/1.055,2.4)};return .2126*f(c.r)+.7152*f(c.g)+.0722*f(c.b)};
 // every see-through layer between the text and the first solid one is stacked in order (2.0 Phase 7: it used to keep
 // only the nearest). Frosted glass (backdrop-filter) and layers drawn with ::before hide what's really behind the
 // text, so like images they're skipped rather than guessed (they gave false alarms on the light looks).
 const bgOf=el=>{const L=[];let base={r:8,g:11,b:19};for(let a=el;a;a=a.parentElement){const cs=getComputedStyle(a);if(a!==document.documentElement&&a!==document.body&&(cs.backgroundImage&&cs.backgroundImage!=='none'||cs.backdropFilter&&cs.backdropFilter!=='none'||getComputedStyle(a,'::before').backgroundColor.match(/rgba?\([^)]*\)/)&&rgb(getComputedStyle(a,'::before').backgroundColor).a>0))return null;const c=rgb(cs.backgroundColor);if(c&&c.a>0){if(c.a>=.95){base=c;break}L.push(c)}}
  return L.reverse().reduce((b,c)=>({r:c.r*c.a+b.r*(1-c.a),g:c.g*c.a+b.g*(1-c.a),b:c.b*c.a+b.b*(1-c.a)}),base)};
 top.querySelectorAll('p,span,b,small,h2,h3,button,label,em,i,div').forEach(el=>{if(!vis(el))return;const own=[...el.childNodes].some(n=>n.nodeType===3&&n.textContent.trim().length>1);if(!own)return;const cs=getComputedStyle(el),fg=rgb(cs.color);if(!fg||fg.a<.1)return;const bg=bgOf(el);if(!bg)return;
  const f={r:fg.r*fg.a+bg.r*(1-fg.a),g:fg.g*fg.a+bg.g*(1-fg.a),b:fg.b*fg.a+bg.b*(1-fg.a)},L1=lum(f),L2=lum(bg),ratio=(Math.max(L1,L2)+.05)/(Math.min(L1,L2)+.05),px=parseFloat(cs.fontSize),big=px>=24||(px>=18.6&&+cs.fontWeight>=700),need=big?3:4.5;
  if(ratio<need&&ratio>=1.5)add('contrast',el,`${label(el)} is ${ratio.toFixed(1)}:1 (needs ${need}:1)`)});
 return out}
// the end of the page clear of the tab bar
function bottomCheck(){const nav=document.querySelector('#app>.nav');if(!nav||document.querySelector('#sheet,#fs,#aw,#br'))return [];const nb=nav.getBoundingClientRect().top;scrollTo(0,1e6);
 const kids=[...document.querySelectorAll('#app>*')].filter(e=>!e.matches('.nav,.navfade')&&e.getBoundingClientRect().height>0);const last=kids[kids.length-1];if(!last)return[];const lb=last.getBoundingClientRect().bottom;scrollTo(0,0);
 return lb>nb+1?[{k:'hidden',m:`the end of the page sits ${Math.round(lb-nb)}px under the tab bar`}]:[]}

async function run(size,look){const [sn,w,h]=size,T=n=>{const d=new Date();d.setDate(d.getDate()+n);return d.toISOString().slice(0,10)},seed=seedUser(Object.assign({goal2:{type:'Gain muscle',name:'Gain 3kg of muscle',sv:72,tv:75,sd:T(-21),due:T(60)}},look?{nat:look}:{}));const a=await open({viewport:{width:w,height:h},seed});const {p}=a;const res=[];
 for(const pl of PLACES){if(only&&!only.slice(7).split(',').includes(pl.id))continue;const e0=a.errs.length;
  await p.evaluate(pl=>{try{document.querySelectorAll('#aw,#br,#lx,#lx2,#mw,#wr').forEach(e=>e.remove());AW=null;sheet(null);if(typeof fsClose==='function'&&document.querySelector('#fs'))document.querySelector('#fs').remove();FS=null}catch(_){}tab=pl.tab;render();scrollTo(0,0)},pl);await wait(250);
  await p.evaluate(pl=>{try{if(pl.act){const b=document.createElement('button');b.dataset.a=pl.act;document.querySelector('#app').appendChild(b);b.click();b.remove()}if(pl.js)(0,eval)(pl.js)}catch(e){console.error('open '+pl.id+': '+e.message)}},pl);await wait(pl.wait||700);
  let probs=await p.evaluate(audit);probs=probs.concat(await p.evaluate(bottomCheck));a.errs.slice(e0).forEach(m=>probs.push({k:'error',m}));
  if(probs.length){const f=`${OUT}/${pl.id}-${sn}${look?'-'+look:''}.png`;await p.screenshot({path:f}).catch(()=>{})}
  res.push({place:pl.id,name:pl.name,size:sn,look:look||'basalt (default)',probs})}
 await a.close();return res}

const all=[];const t0=Date.now();
const jobs=quick?[[SIZES[1],null]]:[...SIZES.map(s=>[s,null]),...['basalt','avocado','tidepool','fig','matcha','coconut','flamingo','pistachio'].map(l=>[SIZES[1],l])];
for(const [s,l] of jobs){const r=await run(s,l);all.push(...r);const n=r.reduce((a,x)=>a+x.probs.length,0);console.log(`${s[0].padEnd(9)} ${(l||'basalt (default)').padEnd(10)} ${r.length} screens, ${n} problems`)}
// group the same problem across layouts and looks
const groups={};all.forEach(x=>x.probs.forEach(pr=>{const key=x.place+'|'+pr.k+'|'+pr.m;(groups[key]=groups[key]||{place:x.name,k:pr.k,m:pr.m,where:[]}).where.push(x.size+(x.look!=='basalt (default)'?'/'+x.look:''))}));
const G=Object.values(groups).sort((a,b)=>a.k.localeCompare(b.k)||a.place.localeCompare(b.place));
const by={};G.forEach(g=>by[g.k]=(by[g.k]||0)+1);
console.log(`\n${all.length} screens checked in ${((Date.now()-t0)/1000).toFixed(0)} s. Distinct problems: ${G.length} (${Object.entries(by).map(([k,v])=>`${v} ${k}`).join(', ')||'none'})`);
const lines=G.map(g=>`- [${g.k}] ${g.place}: ${g.m} (${g.where.length>4?g.where.length+' layouts/looks':g.where.join(', ')})`);
fs.writeFileSync(`${OUT}/report.md`,`# Every-screen check\n\n${lines.join('\n')}\n`);console.log(lines.slice(0,40).join('\n')+(lines.length>40?`\n… and ${lines.length-40} more in ${OUT}/report.md`:''));
process.exit(G.some(g=>g.k==='error')?1:0);
