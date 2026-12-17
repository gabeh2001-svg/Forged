/* ===== v52: coffee lands in the cup itself, water and coffee move together, a new opening built around the new icon ===== */

/* ---------- coffee: no flying droplet; the cup takes the drink like the water bottle does ---------- */
cafDrop=function(v){const tgt=()=>FS==='caf'?$('#fs svg.cup'):$('#app .wd[data-id=caf] svg.cup');const before=cafLog(today()).reduce((a,x)=>a+x.mg,0)/cafLim();
 cafAdd(v);requestAnimationFrame(()=>cupLand(tgt(),before))};

/* ---------- one shared tide: the coffee and the water rise and fall on the same beat ---------- */
// one wave every 3.6 seconds, timed from the clock, so every cup and bottle on screen is in step
const TIDE=3600,tidePh=()=>(Date.now()%TIDE)/TIDE;
function tideSync(root){(root||document).querySelectorAll('.cup .cwv:not([data-ts])').forEach(g=>{g.dataset.ts=1;g.style.animationDelay=`-${Date.now()%TIDE}ms`})}
new MutationObserver(()=>{if(document.querySelector('.cup .cwv:not([data-ts])'))tideSync()}).observe(document.body,{childList:true,subtree:true});
btPaint=function(svg,b,t){const ph=tidePh()*Math.PI*2,k=Math.PI*2/48,sl=Math.max(0,b.amp-.6);
 // the resting wave matches the coffee (same speed, same direction); a splash adds the original slosh on top
 const pts=(off,a)=>{let s='';for(let x=-2;x<=64;x+=4){const y=b.lv+(x-31)/31*b.tilt*2.2+Math.sin(x*k+ph+off)*1.1*a+(Math.sin(x*.22+t*5+off)+Math.sin(x*.5-t*3.4+off)*.3)*sl*a;s+=(s?' L':'M')+x+' '+y.toFixed(2)}return s};
 const sf=pts(0,1);svg.querySelector('.sf').setAttribute('d',sf);svg.querySelector('.fr').setAttribute('d',sf+' V112 H-2Z');svg.querySelector('.bk').setAttribute('d',pts(.9,.8)+' V112 H-2Z');
 svg.querySelector('.bb').innerHTML=b.bub.map(q=>`<circle cx="${q.x.toFixed(1)}" cy="${q.y.toFixed(1)}" r="${q.r.toFixed(1)}" fill="rgba(255,255,255,.55)"/>`).join('')};
let BTlast=0,BTto=0;
btGo=function(){if(BTto){clearTimeout(BTto);BTto=0}if(!BTraf)BTraf=requestAnimationFrame(btLoop)};
btLoop=function(now){BTraf=0;const t=now/1000,tg=btTarget(),rm=MRM();let busy=false,vis=false;
 document.querySelectorAll('svg.btl').forEach(svg=>{const id=svg.dataset.b,b=BT[id]||(BT[id]={lv:tg,v:0,tilt:0,tv:0,amp:.6,bub:[]});
  if(rm){b.lv=tg;b.v=b.tv=b.tilt=0;b.amp=.6;b.bub=[];btPaint(svg,b,0);return}
  b.v+=(tg-b.lv)*.09;b.v*=.84;b.lv+=b.v;b.tv+=(-b.tilt)*.12;b.tv*=.93;b.tilt+=b.tv;b.amp+=(.6-b.amp)*.03;
  const r=svg.getBoundingClientRect();if(r.bottom>0&&r.top<innerHeight&&r.width)vis=true;
  const moving=Math.abs(b.v)>.01||Math.abs(tg-b.lv)>.05||Math.abs(b.tv)>.01||Math.abs(b.tilt)>.05||b.amp>.66||b.bub.length;if(moving)busy=true;
  b.bub=b.bub.filter(q=>{q.y-=q.s;q.x+=Math.sin(q.y*.3)*.15;return q.y>b.lv+1});
  // while it's only the gentle tide, 30 frames a second is plenty and easier on the battery
  if(moving||now-BTlast>32)btPaint(svg,b,t)});
 if(!busy&&now-BTlast>32)BTlast=now;
 if(rm||document.hidden)return;if(busy||vis)BTraf=requestAnimationFrame(btLoop);else BTto=setTimeout(()=>{BTto=0;btGo()},1500)};
document.addEventListener('visibilitychange',()=>{if(!document.hidden)btGo()});
document.addEventListener('scroll',()=>btGo(),{capture:true,passive:true});
{const _r=render;render=function(){_r.apply(this,arguments);btGo()}}

