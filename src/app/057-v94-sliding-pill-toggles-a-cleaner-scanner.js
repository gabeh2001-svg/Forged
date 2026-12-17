/* ===== v94: sliding pill toggles, a cleaner scanner close, look previews with your own colours, coffee that looks like coffee ===== */
// Research notes for this block:
// - A selection pill that slides between options shows where you came from and where you went, which helps people keep
//   track of state changes (Material Design motion, "transitions show relationships"; Apple HIG, Motion). It runs for
//   about 300 ms with a slight overshoot, quick enough not to slow anyone down (NN/g, "Animation duration": 200 to 500 ms).
// - The scanner closes with a standard X in the corner, where people expect to find it (Apple HIG, Modality: a clear,
//   consistent way to dismiss).
// - Each look is shown as a tiny version of the app (background, glow, a glass card and the accent), which is easier to
//   judge than abstract colour dots: people pick themes by recognising how they'll look (recognition rather than recall).
// - Custom colours keep text readable whatever you choose: the accent is lightened until it has at least 4.5:1 contrast
//   on the dark glass (WCAG 2.2, 1.4.3), and the page text switches between dark and light with the background.
// - Coffee is opaque, with no bubbles or light rays, and a thicker crema, which is what tells people it's coffee rather
//   than cola: colour, opacity and a foam layer are the main cues for recognising a drink (Spence and Piqueras-Fiszman
//   2014, "The Perfect Meal").
(function(){const st=document.createElement('style');st.textContent=`
.seg:has(>button){position:relative;background:transparent!important;box-shadow:none!important;border:0!important;padding:0!important;gap:2px}
.seg:has(>button)>button{position:relative;z-index:1;background:transparent!important;transition:color .25s}
.seg:has(>button)>button.on{color:#14122b!important}
.seg>.segi{position:absolute;left:0;top:0;border-radius:999px;background:#fff;z-index:0;pointer-events:none;box-shadow:0 2px 8px rgba(0,0,0,.25)}
.seg>.segi.go{transition:transform .32s cubic-bezier(.3,1.25,.5,1),width .32s cubic-bezier(.3,1.25,.5,1)}
#bcs .glink[data-a=bcx],#bcs .bca [data-a=bcx]{display:none!important}
.bcxx{position:fixed;top:calc(env(safe-area-inset-top,0px) + 14px);right:16px;z-index:5;width:42px;height:42px;border-radius:50%;border:1px solid rgba(255,255,255,.2);background:rgba(20,20,20,.6);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);color:#fff;display:grid;place-items:center;padding:0}
.bcxx svg{width:18px;height:18px}
.fpday{align-items:center!important}.fpday>.sm{flex:1;font-size:13px!important;line-height:1.35!important;margin:0!important}
.eddock .lk i,.eddock .lk i::after{all:unset}
.eddock .lk .lkp{position:relative;display:block;width:44px;height:58px;border-radius:13px;overflow:hidden;box-shadow:inset 0 0 0 1px rgba(255,255,255,.16),0 4px 12px rgba(0,0,0,.35);transition:transform .2s}
.eddock .lk .lkp>em{position:absolute;inset:0}
.eddock .lk .lkp>u{position:absolute;left:6px;right:6px;bottom:6px;height:22px;border-radius:7px;background:rgba(14,14,14,.6);box-shadow:inset 0 1px 0 rgba(255,255,255,.18)}
.eddock .lk .lkp>u::after{content:"";position:absolute;left:5px;top:8px;width:16px;height:5px;border-radius:3px;background:var(--a)}
.eddock .lk .lkp>s{position:absolute;left:6px;top:7px;width:20px;height:4px;border-radius:2px;background:var(--t)}
.eddock .lk button.on .lkp{transform:translateY(-2px);box-shadow:0 0 0 2px #141414,0 0 0 4px #fff,0 8px 16px rgba(0,0,0,.4)}
.eddock .lk .lkp.cu{background:conic-gradient(from 200deg,#E0643A,#B4BF55,#4F98B8,#8C3E6A,#FF8E7A,#E0643A);display:grid;place-items:center}
.eddock .lk .lkp.cu b{width:24px;height:24px;border-radius:50%;background:rgba(14,14,14,.7);color:#fff;display:grid;place-items:center;font-size:18px;line-height:1}
.cupk{display:grid;grid-template-columns:1fr 1fr 1fr;gap:10px;margin:8px 0 14px}.cupk label{display:flex;flex-direction:column;gap:6px;font-size:12.5px;color:var(--dim)}
.cupk input[type=color]{width:100%;height:52px;padding:0;border:1px solid rgba(255,255,255,.15);border-radius:14px;background:none}
.cuprev{height:150px;border-radius:20px;position:relative;overflow:hidden;margin:4px 0 10px;box-shadow:inset 0 0 0 1px rgba(255,255,255,.12)}
.cuprev .cpg{position:absolute;left:14px;right:14px;bottom:14px;padding:12px 14px;border-radius:16px;color:#F3F1EC;box-shadow:inset 0 1px 0 rgba(255,255,255,.18)}
.cuprev .cpg b{display:block;font-size:22px;font-weight:900;font-family:'Archivo',system-ui,sans-serif;font-stretch:72%}
.cuprev .cpg i{display:inline-block;margin-top:8px;padding:6px 14px;border-radius:10px;font-style:normal;font-weight:800;font-size:13px}
.cuprev h4{position:absolute;left:16px;top:12px;margin:0;font-size:24px;font-weight:900;font-family:'Archivo',system-ui,sans-serif;font-stretch:74%}`;document.head.appendChild(st)})();
// 1. the sliding pill
const SEGP={};
function segSlide(){document.querySelectorAll('.seg').forEach(sg=>{const B=[...sg.querySelectorAll(':scope>button')];if(B.length<2)return;const on=B.find(b=>b.classList.contains('on'));let i=sg.querySelector(':scope>.segi');
 if(!on){i&&i.remove();return}if(!i){i=document.createElement('i');i.className='segi';sg.prepend(i)}
 const key=B.map(b=>(b.dataset.a||'')+(b.dataset.i||'')).join('|'),x=on.offsetLeft,y=on.offsetTop,w=on.offsetWidth,h=on.offsetHeight,P=SEGP[key];
 i.style.height=h+'px';i.style.top=y+'px';
 if(P&&P.x!==x&&!LRM()){i.classList.remove('go');i.style.width=P.w+'px';i.style.transform=`translateX(${P.x}px)`;void i.offsetWidth;i.classList.add('go');i.style.width=w+'px';i.style.transform=`translateX(${x}px)`}
 else{i.style.width=w+'px';i.style.transform=`translateX(${x}px)`}SEGP[key]={x,w}})}
