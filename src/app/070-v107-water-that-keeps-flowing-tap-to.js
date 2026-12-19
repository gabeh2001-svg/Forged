/* ===== v107: water that keeps flowing, tap to open, week swipes without a flash, shopping done screen, food ideas you can swipe ===== */
// Research notes for this block:
// - Things that are meant to be alive should never look frozen: an animation that stops mid-scroll reads as the app
//   hanging (NN/g, "Response times": feedback must stay continuous). The water now keeps a slow, cheap sway at 30 fps
//   while it's on screen, and splashes when you add a drink.
// - The whole widget is the way in, the bigger the target the faster and surer the tap (Fitts 1954); the splash moves
//   to the + button, where adding happens.
// - Offering several options to choose from respects that people stick with foods they like (Rozin 2006, food
//   preference); a short swipeable set beats one fixed suggestion. Ideas come from each nutrient's food sources.
// - After a shop, the next useful step is the next week; money tips follow WRAP's "Love Food Hate Waste" and the BHF's
//   eating well on a budget guidance (frozen and tinned veg, own brands, batch cooking, protein per pound).
// - Labels sit top-left on every widget, the same reading start point everywhere (F-pattern scanning, NN/g 2006).
(function(){const st=document.createElement('style');st.textContent=`
html[data-look] .wd .wl{justify-content:flex-start!important;text-align:left!important;align-self:stretch}
html[data-look] .wd .w22{align-items:stretch!important;text-align:left!important;justify-content:flex-start!important}
html[data-look] .wv2 .mrows{display:flex;flex-direction:column;gap:8px;margin-top:auto;font-size:13px}
html[data-look] .wv2 .mrows .t{display:flex;justify-content:space-between;margin-bottom:4px}html[data-look] .wv2 .mrows .t span+span{color:rgba(243,241,236,.62)}
html[data-look] .wv2 .mrows .b{height:6px;border-radius:3px;background:rgba(255,255,255,.1);overflow:hidden}html[data-look] .wv2 .mrows .b i{display:block;height:100%}
html[data-look] .wv2.m .spl{gap:9px;justify-content:center}
html[data-look] .wv2 .spl .spck{width:20px!important;height:20px!important;min-height:0!important;min-width:0!important;padding:0!important;flex:none}
html[data-look] .wv2 .spl .spck svg{width:12px;height:12px}
html[data-look] #app .mnc .mntip{display:none!important}
.mnc2{display:flex;gap:10px;overflow-x:auto;scroll-snap-type:x mandatory;margin:12px -2px 4px;padding:2px;scrollbar-width:none}.mnc2::-webkit-scrollbar{display:none}
.mnc2 button{all:unset;box-sizing:border-box;cursor:pointer;flex:0 0 46%;scroll-snap-align:start;display:flex;flex-direction:column;gap:4px;padding:12px;border-radius:16px;background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.1)}
.mnc2 button b{font-size:15px}.mnc2 button small{font-size:12px;color:var(--dim)}.mnc2 button.on{background:#F3F1EC;color:#141412;border-color:transparent}.mnc2 button.on small{color:#555}
.shdone{display:flex;flex-direction:column;height:100%}
.shdone .tips{font-size:12.5px;color:rgba(243,241,236,.66);margin-top:3px;line-height:1.35;display:-webkit-box;-webkit-line-clamp:1;-webkit-box-orient:vertical;overflow:hidden}.shdone .acts{padding-top:6px}
.shdone .acts{display:flex;gap:8px;margin-top:auto}.shdone .acts button{all:unset;cursor:pointer;padding:8px 13px;border-radius:12px;font-size:13.5px;font-weight:800;background:var(--ac);color:var(--on-ac)}.shdone .acts button+button{background:rgba(255,255,255,.1);color:#F3F1EC}
.today2{all:unset;cursor:pointer;display:inline-flex;align-items:center;gap:6px;margin-top:8px;padding:6px 12px;border-radius:999px;background:var(--ac);color:var(--on-ac);font-size:13px;font-weight:800}
.today2 svg{width:14px;height:14px}
html[data-look] .wfx .wv{background:linear-gradient(180deg,#F3F1EC,#DCD6CB)!important}html[data-look] .wfx .wv svg path{fill:#F3F1EC!important}html[data-look] .wfx .ck path{stroke:#141412!important}`;document.head.appendChild(st)})();
// 1. the water: always a little alive, tap anywhere to open it, splash when you add
/* a wd() layer: now a handler in src/views/widgets.js (2.0 Phase 7) */
{let last=0;hk('lqFrame',function(next,now){if(document.hidden){LQRAF=0;return}if(now-last<30){LQRAF=requestAnimationFrame(lqFrame);return}last=now;for(const k in LQS){const s=LQS[k];if(s&&s.c&&s.c._vis!==false)s.live=Math.max(s.live||0,now-3600)}return next.apply(this,[...arguments].slice(1))});}
{hk('lqCheck',function(next){const before={};for(const k of['water','caf']){before[k]=LQP[k]}const r=next.apply(this,[...arguments].slice(1));try{for(const k of['water','caf']){const V=lqVal(k);if(before[k]!=null&&V.v>before[k]&&V.v<V.g)lqSplash(k,.3+Math.random()*.4,6)}}catch(_){}return r});}
// draw the tanks straight away after a redraw, so there's never a blank frame
{hk('lqBind',function(next){const r=next.apply(this,[...arguments].slice(1));try{for(const k in LQS){const s=LQS[k];if(s&&s.c&&s.c.isConnected){if(s.lvl==null){const V=lqVal(k);s.lvl=Math.max(V.v>0?.04:0,V.v>=V.g?.985:Math.min(.95,V.v/Math.max(1,V.g)))}lqDraw(k,s,lqV(k))}}}catch(_){}return r});}
// 2. swiping weeks: no replayed entrance, and a way back to today
{RMW.push(function(next){const r=next();try{if(typeof CALSNAP!=='undefined'&&CALSNAP||Date.now()-(typeof VDT!=='undefined'?VDT:0)<500){document.querySelectorAll('#app .fx-in,#app [class*=fx-]').forEach(el=>{el.getAnimations().forEach(a=>a.cancel());el.style.animation='none'})}}catch(_){}return r});}
{RMW.push(function(next){const r=next();try{if(!S.nat||!NAT[S.nat])return r;const t=today(),rt=realToday(),H=$('#app>.hdr');if(H&&t!==rt&&!H.querySelector('.today2')){const fut=t>rt,ic=fut?'<path d="M15 5l-7 7 7 7"/>':'<path d="M9 5l7 7-7 7"/>';const tl=H.querySelector('.tl');if(tl&&tl.firstChild&&tl.firstChild.nodeType===3)tl.firstChild.nodeValue=new Date(t+'T12:00').toLocaleDateString('en-GB',{weekday:'long'});const s=H.querySelector('.hsub')||H.querySelector('.row');s&&s.insertAdjacentHTML('afterend',`<button class="today2" data-a="vd" data-i="${rt}">${fut?`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round">${ic}</svg>`:''}Today${fut?'':`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round">${ic}</svg>`}</button>`)}}catch(_){}return r});}
// 3. calories, large: room for everything
/* a wd() layer: now a handler in src/views/widgets.js (2.0 Phase 7) */
// 4. shopping: when it's all in the trolley
const SAVE=['Frozen veg and fruit are as nutritious as fresh and cost less.','Own-brand oats, rice and tinned beans are the cheapest protein and fibre per pound.','Tinned fish and eggs are protein for pennies.','Cook a double batch and freeze half for a busy night.','Check the price per kilo on the shelf label, not the pack price.','Buy whole chicken thighs and take the skin off yourself.','Plan two meals that share ingredients so nothing goes to waste.'];
/* a wd() layer: now a handler in src/views/widgets.js (2.0 Phase 7) */
window.addEventListener('click',e=>{const b=e.target.closest('.shdone [data-a=fpopen][data-i=plan]');if(b)setTimeout(()=>{try{FPW=1;fsr()}catch(_){}},30)});
// 5. nutrients: no box on the card; in a nutrient, several foods to choose from
const FOODX={kp:['Bananas','Potatoes','Lentils','Spinach','Greek yoghurt','Avocados'],ca:['Greek yoghurt','Milk','Cheddar','Tofu','Sardines','Fortified oat milk'],mg:['Almonds','Pumpkin seeds','Black beans','Spinach','Dark chocolate','Wholemeal bread'],fe:['Red lentils','Lean beef mince','Chickpeas','Spinach','Fortified cereal','Dried apricots'],zn:['Pumpkin seeds','Beef mince','Chickpeas','Cashews','Oats','Eggs'],se:['Brazil nuts','Tuna','Eggs','Sunflower seeds','Chicken','Brown rice'],io:['Milk','Yoghurt','Cod','Eggs','Iodised salt','Prawns'],va:['Carrots','Sweet potatoes','Spinach','Eggs','Red peppers','Butternut squash'],vd:['Salmon','Mackerel','Eggs','Fortified cereal','Mushrooms (UV)','Vitamin D tablets'],ve:['Sunflower seeds','Almonds','Avocados','Olive oil','Peanut butter','Spinach'],vk:['Spinach','Broccoli','Kale','Cabbage','Peas','Green beans'],b1:['Peas','Wholemeal bread','Pork','Oats','Sunflower seeds','Black beans'],b2:['Mushrooms','Eggs','Milk','Almonds','Yoghurt','Spinach'],b3:['Chicken breast','Tuna','Peanuts','Brown rice','Mushrooms','Turkey'],b6:['Chickpeas','Bananas','Salmon','Potatoes','Chicken','Pistachios'],b9:['Spinach','Chickpeas','Broccoli','Asparagus','Lentils','Oranges'],b12:['Eggs','Milk','Salmon','Beef','Fortified oat milk','Nutritional yeast'],vc:['Oranges','Red peppers','Kiwis','Strawberries','Broccoli','Tomatoes']};
let MNF=null;
{SMW.push(function(next,h){const r=next(h);try{if(h&&$('#sheet [data-a=mnshop]')){const b=$('#sheet [data-a=mnshop]'),k=b.dataset.i,L=FOODX[k]||(MNTIP[k]?[MNTIP[k][0]]:[]);MNF={k,sel:L[0]};
  b.insertAdjacentHTML('beforebegin',`<p style="margin:16px 2px 0"><b>Pick something you’d eat</b> <span class="sm">· swipe for more</span></p><div class="mnc2">${L.map((n,i)=>`<button class="${i===0?'on':''}" data-a="mnpick" data-i="${esc(n)}"><b>${esc(n)}</b><small>${i===0?'Selected':'Tap to pick'}</small></button>`).join('')}</div>`);b.textContent=`Add ${L[0].toLowerCase()} to my list`;b.dataset.a='mnshop2'}}catch(_){}return r});}
