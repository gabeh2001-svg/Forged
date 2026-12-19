/* ===== v21: Logged today card, premium interaction animations ===== */
(function(){const st=document.createElement('style');st.textContent=`
.logc .sr+.sr{margin-top:10px}.logc>p.sm{margin:12px 2px 0}
.fx-in{animation:fxin .46s cubic-bezier(.2,.9,.25,1.08) both}
@keyframes fxin{from{opacity:0;transform:translateY(10px) scale(.97);filter:blur(3px)}to{opacity:1;transform:none;filter:none}}
.fx-glow{position:relative}.fx-glow::after{content:'';position:absolute;inset:-1px;border-radius:inherit;pointer-events:none;box-shadow:0 0 0 1.5px color-mix(in srgb,var(--g1) 70%,transparent),0 0 24px color-mix(in srgb,var(--g1) 40%,transparent);animation:fxglow 1.2s ease-out forwards}
@keyframes fxglow{from{opacity:1}to{opacity:0}}
.fx-burst{position:fixed;z-index:120;pointer-events:none;width:0;height:0}
.fx-burst .ck{position:absolute;left:-17px;top:-17px;width:34px;height:34px;border-radius:50%;background:var(--g1);display:grid;place-items:center;box-shadow:0 6px 20px color-mix(in srgb,var(--g1) 50%,transparent);animation:fxck .9s cubic-bezier(.2,.9,.3,1.2) forwards}
.fx-burst .ck path{stroke-dasharray:20;stroke-dashoffset:20;animation:drawck .32s .14s ease-out forwards}
@keyframes fxck{0%{transform:scale(.3);opacity:0}22%{transform:scale(1.08);opacity:1}38%{transform:scale(1)}78%{transform:scale(1);opacity:1}100%{transform:scale(.85) translateY(-6px);opacity:0}}
.fx-burst i{position:absolute;left:-2.5px;top:-2.5px;width:5px;height:5px;border-radius:50%;background:var(--g1);animation:fxdot .62s cubic-bezier(.15,.7,.3,1) forwards}
@keyframes fxdot{from{transform:rotate(var(--r)) translateX(10px);opacity:1}to{transform:rotate(var(--r)) translateX(34px) scale(.3);opacity:0}}
.fx-float{position:absolute;font-size:12.5px!important;z-index:110;pointer-events:none;font-weight:700;font-size:14px;padding:4px 10px;border-radius:999px;background:color-mix(in srgb,var(--g1) 85%,#000);color:#fff;box-shadow:0 6px 18px rgba(0,0,0,.35);animation:fxfl 1.5s cubic-bezier(.2,.8,.2,1) forwards;white-space:nowrap}
@keyframes fxfl{0%{opacity:0;transform:translate(-50%,6px) scale(.8)}18%{opacity:1;transform:translate(-50%,-6px) scale(1)}75%{opacity:1;transform:translate(-50%,-14px)}100%{opacity:0;transform:translate(-50%,-26px)}}
.fx-rip{position:absolute;border-radius:50%;pointer-events:none;background:rgba(255,255,255,.28);transform:scale(0);animation:fxrip .55s ease-out forwards}
@keyframes fxrip{to{transform:scale(1);opacity:0}}
.btn,.pill,.glink,.chip{-webkit-tap-highlight-color:transparent}
.btn{transition:transform .16s cubic-bezier(.3,1.4,.5,1),filter .16s}.btn:active{transform:scale(.965);filter:brightness(1.08)}
.fx-out{animation:fxout .26s cubic-bezier(.4,0,1,1) forwards;overflow:hidden}
@keyframes fxout{to{opacity:0;transform:translateX(-24px) scale(.96);filter:blur(2px)}}
@media (prefers-reduced-motion:reduce){.fx-in,.fx-glow::after,.fx-burst,.fx-float,.fx-out{animation:none!important}.fx-burst,.fx-float{display:none}}`;document.head.appendChild(st)})();
const FXRM=matchMedia('(prefers-reduced-motion: reduce)');
const FXSEL='.card,.sr,.chip,.cu,.wk,.tl,.kv';
function fxKey(el){if(el.matches&&el.matches('.wd[data-id]'))return'wd|'+el.dataset.id;const h=el.matches('.card')&&el.querySelector('h2,h3');return el.className.split(' ')[0]+'|'+(h?h.textContent:el.textContent).replace(/\s+/g,' ').trim().slice(0,120)}
function fxFixed(el,root){for(let n=el;n&&n!==root;n=n.parentElement){const p=getComputedStyle(n).position;if(p==='fixed'||p==='sticky')return true}return false}
function fxSnap(root){const m=new Map(),c={};if(!root)return{m,bars:new Map(),rings:new Map()};
 root.querySelectorAll(FXSEL).forEach(el=>{let k=fxKey(el);c[k]=(c[k]||0)+1;k+='#'+c[k];const r=el.getBoundingClientRect();m.set(k,{x:r.left,y:r.top,el})});
 const bars=new Map();root.querySelectorAll('.pb').forEach((b,i)=>{const l=b.querySelector('.pbl span'),v=b.querySelector('.pbl span:last-child'),f=b.querySelector('.pbt i');if(!l||!f)return;bars.set(l.textContent+'#'+i,{w:f.style.width,v:parseFloat(v&&v.textContent)||0,t:v?v.textContent:'',u:(v&&v.textContent.match(/[a-z]+$/i)||[''])[0]})});
 const rings=new Map();root.querySelectorAll('.ring2').forEach((r,i)=>{const c=r.querySelectorAll('circle')[1];if(c)rings.set(i,c.getAttribute('stroke-dasharray'))});
 return{m,bars,rings}}
