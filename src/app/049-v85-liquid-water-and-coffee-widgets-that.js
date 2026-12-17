/* ===== v85: liquid water and coffee widgets that move, and spill when you go over ===== */
// Research notes for this block:
// - The surface is a row of springs (the "spring surface" method used for 2D water in games), so a tap or a tilt sends real
//   waves across that settle by themselves. It costs a few dozen sums a frame, and the loop stops when the water is still.
// - Style sits between a cartoon and a render: a solid body with a darker depth gradient, a bright meniscus line and
//   soft highlights (the cues people use to read a surface as liquid; Fleming 2014, "Visual perception of materials"),
//   a few rising bubbles, and numbers that wobble when they're under the surface.
// - The spill merges droplets into one liquid (a metaball field, shaded so its top edge catches the light), pours from the corner
//   nearest the middle of the screen, runs over the tops of the widgets below and drains off the bottom. Shake to wash it
//   away. It plays once when you cross your goal. With Reduce Motion on there's no movement and no spill.
window.LIQUID=1;
(function(){const st=document.createElement('style');st.textContent=`
.lq{position:absolute;inset:0;border-radius:inherit;overflow:hidden}
.lq canvas{position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:manipulation}
.lq .lqh{position:absolute;top:12px;left:14px;right:56px;z-index:2;background:none;border:0;padding:0;color:inherit;text-align:left;font:inherit}
.lq .lqb{position:absolute;top:8px;right:8px;z-index:2;width:40px;height:40px;border-radius:50%;border:1px solid rgba(255,255,255,.18);background:rgba(0,0,0,.28);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);color:#fff;font-size:22px;line-height:1;display:grid;place-items:center;padding:0}
.wd[data-id=water].lqon,.wd[data-id=caf].lqon{padding:0}
#lqspill{position:fixed;left:0;top:0;width:100vw;height:100vh;z-index:45;pointer-events:none}`;document.head.appendChild(st);
})();
const LQK={water:{top:[150,214,240],bot:[30,104,160],ink:'#F3F8FB',lab:'Water',ic:'drop'},caf:{top:[140,92,60],bot:[52,30,18],crema:[214,176,132],ink:'#FBF4EC',lab:'Caffeine',ic:'cup'}};
const LQS={};// per kind: springs, bubbles, tilt
const lqVal=k=>{if(k==='water'){const v=watOn(),g=watGoal();return{v,g,big:L1(v),unit:`of ${L1(g)} L`}}const v=cafLog(today()).reduce((a,x)=>a+x.mg,0),g=cafLim();return{v,g,big:String(v),unit:`of ${g} mg`}};
const LRM=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
function lqState(k){let s=LQS[k];if(!s){const n=36;s=LQS[k]={n,h:new Float32Array(n),v:new Float32Array(n),tilt:0,tt:0,bub:[],t:0,lvl:null,live:0}}return s}
{const _wd=wd;wd=function(l){if(!l||(l.id!=='water'&&l.id!=='caf')||S.liquid===false)return _wd.apply(this,arguments);const K=LQK[l.id];
 const add=l.id==='water'?`data-a="wadd" data-i="${WAT().glass}" aria-label="Add a glass of water"`:(()=>{const r=CAFP().reg;return r?`data-a="careg" aria-label="Add your usual coffee"`:`data-a="dago" data-i="coffee" aria-label="Add a coffee"`})();
 return`<div class="lq" data-liquid="${l.id}"><canvas data-a="lqtap" data-i="${l.id}" aria-hidden="true"></canvas><button class="lqh" data-a="lqopen" data-i="${l.id}" aria-label="Open ${K.lab}">${wlab(K.ic,K.lab)}</button><button class="lqb" ${add}>+</button></div>`}}
// draw
function lqBind(){document.querySelectorAll('#app [data-liquid]').forEach(el=>{const c=el.querySelector('canvas');el.closest('.wd')&&el.closest('.wd').classList.add('lqon');const k=el.dataset.liquid,s=lqState(k),r=c.getBoundingClientRect();if(!r.width)return;
 const dpr=Math.min(2,devicePixelRatio||1);if(c.width!==Math.round(r.width*dpr)){c.width=Math.round(r.width*dpr);c.height=Math.round(r.height*dpr)}if(c._k!==k){c._k=k;s.live=performance.now();lqObs().observe(c)}c._s=s;s.c=c;s.dpr=dpr});lqKick()}
