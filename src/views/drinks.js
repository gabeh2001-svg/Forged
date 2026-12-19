/* ===== src/views/drinks.js: one way to log a drink (2.0 Phase 4). A drink is logged once and counts towards water,
   caffeine and food as it should (src/lib/drinks.js). Coffee, tea and energy drinks open the coffee builder, which
   already counts all three. Two taps for anything else: the drink, then its size; Undo takes it all back.
   Research: Beverage Hydration Index (Maughan et al. 2016) for what counts as water; fewer taps per log keeps people
   logging (Burke, Wang and Sevick 2011: consistency matters more than precision). ===== */
(function(){const st=document.createElement('style');st.textContent=`
.dk{display:flex;flex-direction:column;gap:var(--sw-2);padding-bottom:56px}.dk h2{margin:0 0 var(--sw-1)}
.dkg{display:grid;grid-template-columns:1fr 1fr;gap:var(--sw-2)}
.dkb{all:unset;box-sizing:border-box;cursor:pointer;min-height:var(--sw-touch);padding:12px 14px;border-radius:var(--sw-r-s);background:var(--sw-fill);color:var(--sw-text);font-weight:650;font-size:var(--sw-fs-s);line-height:1.25}
.dkb small{display:block;font-weight:500;font-size:var(--sw-fs-xs);color:var(--sw-text-3);margin-top:2px}.dkb.on{background:var(--sw-fill-2);outline:2px solid var(--sw-accent)}
.dkb:focus-visible{outline:3px solid var(--sw-accent);outline-offset:2px}
.dksz{grid-column:1/-1;display:flex;gap:var(--sw-2);flex-wrap:wrap;padding:var(--sw-1) 0 var(--sw-2)}
.dksz button{flex:1 1 0;min-width:84px;min-height:var(--sw-touch);margin:0;border-radius:var(--sw-pill);border:0;background:var(--sw-accent);color:var(--sw-on-accent);font:inherit;font-weight:750;cursor:pointer}
.dksz button small{display:block;font-weight:650;font-size:11.5px;color:inherit!important;opacity:1}`;document.head.appendChild(st)})();
let DKO=null;
const DKGROUPS=[['Caffeine',[['coffee','Coffee','Shots, milk and size'],['tea','Tea','Black, green or matcha'],['energy','Energy drink','Cans and shots']]],
 ['Water and soft drinks',['water','sparkling','squash','juice','smoothie','cola','diet','lemonade','sports']],['Milk',['milk','oatm','hotchoc']],['Alcohol',['lager','wine','spirit']]];
function dkHTML(){const D=SWL.drinks.DRINKS;return`<div class="dk"><h2>Log a drink</h2>${DKGROUPS.map(([h,L])=>`<p class="lgh">${h}</p><div class="dkg">${L.map(x=>{
  if(Array.isArray(x))return`<button class="dkb" data-a="dago" data-i="${x[0]}">${x[1]}<small>${x[2]}</small></button>`;
  const d=D[x],on=DKO===x;return`<button class="dkb ${on?'on':''}" data-a="dkpick" data-i="${x}" aria-expanded="${on}">${esc(d.n)}<small>${d.g==='alcohol'?'Calories, not water':d.kcal>=5?'Water and calories':'Counts as water'}</small></button>${on?`<div class="dksz">${d.sizes.map(ml=>`<button data-a="dkadd" data-i="${x}|${ml}">${esc(SWL.drinks.sizeName(x,ml))}<small>${ml} ml</small></button>`).join('')}</div>`:''}`}).join('')}</div>`).join('')}</div>`}
function drinkOpen(key){DKO=key||null;sheet(dkHTML())}
// log it: one entry per place it counts, one Undo for all of it
function drinkLog(key,ml){const r=SWL.drinks.split(key,ml),d=today(),D=SWL.drinks.DRINKS[key];if(!r)return;const undo=[];
 if(r.mg>0){S.cafl=S.cafl||{};const L=S.cafl[d]=S.cafl[d]||[],e={t:hhmm(nowMin()),mg:r.mg,n:`${D.n}, ${ml} ml`,k:r.food?r.food.k:0,ml:r.water};L.push(e);undo.push(()=>{const i=L.indexOf(e);if(i>=0)L.splice(i,1)})}
 else if(r.water){S.water=S.water||{};S.water[d]=(+S.water[d]||0)+r.water;undo.push(()=>{S.water[d]=Math.max(0,(+S.water[d]||0)-r.water)})}
 if(r.food){S.meals=S.meals||{};const M=S.meals[d]=S.meals[d]||[],m={...r.food,h:new Date().getHours(),...(r.mg>0?{caf:1}:{}),...(r.units?{units:r.units}:{})};M.push(m);addTot(m,1);undo.push(()=>{const i=M.indexOf(m);if(i>=0){M.splice(i,1);addTot(m,-1)}})}
 save();sheet(null);DKO=null;render();try{evalDay()}catch(_){}try{btKick(1)}catch(_){}try{navigator.vibrate&&navigator.vibrate(8)}catch(_){}
 toastUndo(`${SWL.drinks.sizeName(key,ml)} of ${D.n.toLowerCase()} added.`,()=>undo.reverse().forEach(f=>f()))}
window.addEventListener('click',e=>{const el=e.target.closest('[data-a=dkopen],[data-a=dkpick],[data-a=dkadd]');if(!el)return;e.stopImmediatePropagation();e.preventDefault();const a=el.dataset.a,i=el.dataset.i;
 if(a==='dkopen')return drinkOpen(i||null);
 if(a==='dkpick'){DKO=DKO===i?null:i;const s=$('#sheet .dk');if(s){const y=$('#sheet').scrollTop;s.outerHTML=dkHTML();$('#sheet').scrollTop=y}return}
 if(a==='dkadd'){const [k,ml]=i.split('|');return drinkLog(k,+ml)}},true);
{const r=RELEASES.find(x=>x.v===APP_VER);if(r)r.items.splice(1,0,{i:'<path d="M7 3h10l-1.5 17a2 2 0 0 1-2 1.8h-3a2 2 0 0 1-2-1.8z"/><path d="M7.5 8h9"/>',h:'One way to log a drink',p:'Pick the drink, then the size. It counts towards water, caffeine and calories in one go.'})}
{const r=RELEASES.find(x=>x.v===APP_VER);if(r)r.items.push({i:'<path d="M4 18h16M7 18V9M12 18V5M17 18v-6"/>',h:'Nutrients at a glance',p:'Your week first, showing only what’s low or too high. Everything else is one tap away.'})}
