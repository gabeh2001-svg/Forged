/* ===== v47: celebrations that feel like Swell. A tick for every day, a wave that spells it out for a week, the full swell for a month ===== */
/* Swell celebrations. Shared by the app and the demo page.
   celebrate('tick',{label})   quick: a tick draws itself, a ring of droplets splashes out
   celebrate('wave',{big,head,sub,btn})  a wave rises, crashes upwards, and some of the spray lands to spell the headline */
(function(){
const RM=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
const css=`
.celx{position:fixed;inset:0;z-index:150;pointer-events:none}
.celx.on{pointer-events:auto}
.celx canvas{position:absolute;inset:0;width:100%;height:100%}
.celx .dim{position:absolute;inset:0;background:radial-gradient(120% 80% at 50% 70%,rgba(4,8,20,.74),rgba(4,6,14,.93));backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);opacity:0;transition:opacity .5s cubic-bezier(.16,1,.3,1)}
.celx .msg{position:absolute;left:24px;right:24px;text-align:center;color:#fff;opacity:0;transform:translateY(10px);transition:opacity .6s cubic-bezier(.16,1,.3,1),transform .6s cubic-bezier(.16,1,.3,1)}
.celx .msg p{margin:0 auto;max-width:340px;font-size:17px;line-height:1.45;color:rgba(255,255,255,.86)}
.celx .msg button{margin-top:22px;border:0;border-radius:999px;padding:13px 26px;font:600 16px/1 -apple-system,system-ui,sans-serif;background:#fff;color:#14163a;min-height:46px;cursor:pointer}
.celx .msg.in{opacity:1;transform:none}
.celx .head{position:absolute;left:0;right:0;text-align:center;font-family:Fraunces,Georgia,serif;font-style:italic;font-weight:700;color:#fff;opacity:0;transition:opacity .9s ease;font-variation-settings:'SOFT' 100,'WONK' 1}
.celt{position:fixed;inset:0;z-index:150;pointer-events:none;display:grid;place-items:center}
.celt svg{width:112px;height:112px;overflow:visible}
.celt .lab{position:absolute;top:calc(50% + 70px);left:0;right:0;text-align:center;color:#fff;font:700 18px/1.3 -apple-system,system-ui,sans-serif;opacity:0;text-shadow:0 2px 14px rgba(0,0,0,.4)}`;
const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
const col=()=>{const r=getComputedStyle(document.documentElement);return{p:(r.getPropertyValue('--g1')||'#3a74ff').trim()||'#3a74ff',ink:(r.getPropertyValue('--on1')||'#fff').trim()||'#fff'}};
const buzz=p=>{try{navigator.vibrate&&navigator.vibrate(p)}catch(_){}};

/* ---------- the tick ---------- */
function tick(o={}){const c=col(),d=document.createElement('div');d.className='celt';if(o.top){d.style.placeItems='start center';d.style.paddingTop=o.top}
 d.innerHTML=`<svg viewBox="-60 -60 120 120"><g class="drops"></g><g class="b"><circle r="44" fill="${c.p}"/><circle r="44" fill="none" stroke="rgba(255,255,255,.9)" stroke-width="3" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1" class="rim"/><path d="M-19 1 L-6 14 L21 -14" fill="none" stroke="${c.ink}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1" class="ck"/></g></svg>${o.label?`<div class="lab">${o.label}</div>`:''}`;
 document.body.appendChild(d);const b=d.querySelector('.b'),rim=d.querySelector('.rim'),ck=d.querySelector('.ck'),g=d.querySelector('.drops'),lab=d.querySelector('.lab');
 if(RM()){d.animate([{opacity:0},{opacity:1,offset:.2},{opacity:1,offset:.8},{opacity:0}],{duration:1400}).onfinish=()=>d.remove();ck.style.strokeDashoffset=0;return}
 buzz([12,40,18]);
 // anticipation: a slight squeeze, then a springy pop
 b.animate([{transform:'scale(.2)',opacity:0},{transform:'scale(1.1)',opacity:1,offset:.55},{transform:'scale(.97)',offset:.78},{transform:'scale(1)'}],{duration:520,easing:'cubic-bezier(.2,.8,.3,1)',fill:'forwards'});
 rim.animate([{strokeDashoffset:1},{strokeDashoffset:0}],{duration:420,delay:80,easing:'cubic-bezier(.65,0,.35,1)',fill:'forwards'});
 ck.animate([{strokeDashoffset:1},{strokeDashoffset:0}],{duration:300,delay:300,easing:'cubic-bezier(.3,0,.2,1)',fill:'forwards'});
 // secondary action: a ring of droplets splashes outwards as the tick lands
 for(let i=0;i<10;i++){const a=i/10*Math.PI*2+.3,r0=46,r1=78+(i%3)*8,s=2.2+(i%2)*1.2,e=document.createElementNS('http://www.w3.org/2000/svg','circle');e.setAttribute('r',s);e.setAttribute('fill','#fff');g.appendChild(e);
  e.animate([{transform:`translate(${Math.cos(a)*r0}px,${Math.sin(a)*r0}px) scale(.4)`,opacity:0},{transform:`translate(${Math.cos(a)*(r0+14)}px,${Math.sin(a)*(r0+14)}px) scale(1)`,opacity:.95,offset:.25},{transform:`translate(${Math.cos(a)*r1}px,${Math.sin(a)*r1+10}px) scale(.3)`,opacity:0}],{duration:760,delay:360,easing:'cubic-bezier(.2,.7,.4,1)',fill:'both'})}
 if(lab)lab.animate([{opacity:0,transform:'translateY(8px)'},{opacity:1,transform:'none'}],{duration:400,delay:420,easing:'cubic-bezier(.16,1,.3,1)',fill:'forwards'});
 d.animate([{opacity:1},{opacity:0}],{duration:360,delay:o.label?1900:1500,easing:'ease-in',fill:'forwards'}).onfinish=()=>d.remove()}

/* ---------- the wave: one swell rises and settles; the headline fills with the same water ---------- */
const WCSS=`
.celw{position:fixed;inset:0;z-index:150;display:block}
.celw .scrim{position:absolute;inset:0;background:rgba(4,6,14,.78);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);opacity:0}
.celw canvas{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
.celw .ct{position:absolute;left:0;right:0;display:flex;flex-direction:column;align-items:center;gap:12px;padding:0 max(24px,env(safe-area-inset-left,0px))}
.celw svg{display:block;overflow:visible;max-width:100%}
.celw .sub{margin:0;max-width:32ch;text-align:center;font:400 17px/1.45 -apple-system,"SF Pro Text",system-ui,sans-serif;color:rgba(255,255,255,.86);opacity:0;text-wrap:balance}
.celw .go{position:absolute;left:50%;bottom:calc(36px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);min-width:min(280px,calc(100% - 48px));min-height:52px;border:0;border-radius:999px;padding:14px 28px;background:#fff;color:#12163a;font:600 17px/1 -apple-system,"SF Pro Text",system-ui,sans-serif;cursor:pointer;opacity:0;box-shadow:0 10px 30px rgba(0,0,0,.25)}
.celw .go:focus-visible{outline:3px solid #fff;outline-offset:3px}
.celw .go:active{transform:translateX(-50%) scale(.97)}`;
const wst=document.createElement('style');wst.textContent=WCSS;document.head.appendChild(wst);
let WOPEN=null;
function wave(o={}){if(WOPEN)return;const big=!!o.big,W=innerWidth,H=innerHeight,DPR=Math.min(2,devicePixelRatio||1),c=col();
 const d=document.createElement('div');d.className='celw';d.setAttribute('role','dialog');d.setAttribute('aria-modal','true');d.setAttribute('aria-label',o.head||'Well done');
 const fs0=big?62:52,id='cw'+Date.now();
 d.innerHTML=`<div class="scrim"></div><canvas></canvas><div class="ct"><svg aria-hidden="true"><defs><clipPath id="${id}"><text></text></clipPath></defs><text class="gh"></text><g clip-path="url(#${id})"><path class="wf"/></g></svg><p class="sub"></p></div><button class="go" type="button"></button>`;
 document.body.appendChild(d);WOPEN=d;
 const sc=d.querySelector('.scrim'),cv=d.querySelector('canvas'),x=cv.getContext('2d'),ct=d.querySelector('.ct'),svg=d.querySelector('svg'),sub=d.querySelector('.sub'),go=d.querySelector('.go'),wf=d.querySelector('.wf'),gh=d.querySelector('.gh'),ctx2=d.querySelector('clipPath text');
 sub.textContent=o.sub||'';go.textContent=o.btn||'Nice one';
 cv.width=W*DPR;cv.height=H*DPR;x.scale(DPR,DPR);
 // headline: crisp vector text in the logo face, sized to fit
 const setT=(t,fs)=>{[gh,ctx2].forEach(e=>{e.textContent=o.head;e.setAttribute('font-family','Fraunces, Georgia, serif');e.setAttribute('font-style','italic');e.setAttribute('font-weight','700');e.setAttribute('font-size',fs);e.setAttribute('x','50%');e.setAttribute('text-anchor','middle');e.setAttribute('y',fs*.92);e.style.fontVariationSettings="'SOFT' 100,'WONK' 1"})};
 let fs=fs0;setT(o.head,fs);const maxW=W-48;let tw=gh.getComputedTextLength?gh.getComputedTextLength():maxW;while(tw>maxW&&fs>30){fs-=2;setT(o.head,fs);tw=gh.getComputedTextLength()}
 const SH=Math.round(fs*1.18);svg.setAttribute('width',W-48);svg.setAttribute('height',SH);svg.setAttribute('viewBox',`0 0 ${W-48} ${SH}`);gh.setAttribute('fill','rgba(255,255,255,.16)');wf.setAttribute('fill','#fff');
 const seaTop=H*(big?.6:.64);ct.style.top=Math.max(60,seaTop-SH-120-(big?10:0))+'px';
 const rgb=(()=>{const e=document.createElement('i');e.style.color=c.p;document.body.appendChild(e);const v=(getComputedStyle(e).color.match(/[\d.]+/g)||[58,116,255]).map(Number);e.remove();return v})();
 const tint=(a,b,k)=>Math.round(a*(1-k)+b*k),sea1=`rgb(${tint(42,rgb[0],.12)},${tint(98,rgb[1],.12)},${tint(220,rgb[2],.12)})`,sea2=`rgb(${tint(14,rgb[0],.08)},${tint(34,rgb[1],.08)},${tint(92,rgb[2],.08)})`,sea3=`rgb(${tint(6,rgb[0],.05)},${tint(12,rgb[1],.05)},${tint(36,rgb[2],.05)})`;
 const RMo=RM(),ease=k=>k<=0?0:k>=1?1:1-Math.pow(1-k,3),back=k=>{if(k<=0)return 0;if(k>=1)return 1;const c1=1.25,c3=c1+1;return 1+c3*Math.pow(k-1,3)+c1*Math.pow(k-1,2)},ein=k=>k*k*k;
 const RISE=big?1050:850;let t0=performance.now(),closing=0,ct0=0,done=false;
 // the sea: its level rises with a little overshoot, and its waves calm as it settles
 const surf=(xx,t,lv,amp)=>lv+amp*(Math.sin(xx*.014+t*1.9)*8+Math.sin(xx*.033-t*2.7)*3.5);
 const frame=now=>{if(!d.isConnected)return;const t=(now-t0)/1000,k=Math.min(1,(now-t0)/RISE);
  let lv,amp;if(!closing){lv=H+30-(H+30-seaTop)*back(k);amp=1.6-1*ease(k)}else{const q=Math.min(1,(now-ct0)/320);lv=seaTop+(H+40-seaTop)*ein(q);amp=.6;if(q>=1){d.remove();WOPEN=null;return}}
  x.clearRect(0,0,W,H);const g=x.createLinearGradient(0,lv-20,0,H);g.addColorStop(0,sea1);g.addColorStop(.3,sea2);g.addColorStop(1,sea3);
  x.beginPath();x.moveTo(0,H+4);for(let xx=0;xx<=W+8;xx+=8)x.lineTo(xx,surf(xx,t,lv,amp));x.lineTo(W,H+4);x.closePath();x.fillStyle=g;x.fill();
  x.beginPath();for(let xx=0;xx<=W+8;xx+=8){const y=surf(xx,t,lv,amp);xx?x.lineTo(xx,y):x.moveTo(xx,y)}x.strokeStyle='rgba(255,255,255,.5)';x.lineWidth=1.6;x.stroke();
  x.beginPath();for(let xx=0;xx<=W+8;xx+=10){const y=surf(xx,t*1.2+2,lv,amp*.8)+18;xx?x.lineTo(xx,y):x.moveTo(xx,y)}x.strokeStyle='rgba(255,255,255,.12)';x.lineWidth=1.2;x.stroke();
  // the headline fills in step with the sea, from the bottom of the letters up
  if(!closing){const kf=Math.min(1,Math.max(0,(now-t0-RISE*.2)/(RISE*.95))),f=kf<.5?2*kf*kf:1-Math.pow(-2*kf+2,2)/2,lvT=SH*(1.02-1.12*f),A=f<1?3.2*(1-f*.6):0;let p='';for(let xx=-10;xx<=W-38;xx+=6){const y=lvT+A*Math.sin(xx*.05+t*4)+A*.5*Math.sin(xx*.11-t*5.4);p+=(p?'L':'M')+xx.toFixed(1)+' '+y.toFixed(1)}wf.setAttribute('d',p+`L${W-38} ${SH+20}L-10 ${SH+20}Z`);
   if(f>=1&&!done){done=true;gh.setAttribute('fill','transparent')}}
  requestAnimationFrame(frame)};
 const show=(el,delay,dy=8)=>el.animate([{opacity:0,transform:(el===go?'translateX(-50%) ':'')+`translateY(${dy}px)`},{opacity:1,transform:(el===go?'translateX(-50%) ':'')+'none'}],{duration:320,delay,easing:'cubic-bezier(.16,1,.3,1)',fill:'forwards'});
 sc.animate([{opacity:0},{opacity:1}],{duration:260,easing:'ease-out',fill:'forwards'});
 if(RMo){svg.querySelector('g').removeAttribute('clip-path');gh.setAttribute('fill','#fff');wf.remove();[sub,go].forEach(e=>e.style.opacity=1);x.fillStyle=sea2;x.fillRect(0,seaTop,W,H-seaTop)}
 else{requestAnimationFrame(frame);buzz(big?[18,60,28]:[16]);show(sub,RISE*.72);show(go,RISE*.86,12)}
 const close=()=>{if(closing)return;closing=1;ct0=performance.now();buzz(8);
  [ct,go].forEach(e=>e.animate([{opacity:1},{opacity:0}],{duration:160,easing:'ease-in',fill:'forwards'}));sc.animate([{opacity:1},{opacity:0}],{duration:240,delay:80,easing:'ease-in',fill:'forwards'});
  if(RMo)setTimeout(()=>{d.remove();WOPEN=null},260);document.removeEventListener('keydown',key)};
 const key=e=>{if(e.key==='Escape')close()};document.addEventListener('keydown',key);
 go.addEventListener('click',e=>{e.stopPropagation();close();o.onDone&&o.onDone()});
 sc.addEventListener('click',()=>{if(performance.now()-t0>RISE)close()});
 d.tabIndex=-1;d.style.outline='none';setTimeout(()=>{try{d.focus({preventScroll:true})}catch(_){}},RISE)}
window.celebrate=(kind,o)=>kind==='tick'?tick(o):wave(o);
})();

