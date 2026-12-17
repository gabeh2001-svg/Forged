/* ===== v92: overflow stays inside the tank; an empty tank is empty; light text on toasts ===== */
// Research notes for this block:
// - The spill outside the widget was drawn on its own layer over the page, which can't move in step with iOS scrolling
//   (scrolling runs on the compositor, separate from the page's own code), so it drifted and cost frames. Keeping the
//   effect inside the widget's own canvas means it scrolls with the widget for free (WebKit and Chrome both scroll on a
//   separate thread; see "Rendering performance", web.dev).
// - Going over your goal now reads as a full glass that sloshes: a big wave from the side you tapped, spray that jumps
//   and falls back, and a short "over by" label. Feedback that's tied to the thing you touched is easier to read than an
//   effect somewhere else on screen (Norman, The Design of Everyday Things: feedback must be immediate and local).
(function(){const st=document.createElement('style');st.textContent=`
.toast{color:#F3F1EC}
html[data-look] .toast{background:rgba(16,16,16,.88)!important;backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px);border-color:rgba(255,255,255,.12)!important}
.lqover{position:absolute;left:50%;top:44%;transform:translate(-50%,-50%) scale(.9);z-index:3;padding:6px 12px;border-radius:999px;background:rgba(255,255,255,.92);color:#0b2a44;font-size:13px;font-weight:800;letter-spacing:.02em;white-space:nowrap;pointer-events:none;animation:lqov 1.6s cubic-bezier(.3,1.3,.5,1) forwards}
@keyframes lqov{0%{opacity:0;transform:translate(-50%,-30%) scale(.8)}18%{opacity:1;transform:translate(-50%,-50%) scale(1)}75%{opacity:1}100%{opacity:0;transform:translate(-50%,-70%) scale(.96)}}`;document.head.appendChild(st)})();
try{spillStop()}catch(_){}
// the new overflow: a slosh and spray inside the tank
spill=function(el,k,amt){const s=LQS[k];if(!s||!s.c)return;const left=(()=>{const r=el.getBoundingClientRect();return r.left+r.width/2>innerWidth/2})();
 if(s.lvl!=null)s.lvl=Math.max(.5,s.lvl-.16);lqSplash(k,left?0:1,9+amt*3);lqSplash(k,left?.15:.85,5);s.tt+=left?-.12:.12;setTimeout(()=>{s.tt-=left?-.12:.12;s.live=performance.now();lqKick()},380);
 s.drops=s.drops||[];const n=Math.round(10+amt*8);for(let i=0;i<n;i++){const u=Math.random();s.drops.push({x:left?u*.45:1-u*.45,y:0,vx:(left?1:-1)*(.002+Math.random()*.006)*(Math.random()<.3?-1:1),vy:-(.012+Math.random()*.02),r:.8+Math.random()*1.8})}
 try{const V=lqVal(k),over=V.v-V.g,w=el.closest('.wd');if(over>0&&w){const o=document.createElement('span');o.className='lqover';o.textContent=k==='water'?`${L1(over)} L over`:`${Math.round(over)} mg over`;w.appendChild(o);setTimeout(()=>o.remove(),1700)}}catch(_){}
 try{navigator.vibrate&&navigator.vibrate([8,40,8])}catch(_){}
 (el.closest('.wd')||el).animate([{transform:'none'},{transform:`translateX(${left?-2:2}px) rotate(${left?-.5:.5}deg)`},{transform:'none'}],{duration:420,easing:'cubic-bezier(.3,1.4,.5,1)'});
 s.live=performance.now();lqKick()};
spillShake=function(){};
// draw the spray, and an empty tank as empty
{const _d=lqDraw;lqDraw=function(k,s,V){if(V.v<=0&&s.lvl<.01){const c=s.c,x=c.getContext('2d');x.clearRect(0,0,c.width,c.height);x.drawImage(lqText(k,V,c.width,c.height,s.dpr),0,0);return}
 _d.apply(this,arguments);const D=s.drops;if(!D||!D.length)return;const c=s.c,x=c.getContext('2d'),W=c.width,H=c.height,d=s.dpr,base=H*(1-s.lvl),K=LQK[k];
 for(const p of D){p.vy+=.0016;p.x+=p.vx;p.y+=p.vy}s.drops=D.filter(p=>p.y<.02&&p.x>-.05&&p.x<1.05);
 x.save();for(const p of s.drops){const px=p.x*W,py=base+p.y*H;if(py>base+2*d)continue;x.beginPath();x.arc(px,py,p.r*d,0,7);x.fillStyle=`rgba(${K.top},.95)`;x.fill();x.beginPath();x.arc(px-p.r*d*.35,py-p.r*d*.35,p.r*d*.35,0,7);x.fillStyle='rgba(255,255,255,.85)';x.fill()}x.restore();
 if(s.drops.length){s.live=performance.now()}}}