let LQIO=null;const lqObs=()=>LQIO||(LQIO=new IntersectionObserver(es=>{es.forEach(e=>{e.target._vis=e.isIntersecting});lqKick()}));
const LQV={};const lqV=k=>{const n=performance.now(),o=LQV[k];if(o&&n-o.t<400)return o.V;const V=lqVal(k);LQV[k]={t:n,V};return V};
let LQRAF=0,LQLAST=0;
function lqKick(){if(!LQRAF)LQRAF=requestAnimationFrame(lqFrame)}
function lqFrame(now){LQRAF=0;const dt=Math.min(40,now-(LQLAST||now))/16.7;LQLAST=now;let busy=false;
 for(const k in LQS){const s=LQS[k],c=s.c;if(!c||!c.isConnected||c._vis===false)continue;const V=lqV(k),target=Math.max(V.v>0?.04:0,V.v>=V.g?.985:Math.min(.95,V.v/Math.max(1,V.g)));if(s.lvl==null)s.lvl=target;s.lvl+=(target-s.lvl)*.08*dt;
  s.tilt+=(s.tt-s.tilt)*.08*dt;s.t+=dt;let e=Math.abs(target-s.lvl)*40+Math.abs(s.tt-s.tilt)*10;
  if(!LRM()){const n=s.n,st=Math.min(dt,1.5);for(let i=0;i<n;i++){s.v[i]+=(-.02*s.h[i]-.035*s.v[i])*st;s.h[i]+=s.v[i]*st;if(s.h[i]>10)s.h[i]=10;if(s.h[i]<-10)s.h[i]=-10}
   const L=s.L||(s.L=new Float32Array(n)),R=s.R||(s.R=new Float32Array(n));for(let p=0;p<3;p++){for(let i=0;i<n;i++){L[i]=i>0?.12*(s.h[i]-s.h[i-1]):0;R[i]=i<n-1?.12*(s.h[i]-s.h[i+1]):0}for(let i=0;i<n;i++){if(i>0){s.v[i-1]+=L[i]*st;s.h[i-1]+=L[i]*.5}if(i<n-1){s.v[i+1]+=R[i]*st;s.h[i+1]+=R[i]*.5}}}
   for(let i=0;i<n;i++)e+=Math.abs(s.v[i])+Math.abs(s.h[i])*.2;
   // a gentle idle swell for a few seconds after it appears or is touched, drawn as a smooth wave
   s.idle=Math.max(0,1-(now-s.live)/6000);if(s.idle>0)e+=.1
   if(Math.random()<.04*dt&&s.bub.length<6)s.bub.push({x:Math.random(),y:1.02,r:1+Math.random()*2.2,sp:.003+Math.random()*.004});s.bub=s.bub.filter(b=>(b.y-=b.sp*dt)>1-s.lvl);if(s.bub.length)e+=.05}
  lqDraw(k,s,V);if(e>.05)busy=true}
 if(busy&&!document.hidden)LQRAF=requestAnimationFrame(lqFrame);else LQLAST=0}