/* ---------- the opening: the word fills with water, settles into the icon, and hands over to the app ---------- */
// Timing follows the usual motion rules for launch screens: get to the app in about 3 seconds, enter with ease-out,
// leave with ease-in and faster than you came in, stagger related things by 40 to 60 ms, hold the finished icon for
// about 300 ms so it registers, and let a tap skip it at any point.
function splash(){if(document.getElementById('splash'))return;
 // shows when Swell was fully closed (a fresh launch), or the first time it's opened on a new day.
 // Not while sleep mode is on: then End sleep is the first thing you should see.
 let last=null,day=null;try{last=localStorage.getItem('swDay');day=realToday();localStorage.setItem('swDay',day)}catch(_){}
 const fresh=performance.now()<8000,newDay=!!(last&&day&&last!==day);if(!fresh&&!newDay)return;
 try{const z=S.slp;if(z&&z.on&&Date.now()-z.on<20*36e5)return}catch(_){}
 const d=document.createElement('div');d.id='splash';d.className='sw';d.setAttribute('aria-label','Swell');d.setAttribute('role','img');
 const tone=(window.S&&S.tone)||'#080b13';
 d.innerHTML=`<div class="qbg" style="background:${tone}"></div><div class="qglo" style="position:absolute;inset:0;opacity:0;background:radial-gradient(42% 26% at 50% 46%,rgba(255,79,123,.30),rgba(138,63,252,.10) 55%,transparent 75%)"></div><svg xmlns="http://www.w3.org/2000/svg"></svg>`;
 document.body.appendChild(d);document.body.classList.add('spon');
 const rm=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const finish=()=>{if(!d.isConnected)return;d.dataset.done=1;d.remove();document.body.classList.remove('spon');try{render()}catch(_){}};
 d.addEventListener('click',()=>{if(d.dataset.out)return;d.dataset.out=1;d.animate([{opacity:1},{opacity:0}],{duration:220,easing:'ease-in',fill:'forwards'}).onfinish=finish});
 const go=()=>{if(d.isConnected&&!d.dataset.done)spRun2(d,finish,rm)};
 setTimeout(()=>{(document.fonts&&document.fonts.load?Promise.race([document.fonts.load('italic 700 80px "Fraunces"'),new Promise(r=>setTimeout(r,1000))]):Promise.resolve()).then(go,go)},0);
}
// coming back to Swell after midnight counts as a new day
document.addEventListener('visibilitychange',()=>{try{if(document.hidden){localStorage.setItem('swDay',realToday());return}if(localStorage.getItem('swDay')!==realToday())splash()}catch(_){}});
function spRun2(d,finish,rm){
 // Just the written logo: the letters arrive, fill halfway with water that keeps a gentle wave, hold, then lift away as Home rises in.
 // The word is ordinary page text, not SVG: iPhone only repaints moving SVG text inside the letters' normal height, which chopped
 // the tops off the curly l's. Each letter also gets generous padding so the water and the curls always have room.
 const W=innerWidth,H=innerHeight,FS=Math.round(Math.min(W*.24,104)),PAD=Math.round(FS*.5);
 d.querySelector('svg').remove();d.querySelector('.qglo').remove();
 const clamp=v=>v<0?0:v>1?1:v,lerp=(a,b,k)=>a+(b-a)*k,eo=k=>1-Math.pow(1-k,3),ei=k=>k*k*k,seg=(t,a,b)=>clamp((t-a)/(b-a));
 // one wave tile: transparent above the surface, sea gradient below; repeated sideways and slid along for movement
 const PER=Math.round(FS*1.1),TH=FS*4,wave=A=>{let p=`M0 ${A*2}`;for(let x=0;x<=PER;x+=PER/16)p+=` L${x.toFixed(1)} ${(A*2+A*Math.sin(x/PER*Math.PI*2)).toFixed(2)}`;
  return`url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='${PER}' height='${TH}' viewBox='0 0 ${PER} ${TH}' preserveAspectRatio='none'><defs><linearGradient id='g' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='#8fe3ff'/><stop offset='.11' stop-color='#3b82ff'/><stop offset='1' stop-color='#2a5fe0'/></linearGradient></defs><path d='${p} L${PER} ${TH} L0 ${TH}Z' fill='url(#g)'/></svg>`)}")`};
 const WV=wave(FS*.05);
 const w=document.createElement('div');w.className='spw';w.setAttribute('aria-hidden','true');
 Object.assign(w.style,{position:'absolute',left:0,right:0,top:Math.round(H*.46-FS*.62)+'px',display:'flex',justifyContent:'center',pointerEvents:'none',
  font:`italic 700 ${FS}px/1.2 Fraunces, Georgia, serif`,fontVariationSettings:"'SOFT' 100,'WONK' 1,'opsz' 144",whiteSpace:'pre'});
 w.innerHTML=[...'swell'].map(c=>`<span style="display:inline-block;padding:${PAD}px ${Math.round(PAD*.5)}px;margin:-${PAD}px -${Math.round(PAD*.5)}px;color:transparent;-webkit-background-clip:text;background-clip:text;background-repeat:repeat-x,no-repeat;will-change:transform,opacity;opacity:0">${c}</span>`).join('');
 d.appendChild(w);const L=[...w.children],box0=w.getBoundingClientRect();
 const lx=L.map(s=>s.getBoundingClientRect().left-box0.left),sh=L[0].getBoundingClientRect().height;
 // where the water sits inside each letter box: the baseline is about 78% down a 1.2 line height, then the padding
 const base=PAD+FS*.96,lvBot=base+FS*.06,lvMid=base-FS*.24;
 const paint=(lv,ph,A)=>{L.forEach((s,i)=>{const x=-(lx[i]+ph*PER)%PER;s.style.backgroundImage=`${WV},linear-gradient(#f4f6fb,#f4f6fb)`;
  s.style.backgroundSize=`${PER}px ${TH}px,100% 100%`;s.style.backgroundPosition=`${x.toFixed(1)}px ${(lv-FS*.14).toFixed(1)}px,0 0`})};
 const kids=()=>[...document.querySelectorAll('#app > *')];let shown=false;
 // timeline in ms: letters in 60 ms apart, water fills, a hold so the name registers, then a quicker exit than entrance
 const IN0=160,FILL0=380,FILL1=1650,EXIT=2600,END=3500;
 if(rm){L.forEach(s=>s.style.opacity=1);paint(lvMid,0);
  setTimeout(()=>{document.body.classList.remove('spon');d.animate([{opacity:1},{opacity:0}],{duration:400,fill:'forwards'}).onfinish=finish},1000);return}
 const t0=performance.now();
 const frame=now=>{if(!d.isConnected||d.dataset.out)return;const t=now-t0;
  L.forEach((s,i)=>{const a=eo(seg(t,IN0+i*60,IN0+i*60+600)),b=ei(seg(t,EXIT+i*30,EXIT+i*30+260)),dy=(1-a)*12-b*14;
   s.style.opacity=(a*(1-b)).toFixed(3);s.style.transform=`translate3d(0,${dy.toFixed(2)}px,0)`});
  const f=eo(seg(t,FILL0,FILL1));paint(lerp(lvBot,lvMid,f),t/2600);
  d.querySelector('.qbg').style.opacity=(1-eo(seg(t,EXIT+360,EXIT+760))).toFixed(3);
  if(t>EXIT+400&&!shown){shown=true;document.body.classList.remove('spon');kids().forEach((e,i)=>e.animate&&e.animate([{opacity:0,transform:'translateY(22px) scale(.985)'},{opacity:1,transform:'none'}],{duration:640,delay:i*50,easing:'cubic-bezier(.16,1,.3,1)',fill:'backwards'}))}
  if(t>END){d.dataset.done=1;d.remove();return}
  requestAnimationFrame(frame)};
 requestAnimationFrame(frame);
}
{const _fk=fxKey;fxKey=function(el){if(el.matches&&el.matches('.wd[data-id]'))return'wd|'+el.dataset.id;return _fk.apply(this,arguments)}}
// paint water bottles straight after each render, so a new bottle never shows empty for a frame
{const _r=render;render=function(){_r.apply(this,arguments);try{const tg=btTarget();document.querySelectorAll('svg.btl').forEach(svg=>{const id=svg.dataset.b,b=BT[id]||(BT[id]={lv:tg,v:0,tilt:0,tv:0,amp:.6,bub:[]});btPaint(svg,b,performance.now()/1000)})}catch(_){}}}
// every caffeine log can be undone from its toast, like water
{const _ca=cafAdd;cafAdd=function(x){const d=today(),nm=(S.meals&&S.meals[d]||[]).length;_ca.apply(this,arguments);const L=cafLog(d),e=L[L.length-1],tot=L.reduce((a,y)=>a+y.mg,0),lim=cafLim();
 document.querySelectorAll('.toast:not(.tu2)').forEach(t=>t.remove());
 toastUndo(tot>lim?`${x.n} added. ${tot} mg today, over your ${lim} mg guide.`:`${x.n} added. ${tot} of ${lim} mg today.`,()=>{const L2=cafLog(d),i=L2.lastIndexOf(e);if(i>=0)L2.splice(i,1);
  const M=S.meals&&S.meals[d];if(M&&M.length>nm){const m=M.pop();if(m&&m.caf&&d===today())addTot({k:m.k,p:m.p,f:m.f,c:m.c},-1)}save();render();if(FS==='caf')fsr()})}}