window.addEventListener('click',e=>{const el=e.target.closest('#sheet [data-a=mnpick]');if(el){e.stopImmediatePropagation();e.preventDefault();MNF&&(MNF.sel=el.dataset.i);document.querySelectorAll('#sheet [data-a=mnpick]').forEach(b=>{b.classList.toggle('on',b===el);b.querySelector('small').textContent=b===el?'Selected':'Tap to pick'});const a=$('#sheet [data-a=mnshop2]');if(a)a.textContent=`Add ${el.dataset.i.toLowerCase()} to my list`;return}
 const sb=e.target.closest('#sheet [data-a=mnshop2]');if(sb&&MNF&&MNF.sel){e.stopImmediatePropagation();e.preventDefault();const D0=SHD();let st=shStore(D0.cur)||D0.stores[0];if(!st){st={id:'s'+Date.now().toString(36),n:'My shop',items:[]};D0.stores.push(st);D0.cur=st.id}shAdd(st,{n:MNF.sel,q:1});save();toast(`${MNF.sel} added to your ${st.n} list.`);sheet(null);render()}},true);
// 6. black glass: finer, fainter grain and a darker tint (no live blur, so it stays quick)
(function(){let g='none';try{const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d'),im=x.createImageData(128,128);for(let i=0;i<im.data.length;i+=4){const v=Math.random();im.data[i]=im.data[i+1]=im.data[i+2]=v<.5?0:255;im.data[i+3]=Math.round(Math.random()*7)}x.putImageData(im,0,0);g=`url(${c.toDataURL('image/png')})`}catch(_){}document.documentElement.style.setProperty('--grain',g)})();
{hk('natApply',function(next){const r=next.apply(this,[...arguments].slice(1));try{const L=S.nat&&NAT[S.nat];if(L){const m=String(L.cg).match(/rgba\(([^)]+),\s*([\d.]+)\)/);if(m){const rgb=m[1].split(',').map(v=>Math.round(+v*.55));const a=L.g==='l'?.9:.8;document.documentElement.style.setProperty('--cgs',`rgba(${rgb.join(',')},${a})`)}}}catch(_){}return r});}
try{natApply()}catch(_){}
(function(){const st=document.createElement('style');st.textContent=`html[data-look] .card,html[data-look] .wd{background:var(--grain),linear-gradient(160deg,rgba(255,255,255,.12),rgba(255,255,255,.03) 30%,rgba(255,255,255,0) 55%,rgba(0,0,0,.18)),var(--cgs,var(--cg))!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.22),inset 0 -1px 0 rgba(0,0,0,.5),inset 1px 0 0 rgba(255,255,255,.05),0 18px 36px -18px rgba(0,0,0,.7),0 2px 6px rgba(0,0,0,.25)!important;border-color:rgba(255,255,255,.09)!important}`;document.head.appendChild(st)})();