let GOALHIT=false;window.addEventListener('click',e=>{if(e.target.closest('[data-a=gyes2]'))GOALHIT=true},true);
boom=function(kind){try{
 if(kind==='day'){const inAw=!!$('#aw');celebrate('tick',inAw?{top:'16vh'}:{label:'Winning day'});return}
 if(kind==='week'){celebrate('wave',{head:'Week smashed!',sub:'You hit your target this week. That’s how it’s done. Same again next week?',btn:'Let’s go'});return}
 if(kind==='month'){if(GOALHIT){GOALHIT=false;celebrate('wave',{big:true,head:'Goal smashed!',sub:'You said you’d do it, and you did. Take a moment, then pick the next one.',btn:'Nice one'});return}
  const m=new Date();m.setDate(0);const mn=m.toLocaleDateString('en-GB',{month:'long'});
  celebrate('wave',{big:true,head:'Let’s Gooooooo!',sub:`You hit your target for the whole of ${mn}. Keep it up, and go treat yourself to something a little bit naughty.`,btn:'Don’t mind if I do'})}}catch(_){}};
RELEASES.find(r=>r.v==='2026.11.23').items.push({i:'<path d="M3 17c3 0 4-5 9-5s6 5 9 5"/><path d="M12 3v4M8 5l1.5 3M16 5l-1.5 3"/>',h:'Celebrations, Swell style',p:'Finish a workout and a tick splashes in. Win a week or a whole month and the sea rises to cheer you on. Go on, earn one.'});