function lqDraw(k,s,V){const c=s.c,x=c.getContext('2d'),W=c.width,H=c.height,d=s.dpr,K=LQK[k],n=s.n,base=H*(1-s.lvl);
 x.clearRect(0,0,W,H);const sy=i=>base+s.h[i]*d*2.2+(i/(n-1)-.5)*W*s.tilt*.55+(s.idle||0)*Math.sin(i/(n-1)*Math.PI*2.2+s.t*.06)*2.2*d;
 const path=()=>{x.beginPath();x.moveTo(0,sy(0));for(let i=1;i<n;i++){const x0=(i-1)/(n-1)*W,x1=i/(n-1)*W;x.quadraticCurveTo(x0,sy(i-1),(x0+x1)/2,(sy(i-1)+sy(i))/2)}x.lineTo(W,sy(n-1))};
 // body
 path();x.lineTo(W,H);x.lineTo(0,H);x.closePath();const g=x.createLinearGradient(0,base,0,H),T=K.top,B=K.bot;g.addColorStop(0,`rgba(${T},.92)`);g.addColorStop(1,`rgba(${B},.96)`);x.fillStyle=g;x.fill();
 x.save();x.clip();
 // depth and caustic light
 x.globalAlpha=.10;for(let j=0;j<3;j++){x.beginPath();const yy=base+(H-base)*(.25+j*.25),off=Math.sin(s.t*.03+j*2)*W*.08;x.ellipse(W*.5+off,yy,W*.42,(H-base)*.06+2*d,0,0,Math.PI*2);x.fillStyle='#fff';x.fill()}x.globalAlpha=1;
 // bubbles
 s.bub.forEach(b=>{const bx=b.x*W,by=b.y*H;x.beginPath();x.arc(bx,by,b.r*d,0,Math.PI*2);x.strokeStyle='rgba(255,255,255,.45)';x.lineWidth=d*.8;x.stroke();x.beginPath();x.arc(bx-b.r*d*.35,by-b.r*d*.35,b.r*d*.3,0,Math.PI*2);x.fillStyle='rgba(255,255,255,.7)';x.fill()});
 x.restore();
 // crema for coffee, meniscus for both
 if(K.crema){x.save();path();x.lineTo(W,sy(n-1)+7*d);for(let i=n-1;i>=0;i--)x.lineTo(i/(n-1)*W,sy(i)+7*d);x.closePath();x.fillStyle=`rgba(${K.crema},.9)`;x.fill();x.restore()}
 path();x.lineWidth=2*d;x.strokeStyle='rgba(255,255,255,.75)';x.stroke();path();x.lineWidth=7*d;x.strokeStyle='rgba(255,255,255,.10)';x.stroke();
 // glints on the surface
 x.fillStyle='rgba(255,255,255,.8)';for(let j=0;j<2;j++){const i=((s.t*.15+j*13)|0)%n;x.beginPath();x.ellipse(i/(n-1)*W,sy(i)+3*d,6*d,1.4*d,0,0,Math.PI*2);x.fill()}
 // the numbers: crisp above the surface, wobbling beneath it
 const off=lqText(k,V,W,H,d);x.save();path();x.lineTo(W,0);x.lineTo(0,0);x.closePath();x.clip();x.drawImage(off,0,0);x.restore();
 x.save();path();x.lineTo(W,H);x.lineTo(0,H);x.closePath();x.clip();x.globalAlpha=.92;const step=3*d;let ys=H;for(let i=0;i<n;i+=3)ys=Math.min(ys,sy(i));for(let y=Math.max(0,(ys|0)-step);y<H;y+=step){const dx=LRM()?0:Math.sin(y*.09/d+s.t*.12)*1.8*d;x.drawImage(off,0,y,W,step,dx,y,W,step)}x.restore()}
const LQT={};
function lqText(k,V,W,H,d){const key=[k,V.big,V.unit,W,H].join('|');let o=LQT[k];if(o&&o._key===key)return o;o=LQT[k]=document.createElement('canvas');o._key=key;o.width=W;o.height=H;const x=o.getContext('2d');
 const big=Math.min(H*.36,W*.3);x.fillStyle=LQK[k].ink;x.shadowColor='rgba(0,0,0,.35)';x.shadowBlur=6*d;x.textBaseline='alphabetic';
 x.font=`900 ${big}px Archivo, system-ui, sans-serif`;try{x.fontStretch='condensed'}catch(_){}x.fillText(V.big,14*d,H-30*d);
 x.font=`600 ${12.5*d}px system-ui, sans-serif`;x.globalAlpha=.85;x.fillText(V.unit,14*d,H-12*d);return o}
// touch, tilt and shake
function lqSplash(k,fx,amt){const s=LQS[k];if(!s)return;const i=Math.max(0,Math.min(s.n-1,Math.round(fx*(s.n-1))));for(let j=-2;j<=2;j++){const q=i+j;if(q>=0&&q<s.n)s.v[q]+=amt*(1-Math.abs(j)*.3)}s.live=performance.now();lqKick()}
window.addEventListener('click',e=>{const el=e.target.closest('[data-a=lqtap],[data-a=lqopen]');if(!el)return;e.stopImmediatePropagation();e.preventDefault();const k=el.dataset.i;
 if(el.dataset.a==='lqopen'){fsOpen(k);return}const r=el.getBoundingClientRect();lqSplash(k,(e.clientX-r.left)/r.width,4.5);try{navigator.vibrate&&navigator.vibrate(6)}catch(_){}},true);
let LQSH=0;MOT.listeners.add(ev=>{const g=ev.accelerationIncludingGravity,a=ev.acceleration;if(g&&g.x!=null){const o=(screen.orientation&&screen.orientation.angle)||0,gx=o===90?-g.y:o===-90||o===270?g.y:g.x;const tt=Math.max(-.7,Math.min(.7,-gx/9.8));for(const k in LQS){const s=LQS[k];if(Math.abs(tt-s.tt)>.035){s.tt=tt;s.live=performance.now();lqKick()}}}
 if(a&&a.x!=null){const m=Math.hypot(a.x,a.y,a.z);if(m>16&&Date.now()-LQSH>600){LQSH=Date.now();for(const k in LQS)lqSplash(k,Math.random(),8);spillShake()}}});