// any toggle that's redrawn, by any part of the app, gets its pill placed before the next paint
{let busy=false;new MutationObserver(ms=>{if(busy)return;if(!ms.some(m=>[...m.addedNodes].some(n=>n.nodeType===1&&(n.matches('.seg')||n.querySelector&&n.querySelector('.seg')))))return;busy=true;try{segSlide()}catch(_){}busy=false}).observe(document.body,{childList:true,subtree:true})}
// 2. the scanner closes with an X
{const _br=bcRender;bcRender=function(){const r=_br.apply(this,arguments);try{const o=$('#bcs');if(o&&!o.querySelector('.bcxx'))o.insertAdjacentHTML('beforeend','<button class="bcxx" data-a="bcx" aria-label="Close"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg></button>')}catch(_){}return r}}
// 3. looks: a small preview of each, your own colours at the end, and no Classic
function hexRGB(h){h=String(h||'').replace('#','');if(h.length===3)h=h.split('').map(c=>c+c).join('');const n=parseInt(h,16);return[(n>>16)&255,(n>>8)&255,n&255]}
const rgbHex=a=>'#'+a.map(v=>Math.max(0,Math.min(255,Math.round(v))).toString(16).padStart(2,'0')).join('').toUpperCase();
const lum=a=>{const f=v=>{v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)};return .2126*f(a[0])+.7152*f(a[1])+.0722*f(a[2])};
const cRatio=(a,b)=>{const x=lum(a),y=lum(b);return(Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
function natCustom(c){const tone=hexRGB(c.tone),p=hexRGB(c.p),s2=hexRGB(c.s),light=lum(tone)>.35,glass=[22,22,22];let ac=p.slice();for(let i=0;i<20&&cRatio(ac,glass)<4.5;i++)ac=ac.map(v=>v+(255-v)*.12);
 const dk=tone.map(v=>v*.18);return{n:'Custom',from:'Your colours',g:light?'l':'d',tone:rgbHex(tone),p:rgbHex(p),s:rgbHex(s2),ac:rgbHex(ac),on:lum(ac)>.4?'#121212':'#FFFFFF',cg:`rgba(${dk.map(Math.round).join(',')},${light?.82:.55})`}}
if(S.natc)NAT.custom=natCustom(S.natc);
function lkTile(k,L){const t=L.g==='l'?'rgba(30,30,30,.55)':'rgba(255,255,255,.7)';return`<span class="lkp" style="--a:${L.ac};--t:${t}"><em style="background:radial-gradient(120% 70% at 90% 0%,${L.p}88,transparent 60%),${L.tone}"></em><s></s><u></u></span>`}
edDock=function(){const L=Object.entries(NAT).filter(([k])=>k!=='custom');
 return`<div class="eddock" role="toolbar" aria-label="Edit Home"><div class="lk">${L.map(([k,v])=>`<button class="${S.nat===k?'on':''}" data-a="edlook" data-i="${k}" aria-label="${esc(v.n)} look">${lkTile(k,v)}${esc(v.n)}</button>`).join('')}${NAT.custom?`<button class="${S.nat==='custom'?'on':''}" data-a="edlook" data-i="custom" aria-label="Your colours">${lkTile('custom',NAT.custom)}Yours</button>`:''}<button data-a="natcu" aria-label="Make your own colours"><span class="lkp cu"><b>+</b></span>${NAT.custom?'Edit':'Custom'}</button></div><div class="row"><button class="btn" data-a="wgal">Add widget</button><button class="btn on" data-a="edone">Done</button></div></div>`};
{const _r=render;render=function(){const r=_r.apply(this,arguments);try{const dk=$('.eddock');if(dk&&ED&&tab==='home'&&!dk.querySelector('.lkp')){dk.remove();document.body.insertAdjacentHTML('beforeend',edDock())}}catch(_){}return r}}
let NCU=null;
function natCuSheet(){const c=NCU||(NCU={...(S.natc||{tone:NAT[S.nat]?NAT[S.nat].tone:'#121212',p:NAT[S.nat]?NAT[S.nat].p:'#E0643A',s:NAT[S.nat]?NAT[S.nat].s:'#5A544E'})}),L=natCustom(c),tx=L.g==='l'?'#22231E':'#F3F1EC';
 sheet(`<h2>Your colours</h2><p class="sm" style="margin:-2px 0 8px">Pick three. Swell keeps the text readable whatever you choose.</p>
 <div class="cuprev" data-cup style="background:radial-gradient(120% 80% at 90% 0%,${L.p}88,transparent 60%),${L.tone};color:${tx}"><h4>Sunday</h4><div class="cpg" style="background:${L.cg};backdrop-filter:blur(10px)"><b>1,013</b><i style="background:${L.ac};color:${L.on}">START</i></div></div>
 <div class="cupk"><label>Background<input type="color" data-cu="tone" value="${c.tone}"></label><label>Accent<input type="color" data-cu="p" value="${c.p}"></label><label>Second<input type="color" data-cu="s" value="${c.s}"></label></div>
 <button class="btn big on" data-a="natcusave">Use these colours</button><button class="btn big" data-a="shx">Cancel</button>`)}
document.addEventListener('input',e=>{const t=e.target;if(!t.matches||!t.matches('[data-cu]')||!NCU)return;NCU[t.dataset.cu]=t.value;const L=natCustom(NCU),b=$('#sheet [data-cup]');if(b){b.style.background=`radial-gradient(120% 80% at 90% 0%,${L.p}88,transparent 60%),${L.tone}`;b.style.color=L.g==='l'?'#22231E':'#F3F1EC';const g=b.querySelector('.cpg');g.style.background=L.cg;const i=b.querySelector('i');i.style.background=L.ac;i.style.color=L.on}});
{let P=null;window.addEventListener('pointerdown',e=>{const el=e.target.closest('[data-a=natcu]');if(el){P={x:e.clientX,y:e.clientY};e.stopImmediatePropagation()}},true);
 window.addEventListener('pointerup',e=>{const p=P;P=null;if(!p||!e.target.closest('[data-a=natcu]')||Math.hypot(e.clientX-p.x,e.clientY-p.y)>10)return;e.stopImmediatePropagation();NCU=null;natCuSheet()},true);
 window.addEventListener('click',e=>{const el=e.target.closest('[data-a=natcu],[data-a=natcusave]');if(!el)return;e.stopImmediatePropagation();e.preventDefault();if(el.dataset.a==='natcu'){if(!$('#sheet [data-cup]')){NCU=null;natCuSheet()}return}
  S.natc={...NCU};NAT.custom=natCustom(S.natc);sheet(null);natSet('custom');toast('Your colours are on.')},true)}
// the Settings sheet too: no Classic, and a way in to your own colours
{const _n=natSheet;natSheet=function(){_n.apply(this,arguments);try{const c=$('#sheet [data-a=natpick][data-i=""]');if(c)c.outerHTML='<button class="btn big" data-a="natcu">Make your own colours</button>';const cu=$('#sheet .natl [data-i=custom] small');if(cu)cu.textContent='Your colours'}catch(_){}}}
// 4. coffee: opaque, a thick crema, no bubbles or light rays
Object.assign(LQK.caf,{top:[96,58,34],mid:[60,34,18],bot:[28,14,6],crema:[198,152,104]});
// 5. the Diet "Check it" tile says what it does
{const _r=render;render=function(){const r=_r.apply(this,arguments);try{const b=$('#app .dtiles [data-a=rtgo]');if(b&&!b.dataset.v94){b.dataset.v94=1;b.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="8.5" opacity=".35"/><path d="M12 3.5a8.5 8.5 0 0 1 7.6 12.3"/></svg>Rate it';b.setAttribute('aria-label','Rate a product out of 100')}}catch(_){}return r}}