let FXCTX='',FXLAST=0;
function fxCtx(){return(S.user||'')+'|'+(typeof tab!=='undefined'?tab:'')+'|'+(typeof today==='function'?today():'')+'|'+(typeof D!=='undefined'&&D?'D':'')}
function fxBase(root,pre,same){if(!root||FXRM.matches)return;const post=fxSnap(root),now=[];let fresh=[];
 /* v139: when everything shifted by the same amount nothing really moved (the page was measured mid-redraw), so nothing slides or fades in */
 let uni=false;if(same){const dys=[];post.m.forEach((o,k)=>{const p=pre.m.get(k);if(p)dys.push(Math.round(p.y-o.y))});uni=dys.length>3&&dys[0]!==0&&dys.filter(d=>d===dys[0]).length>=dys.length*.8}
 if(same){post.m.forEach((o,k)=>{const p=pre.m.get(k);if(!p){if(!uni)fresh.push(o.el);return}const dx=p.x-o.x,dy=p.y-o.y;if(!uni&&(Math.abs(dx)>1||Math.abs(dy)>1)&&Math.abs(dy)<600&&!fxFixed(o.el,root))o.el.animate([{transform:`translate(${dx}px,${dy}px)`},{transform:'none'}],{duration:380,easing:'cubic-bezier(.2,.8,.2,1)'})});
  fresh=fresh.filter(el=>!fresh.some(o=>o!==el&&o.contains(el)));
  if(fresh.length&&fresh.length<=Math.max(3,post.m.size*.5))fresh.forEach((el,j)=>{el.style.animationDelay=(j*45)+'ms';el.classList.add('fx-in');if(el.matches('.sr,.chip,.cu,.wk'))setTimeout(()=>{el.classList.add('fx-glow');setTimeout(()=>el.classList.remove('fx-glow'),1300)},120);el.addEventListener('animationend',()=>{el.classList.remove('fx-in');el.style.animationDelay=''},{once:true})});
  root.querySelectorAll('.pb').forEach((b,i)=>{const l=b.querySelector('.pbl span'),v=b.querySelector('.pbl span:last-child'),f=b.querySelector('.pbt i');if(!l||!f)return;const p=pre.bars.get(l.textContent+'#'+i);if(!p)return;f.getAnimations().forEach(a=>a.cancel());
   if(p.w!==f.style.width){f.animate([{width:p.w||'0%'},{width:f.style.width}],{duration:700,easing:'cubic-bezier(.2,.8,.2,1)'})}
   const nv=parseFloat(v&&v.textContent)||0;if(v&&nv!==p.v){const txt=v.textContent,t0=performance.now(),a0=p.v;(function st(t){const k=Math.min(1,(t-t0)/650),e=1-Math.pow(1-k,3);v.textContent=txt.replace(/^-?[\d.]+/,String(Math.round(a0+(nv-a0)*e)));if(k<1)requestAnimationFrame(st)})(t0);
    if(nv>p.v){fxFloat(v,'+'+Math.round(nv-p.v)+(p.u?' '+p.u:''),now.length*120);now.push(1)}}});
  root.querySelectorAll('.ring2').forEach((r,i)=>{const c=r.querySelectorAll('circle')[1],p=pre.rings.get(i);if(!c||!p)return;const n=c.getAttribute('stroke-dasharray');if(n===p)return;const a=parseFloat(p),b=parseFloat(n),rest=n.split(' ')[1],t0=performance.now();(function st(t){const k=Math.min(1,(t-t0)/800),e=1-Math.pow(1-k,3);c.setAttribute('stroke-dasharray',(a+(b-a)*e).toFixed(1)+' '+rest);if(k<1)requestAnimationFrame(st)})(t0)})}
 else if(post.m.size){[...root.children].forEach(c=>{if(c.classList.contains('nav')||getComputedStyle(c).position==='fixed')return;c.animate([{opacity:0},{opacity:1}],{duration:220,easing:'ease-out'})})}}