// spill: when today's total crosses the goal
const LQP={};
function lqCheck(){for(const k of ['water','caf']){const el=$(`#app [data-liquid="${k}"]`);const V=lqVal(k),was=LQP[k];LQP[k]=V.v;if(!el||was==null||LRM())continue;if(was<V.g&&V.v>=V.g||was>=V.g&&V.v>was)spill(el,k,Math.min(2.5,Math.max(.4,(V.v-Math.max(was,V.g))/Math.max(1,V.g)*8)))}}
let SP=null,SPRAF=0;
// The spill lives in page coordinates, so it scrolls with the widgets; it's drawn as one liquid by summing a soft field
// for each drop on a small canvas (half resolution) and shading it, which is far cheaper on a phone than a blur filter.
function spill(el,k,amt){spillStop();const r=el.getBoundingClientRect(),cx=innerWidth/2,left=r.left+r.width/2>cx,Y=scrollY;
 const c=document.createElement('canvas');c.id='lqspill';document.body.appendChild(c);const q=.5;c.width=Math.ceil(innerWidth*q);c.height=Math.ceil(innerHeight*q);
 const K=LQK[k];SP={c,q,k,K,ox:left?r.left+10:r.right-10,oy:r.bottom-8+Y,dir:left?-1:1,left:Math.round(46*amt),P:[],t:0,t0:performance.now(),src:el.closest('.wd'),R:[],rt:0,img:null};
 lqSplash(k,left?0:1,6);SP.src&&SP.src.animate([{transform:'none'},{transform:`translateX(${left?-2:2}px) rotate(${left?-.6:.6}deg)`},{transform:'none'}],{duration:320,easing:'ease-out'});
 SPRAF=requestAnimationFrame(spFrame)}
function spillStop(){if(SPRAF)cancelAnimationFrame(SPRAF);SPRAF=0;const c=$('#lqspill');c&&c.remove();SP=null}
function spillShake(){if(!SP)return;SP.P.forEach(p=>{p.on=-1;p.vx+=(Math.random()-.5)*12;p.vy=-2-Math.random()*4});SP.left=0}
function spRects(S2){const Y=scrollY;S2.R=[...document.querySelectorAll('#app .wd,#app>.card,#app .card.cal,#app .whero,#app .pills2')].filter(e=>e!==S2.src&&e.offsetParent).map(e=>{const r=e.getBoundingClientRect();return{l:r.left+6,r:r.right-6,t:r.top+Y+1}})}
function spFrame(now){SPRAF=0;const S2=SP;if(!S2||document.hidden)return spillStop();const age=now-S2.t0;S2.t++;
 if(S2.t%20===1)spRects(S2);
 for(let i=0;i<2&&S2.left>0;i++){S2.left--;S2.P.push({x:S2.ox+(Math.random()-.5)*4,y:S2.oy,vx:S2.dir*(.8+Math.random()*1.4),vy:.4+Math.random(),r:4.5+Math.random()*4,on:-1})}
 const Y=scrollY,H=innerHeight,W=innerWidth;
 for(const p of S2.P){
  if(p.on>=0){const R=S2.R[p.on];if(!R){p.on=-1;continue}const mid=(R.l+R.r)/2;p.vx+=(p.x<mid?-1:1)*.14;p.vx*=.975;if(Math.abs(p.vx)<1.1)p.vx=(p.x<mid?-1.1:1.1);p.x+=p.vx;p.y=R.t-p.r*(.45+(p.r%1)*.3);if(p.x<R.l||p.x>R.r){p.on=-1;p.vy=.5}continue}
  p.vy=Math.min(p.vy+.38,14);const ny=p.y+p.vy;p.x+=p.vx;p.vx*=.995;
  for(let j=0;j<S2.R.length;j++){const R=S2.R[j];if(p.x>R.l&&p.x<R.r&&p.y+p.r*.55<=R.t+1&&ny+p.r*.55>=R.t){p.on=j;p.vy=0;p.vx*=.7;break}}
  if(p.on<0)p.y=ny}
 S2.P=S2.P.filter(p=>p.y-Y<H+30&&p.x>-30&&p.x<W+30&&p.y-Y>-200);
 // after a few seconds everything lets go and drains away
 if(age>3800)S2.P.forEach(p=>{if(p.on>=0){p.on=-1;p.vy=.5}});
 spDraw(S2,Y,Math.max(0,Math.min(1,(7000-age)/1200)));
 if((S2.P.length||S2.left>0)&&age<8000)SPRAF=requestAnimationFrame(spFrame);else spillStop()}
function spDraw(S2,Y,fade){const {c,q,K}=S2,x=c.getContext('2d'),cw=c.width,ch=c.height;x.clearRect(0,0,cw,ch);if(!S2.P.length)return;
 let x0=cw,y0=ch,x1=0,y1=0;const ps=[];for(const p of S2.P){const R=p.r*2.3*q,px=p.x*q,py=(p.y-Y)*q;if(py<-R||py>ch+R)continue;ps.push([px,py,R]);x0=Math.min(x0,px-R);y0=Math.min(y0,py-R);x1=Math.max(x1,px+R);y1=Math.max(y1,py+R)}
 x0=Math.max(0,x0|0);y0=Math.max(0,y0|0);x1=Math.min(cw,Math.ceil(x1));y1=Math.min(ch,Math.ceil(y1));const w=x1-x0,h=y1-y0;if(w<3||h<3)return;
 const F=new Float32Array(w*h);for(const [px,py,R] of ps){const R2=R*R,ax=Math.max(x0,px-R|0),bx=Math.min(x1-1,px+R|0),ay=Math.max(y0,py-R|0),by=Math.min(y1-1,py+R|0);
  for(let yy=ay;yy<=by;yy++){const dy=yy-py,row=(yy-y0)*w;for(let xx=ax;xx<=bx;xx++){const dx=xx-px,d2=dx*dx+dy*dy;if(d2<R2){const u=1-d2/R2;F[row+xx-x0]+=u*u}}}}
 const im=x.createImageData(w,h),D=im.data,T=K.top,B=K.bot;
 for(let yy=1;yy<h-1;yy++)for(let xx=1;xx<w-1;xx++){const i=yy*w+xx,f=F[i];if(f<.3)continue;
  const a=Math.min(1,(f-.3)/.18),gx=F[i+1]-F[i-1],gy=F[i+w]-F[i-w],gl=Math.hypot(gx,gy)+1e-4,lit=(gx*.45+gy*.9)/gl,rim=Math.max(0,1-(f-.3)/.9);
  const hi=Math.pow(Math.max(0,lit),4)*rim,sh=Math.max(0,-lit)*rim*.35,dp=Math.min(1,(f-.3)*.8);
  const o=i*4;for(let ch2=0;ch2<3;ch2++){let v=T[ch2]+(B[ch2]-T[ch2])*dp;v=v+(255-v)*hi*.85;D[o+ch2]=v*(1-sh)}D[o+3]=(a*.86+hi*.14)*255*fade}
 x.putImageData(im,x0,y0)}
// stop the spill whenever you leave Home or open a page or sheet
{const _r=render;render=function(){const r=_r.apply(this,arguments);try{if(SP){if(tab!=='home'||$('#fs'))spillStop();else if(!SP.src.isConnected){const n=$(`#app [data-liquid="${SP.k}"]`);n?SP.src=n.closest('.wd'):spillStop()}}}catch(_){}return r}}
document.addEventListener('visibilitychange',()=>{if(document.hidden)spillStop()});
{const _r=render;render=function(){const r=_r.apply(this,arguments);try{if(tab==='home'){lqBind();lqCheck()}}catch(_){}return r}}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)lqKick()});
// the water and caffeine pages can switch the liquid widgets off
{const _ss=settingsSheet;settingsSheet=function(){const r=_ss.apply(this,arguments);try{const L=$('#sheet .setl');if(L&&!L.querySelector('[data-a=lqset]')){L.insertAdjacentHTML('beforeend',`<button data-a="lqset">${ico('<path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z"/>')}<span>Liquid water and coffee widgets<small>${S.liquid===false?'Off':'On'}</small></span></button>`);setGroup()}}catch(_){}return r}}
try{const g=SETG.find(x=>x[0]==='Look and feel');if(g&&!g[1].includes('lqset'))g[1].push('lqset')}catch(_){}
window.addEventListener('click',e=>{const el=e.target.closest('[data-a=lqset]');if(!el)return;e.stopImmediatePropagation();e.preventDefault();S.liquid=S.liquid===false;save();const s=el.querySelector('small');if(s)s.textContent=S.liquid===false?'Off':'On';render()},true);
{const R=RELEASES.find(r=>r.v===APP_VER);if(R)R.items.push({i:'<path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z"/>',h:'Liquid widgets',p:'Your water and coffee now fill their widgets. Tap to splash, tilt your phone to slosh, and go over your goal to see what happens.'},{i:'<path d="M5 19c0-8 5-13 14-14-1 9-6 14-14 14z"/>',h:'Looks from nature',p:'Pick a look in Settings: Basalt, Tide pool, Matcha, Flamingo and more, with dark glass widgets.'})}