function fxFloat(h,t,d){const f=document.createElement('div');f.className='fx-float';f.textContent=t;h.style.position='relative';f.style.left='50%';f.style.bottom='100%';f.style.animationDelay=(d||0)+'ms';f.style.opacity=0;h.appendChild(f);setTimeout(()=>f.remove(),1700+(d||0))}
function fxBurst(){return hrun('fxBurst',fxBurst_0,this,arguments)}
function fxBurst_0(el,x,y){if(FXRM.matches)return;if(el&&el.isConnected){const r=el.getBoundingClientRect();if(r.width){x=r.left+r.width/2;y=r.top+r.height/2}}if(x==null)return;const b=document.createElement('div');b.className='fx-burst';b.style.left=x+'px';b.style.top=y+'px';
 b.innerHTML='<div class="ck"><svg width="18" height="18" viewBox="0 0 18 18"><path d="M4 9.5l3.2 3.2L14 6" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg></div>'+Array.from({length:8},(_,k)=>`<i style="--r:${k*45+22}deg"></i>`).join('');document.body.appendChild(b);setTimeout(()=>b.remove(),1000);navigator.vibrate&&navigator.vibrate(10)}
/* wrap renderers so every change is animated */
{RMW.push(function(next){const a=$('#app'),c=fxCtx(),same=c===FXCTX,pre=same?fxSnap(a):null;next();FXCTX=c;try{fxApply(a,pre,same)}catch(_){}});}
{SMW.push(function(next,h){const o=$('#sheet'),pre=o&&h?fxSnap(o):null;next(h);if(pre)try{fxApply($('#sheet'),pre,true)}catch(_){}});}
if(typeof awr==='function'){hk('awr',function(next){const __args=[...arguments].slice(1);const o=$('#aw'),pre=o?fxSnap(o):null;next.apply(this,__args);if(pre)try{fxApply($('#aw'),pre,true)}catch(_){}});}
/* moments: a tick burst where you tapped whenever something is added or recorded */
const FXADD=/^(addm|smyes|usem|adde|addx2?|addw|savt|gsave|grec|gyes2|awsave|egsave|estuse|conf2?|lxadd|reqsave|fin|edone|nyes)$/;
let FXTAP=null;
document.addEventListener('pointerdown',e=>{const b=e.target.closest('.btn,.pill');if(!b||FXRM.matches)return;const r=b.getBoundingClientRect(),d=Math.max(r.width,r.height)*2.2,o=document.createElement('span');o.className='fx-rip';o.style.cssText=`width:${d}px;height:${d}px;left:${e.clientX-r.left-d/2}px;top:${e.clientY-r.top-d/2}px`;if(getComputedStyle(b).position==='static')b.style.position='relative';b.style.overflow='hidden';b.appendChild(o);setTimeout(()=>o.remove(),600)},true);
document.addEventListener('click',e=>{const el=e.target.closest('[data-a]');if(!el)return;const a=el.dataset.a;
 /* deletes slide out first, then the list closes the gap */
 if(/^del[a-z]$/.test(a)&&!el._fxgo&&!FXRM.matches){const row=el.closest('.sr');if(row){e.stopImmediatePropagation();e.preventDefault();row.style.height=row.offsetHeight+'px';row.classList.add('fx-out');setTimeout(()=>{el._fxgo=1;el.click();el._fxgo=0},240);return}}
 if(FXADD.test(a)){const r=el.getBoundingClientRect();FXTAP={x:r.left+r.width/2,y:r.top+r.height/2,t:Date.now()};setTimeout(()=>{if(!FXTAP)return;const err=document.querySelector('#app .err:not([hidden]),#sheet .err:not([hidden])');if(err&&err.textContent.trim())return;fxBurst(el.isConnected?el:null,FXTAP.x,FXTAP.y);FXTAP=null},30)}},true);
{hk('completeSet',function(next){const r=next.apply(this,[...arguments].slice(1));try{navigator.vibrate&&navigator.vibrate(10)}catch(_){}return r});}

