/* ===== v48: water, supplements and sleep (with bedtime and reminders), barcode scanning, share a plan or meal as an image,
   choose the day your week ends, all of it in your reports, and tips for features you haven't found yet ===== */
(function(){const st=document.createElement('style');st.textContent=`
#fs{position:fixed;inset:0;z-index:60;overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;background-color:#080b13;background-attachment:fixed;color:#fff;-webkit-tap-highlight-color:transparent}
#fs .fsw{max-width:560px;margin:0 auto;padding:calc(10px + env(safe-area-inset-top,0px)) 16px calc(40px + env(safe-area-inset-bottom,0px))}
#fs .fsh{display:flex;align-items:center;justify-content:space-between;min-height:44px}
#fs .fsx{background:none;border:0;color:var(--dim);font:inherit;font-weight:600;font-size:16px;padding:10px 2px;min-height:44px;cursor:pointer}
#fs h1{margin:2px 2px 14px}
#fs .card{margin-bottom:14px}
#fs .sub2{color:var(--dim);font-size:14px;margin:-8px 2px 14px}
.row2{display:flex;gap:10px}.row2>.btn{flex:1;margin:0}
.wtop{display:flex;flex-direction:column;align-items:center;text-align:center;gap:6px;padding:22px 16px 18px}
.wnum{font-size:34px;font-weight:700;font-variant-numeric:tabular-nums;line-height:1.1;margin-top:6px}.wnum span{font-size:17px;font-weight:600;color:var(--dim)}
.wtop .sm{min-height:19px;margin:0 0 6px}
.wtop .row2{width:100%}
.wtop .chips{justify-content:center;margin-top:10px}
.fset{display:flex;flex-direction:column;gap:10px}
.fset input{margin:0}
.fset .npr{border:0;padding:0}
.fset h2{margin:0}
.inl{display:flex;gap:10px;align-items:center}.inl input{flex:1;min-width:0}
.inl label{flex:1;display:flex;flex-direction:column;gap:4px;font-size:13px;color:var(--dim)}
/* widgets */
.wd .wbt{position:absolute;right:12px;bottom:12px;pointer-events:none}
.wd .wwat{display:flex;align-items:center;gap:16px;width:100%;height:100%;text-align:left}
.wd .wwat .wtx{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}
.wd .wwat .wtx b{font-size:24px;font-variant-numeric:tabular-nums}.wd .wwat .wtx b span{font-size:14px;color:var(--dim);font-weight:600}
.wd .wwat .wtx>span{font-size:13px;color:var(--dim)}
.wd .wwat{gap:14px}.wd .wwat .btn{flex:none;margin:0;align-self:center}.wd .wwat .w1l{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.wd .wwat .wl{margin:0 0 2px}
.wd .spd{display:flex!important;flex-direction:row!important;gap:5px;flex-wrap:wrap;margin:0 0 6px}.wd .wcen .spd{justify-content:center}
.wd .w22{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;width:100%;height:100%;text-align:center}
.wd .w22 .row2{width:100%}
.spd{display:flex;gap:5px;flex-wrap:wrap;margin:2px 0}.spd i{width:14px;height:14px;border-radius:50%;border:2px solid rgba(255,255,255,.5);display:block}.spd i.on{background:#fff;border-color:#fff}
.wsb{height:6px;border-radius:99px;background:rgba(255,255,255,.14);overflow:hidden;margin-top:6px;width:100%}.wsb i{display:block;height:100%;border-radius:99px;background:#c7d6ff}
.wsl{display:flex;flex-direction:column;gap:6px;width:100%;text-align:left}
.wsl .sprow{padding:0}
/* supplements */
.sprow{display:flex;align-items:center;gap:12px;padding:8px 0}
.sprow+.sprow{border-top:1px solid rgba(255,255,255,.08)}
.spck{flex:none;width:44px;height:44px;border-radius:50%;border:0;background:none;padding:0;display:grid;place-items:center;cursor:pointer;-webkit-tap-highlight-color:transparent}
.spck i{width:28px;height:28px;border-radius:50%;border:2px solid rgba(255,255,255,.45);display:grid;place-items:center;transition:background .2s,border-color .2s}
.spck svg{width:16px;height:16px;opacity:0;transition:opacity .2s;color:#14163a}
.spck.on i{background:#fff;border-color:#fff}.spck.on svg{opacity:1}
.spn{flex:1;min-width:0;background:none;border:0;color:#fff;font:inherit;text-align:left;padding:6px 0;cursor:pointer;display:flex;flex-direction:column}
.spn b{font-weight:600}.spn small{font-size:13px;color:var(--dim)}
.sprow.off{opacity:.55}
#fs .chips,#sheet .chips{flex-wrap:wrap;overflow:visible}
.dchips{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:6px}.dchips .chip{min-width:0;justify-content:center;padding:8px 0}.dchips .chip.all{grid-column:1/-1}
.chip.on{background:#fff;color:#14163a;border-color:#fff}
/* sleep */
.slt{display:flex;flex-direction:column;align-items:center;text-align:center}
.slt .k{font-size:13px;font-weight:600;color:var(--dim);height:18px}
.slt .dur{font-size:44px;font-weight:700;line-height:52px;height:52px;font-variant-numeric:tabular-nums;white-space:nowrap}
.slt .tm,.slt .gd{display:block;height:20px;line-height:20px;white-space:nowrap;font-size:15px;color:var(--dim);font-variant-numeric:tabular-nums;max-width:100%;overflow:hidden;text-overflow:ellipsis}
.slt .gd{font-size:13px;height:18px;line-height:18px;margin-top:2px}
.sbar2{position:relative;height:44px;margin:16px 4px 0;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent;-webkit-touch-callout:none}
.sbar2 *{-webkit-tap-highlight-color:transparent}
.sbar2 .trk{position:absolute;left:0;right:0;top:20px;height:4px;border-radius:99px;background:rgba(255,255,255,.14)}
.sbar2 .fil{position:absolute;top:19px;height:6px;border-radius:99px;background:linear-gradient(90deg,#8d9bff,#c7d6ff);box-shadow:0 0 14px rgba(141,155,255,.4);cursor:grab}
.sbar2 .fil::before{content:'';position:absolute;left:8px;right:8px;top:-19px;bottom:-19px}
.sbar2 .hnd{position:absolute;top:0;width:44px;height:44px;margin:0 0 0 -22px;border:0;padding:0;background:transparent!important;-webkit-appearance:none;appearance:none;cursor:ew-resize;z-index:2;outline:none;box-shadow:none!important;transform:none!important;filter:none!important}
.sbar2 .hnd::after{content:'';position:absolute;left:50%;top:50%;width:14px;height:14px;margin:-7px 0 0 -7px;border-radius:50%;background:#fff;box-shadow:0 1px 4px rgba(0,0,0,.45);transition:transform .18s cubic-bezier(.3,1.4,.5,1)}
.sbar2 .hnd.on::after{transform:scale(1.35)}
.sbar2 .hnd:focus-visible::after{box-shadow:0 0 0 3px rgba(199,214,255,.6)}
.sticks{display:flex;justify-content:space-between;font-size:12px;color:rgba(255,255,255,.55);font-variant-numeric:tabular-nums;margin:2px 4px 0}
.slh{font-size:12px;color:rgba(255,255,255,.55);text-align:center;margin:10px 0 0;min-height:17px}
.qg{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px}
.qg .chip{justify-content:center;padding:10px 4px;font-weight:600}
.swk{position:relative;height:96px;display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:10px;align-items:end}
.swk i{display:block;border-radius:8px 8px 4px 4px;background:rgba(199,214,255,.5);min-height:4px}.swk i.now{background:#c7d6ff}
.swk .gl{position:absolute;left:0;right:0;border-top:1px dashed rgba(255,255,255,.35);height:0;border-radius:0;background:none;min-height:0}
.swl{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:10px;text-align:center;font-size:12px;color:rgba(255,255,255,.55);margin-top:6px}
/* goodnight */
#bed{position:fixed;inset:0;z-index:80;background:#07060a;color:#f6e7d8;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:24px 24px calc(30px + env(safe-area-inset-bottom,0px));overflow:hidden;-webkit-tap-highlight-color:transparent}
#bed .glow{position:absolute;left:50%;top:44%;width:150vmax;height:150vmax;margin:-75vmax 0 0 -75vmax;border-radius:50%;background:radial-gradient(closest-side,rgba(255,150,70,.34),rgba(255,110,60,.12) 45%,transparent 72%);animation:bpulse 7s ease-in-out infinite;pointer-events:none}
@keyframes bpulse{0%,100%{opacity:.45;transform:scale(.92)}50%{opacity:1;transform:scale(1.04)}}
#bed .bm{position:relative;margin-top:auto;display:flex;flex-direction:column;gap:10px;max-width:340px}
#bed .gn{font-family:Fraunces,Georgia,serif;font-style:italic;font-weight:700;font-size:40px;line-height:1.1;margin:0;font-variation-settings:'SOFT' 100,'WONK' 1}
#bed .gs{margin:0;font-size:16px;color:rgba(246,231,216,.7);transition:opacity 2s}
#bed .gt{margin:6px 0 0;font-size:13px;color:rgba(246,231,216,.45);font-variant-numeric:tabular-nums}
#bed .ba{position:relative;margin-top:auto;width:100%;max-width:360px;display:flex;flex-direction:column;align-items:center;gap:6px}
#bed .btn.big{width:100%;background:rgba(255,190,140,.14);border:1px solid rgba(255,190,140,.3);color:#f6e7d8}
#bed .glink{color:rgba(246,231,216,.5)}
#bed.dim .gs{opacity:.35}
@media (prefers-reduced-motion:reduce){#bed .glow{animation:none;opacity:.7}}
/* barcode */
#bcs{position:fixed;inset:0;z-index:70;background:#000;color:#fff;display:flex;flex-direction:column;-webkit-tap-highlight-color:transparent}
#bcs video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
#bcs .bcf{position:absolute;left:50%;top:40%;width:min(82vw,420px);height:min(34vw,180px);transform:translate(-50%,-50%);border-radius:18px;box-shadow:0 0 0 100vmax rgba(0,0,0,.5);border:2px solid rgba(255,255,255,.9)}
#bcs .bcf .ln{position:absolute;left:12px;right:12px;top:50%;height:2px;background:#ff5c5c;box-shadow:0 0 12px 2px rgba(255,92,92,.7);animation:bcl 1.8s ease-in-out infinite}
@keyframes bcl{0%,100%{transform:translateY(-34px)}50%{transform:translateY(34px)}}
#bcs .bct{position:relative;margin-top:calc(40vh + min(17vw,90px) + 22px);text-align:center;padding:0 24px;display:flex;flex-direction:column;gap:4px}
#bcs .bct b{font-size:18px}#bcs .bct span{font-size:14px;color:rgba(255,255,255,.75)}
#bcs .bca{position:relative;margin-top:auto;display:flex;flex-direction:column;gap:10px;padding:16px 16px calc(20px + env(safe-area-inset-bottom,0px))}
#bcs .bca .btn{margin:0;width:100%}
#bcs .bcp{position:relative;margin:auto 16px;padding:22px 18px;border-radius:24px;background:rgba(22,26,40,.96);border:1px solid var(--edge);display:flex;flex-direction:column;gap:10px;text-align:center}
#bcs .bcp h2{margin:0}#bcs .bcp p{margin:0;color:var(--dim);font-size:15px}
#bcs .bcp input{margin:0;text-align:center;font-size:20px;letter-spacing:.08em;font-variant-numeric:tabular-nums}
#bcs .bcp .btn{margin:0}
#bcs .bcp .cd{font-size:44px;font-weight:700;font-variant-numeric:tabular-nums;line-height:1.1}
#bcs.nocam{background:#080b13}
.sctiles{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin:0 0 14px}
.sctiles button{display:flex;flex-direction:column;align-items:flex-start;gap:4px;text-align:left;border-radius:20px;padding:14px;min-height:118px;font:inherit;cursor:pointer;margin:0;-webkit-tap-highlight-color:transparent}
.sctiles button svg{width:26px;height:26px;flex:none}
.sctiles button b{font-size:16px}.sctiles button small{font-size:12.5px;line-height:1.35;color:inherit;opacity:.72}
.sctiles .scanb{background:#fff;color:#14163a;border:0;width:auto;display:flex}
.sctiles .bcb{background:rgba(255,255,255,.12);color:#fff;border:1px solid var(--edge)}
.bcv{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;text-align:center;margin:10px 0}
.bcv div{display:flex;flex-direction:column;gap:2px;padding:10px 4px;border-radius:14px;background:rgba(255,255,255,.07)}
.bcv b{font-size:17px;font-variant-numeric:tabular-nums}.bcv span{font-size:12px;color:var(--dim)}
/* share */
.shimg{display:block;width:100%;max-width:300px;margin:6px auto 12px;border-radius:18px;box-shadow:0 14px 40px rgba(0,0,0,.45)}
.cday.cdrop{background:rgba(255,255,255,.22);outline:2px dashed rgba(255,255,255,.85);outline-offset:-2px}
`;document.head.appendChild(st)})();

/* ---------- shared bits ---------- */
const pad2=n=>String(n).padStart(2,'0');
const hm12=m=>{m=((m%1440)+1440)%1440;let h=Math.floor(m/60);const mm=m%60,ap=h>=12?'pm':'am';h=h%12||12;return h+(mm?':'+pad2(mm):'')+ap};
const hm12f=m=>{m=((m%1440)+1440)%1440;let h=Math.floor(m/60);const mm=m%60,ap=h>=12?'pm':'am';h=h%12||12;return h+':'+pad2(mm)+ap};
const toMin=t=>{const [h,m]=String(t||'0:0').split(':').map(Number);return(h||0)*60+(m||0)};
const durTxt=m=>Math.floor(m/60)+'h '+pad2(Math.round(m%60))+'m';
const WK7=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
const TICK='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.2 4.2L19 7"/></svg>';
Object.assign(WIS,{drop:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M12 3.5c3.2 4 6 7.2 6 10.5a6 6 0 0 1-12 0c0-3.3 2.8-6.5 6-10.5z"/></svg>',
 pill:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="3.5" y="8.5" width="17" height="7" rx="3.5" transform="rotate(-35 12 12)"/><path d="M9.6 8.6l4.8 6.8"/></svg>',
 bed:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/></svg>'});
Object.assign(NM,{water:'Water',supp:'Supplements',sleep:'Sleep'});
const lockOn=()=>document.documentElement.classList.add('lock');
const lockOff=()=>{if(!$('#sheet,#tour,#wn,#req,#lx2,#aw,#wr,#fs,#bed,#bcs'))document.documentElement.classList.remove('lock')};

/* ---------- full-screen pages for water, supplements and sleep ---------- */
let FS=null;
function fsOpen(k){FS=k;fsr();const o=$('#fs');if(o&&!MRM())o.animate([{opacity:0,transform:'translateY(18px)'},{opacity:1,transform:'none'}],{duration:340,easing:'cubic-bezier(.16,1,.3,1)'})}
function fsClose(){const o=$('#fs');FS=null;if(!o)return;const done=()=>{o.remove();lockOff();try{render()}catch(_){}};if(MRM())return done();o.style.pointerEvents='none';o.animate([{opacity:1},{opacity:0,transform:'translateY(10px)'}],{duration:200,easing:'cubic-bezier(.55,0,.9,.45)',fill:'forwards'}).onfinish=done}
function fsr(){if(!FS)return;let o=$('#fs');const fresh=!o;
 if(fresh){o=document.createElement('div');o.id='fs';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');document.body.appendChild(o);lockOn()}
 o.style.background=document.body.style.background||'';o.style.backgroundColor='#080b13';o.style.backgroundAttachment='fixed';
 const top=o.scrollTop,ae=document.activeElement,keep=ae&&o.contains(ae)&&ae.matches('input')?ae.dataset.k:null;
 const v={water:waterV,supp:suppV,sleep:sleepV,caf:cafV}[FS];o.setAttribute('aria-label',NM[FS]);
 o.innerHTML=`<div class="fsw"><div class="fsh"><button class="fsx" data-a="fsx">Close</button></div>${v()}</div>`;o.scrollTop=top;
 if(keep){const i=o.querySelector(`input[data-k="${keep}"]`);i&&i.focus()}
 btGo();if(FS==='sleep')sbarSync()}
addEventListener('keydown',e=>{if(e.key!=='Escape')return;if($('#bcs')){bcClose();return}if($('#sheet'))return;if(FS)fsClose()});

/* ---------- water ---------- */
const WAT=()=>{S.wat=S.wat||{};const w=S.wat;w.glass=w.glass||250;w.btl=w.btl||{n:'Bottle',ml:750};w.ev=w.ev||2;w.from=w.from||'09:00';w.to=w.to||'21:00';return w};
const isWorkDay=d=>{try{ensureSched();return!!(activePlan()&&S.sch&&S.sch[d]!=null)}catch(_){return false}};
const watBase=()=>S.setup&&S.setup.sex==='f'?1600:2000;
const watGoal=d=>WAT().goal||watBase()+(isWorkDay(d||today())?500:0);
let watOn=d=>+((S.water||{})[d||today()]||0);
const L1=ml=>(Math.round(ml/100)/10).toFixed(1);
function watLeft(){const g=watGoal(),ml=watOn(),rem=g-ml,b=WAT().btl.ml||750,bn=WAT().btl.n||'bottle';
 if(rem<=0)return'Goal reached. Nicely done.';if(rem<=Math.min(b,250)*1.2)return'Nearly there, just a glass to go.';
 const n=Math.round(rem/b*2)/2;return n<=1?`About one more ${esc(bn.toLowerCase())} to go.`:`About ${n%1?n.toFixed(1):n} more ${esc(bn.toLowerCase())}s to go.`}
// the bottle: an SVG whose water springs to its new level, tilts and settles like real water
const BP='M22 4h18v10c0 3 2 5 5 7 6 5 11 11 11 19v58c0 6-5 10-11 10H17c-6 0-11-4-11-10V40c0-8 5-14 11-19 3-2 5-4 5-7z';
function btl(id,w,h){return`<svg class="btl" data-b="${id}" viewBox="0 0 62 112" width="${w}" height="${h}" aria-hidden="true"><defs><clipPath id="bc${id}"><path d="${BP}"/></clipPath><linearGradient id="bg${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5b8dff"/><stop offset="1" stop-color="#1d3f9e"/></linearGradient></defs><g clip-path="url(#bc${id})"><rect width="62" height="112" fill="rgba(255,255,255,.07)"/><path class="bk" fill="rgba(91,141,255,.42)"/><path class="fr" fill="url(#bg${id})"/><path class="sf" fill="none" stroke="rgba(255,255,255,.7)" stroke-width="1.4"/><g class="bb"></g></g><path d="${BP}" fill="none" stroke="rgba(255,255,255,.55)" stroke-width="2"/><rect x="20" y="0" width="22" height="6" rx="2" fill="rgba(255,255,255,.55)"/></svg>`}
const BT={};let BTraf=0;
const btTarget=()=>108-Math.max(0,Math.min(1,watOn()/watGoal()))*94;
function btPaint(svg,b,t){const pts=(off,a)=>{let s='';for(let x=-2;x<=64;x+=4){const y=b.lv+(x-31)/31*b.tilt*2.2+Math.sin(x*.22+t*5+off)*b.amp*a+Math.sin(x*.5-t*3.4+off)*b.amp*.3*a;s+=(s?' L':'M')+x+' '+y.toFixed(2)}return s};
 const sf=pts(0,1);svg.querySelector('.sf').setAttribute('d',sf);svg.querySelector('.fr').setAttribute('d',sf+' V112 H-2Z');svg.querySelector('.bk').setAttribute('d',pts(1.7,.8)+' V112 H-2Z');
 svg.querySelector('.bb').innerHTML=b.bub.map(q=>`<circle cx="${q.x.toFixed(1)}" cy="${q.y.toFixed(1)}" r="${q.r.toFixed(1)}" fill="rgba(255,255,255,.55)"/>`).join('')}
function btLoop(now){BTraf=0;const t=now/1000,tg=btTarget(),rm=MRM();let more=false;
 document.querySelectorAll('svg.btl').forEach(svg=>{const id=svg.dataset.b,b=BT[id]||(BT[id]={lv:tg,v:0,tilt:0,tv:0,amp:.6,bub:[]});
  if(rm){b.lv=tg;b.v=b.tv=b.tilt=0;b.amp=.6;b.bub=[];btPaint(svg,b,0);return}
  b.v+=(tg-b.lv)*.09;b.v*=.84;b.lv+=b.v;b.tv+=(-b.tilt)*.12;b.tv*=.93;b.tilt+=b.tv;b.amp+=(.6-b.amp)*.03;
  b.bub=b.bub.filter(q=>{q.y-=q.s;q.x+=Math.sin(q.y*.3)*.15;return q.y>b.lv+1});btPaint(svg,b,t);
  const busy=Math.abs(b.v)>.01||Math.abs(tg-b.lv)>.05||Math.abs(b.tv)>.01||Math.abs(b.tilt)>.05||b.amp>.66||b.bub.length;
  // the big bottle keeps gently moving while you look at it; the widget settles and stops
  if(busy||svg.closest('#fs'))more=true});
 if(more&&!document.hidden)BTraf=requestAnimationFrame(btLoop)}
function btGo(){if(!BTraf)BTraf=requestAnimationFrame(btLoop)}
function btKick(dir){Object.values(BT).forEach(b=>{b.tv+=dir*2.4;b.amp=3.2;if(dir>0)for(let i=0;i<7;i++)b.bub.push({x:14+Math.random()*34,y:104-Math.random()*6,r:.8+Math.random()*1.6,s:.35+Math.random()*.5})});btGo()}
function watAdd(ml){S.water=S.water||{};const d=today(),g=watGoal(d),was=watOn(d);S.water[d]=Math.max(0,(+S.water[d]||0)+ml);save();btKick(ml>0?1:-1);try{navigator.vibrate&&navigator.vibrate(8)}catch(_){}
 const now=watOn(d);render();if(FS==='water')fsr();
 if(was<g&&now>=g){toast('Water goal reached. Nicely done.');try{remSync(true)}catch(_){}}
 else if(ml>0)toastUndo(`${ml>=1000?L1(ml)+' L':ml+' ml'} added.`,()=>{S.water[d]=Math.max(0,(+S.water[d]||0)-ml);btKick(-1);if(FS==='water')setTimeout(fsr,0)})}
function waterV(){const w=WAT(),g=watGoal(),ml=watOn(),auto=!w.goal,wk=isWorkDay(today()),P=npGet(),tdy=today()===realToday();
 const gl=[0,1500,2000,2500,3000];
 return`<h1>Water</h1>${tdy?'':`<p class="sub2">${esc(dLbl(today()))}</p>`}
 <div class="card wtop">${btl('f',120,217)}<div class="wnum">${L1(ml)}<span> of ${L1(g)} L</span></div><p class="sm">${watLeft()}</p>
 <div class="row2"><button class="btn on" data-a="wadd" data-i="${w.glass}">+ Glass</button><button class="btn" data-a="wadd" data-i="${w.btl.ml}">+ ${esc(w.btl.n)}</button></div>
 <div class="chips"><button class="chip" data-a="wadd" data-i="100">+100 ml</button><button class="chip" data-a="wadd" data-i="330">+330 ml</button><button class="chip" data-a="wadd" data-i="500">+500 ml</button>${ml?`<button class="chip" data-a="wadd" data-i="-${w.glass}">Take off a glass</button>`:''}</div></div>
 <div class="card fset"><h2>Your goal</h2><p class="sm" style="margin:0">${auto?`${L1(watBase())} L a day from drinks, based on EFSA guidance, plus 500 ml on workout days.${wk?' Today’s a workout day.':''}`:`${L1(w.goal)} L every day, set by you.`}</p>
 <div class="chips">${gl.map(v=>`<button class="chip ${(w.goal||0)===v?'on':''}" data-a="wgoal" data-i="${v}">${v?L1(v)+' L':'Automatic'}</button>`).join('')}</div></div>
 <div class="card fset"><h2>Your bottle</h2><p class="sm" style="margin:0">The one you carry most, so it’s one tap to add. A glass counts as ${w.glass} ml.</p>
 <div class="inl"><label>Name<input data-k="wbn" data-wb="n" value="${esc(w.btl.n)}" maxlength="20"></label><label>Size (ml)<input data-k="wbm" data-wb="ml" type="number" inputmode="numeric" value="${w.btl.ml}"></label></div></div>
 <div class="card fset"><div class="npr"><div><b>Reminders</b><small>Off unless you turn them on. They stop for the day once you hit your goal.</small></div><button class="tg ${P.water?'on':''}" data-a="wrem" role="switch" aria-checked="${!!P.water}" aria-label="Water reminders"></button></div>
 ${P.water?`<div class="chips">${[1,2,3].map(h=>`<button class="chip ${w.ev===h?'on':''}" data-a="wev" data-i="${h}">${h===1?'Every hour':`Every ${h} hours`}</button>`).join('')}</div><div class="inl"><label>From<input type="time" data-k="wf" data-wt="from" value="${w.from}"></label><label>Until<input type="time" data-k="wu" data-wt="to" value="${w.to}"></label></div>`:''}</div>`}

/* ---------- supplements ---------- */
const SUP=()=>{S.sup=S.sup||{};S.sup.t=S.sup.t||'08:00';S.sup.list=S.sup.list||[];return S.sup};
const supTime=x=>x.t||SUP().t;
let supDue=d=>SUP().list.filter(x=>!x.days||!x.days.length||x.days.includes(new Date(d+'T12:00').getDay())).sort((a,b)=>supTime(a)<supTime(b)?-1:1);
const supTaken=d=>((S.supl||{})[d]||[]);
const daysTxt=x=>!x.days||!x.days.length||x.days.length===7?'Every day':x.days.length===5&&[1,2,3,4,5].every(n=>x.days.includes(n))?'Weekdays':x.days.slice().sort((a,b)=>((a+6)%7)-((b+6)%7)).map(n=>WK7[n].slice(0,3)).join(', ');
function supToggle(id){S.supl=S.supl||{};const d=today(),l=S.supl[d]=supTaken(d).slice(),i=l.indexOf(id);if(i>=0)l.splice(i,1);else l.push(id);save();try{navigator.vibrate&&navigator.vibrate(8)}catch(_){}
 render();if(FS==='supp')fsr();const due=supDue(d);if(i<0&&due.length&&due.every(x=>S.supl[d].includes(x.id)))toast('All your supplements are done for today.')}
function suppV(){const sp=SUP(),d=today(),due=supDue(d),tk=supTaken(d),not=sp.list.filter(x=>!due.includes(x)),P=npGet();
 const row=(x,off)=>`<div class="sprow ${off?'off':''}">${off?'<span class="spck" aria-hidden="true"><i></i></span>':`<button class="spck ${tk.includes(x.id)?'on':''}" data-a="sptk" data-i="${x.id}" role="checkbox" aria-checked="${tk.includes(x.id)}" aria-label="${esc(x.n)} taken"><i>${TICK}</i></button>`}<button class="spn" data-a="sped" data-i="${x.id}"><b>${esc(x.n)}</b><small>${[x.dose,off?daysTxt(x):hm12(toMin(supTime(x)))+(x.t?'':''),].filter(Boolean).map(esc).join(' · ')}</small></button></div>`;
 return`<h1>Supplements</h1><p class="sub2">${due.length?`${today()===realToday()?'Today':esc(dLbl(d))}: ${due.filter(x=>tk.includes(x.id)).length} of ${due.length} taken`:'Keep track of what you take and when.'}</p>
 <div class="card">${due.length?due.map(x=>row(x)).join(''):`<p class="sm" style="margin:0">${sp.list.length?'Nothing due today.':'Nothing added yet. Add what you take, and tick it off each day.'}</p>`}
 ${not.length?`<p class="sm" style="margin:12px 0 0">Not today</p>${not.map(x=>row(x,1)).join('')}`:''}</div>
 <button class="btn big on" data-a="spadd" style="margin:0 0 14px">Add a supplement</button>
 <div class="card fset"><h2>Your usual time</h2><p class="sm" style="margin:0">Everything uses this time unless you give it its own.</p><input type="time" data-k="sut" data-sut="1" value="${sp.t}"></div>
 <div class="card fset"><div class="npr"><div><b>Reminders</b><small>A nudge at each time, only for the ones you haven’t ticked off.</small></div><button class="tg ${P.supp?'on':''}" data-a="sprem" role="switch" aria-checked="${!!P.supp}" aria-label="Supplement reminders"></button></div></div>`}
let SE=null;
function seSheet(){const x=SE.x,own=!!x.t,dd=x.days&&x.days.length?x.days:[];
 sheet(`<h2>${SE.id?'Edit supplement':'Add a supplement'}</h2>
 <button class="btn" data-a="bcgo" data-i="sup" style="width:100%;margin:0 0 10px">${ico('<path d="M4 6v12M7 6v12M10 6v12M14 6v12M16 6v12M20 6v12"/>')} Scan its barcode</button>
 <input placeholder="Name, like Magnesium" data-se="n" value="${esc(x.n||'')}" maxlength="40">
 <input placeholder="Dose, like 1 tablet" data-se="dose" value="${esc(x.dose||'')}" maxlength="30">
 <div class="npr"><div><b>Its own time</b><small>${own?'Taken at its own time':`Otherwise it uses your usual time, ${hm12(toMin(SUP().t))}`}</small></div><button class="tg ${own?'on':''}" data-a="seown" role="switch" aria-checked="${own}" aria-label="Its own time"></button></div>
 ${own?`<input type="time" data-se="t" value="${x.t}">`:''}
 <p class="sm" style="margin:10px 2px 6px">Which days?</p><div class="dchips"><button class="chip all ${dd.length?'':'on'}" data-a="seday" data-i="all">Every day</button>${[1,2,3,4,5,6,0].map(n=>`<button class="chip ${dd.includes(n)?'on':''}" data-a="seday" data-i="${n}" aria-label="${WK7[n]}">${WK7[n].slice(0,1)}</button>`).join('')}</div>
 <button class="btn big on" data-a="sesave" style="margin-top:14px">Save</button>${SE.id?'<button class="btn big dng" data-a="sedel">Delete</button>':''}<button class="btn big" data-a="shx">Cancel</button>`)}

/* ---------- sleep ---------- */
// a night is stored on the morning you wake, as minutes after 8pm the evening before (8pm to midday)
const SB=20*60,SM=960;
const SLP=()=>{S.slp=S.slp||{};S.slp.goal=S.slp.goal||480;if(S.slp.lead==null)S.slp.lead=30;return S.slp};
const slpKey=()=>{const r=realToday(),v=today();return v<r?v:r};
function slpLast(){const k=slpKey(),sl=S.sleep||{};return sl[k]?{k,n:sl[k]}:null}
let SBE=null; // the night being shown on the bar
function sbVals(){const L=slpLast();return L?{a:L.n.a,b:L.n.b,has:true}:{a:150,b:630,has:false}}
const gdTxt=len=>{const g=SLP().goal,df=g-len;return df>0?`${Math.floor(df/60)?Math.floor(df/60)+'h ':''}${df%60?df%60+'m ':''}under your ${g/60}h goal`:df===0?`Right on your ${g/60}h goal`:`${Math.floor(-df/60)?Math.floor(-df/60)+'h ':''}${-df%60?(-df%60)+'m ':''}over your ${g/60}h goal`};
function sleepV(){const sl=SLP(),L=slpLast(),v=sbVals(),q=L&&L.n.q,P=npGet(),k=slpKey();
 const wk=[];for(let i=6;i>=0;i--){const d=addDays(k,-i),n=(S.sleep||{})[d];wk.push({d,m:n?n.b-n.a:0})}
 const mx=Math.max(sl.goal+60,...wk.map(x=>x.m)),avg=wk.filter(x=>x.m).reduce((a,x,_,A)=>a+x.m/A.length,0);
 const ticks=[0,240,480,720,960].map(m=>`<span>${hm12(SB+m)}</span>`).join('');
 const bedT=sl.bed?toMin(sl.bed):null;
 const rem=sl.bed&&!BDE?`<div class="npr"><div><b>Bedtime ${hm12f(bedT)}</b><small>${sl.lead?`Reminder ${sl.lead} minutes before, at ${hm12f(bedT-sl.lead)}`:'Reminder at bedtime'}</small></div><button class="tg ${P.bed?'on':''}" data-a="bdtg" role="switch" aria-checked="${!!P.bed}" aria-label="Bedtime reminder"></button></div><button class="glink" data-a="bdset">Change time</button>`
  :BDE?`<h2>Bedtime reminder</h2><div class="inl"><label>Bedtime<input type="time" data-k="bdt" data-bd="t" value="${BDE.t}"></label></div><p class="sm" style="margin:0">Remind me</p><div class="chips">${[0,15,30,60].map(n=>`<button class="chip ${BDE.lead===n?'on':''}" data-a="bdlead" data-i="${n}">${n?n===60?'An hour before':n+' min before':'At bedtime'}</button>`).join('')}</div><div class="row2"><button class="btn on" data-a="bdsave">Save reminder</button><button class="btn" data-a="bdcan">Cancel</button></div>`
  :`<h2>Bedtime reminder</h2><p class="sm" style="margin:0">Get a nudge when it’s time to wind down. Nothing is sent until you set it up.</p><button class="btn" data-a="bdset" style="align-self:flex-start">Set up a reminder</button>`;
 return`<h1>Sleep</h1>
 <div class="card"><div class="slt"><span class="k">${k===realToday()?'Last night':'Night before '+esc(dLbl(k))}</span><b class="dur">${durTxt(v.b-v.a)}</b><span class="tm">${hm12f(SB+v.a)} to ${hm12f(SB+v.b)}</span><span class="gd">${v.has?gdTxt(v.b-v.a):'Not logged yet'}</span></div>
 <div class="sbar2" data-sbar><div class="trk"></div><div class="fil" data-h="m"></div><button class="hnd" data-h="a" aria-label="Bedtime"></button><button class="hnd" data-h="b" aria-label="Wake time"></button></div>
 <div class="sticks">${ticks}</div><p class="slh">${v.has?'Slide the bar to move your night, or drag an end.':'Drag the ends to log last night.'}</p></div>
 ${v.has?`<div class="card fset"><h2>How did you sleep?</h2><div class="qg">${['Rough','Okay','Good','Great'].map((t,i)=>`<button class="chip ${q===i+1?'on':''}" data-a="sq" data-i="${i+1}">${t}</button>`).join('')}</div></div>`:''}
 <div class="card"><div class="row" style="justify-content:space-between;align-items:baseline;margin:0 0 10px"><h2 style="margin:0">This week</h2><span class="sm">${avg?'Average '+durTxt(avg):''}</span></div>
 <div class="swk"><i class="gl" style="bottom:${(sl.goal/mx*96).toFixed(1)}px"></i>${wk.map((x,i)=>`<i class="${i===6?'now':''}" style="height:${(x.m/mx*96).toFixed(1)}px"></i>`).join('')}</div>
 <div class="swl">${wk.map(x=>`<span>${WK7[new Date(x.d+'T12:00').getDay()].slice(0,1)}</span>`).join('')}</div></div>
 <div class="card fset">${rem}</div>
 <div class="card fset"><h2>Your sleep goal</h2><div class="chips">${[420,450,480,510,540].map(m=>`<button class="chip ${sl.goal===m?'on':''}" data-a="sgoal" data-i="${m}">${m%60?Math.floor(m/60)+'½':m/60} hours</button>`).join('')}</div></div>
 <button class="btn big on" data-a="bedgo" style="margin:0">Going to bed</button>`}
let BDE=null;
// the bar: thin track, small round ends with big invisible touch areas, and text that never changes size
function sbarSync(a,b){const el=$('#fs [data-sbar]');if(!el)return;const v=sbVals();a=a??v.a;b=b??v.b;const P=m=>(m/SM*100).toFixed(3)+'%';
 el.querySelector('.fil').style.cssText=`left:${P(a)};width:calc(${P(b-a)})`;el.querySelector('[data-h=a]').style.left=P(a);el.querySelector('[data-h=b]').style.left=P(b);
 el.querySelector('[data-h=a]').setAttribute('aria-valuetext',hm12f(SB+a));el.querySelector('[data-h=b]').setAttribute('aria-valuetext',hm12f(SB+b))}
function sbarText(a,b,has){const o=$('#fs .slt');if(!o)return;o.querySelector('.dur').textContent=durTxt(b-a);o.querySelector('.tm').textContent=`${hm12f(SB+a)} to ${hm12f(SB+b)}`;o.querySelector('.gd').textContent=has?gdTxt(b-a):'Not logged yet'}
function sbarSave(a,b){S.sleep=S.sleep||{};const k=slpKey(),n=S.sleep[k]||{};S.sleep[k]={...n,a,b};save();try{render()}catch(_){}}
window.addEventListener('pointerdown',e=>{const h=e.target.closest('#fs [data-sbar] [data-h]');if(!h)return;e.preventDefault();e.stopPropagation();
 const bar=h.closest('[data-sbar]'),W=bar.getBoundingClientRect().width,kind=h.dataset.h,x0=e.clientX,v0=sbVals();let a=v0.a,b=v0.b,moved=false;
 const hh=kind==='m'?null:h;hh&&hh.classList.add('on');if(kind==='m')h.style.cursor='grabbing';
 const snap=v=>Math.round(v/5)*5;
 const mv=ev=>{const d=(ev.clientX-x0)/W*SM;let na=v0.a,nb=v0.b;
  if(kind==='m'){const len=v0.b-v0.a;na=Math.max(0,Math.min(SM-len,snap(v0.a+d)));nb=na+len}
  else if(kind==='a')na=Math.max(0,Math.min(v0.b-30,snap(v0.a+d)));else nb=Math.min(SM,Math.max(v0.a+30,snap(v0.b+d)));
  if(na!==a||nb!==b){a=na;b=nb;moved=true;sbarSync(a,b);sbarText(a,b,true);try{navigator.vibrate&&navigator.vibrate(2)}catch(_){}}};
 const up=()=>{removeEventListener('pointermove',mv);removeEventListener('pointerup',up);removeEventListener('pointercancel',up);hh&&hh.classList.remove('on');h.style.cursor='';
  if(moved){const had=v0.has;sbarSave(a,b);if(!had)fsr()}};
 addEventListener('pointermove',mv);addEventListener('pointerup',up);addEventListener('pointercancel',up)},true);
addEventListener('keydown',e=>{const h=e.target.closest&&e.target.closest('#fs [data-sbar] .hnd');if(!h||!/^Arrow(Left|Right)$/.test(e.key))return;e.preventDefault();const v=sbVals(),st=e.key==='ArrowLeft'?-5:5;let {a,b}=v;
 if(h.dataset.h==='a')a=Math.max(0,Math.min(b-30,a+st));else b=Math.min(SM,Math.max(a+30,b+st));sbarSave(a,b);sbarSync(a,b);sbarText(a,b,true)});

/* going to bed: goodnight, a slow warm glow while you sleep, then I'm awake */
function bedShow(){if($('#bed')||!SLP().on)return;const o=document.createElement('div');o.id='bed';o.setAttribute('role','dialog');o.setAttribute('aria-label','Goodnight');
 const since=new Date(SLP().on),h=new Date().getHours(),morn=h>=4&&h<14&&Date.now()-SLP().on>3*36e5,nm=esc(S.user||'');
 o.innerHTML=`<div class="glow"></div><div class="bm"><p class="gn">${morn?`Morning${nm?', '+nm:''}`:`Goodnight${nm?', '+nm:''}`}</p><p class="gs">${morn?'Tap I’m awake and Swell logs your night.':'Sleep well. Tap I’m awake when you get up.'}</p><p class="gt">In bed since ${hm12f(since.getHours()*60+since.getMinutes())}</p></div><div class="ba"><button class="btn big" data-a="bedwake">I’m awake</button><button class="glink" data-a="bedcan">Not going to sleep yet</button></div>`;
 document.body.appendChild(o);lockOn();setTimeout(()=>o.isConnected&&o.classList.add('dim'),9000);
 if(!MRM()){o.animate([{opacity:0},{opacity:1}],{duration:900,easing:'ease-out'});o.querySelectorAll('.bm>*').forEach((c,i)=>c.animate([{opacity:0,transform:'translateY(10px)'},{opacity:1,transform:'none'}],{duration:900,delay:300+i*220,easing:'cubic-bezier(.16,1,.3,1)',fill:'backwards'}))}}
function bedHide(){const o=$('#bed');if(!o)return;const done=()=>{o.remove();lockOff()};if(MRM())return done();o.style.pointerEvents='none';o.animate([{opacity:1},{opacity:0}],{duration:450,easing:'ease-in',fill:'forwards'}).onfinish=done}
function bedGo(){SLP().on=Date.now();save();if(FS)fsClose();setTimeout(bedShow,FS?220:0)}
function bedWake(){const sl=SLP(),st=sl.on,en=Date.now();sl.on=null;save();bedHide();if(!st)return;
 if(en-st<20*60e3){toast('Not logged, as that was under 20 minutes.');render();return}
 const wake=new Date(en),key=realToday(),base=new Date(addDays(key,-1)+'T00:00:00');base.setHours(20,0,0,0);
 let a=Math.round((st-base)/6e4),b=Math.round((en-base)/6e4);a=Math.max(0,Math.min(SM-30,a));b=Math.max(a+30,Math.min(SM,b));
 S.sleep=S.sleep||{};S.sleep[key]={...(S.sleep[key]||{}),a,b};save();render();
 setTimeout(()=>sheet(`<h2>Morning${S.user?', '+esc(S.user):''}</h2><p class="sm" style="margin:0 0 14px">You slept about ${durTxt(b-a)}, from ${hm12f(SB+a)} to ${hm12f(wake.getHours()*60+wake.getMinutes())}. If you lay awake for a while, adjust it on the Sleep screen.</p><p style="margin:0 0 8px;font-weight:600">How did you sleep?</p><div class="qg">${['Rough','Okay','Good','Great'].map((t,i)=>`<button class="chip" data-a="sqm" data-i="${i+1}">${t}</button>`).join('')}</div><button class="btn big" data-a="shx" style="margin-top:14px">Skip</button>`),MRM()?0:380)}
{const _r=render;render=function(){_r.apply(this,arguments);try{if(SLP().on&&Date.now()-SLP().on<20*36e5&&!$('#bed,#splash'))bedShow();else if(SLP().on&&Date.now()-SLP().on>=20*36e5){SLP().on=null;save()}}catch(_){}}}

/* ---------- widgets ---------- */
function newW(l){const id=l.id;
 if(id==='water'){const w=WAT(),ml=watOn(),g=watGoal();
  if(l.w===1&&l.h===1)return`${wlab('drop','Water')}<div class="wm"><b>${L1(ml)} L</b><span>of ${L1(g)} L</span></div><span class="wbt">${btl('w',30,54)}</span>`;
  if(l.h===1)return`<div class="wwat">${btl('w',38,69)}<div class="wtx">${wlab('drop','Water')}<b>${L1(ml)} <span>of ${L1(g)} L</span></b><span class="w1l">${watLeft()}</span></div><button class="btn on" data-a="wadd" data-i="${w.glass}">+ Glass</button></div>`;
  return`<div class="w22">${wlab('drop','Water')}${btl('w',66,119)}<b style="font-size:24px;font-variant-numeric:tabular-nums">${L1(ml)} <span style="font-size:14px;color:var(--dim)">of ${L1(g)} L</span></b><div class="row2"><button class="btn on" data-a="wadd" data-i="${w.glass}">+ Glass</button><button class="btn" data-a="wadd" data-i="${w.btl.ml}">+ Bottle</button></div></div>`}
 if(id==='supp'){const d=today(),due=supDue(d),tk=supTaken(d),n=due.filter(x=>tk.includes(x.id)).length,nx=due.find(x=>!tk.includes(x.id));
  if(!SUP().list.length)return wbuild(l,{ic:'pill',lab:'Supplements',title:'None yet',sub:l.w===1?'Tap to add yours.':'Add what you take and tick it off each day.'});
  const dots=`<span class="spd">${due.slice(0,8).map(x=>`<i class="${tk.includes(x.id)?'on':''}"></i>`).join('')}</span>`,sub=!due.length?'Nothing due today':nx?`${esc(nx.n)} at ${hm12(toMin(supTime(nx)))}`:'All done for today';
  if(l.w===2&&l.h===2)return`<div class="w22" style="justify-content:flex-start">${wlab('pill','Supplements')}<div class="wsl">${due.slice(0,4).map(x=>`<div class="sprow"><button class="spck ${tk.includes(x.id)?'on':''}" data-a="sptk" data-i="${x.id}" role="checkbox" aria-checked="${tk.includes(x.id)}" aria-label="${esc(x.n)} taken"><i>${TICK}</i></button><span class="spn" style="pointer-events:none"><b>${esc(x.n)}</b><small>${hm12(toMin(supTime(x)))}</small></span></div>`).join('')||'<p class="sm">Nothing due today.</p>'}</div></div>`;
  const ttl=due.length?`${n} of ${due.length} taken`:'All clear';
  if(l.w===1)return`${wlab('pill','Supplements')}<div class="wm">${dots}<b>${ttl}</b><span>${sub}</span></div>`;
  return`<div class="wcen">${wlab('pill','Supplements')}${dots}<b>${ttl}</b><span>${sub}</span></div>`}
 if(id==='sleep'){const sl=SLP(),L=slpLast(),eve=new Date().getHours()>=19||new Date().getHours()<3;
  if(sl.on){const s=new Date(sl.on);return wbuild(l,{ic:'bed',lab:'Sleep',title:'Sleeping',sub:'Since '+hm12f(s.getHours()*60+s.getMinutes()),btn:'<button class="btn on" data-a="bedwake">I’m awake</button>'})}
  const len=L?L.n.b-L.n.a:0,bar=L?`<div class="wsb"><i style="width:${Math.min(100,len/sl.goal*100).toFixed(0)}%"></i></div>`:'';
  if(l.w===1&&l.h===1)return`${wlab('bed','Sleep')}<div class="wm"><b>${L?durTxt(len):'Not logged'}</b><span>${L?'Last night · goal '+sl.goal/60+'h':'Tap to log last night'}</span>${bar}</div>`;
  return wbuild(l,{ic:'bed',lab:'Sleep',title:L?durTxt(len):'Not logged yet',sub:L?`Last night · ${gdTxt(len).replace(/^R/,'r')}`:'Tap to log last night, or use Going to bed tonight.',btn:eve?'<button class="btn on" data-a="bedgo">Going to bed</button>':''})}
 return null}
{const _wd=wd;wd=function(l){if(l&&(l.id==='water'||l.id==='supp'||l.id==='sleep'||l.id==='caf')){try{return newW(l)||''}catch(_){return''}}return _wd.apply(this,arguments)}}
// people who already use Swell get the new widgets added once, at the end; they can remove them like any other
{const _r=render;render=function(){if(S.user&&S.lay&&!S.v48lay){S.v48lay=1;[{id:'water',w:2,h:1},{id:'sleep',w:1,h:1},{id:'supp',w:1,h:1}].forEach(x=>{if(!S.lay.some(l=>l.id===x.id))S.lay.push(x)});save()}
 _r.apply(this,arguments);try{btGo()}catch(_){}}}
// tap a widget (not a button on it) to open its page
let WTD=0;window.addEventListener('pointerdown',e=>{if(e.target.closest('#app .grid .wd'))WTD=Date.now()},true);
document.addEventListener('click',e=>{const w=e.target.closest('#app .grid:not(.edit) .wd');if(!w||ED||e.target.closest('button,input,a')||e.target.closest('[data-a]')&&!e.target.closest('.mn,.hd'))return;if(Date.now()-WTD>450)return;const id=w.dataset.id;
 if(id==='water'||id==='supp'||id==='sleep'||id==='caf'){fsOpen(id);try{S.tips=S.tips||{};S.tips[id]=1;save()}catch(_){}}});

/* ---------- actions ---------- */
window.addEventListener('click',e=>{const el=e.target.closest('[data-a]');if(!el)return;const a=el.dataset.a,i=el.dataset.i;const stop=()=>{e.stopImmediatePropagation();e.preventDefault()};
 const H={
 fsx:()=>fsClose(),
 wadd:()=>watAdd(+i),
 wgoal:()=>{WAT().goal=+i||0;save();fsr();render();try{remSync(true)}catch(_){}},
 wrem:()=>{const P=npGet();P.water=!P.water;save();fsr();if(P.water&&pushState()!=='on')setTimeout(pushNeed,60);try{remSync(true)}catch(_){}},
 wev:()=>{WAT().ev=+i;save();fsr();try{remSync(true)}catch(_){}},
 sptk:()=>supToggle(i),
 sped:()=>{const x=SUP().list.find(y=>y.id===i);if(!x)return;SE={id:x.id,x:{...x,days:(x.days||[]).slice()}};seSheet()},
 spadd:()=>{SE={id:null,x:{n:'',dose:'',t:null,days:[]}};seSheet()},
 sprem:()=>{const P=npGet();P.supp=!P.supp;save();fsr();if(P.supp&&pushState()!=='on')setTimeout(pushNeed,60);try{remSync(true)}catch(_){}},
 seown:()=>{if(!SE)return;SE.x.t=SE.x.t?null:SUP().t;seSheet()},
 seday:()=>{if(!SE)return;if(i==='all')SE.x.days=[];else{const n=+i,d=SE.x.days||[],k=d.indexOf(n);if(k>=0)d.splice(k,1);else d.push(n);SE.x.days=d.length===7?[]:d}seSheet()},
 sesave:()=>{if(!SE)return;const x=SE.x;x.n=(x.n||'').trim();if(!x.n){toast('Give it a name first.');return}const L=SUP().list;
  if(SE.id){const k=L.findIndex(y=>y.id===SE.id);if(k>=0)L[k]={...L[k],...x}}else L.push({...x,id:'s'+Date.now().toString(36)});
  if(x.bc){S.bc=S.bc||{};S.bc[x.bc]={...(S.bc[x.bc]||{}),sup:1,sn:x.n,sd:x.dose||''}}
  const nm=x.n;SE=null;save();sheet(null);render();if(FS==='supp')fsr();try{remSync(true)}catch(_){}toast(`${nm} saved.`)},
 sedel:()=>{if(!SE||!SE.id)return;const L=SUP().list,k=L.findIndex(y=>y.id===SE.id),x=L[k];if(k<0)return;L.splice(k,1);SE=null;save();sheet(null);render();if(FS==='supp')fsr();toastUndo(`${x.n} deleted.`,()=>{SUP().list.splice(k,0,x);if(FS==='supp')setTimeout(fsr,0)})},
 sq:()=>{const k=slpKey();if(!(S.sleep||{})[k])return;S.sleep[k].q=+i;save();fsr();render()},
 sqm:()=>{const k=realToday();if((S.sleep||{})[k]){S.sleep[k].q=+i;save()}sheet(null);render();toast(['','Rough one. Go easy on yourself today.','Okay night logged.','Good night logged.','Great night logged. Make the most of it.'][+i])},
 sgoal:()=>{SLP().goal=+i;save();fsr();render()},
 bdset:()=>{const sl=SLP();BDE={t:sl.bed||'22:30',lead:sl.bed?sl.lead:30};fsr()},
 bdlead:()=>{if(BDE){BDE.lead=+i;fsr()}},
 bdcan:()=>{BDE=null;fsr()},
 bdsave:()=>{if(!BDE)return;const sl=SLP();sl.bed=BDE.t;sl.lead=BDE.lead;const P=npGet();P.bed=true;BDE=null;save();fsr();
  const at=toMin(sl.bed)-sl.lead;toast(`Bedtime reminder set for ${hm12f(at)}.`);if(pushState()!=='on')setTimeout(pushNeed,500);try{remSync(true)}catch(_){}},
 bdtg:()=>{const P=npGet();P.bed=!P.bed;save();fsr();if(P.bed&&pushState()!=='on')setTimeout(pushNeed,60);try{remSync(true)}catch(_){}},
 bedgo:()=>bedGo(),
 bedwake:()=>bedWake(),
 bedcan:()=>{SLP().on=null;save();bedHide();render()},
 wkend:()=>wkSheet(),
 wkset:()=>{const n=+i;S.wkEnd=n;wkSet();try{const t=new Date();S.lastW=iso(new Date(t.getFullYear(),t.getMonth(),t.getDate()-((t.getDay()+WKO)%7)))}catch(_){}save();sheet(null);render();try{remSync(true)}catch(_){}toast(`Your week now ends on ${WK7[n]}.`)},
 };
 if(H[a]){stop();H[a]()}},true);
document.addEventListener('input',e=>{const el=e.target;if(!el.dataset)return;
 if(el.dataset.se&&SE){SE.x[el.dataset.se]=el.value;return}
 if(el.dataset.bd&&BDE){BDE.t=el.value;return}});
document.addEventListener('change',e=>{const el=e.target;if(!el.dataset)return;
 if(el.dataset.wb){const w=WAT();if(el.dataset.wb==='n')w.btl.n=el.value.trim()||'Bottle';else{const v=Math.round(+el.value);if(v>=100&&v<=3000)w.btl.ml=v}save();render();fsr()}
 if(el.dataset.wt){WAT()[el.dataset.wt]=el.value||(el.dataset.wt==='from'?'09:00':'21:00');save();try{remSync(true)}catch(_){}}
 if(el.dataset.sut){SUP().t=el.value||'08:00';save();render();fsr();try{remSync(true)}catch(_){}}});

/* ---------- your week: choose the day it ends ---------- */
function wkSheet(){const e=S.wkEnd==null?0:+S.wkEnd;sheet(`<h2>Your week ends on</h2><p class="sm">Your week on Home, weekly check-ins and week celebrations all follow this.</p><div class="setl">${[0,1,2,3,4,5,6].map(n=>`<button data-a="wkset" data-i="${n}" aria-pressed="${n===e}"><span>${WK7[n]}${n===0?'<small>The usual</small>':''}</span>${n===e?`<span style="margin-left:auto;width:22px;height:22px">${TICK}</span>`:''}</button>`).join('')}</div><button class="btn big" data-a="shx" style="margin-top:10px">Cancel</button>`)}
{const _ss=settingsSheet;settingsSheet=function(){_ss.apply(this,arguments);const L=$('#sheet .setl');if(!L||L.querySelector('[data-a=wkend]'))return;const e=S.wkEnd==null?0:+S.wkEnd;
 const h=`<button data-a="wkend">${ico('<rect x="4" y="5" width="16" height="15" rx="3"/><path d="M4 10h16M9 3v4M15 3v4"/><path d="M15 14h2"/>')}<span>Week ends on<small>${WK7[e]}. Your week, check-ins and celebrations follow it.</small></span></button>
 <button data-a="impimg">${ico('<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M8 14l3-3 5 5"/><circle cx="9" cy="9" r="1.2"/>')}<span>Add from an image<small>A plan or meal a friend shared from Swell</small></span></button>`;
 const bk=L.querySelector('[data-a=bkup]');bk?bk.insertAdjacentHTML('beforebegin',h):L.insertAdjacentHTML('beforeend',h)}}
// weekly notification follows your week
{const n=NT.find(x=>x[0]==='week');if(n)n[2]=`${WK7[S.wkEnd==null?0:+S.wkEnd]} mornings, to log your weight and look back on the week.`}
{const _h=home;home=function(){return _h.apply(this,arguments).replace('Circle: diet. Square: workout. Hold and drag a workout onto another day to move it.','Each pill is that day’s workout, by name. Hold one and drag it to another day to move it. The dots below show food (circle) and training (square).')}}

/* ---------- reminders for water, supplements and bedtime ---------- */
NT.push(['water','Water','At the times you picked on the Water screen, until you hit your goal.',false],['supp','Supplements','At each supplement’s time, if you haven’t ticked it off.',false],['bed','Bedtime','Your bedtime reminder, set up on the Sleep screen.',false]);
{const _ns=notifSheet;notifSheet=function(){const all=NT.slice();if(!SLP().bed){const k=NT.findIndex(x=>x[0]==='bed');if(k>=0)NT.splice(k,1)}
 {const n=NT.find(x=>x[0]==='week');if(n)n[2]=`${WK7[S.wkEnd==null?0:+S.wkEnd]} mornings, to log your weight and look back on the week.`}
 try{_ns.apply(this,arguments)}finally{NT.splice(0,NT.length,...all)}}}
{const _rp=remPlan;remPlan=function(){const P=npGet(),t=realToday(),now=Date.now();let L=_rp.apply(this,arguments).filter(x=>x.t!=='week');
 for(let i=0;i<7;i++){const d=addDays(t,i),dow=new Date(d+'T12:00').getDay();
  if(P.week&&dow===(S.wkEnd==null?0:+S.wkEnd))L.push({k:'week|'+d,t:'week',at:at(d,'10:00')});
  if(P.water&&i<2&&!(i===0&&watOn(d)>=watGoal(d))){const w=WAT(),a=toMin(w.from),b=toMin(w.to);for(let m=a;m<=b;m+=w.ev*60)L.push({k:'water|'+d+'|'+m,t:'water',at:at(d,pad2(Math.floor(m/60))+':'+pad2(m%60))})}
  if(P.supp&&i<3){const tk=i===0?supTaken(d):[],by={};supDue(d).filter(x=>!tk.includes(x.id)).forEach(x=>{(by[supTime(x)]=by[supTime(x)]||[]).push(x.n)});Object.entries(by).forEach(([tm,ns])=>L.push({k:'supp|'+d+'|'+tm+'|'+ns.join(','),t:'supp',at:at(d,tm),p:{n:ns.slice(0,3).join(', ')}}))}
  if(P.bed&&SLP().bed){const m=toMin(SLP().bed)-SLP().lead;L.push({k:'bed|'+d+'|'+m,t:'bed',at:at(d,pad2(Math.floor(((m+1440)%1440)/60))+':'+pad2(((m%60)+60)%60)),p:{n:hm12f(toMin(SLP().bed))}})}}
 return L.filter(x=>x.at.getTime()>now+60e3).sort((a,b)=>a.at-b.at).slice(0,40)}}
{const _rs=remSig;remSig=function(){const d=realToday();return _rs.apply(this,arguments)+JSON.stringify([S.wat||0,S.sup||0,(S.slp||{}).bed||'',(S.slp||{}).lead,S.wkEnd,watOn(d)>=watGoal(d),supTaken(d)])}}

/* ---------- barcode: scan, look up on Open Food Facts, add ---------- */
/* EAN-13, UPC-A and EAN-8 reader: scans rows of a greyscale image and decodes bar widths. No library, works offline */
const BCD=(()=>{
 const L=['3211','2221','2122','1411','1132','1231','1114','1312','1213','3112'].map(s=>[...s].map(Number));
 const G=L.map(p=>[...p].reverse());
 const PAR=['LLLLLL','LLGLGG','LLGGLG','LLGGGL','LGLLGG','LGGLLG','LGGGLL','LGLGLG','LGLGGL','LGGLGL'];
 // blur widens bars and thins spaces by the same amount, so compare edge-to-edge distances (bar plus space), which blur leaves alone.
 // Bar widths only settle the two pairs those distances can't tell apart (1 and 7, 2 and 8)
 const dg=(r,tabs)=>{const s=r[0]+r[1]+r[2]+r[3];if(!s)return null;const n=r.map(v=>v*7/s),e1=n[0]+n[1],e2=n[1]+n[2];let best=9,b2=9,hit=null,he=9;
  for(const [tab,kind] of tabs)for(let d=0;d<10;d++){const p=tab[d],ee=Math.abs(e1-p[0]-p[1])+Math.abs(e2-p[1]-p[2]),raw=Math.abs(n[0]-p[0])+Math.abs(n[1]-p[1])+Math.abs(n[2]-p[2])+Math.abs(n[3]-p[3]),sc=ee+raw*.3;
   if(sc<best){b2=best;best=sc;hit=[d,kind];he=ee}else if(sc<b2)b2=sc}
  return he<1.1&&b2-best>.12?hit:null};
 const guard=(w,m)=>w.every(v=>v>m*.4&&v<m*1.9);
 const ck13=s=>{let t=0;for(let i=0;i<12;i++)t+=(+s[i])*(i%2?3:1);return(10-t%10)%10===+s[12]};
 const ck8=s=>{let t=0;for(let i=0;i<7;i++)t+=(+s[i])*(i%2?1:3);return(10-t%10)%10===+s[7]};
 function try13(R,i){const seg=R.slice(i,i+59);if(seg.length<59)return null;const tot=seg.reduce((a,b)=>a+b,0),m=tot/95;
  if(!guard(seg.slice(0,3),m)||!guard(seg.slice(27,32),m)||!guard(seg.slice(56,59),m))return null;
  // quiet zone before the start: the space in front must be clearly wider than a bar
  if(i>1&&R[i-1]<m*3||i+59<R.length-1&&R[i+59]<m*3)return null;
  let par='',left='',right='';
  for(let k=0;k<6;k++){const h=dg(seg.slice(3+k*4,7+k*4),[[L,'L'],[G,'G']]);if(!h)return null;left+=h[0];par+=h[1]}
  for(let k=0;k<6;k++){const h=dg(seg.slice(32+k*4,36+k*4),[[L,'R']]);if(!h)return null;right+=h[0]}
  const f=PAR.indexOf(par);if(f<0)return null;const s=f+left+right;return ck13(s)?s:null}
 function try8(R,i){const seg=R.slice(i,i+43);if(seg.length<43)return null;const tot=seg.reduce((a,b)=>a+b,0),m=tot/67;
  if(!guard(seg.slice(0,3),m)||!guard(seg.slice(19,24),m)||!guard(seg.slice(40,43),m))return null;
  // EAN-8 is short enough to turn up inside other barcodes, so it needs clear space on both sides
  if(i>1&&R[i-1]<m*5||i+43<R.length-1&&R[i+43]<m*5)return null;let s='';
  for(let k=0;k<4;k++){const h=dg(seg.slice(3+k*4,7+k*4),[[L,'L']]);if(!h)return null;s+=h[0]}
  for(let k=0;k<4;k++){const h=dg(seg.slice(24+k*4,28+k*4),[[L,'R']]);if(!h)return null;s+=h[0]}
  return ck8(s)?s:null}
 // runs of dark and light along one row. Returns widths, starting with the first dark run
 function runs(row,thr){const R=[];let cur=row[0]<thr[0],n=0,first=null;
  for(let x=0;x<row.length;x++){const d=row[x]<thr[x];if(d===cur)n++;else{if(first===null)first=cur;R.push(n);cur=d;n=1}}R.push(n);if(first===null)first=cur;
  // make index 0 a light run so dark runs sit at odd indexes
  if(first)R.unshift(0);return R}
 // edges from alternating peaks and troughs, each placed (to a fraction of a pixel) where the signal crosses halfway between them.
 // This copes with blur and uneven light far better than a fixed threshold
 function edgeRuns(row,lo,hi){const n=row.length,h=(hi-lo)*.1,ex=[];let dir=0,ev=0,ex0=0,mn=row[0],mnx=0,mx=row[0],mxx=0;
  for(let x=1;x<n;x++){const v=row[x];
   if(dir===0){if(v<mn){mn=v;mnx=x}if(v>mx){mx=v;mxx=x}if(mx-mn>h){if(mxx>mnx){ex.push([mnx,mn,0]);dir=1;ev=mx;ex0=mxx}else{ex.push([mxx,mx,1]);dir=-1;ev=mn;ex0=mnx}}}
   else if(dir===1){if(v>ev){ev=v;ex0=x}else if(ev-v>h){ex.push([ex0,ev,1]);dir=-1;ev=v;ex0=x}}
   else{if(v<ev){ev=v;ex0=x}else if(v-ev>h){ex.push([ex0,ev,0]);dir=1;ev=v;ex0=x}}}
  if(dir!==0)ex.push([ex0,ev,dir===1?1:0]);
  if(ex.length<20)return null;const E=[];
  for(let k=0;k<ex.length-1;k++){const [x1,v1]=ex[k],[x2,v2]=ex[k+1],m=(v1+v2)/2;let p=(x1+x2)/2;for(let x=x1;x<x2;x++){const a=row[x],b=row[x+1];if((a-m)*(b-m)<=0&&a!==b){p=x+(a-m)/(a-b);break}}E.push(p)}
  const R=[];for(let k=0;k<E.length-1;k++)R.push(E[k+1]-E[k]);
  // index 0 must be a light run; run k holds extreme k+1
  if(ex[1][2]===0)R.unshift(E[0]);
  return R}
 function row1(row){const n=row.length;if(n<60)return null;let lo=255,hi=0;for(const v of row){if(v<lo)lo=v;if(v>hi)hi=v}if(hi-lo<40)return null;
  const tries=[];const er=edgeRuns(row,lo,hi);if(er)tries.push(er);
  const w=Math.max(16,n>>3),thr=new Float32Array(n);
  for(let x=0;x<n;x++){let a=255,b=0;const s=Math.max(0,x-w),e=Math.min(n,x+w);for(let k=s;k<e;k+=2){const v=row[k];if(v<a)a=v;if(v>b)b=v}thr[x]=b-a<(hi-lo)*.3?(lo+hi)/2:(a+b)/2}
  tries.push(runs(row,thr));
  for(const f of [try13,try8])for(const R of tries)for(const RR of [R,[0,...R.slice().reverse()]])for(let i=1;i<RR.length;i+=2){const s=f(RR,i);if(s)return s}
  return null}
 // greyscale ImageData-like {data,width,height}: scan rows across the middle band
 function scan(img,rows=24,band=.6){const {data,width:W,height:H}=img,y0=H*(1-band)/2,out={};
  for(let r=0;r<rows;r++){const y=Math.round(y0+(H*band)*(r+.5)/rows),row=new Uint8ClampedArray(W);
   const ya=Math.max(0,y-3),yb=Math.min(H-1,y+3),k=yb-ya+1;
   // bars run up and down, so averaging a few rows cuts noise without blurring them
   for(let x=0;x<W;x++){let t=0;for(let yy=ya;yy<=yb;yy++){const i=(yy*W+x)*4;t+=data[i]*299+data[i+1]*587+data[i+2]*114}row[x]=t/(1000*k)}
   // light smoothing to tame sensor noise without merging thin bars
   for(let x=1;x<W-1;x++)row[x]=(row[x-1]+2*row[x]+row[x+1])>>2;
   const s=row1(row);if(s){out[s]=(out[s]||0)+1}}
  let best=null,c=0;for(const k in out)if(out[k]>c){c=out[k];best=k}return best?{code:best,hits:c}:null}
 return {scan,row1,edgeRuns}})();
let BC=null; // {mode:'food'|'sup', st, stream, timer}
const BCMAX=15;
function bcOpen(mode){BC={mode,st:'cam',last:null};let o=$('#bcs');if(o)o.remove();o=document.createElement('div');o.id='bcs';o.setAttribute('role','dialog');o.setAttribute('aria-label','Scan a barcode');document.body.appendChild(o);lockOn();bcRender();bcCam()}
function bcRender(x){const o=$('#bcs');if(!o||!BC)return;const st=BC.st;o.classList.toggle('nocam',st!=='cam');
 const vid=o.querySelector('video');
 const panel={
  cam:()=>`<div class="bcf"><i class="ln"></i></div><div class="bct"><b>Point at the barcode</b><span>Hold it flat inside the box. It reads on its own.</span></div><div class="bca"><button class="btn" data-a="bctype">Type the number</button><button class="btn" data-a="bcx">Close</button></div>`,
  nocam:()=>`<div class="bcp"><h2>Camera’s not available</h2><p>Take a photo of the barcode instead, or type the number under it.</p><button class="btn on" data-a="bcphoto">Take a photo</button><button class="btn" data-a="bctype">Type the number</button><button class="glink" data-a="bcx" style="align-self:center">Close</button></div>`,
  type:()=>`<div class="bcp"><h2>Type the barcode</h2><p>The numbers under the lines, usually 13 of them.</p><input inputmode="numeric" pattern="[0-9]*" maxlength="14" data-bcn placeholder="5000159459228" value="${esc(BC.typed||'')}" autocomplete="off"><button class="btn on" data-a="bclook">Look it up</button>${PREVIEW?'<p class="sm">Preview: try 5000159459228.</p>':''}<button class="glink" data-a="bcx" style="align-self:center">Close</button></div>`,
  look:()=>`<div class="bcp"><h2>Looking it up</h2><p>${esc(BC.code)}</p></div>`,
  wait:()=>`<div class="bcp"><h2>Give it a minute</h2><p>Swell has looked up lots of barcodes in the last minute, so it’s taking a short breather. It’ll try again on its own.</p><div class="cd" data-cd>${BC.wait||60}</div><p>seconds</p>${BC.mode==='food'?'<button class="btn" data-a="bclabel">Scan the label instead</button>':''}<button class="glink" data-a="bcx" style="align-self:center">Close</button></div>`,
  off:()=>`<div class="bcp"><h2>No signal right now</h2><p>Looking up a barcode needs the internet. ${BC.mode==='food'?'Scan label works offline, and ':''}Swell remembers barcodes you’ve scanned before.</p>${BC.mode==='food'?'<button class="btn on" data-a="bclabel">Scan the label instead</button>':''}<button class="btn" data-a="bclook">Try again</button><button class="glink" data-a="bcx" style="align-self:center">Close</button></div>`,
  nf:()=>BC.mode==='sup'?`<div class="bcp"><h2>Not found</h2><p>This one isn’t on Open Food Facts yet. Type its name and Swell will remember this barcode for next time.</p><button class="btn on" data-a="bcx">Type it in</button></div>`
   :`<div class="bcp"><h2>Not found</h2><p>Barcode ${esc(BC.code)} isn’t on Open Food Facts yet. Scan the nutrition label instead and Swell reads it for you.</p><button class="btn on" data-a="bclabel">Scan the label instead</button><a class="btn" href="https://world.openfoodfacts.org/cgi/product.pl?code=${encodeURIComponent(BC.code)}" target="_blank" rel="noopener" style="text-align:center;text-decoration:none">Add it to Open Food Facts</a><button class="glink" data-a="bcx" style="align-self:center">Close</button></div>`}[st]();
 o.innerHTML=(st==='cam'?'<video playsinline muted autoplay></video>':'')+panel;
 if(st==='cam'&&vid&&BC.stream){const v=o.querySelector('video');v.srcObject=BC.stream;v.play().catch(()=>{})}
 if(st==='type'){const i=o.querySelector('[data-bcn]');setTimeout(()=>i&&i.focus(),60)}}
function bcStop(){if(!BC)return;clearTimeout(BC.timer);clearInterval(BC.cdT);if(BC.stream){BC.stream.getTracks().forEach(t=>t.stop());BC.stream=null}}
function bcClose(){bcStop();BC=null;const o=$('#bcs');if(o){o.remove()}lockOff()}
async function bcCam(){if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia){BC.st='nocam';bcRender();return}
 try{const s=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'},width:{ideal:1920},height:{ideal:1080}},audio:false});if(!BC){s.getTracks().forEach(t=>t.stop());return}BC.stream=s;bcRender();
  let det=null;try{if('BarcodeDetector' in window){const f=await BarcodeDetector.getSupportedFormats();if(f.includes('ean_13'))det=new BarcodeDetector({formats:['ean_13','ean_8','upc_a','upc_e'].filter(x=>f.includes(x))})}}catch(_){}
  const cv=document.createElement('canvas'),cx=cv.getContext('2d',{willReadFrequently:true});
  const tick=async()=>{if(!BC||BC.st!=='cam')return;const v=$('#bcs video');if(v&&v.videoWidth){let code=null;
    try{if(det){const r=await det.detect(v);if(r&&r[0])code=r[0].rawValue}else{
     // read the middle of the frame, where the box is, at full resolution
     const W=v.videoWidth,Hh=v.videoHeight,cw=Math.round(W*.86),ch=Math.round(Hh*.36);cv.width=Math.min(cw,1280);cv.height=Math.round(ch*cv.width/cw);
     cx.drawImage(v,(W-cw)/2,Hh*.4-ch/2,cw,ch,0,0,cv.width,cv.height);const r=BCD.scan(cx.getImageData(0,0,cv.width,cv.height),14,.9);
     if(r&&(r.hits>=2||BC.last===r.code))code=r.code;BC.last=r?r.code:null}}catch(_){}
    if(code&&BC){try{navigator.vibrate&&navigator.vibrate(30)}catch(_){}bcStop();bcLook(code);return}}
   BC.timer=setTimeout(tick,det?160:110)};tick()}
 catch(_){if(BC){BC.st='nocam';bcRender()}}}
function bcPhoto(){let i=$('#bcfi');if(!i){i=document.createElement('input');i.type='file';i.accept='image/*';i.capture='environment';i.id='bcfi';i.style.cssText='position:fixed;left:-9999px;top:0;opacity:0';document.body.appendChild(i)}i.value='';i.click()}
document.addEventListener('change',e=>{if(e.target.id!=='bcfi'||!e.target.files[0]||!BC)return;const im=new Image(),u=URL.createObjectURL(e.target.files[0]);im.onload=async()=>{URL.revokeObjectURL(u);let code=null;
 try{if('BarcodeDetector' in window){const r=await new BarcodeDetector().detect(im);if(r&&r[0])code=r[0].rawValue}}catch(_){}
 if(!code){const cv=document.createElement('canvas'),cx=cv.getContext('2d',{willReadFrequently:true});
  for(const rot of [0,90]){const s=Math.min(1,1400/Math.max(im.width,im.height)),w=Math.round(im.width*s),h=Math.round(im.height*s);cv.width=rot?h:w;cv.height=rot?w:h;cx.save();if(rot){cx.translate(h,0);cx.rotate(Math.PI/2)}cx.drawImage(im,0,0,w,h);cx.restore();
   const r=BCD.scan(cx.getImageData(0,0,cv.width,cv.height),40,.9);if(r){code=r.code;break}}}
 if(code)bcLook(code);else toast('Swell couldn’t find a barcode in that photo. Try again closer, or type the number.')};im.src=u});
function bcProd(j){const p=j.product||{},n=p.nutriments||{},num=v=>v==null||v===''||isNaN(+v)?null:+v;
 const k100=num(n['energy-kcal_100g'])??(num(n.energy_100g)!=null?SWL.units.kjToKcal(num(n.energy_100g)):null),ks=num(n['energy-kcal_serving'])??(num(n.energy_serving)!=null?SWL.units.kjToKcal(num(n.energy_serving)):null);
 return{n:(p.product_name_en||p.product_name||'').trim()||'Unnamed product',b:(p.brands||'').split(',')[0].trim(),k100,p100:num(n.proteins_100g),f100:num(n.fat_100g),c100:num(n.carbohydrates_100g),
  ks,ps:num(n.proteins_serving),fs:num(n.fat_serving),cs:num(n.carbohydrates_serving),sg:num(p.serving_quantity),ss:(p.serving_size||'').slice(0,30),at:Date.now()}}
async function bcLook(code){if(!BC)return;code=String(code||'').replace(/\D/g,'');if(code.length===12)code='0'+code;BC.code=code;
 if(!/^\d{8}$|^\d{13}$|^\d{14}$/.test(code)){toast('That doesn’t look like a full barcode. Check the number and try again.');BC.st='type';bcRender();return}
 S.bc=S.bc||{};const hit=S.bc[code];
 if(hit&&(BC.mode==='sup'?hit.sup||hit.n:hit.n)){bcDone(hit);return}
 const q=(S.bcq||[]).filter(t=>Date.now()-t<60e3);S.bcq=q;
 if(q.length>=BCMAX){BC.st='wait';BC.wait=Math.max(1,Math.ceil((q[0]+60e3-Date.now())/1000));bcRender();clearInterval(BC.cdT);BC.cdT=setInterval(()=>{if(!BC)return;BC.wait--;const c=$('#bcs [data-cd]');if(c)c.textContent=Math.max(0,BC.wait);if(BC.wait<=0){clearInterval(BC.cdT);bcLook(code)}},1000);return}
 if(navigator.onLine===false&&!PREVIEW){BC.st='off';bcRender();return}
 BC.st='look';bcRender();q.push(Date.now());S.bcq=q;save();
 const ac=new AbortController(),to=setTimeout(()=>ac.abort(),9000);let prod=null,found=null;
 try{const r=await fetch(`https://world.openfoodfacts.org/api/v2/product/${code}.json?fields=product_name,product_name_en,brands,nutriments,serving_size,serving_quantity,categories_tags,quantity,product_quantity,product_quantity_unit,additives_tags`,{signal:ac.signal,headers:{Accept:'application/json'}});
  if(r.status===429){q.push(...Array(BCMAX).fill(Date.now()));S.bcq=q;save();clearTimeout(to);return bcLook(code)}
  const j=await r.json();found=j&&j.status===1;if(found)prod=bcProd(j)}catch(_){found=null}clearTimeout(to);if(!BC)return;
 // the preview can't always reach the internet, so it uses a sample product for the demo barcode
 if(found==null&&PREVIEW&&code==='5000159459228'){found=true;prod={n:'Greek style yoghurt',b:'Sample product (preview)',k100:97,p100:5.7,f100:6.7,c100:3.6,sg:150,ss:'150 g pot',at:Date.now()}}
 if(found==null){BC.st='off';bcRender();return}
 if(!found){BC.st='nf';bcRender();if(BC.mode==='sup'&&SE)SE.x.bc=code;return}
 const keys=Object.keys(S.bc);if(keys.length>150)keys.sort((a,b)=>(S.bc[a].at||0)-(S.bc[b].at||0)).slice(0,keys.length-150).forEach(k=>delete S.bc[k]);
 S.bc[code]={...(S.bc[code]||{}),...prod};save();bcDone(S.bc[code])}
let BPD=null;
function bcDone(p){const mode=BC&&BC.mode,code=BC&&BC.code;bcClose();
 if(mode==='sup'){if(!SE)SE={id:null,x:{n:'',dose:'',t:null,days:[]}};SE.x.n=p.sn||[p.b,p.n].filter(Boolean).join(' ').slice(0,40);SE.x.dose=p.sd||p.ss||SE.x.dose||'';SE.x.bc=code;seSheet();toast('Found it. Check the name and dose.');return}
 const has100=p.k100!=null,hasS=p.ks!=null;BPD={p,code,g:p.sg&&(has100||hasS)?p.sg:100,srv:!!(p.sg&&(hasS||has100))};if(!has100&&!hasS){toast('Found it, but it has no nutrition values. Scan the label instead.');return}bpSheet()}
function bpVals(){const {p,g,srv}=BPD;const f=(v100,vs)=>v100!=null?v100*g/100:vs!=null&&p.sg?vs*g/p.sg:vs!=null&&srv?vs:0;return{k:Math.round(f(p.k100,p.ks)),p:Math.round(f(p.p100,p.ps)*10)/10,f:Math.round(f(p.f100,p.fs)*10)/10,c:Math.round(f(p.c100,p.cs)*10)/10}}
function bpSheet(){const {p,g}=BPD,v=bpVals(),only=p.k100==null;
 sheet(`<h2>${esc(p.n)}</h2><p class="sm" style="margin:-2px 0 10px">${p.b?esc(p.b)+' · ':''}Values from Open Food Facts</p>
 <div class="chips">${p.sg?`<button class="chip ${g===p.sg?'on':''}" data-a="bpg" data-i="${p.sg}">1 serving${p.ss?` (${esc(p.ss)})`:` (${p.sg} g)`}</button>`:''}${only?'':`<button class="chip ${g===100&&p.sg!==100?'on':''}" data-a="bpg" data-i="100">100 g</button>`}</div>
 ${only?'':`<label class="sm" style="display:block;margin-top:8px">How much did you have? (g)<input type="number" inputmode="decimal" data-bpg value="${g}"></label>`}
 <div class="bcv"><div><b data-v="k">${v.k}</b><span>kcal</span></div><div><b data-v="p">${v.p}g</b><span>protein</span></div><div><b data-v="f">${v.f}g</b><span>fat</span></div><div><b data-v="c">${v.c}g</b><span>carbs</span></div></div>
 <button class="btn big on" data-a="bpadd">Add to ${today()===realToday()?'today':esc(dLbl(today()))}</button><button class="btn big" data-a="shx">Cancel</button>`)}
const bpUpd=()=>{const v=bpVals();['k','p','f','c'].forEach(k=>{const b=$(`#sheet [data-v=${k}]`);if(b)b.textContent=v[k]+(k==='k'?'':'g')})};
document.addEventListener('input',e=>{if(e.target.hasAttribute&&e.target.hasAttribute('data-bpg')&&BPD){BPD.g=Math.max(0,+e.target.value||0);bpUpd()}
 if(e.target.hasAttribute&&e.target.hasAttribute('data-bcn')&&BC)BC.typed=e.target.value.replace(/\D/g,'')});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.hasAttribute&&e.target.hasAttribute('data-bcn')&&BC){e.preventDefault();bcLook(BC.typed)}});
window.addEventListener('click',e=>{const el=e.target.closest('[data-a]');if(!el)return;const a=el.dataset.a;const H={
 bcgo:()=>bcOpen(el.dataset.i==='sup'?'sup':'food'),
 bcx:()=>{const sup=BC&&BC.mode==='sup';bcClose();if(sup&&SE)seSheet()},
 bctype:()=>{if(!BC)return;bcStop();BC.st='type';bcRender()},
 bclook:()=>{if(!BC)return;bcLook(BC.typed||BC.code)},
 bcphoto:()=>bcPhoto(),
 bclabel:()=>{bcClose();if(tab!=='diet'){tab='diet';render()}const f=$('#fi');f&&f.click()},
 bpg:()=>{if(!BPD)return;BPD.g=+el.dataset.i;bpSheet()},
 bpadd:()=>{if(!BPD)return;const v=bpVals(),t=today(),nm=BPD.p.n.slice(0,40);let msg=null;if(typeof bpHook==='function'){try{msg=bpHook(v,nm,t)}catch(_){msg=null}}if(msg==null){S.meals=S.meals||{};(S.meals[t]=S.meals[t]||[]).push({n:nm,...v});addTot(v,1)}BPD=null;sheet(null);save();render();try{evalDay()}catch(_){}toast(msg||`${nm} added to ${dLbl(t)}.`)}};
 if(H[a]){e.stopImmediatePropagation();e.preventDefault();H[a]()}},true);
// Diet: Scan label first, Scan barcode beside it
{const _d=diet;diet=function(){return _d.apply(this,arguments).replace('<button class="btn big scanb" data-a="scan">Scan label</button>',`<div class="sctiles"><button class="scanb" data-a="scan">${ico('<rect x="5" y="3" width="14" height="18" rx="3"/><path d="M8.5 8h7M8.5 12h7M8.5 16h4"/>')}<b>Scan label</b><small>Reads the nutrition table on your phone. Works offline.</small></button><button class="bcb" data-a="bcgo">${ico('<path d="M4 6v12M7 6v12M10.5 6v12M14 6v12M16.5 6v12M20 6v12"/>')}<b>Scan barcode</b><small>Quickest. Needs a signal to look it up.</small></button></div>`)}}
{const s=FULLTOUR.find(x=>/^Scan (a )?label$/.test(x.h));if(s){s.q='.sctiles';s.h='Scan label or barcode';s.p='Scan label reads the nutrition table on your phone, even offline. Scan barcode is quicker for packaged food when you have a signal.'}
 const e2=ESS.find(x=>/^Scan (a )?label$/.test(x.h));if(e2){e2.q='.sctiles';e2.h='Scan label or barcode';e2.p=s?s.p:e2.p}
 const w=FULLTOUR.findIndex(x=>x.h==='Widgets');if(w>=0)FULLTOUR.splice(w+1,0,{t:'home',q:'.wd[data-id=water]',h:'Water, sleep and supplements',p:'Tap any of these widgets to open it. Add water in one tap, tick off supplements, and tap Going to bed at night so Swell can log your sleep.'})}

/* ---------- plan days as tidy tiles ---------- */
(function(){const st=document.createElement('style');st.textContent=`
.pdl{display:flex;flex-direction:column;gap:6px;margin-top:10px}
.pdr{display:flex;align-items:center;gap:10px;padding:9px 12px 9px 9px;border-radius:16px;background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.08)}
.pdr .pdn{flex:none;min-width:58px;text-align:center;max-width:42%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:12px;font-weight:700;padding:5px 10px;border-radius:999px;background:var(--g1);color:var(--on1,#fff)}
.pdr .pdb{flex:1;min-width:0;display:flex;flex-direction:column;gap:1px}
.pdr .pdb b{font-size:14px;font-weight:600;line-height:1.3;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.pdr .pdb b.nf{font-weight:500;color:var(--dim)}
.pdr .pdb small{font-size:12px;color:var(--dim);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.pdr .pdc{flex:none;display:flex;flex-direction:column;align-items:flex-end;line-height:1.1;font-variant-numeric:tabular-nums}
.pdr .pdc b{font-size:15px}.pdr .pdc span{font-size:11px;color:var(--dim)}`;document.head.appendChild(st)})();
const tidy=s=>String(s).replace(/\s*:+\s*$/,'').trim();
{const _p=planner0;planner0=function(){let h=_p.apply(this,arguments);
 h=h.replace(/(?:<p class="sm" style="margin:6px 0 0"><b>(.*?)<\/b>, (.*?): (\d+) exercises(?:\. Bring (.*?)\.)?<\/p>)+/g,grp=>{const rows=[];grp.replace(/<p class="sm" style="margin:6px 0 0"><b>(.*?)<\/b>, (.*?): (\d+) exercises(?:\. Bring (.*?)\.)?<\/p>/g,(m,n,b,k,eq)=>{const nf=b==='no focus set';
  rows.push(`<div class="pdr"><span class="pdn">${n}</span><span class="pdb"><b class="${nf?'nf':''}">${nf?'No focus set':tidy(b)}</b>${eq?`<small>Bring ${eq}</small>`:''}</span><span class="pdc"><b>${k}</b><span>exercise${k==='1'?'':'s'}</span></span></div>`);return''});return`<div class="pdl">${rows.join('')}</div>`});
 return h}}

/* ---------- share a plan or meal as an image, and add one from an image ---------- */
// the picture carries everything twice: hidden inside the PNG (exact, if the file arrives untouched) and in a QR code (survives screenshots and messaging apps)
const b64u={en:u8=>{let s='';u8.forEach(c=>s+=String.fromCharCode(c));return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')},
 de:s=>{s=s.replace(/-/g,'+').replace(/_/g,'/');while(s.length%4)s+='=';const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u}};
async function zip(u8,inv){const S2=inv?DecompressionStream:CompressionStream;const s=new Blob([u8]).stream().pipeThrough(new S2('deflate-raw'));return new Uint8Array(await new Response(s).arrayBuffer())}
async function shPack(obj){const raw=new TextEncoder().encode(JSON.stringify(obj));try{if(typeof CompressionStream!=='undefined')return'SW1:'+b64u.en(await zip(raw))}catch(_){}return'SW0:'+b64u.en(raw)}
async function shUnpack(s){s=String(s||'').trim();const m=s.match(/SW([01]):([A-Za-z0-9_-]+)/);if(!m)return null;let u=b64u.de(m[2]);if(m[1]==='1')u=await zip(u,true);const o=JSON.parse(new TextDecoder().decode(u));return o&&o.app==='swell'&&o.d?o:null}
const libLoad=(src,name)=>window[name]?Promise.resolve(window[name]):new Promise((ok,no)=>{const s=document.createElement('script');s.src=src;s.onload=()=>window[name]?ok(window[name]):no();s.onerror=no;document.head.appendChild(s)});
// PNG text chunk, so an untouched file brings the plan back exactly
const CRC=(()=>{const t=new Uint32Array(256);for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xedb88320^(c>>>1):c>>>1;t[n]=c>>>0}return b=>{let c=0xffffffff;for(const x of b)c=t[(c^x)&255]^(c>>>8);return(c^0xffffffff)>>>0}})();
function pngAdd(u8,key,text){const data=new TextEncoder().encode(key+'\0'+text),type=new TextEncoder().encode('tEXt'),ch=new Uint8Array(12+data.length),dv=new DataView(ch.buffer);
 dv.setUint32(0,data.length);ch.set(type,4);ch.set(data,8);dv.setUint32(8+data.length,CRC(new Uint8Array([...type,...data])));const at=33;return new Uint8Array([...u8.slice(0,at),...ch,...u8.slice(at)])}
function pngGet(u8,key){if(u8[0]!==0x89||u8[1]!==0x50)return null;const dv=new DataView(u8.buffer,u8.byteOffset);let p=8;while(p+8<u8.length){const len=dv.getUint32(p),ty=String.fromCharCode(...u8.slice(p+4,p+8));
  if(ty==='tEXt'){const d=new TextDecoder().decode(u8.slice(p+8,p+8+len)),i=d.indexOf('\0');if(d.slice(0,i)===key)return d.slice(i+1)}if(ty==='IEND')break;p+=12+len}return null}
const rr=(x,X,Y,W,H,R)=>{x.beginPath();x.moveTo(X+R,Y);x.arcTo(X+W,Y,X+W,Y+H,R);x.arcTo(X+W,Y+H,X,Y+H,R);x.arcTo(X,Y+H,X,Y,R);x.arcTo(X,Y,X+W,Y,R);x.closePath()};
function wrapT(x,t,w){const out=[];let line='';String(t).split(/\s+/).forEach(wd=>{const tt=line?line+' '+wd:wd;if(x.measureText(tt).width>w&&line){out.push(line);line=wd}else line=tt});if(line)out.push(line);return out}
async function shDraw(kind,d,code){const Wd=1080,Hd=1350,c=document.createElement('canvas');c.width=Wd;c.height=Hd;const x=c.getContext('2d');
 try{await document.fonts.load('italic 700 80px "Fraunces"')}catch(_){}
 const p1=S.p||'#7f0000',p2=S.s||'#1d3f9e';x.fillStyle='#0a0d18';x.fillRect(0,0,Wd,Hd);
 const g1=x.createRadialGradient(0,0,0,0,0,Wd*1.1);g1.addColorStop(0,p1);g1.addColorStop(1,'rgba(0,0,0,0)');x.globalAlpha=.85;x.fillStyle=g1;x.fillRect(0,0,Wd,Hd);
 const g2=x.createRadialGradient(Wd,Hd,0,Wd,Hd,Wd*1.05);g2.addColorStop(0,p2);g2.addColorStop(1,'rgba(0,0,0,0)');x.globalAlpha=.8;x.fillStyle=g2;x.fillRect(0,0,Wd,Hd);x.globalAlpha=1;
 const M=72;let y=M;
 const ic=await new Promise(r=>{const im=new Image();im.onload=()=>r(im);im.onerror=()=>r(null);im.src='swell-icon-512.png'});
 if(ic){x.save();rr(x,M,y,96,96,24);x.clip();x.drawImage(ic,M,y,96,96);x.restore()}
 x.fillStyle='#fff';x.font='italic 700 84px Fraunces, Georgia, serif';x.textBaseline='alphabetic';x.fillText('swell',M+(ic?120:0),y+76);y+=96+56;
 const ink='rgba(255,255,255,.74)';
 if(kind==='plan'){x.font='700 64px -apple-system, system-ui, sans-serif';const tl=wrapT(x,d.name,Wd-2*M).slice(0,2);tl.forEach(l=>{x.fillText(l,M,y+56);y+=72});y+=6;
  x.font='500 32px -apple-system, system-ui, sans-serif';x.fillStyle=ink;x.fillText(`${d.days.length} day${d.days.length===1?'':'s'} · ${d.perWeek||3} a week${S.user?' · from '+S.user:''}`,M,y+28);y+=62;
  const room=Hd-y-330,n=d.days.length;let fs=28,lh=38;
  const block=(dy,fsz)=>{x.font=`500 ${fsz}px -apple-system, system-ui, sans-serif`;const ex=dy.ex.map(e=>`${e.n} ${e.s||3}×${e.v||''}`.trim()).join(' · ');return wrapT(x,ex,Wd-2*M-48)};
  for(;fs>=18;fs-=2){lh=Math.round(fs*1.35);let h=0;d.days.forEach(dy=>{h+=24+fs*1.5+Math.min(3,block(dy,fs).length)*lh+20+14});if(h<=room)break}
  d.days.forEach(dy=>{const ls=block(dy,fs).slice(0,3),bh=24+fs*1.5+ls.length*lh+20;if(y+bh>Hd-320)return;x.fillStyle='rgba(255,255,255,.09)';rr(x,M,y,Wd-2*M,bh,26);x.fill();
   x.fillStyle='#fff';x.font=`700 ${Math.round(fs*1.2)}px -apple-system, system-ui, sans-serif`;x.fillText(dy.name+(dy.body?'  ·  '+tidy(dy.body):''),M+24,y+24+fs*1.1);
   x.fillStyle=ink;x.font=`500 ${fs}px -apple-system, system-ui, sans-serif`;ls.forEach((l,i)=>x.fillText(l,M+24,y+24+fs*1.5+(i+1)*lh-8));y+=bh+14})}
 else{x.font='700 64px -apple-system, system-ui, sans-serif';wrapT(x,d.n,Wd-2*M).slice(0,2).forEach(l=>{x.fillText(l,M,y+56);y+=72});y+=10;
  x.font='500 32px -apple-system, system-ui, sans-serif';x.fillStyle=ink;x.fillText('A meal'+(S.user?' from '+S.user:''),M,y+28);y+=80;
  x.fillStyle='#fff';x.font='700 150px -apple-system, system-ui, sans-serif';x.fillText(String(Math.round(d.k)),M,y+130);const kw=x.measureText(String(Math.round(d.k))).width;x.font='600 44px -apple-system, system-ui, sans-serif';x.fillStyle=ink;x.fillText('kcal',M+kw+18,y+130);y+=190;
  const bw=(Wd-2*M-36)/3;[['protein',d.p],['fat',d.f],['carbs',d.c]].forEach(([l,v],i)=>{const bx=M+i*(bw+18);x.fillStyle='rgba(255,255,255,.09)';rr(x,bx,y,bw,150,26);x.fill();x.fillStyle='#fff';x.font='700 56px -apple-system, system-ui, sans-serif';x.fillText((Math.round(v*10)/10)+'g',bx+26,y+78);x.fillStyle=ink;x.font='500 30px -apple-system, system-ui, sans-serif';x.fillText(l,bx+26,y+122)})}
 // QR in the bottom corner, with a plain-English line beside it
 const Q=await libLoad('lib/qrcode.js','qrcode');const q=Q(0,'L');q.addData(code,'Byte');q.make();const N=q.getModuleCount(),qs=264,qx=M,qy=Hd-M-qs;
 x.fillStyle='#fff';rr(x,qx-14,qy-14,qs+28,qs+28,24);x.fill();const m=qs/N;x.fillStyle='#0a0d18';for(let r=0;r<N;r++)for(let cc=0;cc<N;cc++)if(q.isDark(r,cc))x.fillRect(qx+cc*m,qy+r*m,Math.ceil(m),Math.ceil(m));
 x.fillStyle='rgba(255,255,255,.86)';x.font='600 34px -apple-system, system-ui, sans-serif';const tx=qx+qs+50;wrapT(x,kind==='plan'?'Add this plan to Swell in one tap':'Add this meal to Swell in one tap',Wd-tx-M).forEach((l,i)=>x.fillText(l,tx,qy+70+i*44));
 x.fillStyle=ink;x.font='500 28px -apple-system, system-ui, sans-serif';wrapT(x,'In Swell, go to Settings, then Add from an image, and pick this picture.',Wd-tx-M).forEach((l,i)=>x.fillText(l,tx,qy+176+i*38));
 return c}
let SHR=null;
async function shareOpen(kind,d){sheet(`<h2>Share ${esc(kind==='plan'?d.name:d.n)}</h2><p class="sm">Making your image…</p>`);
 try{const clean=kind==='plan'?{name:d.name,perWeek:d.perWeek,days:d.days.map(y=>({name:y.name,body:y.body||'',equip:y.equip||'',rest:y.rest,ex:(y.ex||[]).map(e=>({n:e.n,eq:e.eq,s:e.s,t:e.t,v:e.v}))}))}:{n:d.n,k:+d.k||0,p:+d.p||0,f:+d.f||0,c:+d.c||0};
  const code=await shPack({app:'swell',v:1,k:kind,d:clean}),cv=await shDraw(kind,clean,code);
  const blob=await new Promise(r=>cv.toBlob(r,'image/png')),u8=pngAdd(new Uint8Array(await blob.arrayBuffer()),'swell',code),out=new Blob([u8],{type:'image/png'}),name=`${(kind==='plan'?clean.name:clean.n).replace(/[^\w\- ]+/g,'').trim()||'Swell'} - Swell.png`;
  if(SHR&&SHR.url)URL.revokeObjectURL(SHR.url);SHR={blob:out,name,url:URL.createObjectURL(out)};S.shared=1;save();
  const canFile=(()=>{try{return!!(navigator.canShare&&navigator.canShare({files:[new File([out],name,{type:'image/png'})]}))}catch(_){return false}})();
  sheet(`<h2>Share ${esc(kind==='plan'?clean.name:clean.n)}</h2><img class="shimg" src="${SHR.url}" alt="Share image for ${esc(kind==='plan'?clean.name:clean.n)}"><p class="sm" style="text-align:center;margin:0 0 12px">Anyone with Swell can add it from this picture, exactly as it is.</p>
   ${canFile?'<button class="btn big on" data-a="shgo">Share or save image</button>':''}<button class="btn big ${canFile?'':'on'}" data-a="shdl">Download image</button><button class="btn big" data-a="shx">Done</button>`)}
 catch(e){sheet(`<h2>Couldn’t make the image</h2><p class="sm">Something went wrong building it. Try again in a moment.</p><button class="btn big" data-a="shx">Close</button>`)}}
function impPick(){let i=$('#imfi');if(!i){i=document.createElement('input');i.type='file';i.accept='image/*';i.id='imfi';i.style.cssText='position:fixed;left:-9999px;top:0;opacity:0';document.body.appendChild(i)}i.value='';i.click()}
async function qrFrom(file){const u8=new Uint8Array(await file.arrayBuffer()),t=pngGet(u8,'swell');if(t)return t;
 const im=await new Promise((ok,no)=>{const m=new Image(),u=URL.createObjectURL(file);m.onload=()=>{URL.revokeObjectURL(u);ok(m)};m.onerror=no;m.src=u});
 try{if('BarcodeDetector' in window){const r=await new BarcodeDetector({formats:['qr_code']}).detect(im);if(r&&r[0])return r[0].rawValue}}catch(_){}
 const jq=await libLoad('lib/jsqr.js','jsQR'),cv=document.createElement('canvas'),cx=cv.getContext('2d',{willReadFrequently:true});
 for(const mx of [1600,1000,2400]){const s=Math.min(1,mx/Math.max(im.width,im.height));cv.width=Math.round(im.width*s);cv.height=Math.round(im.height*s);cx.drawImage(im,0,0,cv.width,cv.height);
  const r=jq(cx.getImageData(0,0,cv.width,cv.height).data,cv.width,cv.height,{inversionAttempts:'attemptBoth'});if(r){if(r.binaryData&&r.binaryData.length)return String.fromCharCode(...r.binaryData);return r.data}}
 return null}
let IMPD=null;
document.addEventListener('change',async e=>{if(e.target.id!=='imfi'||!e.target.files[0])return;sheet(`<h2>Reading the image…</h2><p class="sm">Looking for a Swell code.</p>`);
 let o=null;try{o=await shUnpack(await qrFrom(e.target.files[0]))}catch(_){o=null}
 if(!o){sheet(`<h2>No Swell code found</h2><p class="sm">Pick an image that was shared from Swell. If it’s a screenshot, make sure the square code in the corner is in it.</p><button class="btn big on" data-a="impimg">Try another image</button><button class="btn big" data-a="shx">Close</button>`);return}
 IMPD=o;const d=o.d;
 if(o.k==='plan')sheet(`<h2>Add ${esc(d.name)}?</h2><p class="sm" style="margin:0 0 8px">${d.days.length} day${d.days.length===1?'':'s'}, ${d.perWeek||3} a week. Everything comes across exactly, ready to use.</p><div class="pdl">${d.days.map(y=>`<div class="pdr"><span class="pdn">${esc(y.name)}</span><span class="pdb"><b class="${y.body?'':'nf'}">${y.body?esc(tidy(y.body)):'No focus set'}</b></span><span class="pdc"><b>${(y.ex||[]).length}</b><span>exercises</span></span></div>`).join('')}</div><button class="btn big on" data-a="impgo" style="margin-top:14px">Add plan</button><button class="btn big" data-a="shx">Cancel</button>`);
 else sheet(`<h2>Add ${esc(d.n)}?</h2><div class="bcv"><div><b>${Math.round(d.k)}</b><span>kcal</span></div><div><b>${d.p}g</b><span>protein</span></div><div><b>${d.f}g</b><span>fat</span></div><div><b>${d.c}g</b><span>carbs</span></div></div><button class="btn big on" data-a="impgo">Add to saved meals</button><button class="btn big" data-a="shx">Cancel</button>`)});
window.addEventListener('click',e=>{const el=e.target.closest('[data-a]');if(!el)return;const a=el.dataset.a;const H={
 shp:()=>{const p=D&&D.eid&&S.plans.find(x=>x.id===D.eid);if(p)shareOpen('plan',p)},
 shm:()=>{const m=(S.saved||[])[+el.dataset.i];if(m)shareOpen('meal',m)},
 shgo:async()=>{if(!SHR)return;try{await navigator.share({files:[new File([SHR.blob],SHR.name,{type:'image/png'})]})}catch(_){}},
 shdl:()=>{if(!SHR)return;const l=document.createElement('a');l.href=SHR.url;l.download=SHR.name;document.body.appendChild(l);l.click();l.remove();toast('Image saved to your downloads.')},
 impimg:()=>{sheet(null);impPick()},
 impgo:()=>{if(!IMPD)return;const d=IMPD.d;if(IMPD.k==='plan'){const id='p'+Date.now().toString(36);S.plans.push({...d,id,cur:0,perWeek:d.perWeek||3,days:d.days.map(y=>({...y,ex:(y.ex||[]).map(z=>({...z}))}))});save();sheet(null);tab='plan';D=null;render();toast(`${d.name} added. Tap its circle to make it your active plan.`)}
  else{S.saved=S.saved||[];S.saved.push({n:d.n,k:d.k,p:d.p,f:d.f,c:d.c});save();sheet(null);render();toast(`${d.n} added to your saved meals.`)}IMPD=null}};
 if(H[a]){e.stopImmediatePropagation();e.preventDefault();H[a]()}},true);
{const _r=render;render=function(){_r.apply(this,arguments);try{
 if(tab==='plan'&&D&&D.eid){const c=$('#app [data-a=xdelp]')||$('#app [data-a=cancel]');if(c&&!$('#app [data-a=shp]'))c.insertAdjacentHTML('beforebegin','<button class="btn big" data-a="shp">Share as an image</button>')}
 if(tab==='plan'&&!D){const b=$('#app [data-a=imp]');if(b&&!$('#app [data-a=impimg]'))b.insertAdjacentHTML('afterend','<button class="btn big" data-a="impimg">Add from an image</button>')}}catch(_){}}}
{const _sh=sheet;sheet=function(h){if(h&&/data-a="smyes" data-i="(\d+)"/.test(h)&&!h.includes('data-a="shm"')){const i=h.match(/data-a="smyes" data-i="(\d+)"/)[1];h=h.replace(/(<button class="glink dng" data-a="xdels")/,`<button class="btn big" data-a="shm" data-i="${i}">Share as an image</button>$1`);if(!h.includes('data-a="shm"'))h+=`<button class="btn big" data-a="shm" data-i="${i}">Share as an image</button>`}return _sh.call(this,h)}}

/* ---------- reports: water, sleep and supplements ---------- */
DAYKEYS.push('water','sleep','supl');
{const _m=mrep;mrep=function(ym){const r=_m.apply(this,arguments);const t=realToday();let wl=0,wHit=0,wSum=0,sN=0,sSum=0,sQ=0,sQn=0,due=0,tk=0;
 for(let d=ym+'-01';ymOf(d)===ym&&d<=t;d=addDays(d,1)){const w=+((S.water||{})[d]||0);if(w>0){wl++;wSum+=w;if(w>=watGoal(d))wHit++}
  const n=(S.sleep||{})[d];if(n){sN++;sSum+=n.b-n.a;if(n.q){sQ+=n.q;sQn++}}
  const du=supDue(d);if(du.length&&(S.supl||{})[d]!==undefined||du.length&&d<t){due+=du.length;tk+=du.filter(x=>((S.supl||{})[d]||[]).includes(x.id)).length}}
 Object.assign(r,{wl,wHit,wAvg:wl?Math.round(wSum/wl):0,sN,sAvg:sN?Math.round(sSum/sN):0,sQ:sQn?Math.round(sQ/sQn*10)/10:0,supP:due?Math.round(tk/due*100):null});
 if(wHit>=10)r.ms.push(`Water goal hit on ${wHit} days`);if(sN>=10&&r.sAvg>=SLP().goal)r.ms.push(`Averaged ${durTxt(r.sAvg)} of sleep`);if(r.supP!=null&&r.supP>=90&&due>=20)r.ms.push(`${r.supP}% of supplements taken`);
 return r}}
{const _w=wrSlides;wrSlides=function(r,yr){const L=_w.apply(this,arguments);if(yr||!(r.wl||r.sN||r.supP!=null))return L;
 const s=`<div class="sl"><span class="k wi">Recovery</span>${r.sN?`<div class="big wi">${durTxt(r.sAvg)}</div><p class="h wi">average sleep across ${r.sN} night${r.sN>1?'s':''}</p>`:''}${r.wl?`<div class="stat wi"><b data-n="${r.wHit}">0</b><span>day${r.wHit===1?'':'s'} you hit your water goal</span></div>`:''}${r.supP!=null?`<div class="stat wi"><b>${r.supP}%</b><span>of your supplements taken</span></div>`:''}</div>`;
 const k=L.findIndex(x=>x.includes('>Milestones<'));L.splice(k>=0?k:L.length-1,0,s);return L}}

/* ---------- tips for features you haven't found yet ---------- */
TIPS.push(
 {id:'water',t:'home',q:'.wd[data-id=water]',ok:()=>!Object.keys(S.water||{}).length,h:'Track your water',p:'Tap the Water widget to open your bottle. One tap adds a glass, or the bottle you carry.'},
 {id:'sleep',t:'home',q:'.wd[data-id=sleep]',ok:()=>!Object.keys(S.sleep||{}).length&&!SLP().on,h:'Log your sleep',p:'Tap Sleep, then Going to bed at night. In the morning tap I’m awake and Swell logs your night.'},
 {id:'supp',t:'home',q:'.wd[data-id=supp]',ok:()=>!SUP().list.length,h:'Supplements',p:'Tap Supplements to add what you take. Tick them off each day, with reminders if you want them.'},
 {id:'barcode',t:'diet',q:'[data-a=bcgo]',ok:()=>!Object.keys(S.bc||{}).length,h:'Scan a barcode',p:'Scan barcode is the quickest way to log packaged food. With no signal, Scan label still works.'},
 {id:'share',t:'plan',q:'[data-a=impimg]',ok:()=>(S.plans||[]).length>0&&!S.shared,h:'Share a plan',p:'Open a plan and tap Share as an image. A friend can add it to their Swell straight from the picture.'},
 {id:'wkend',t:'home',q:'.cal',ok:()=>S.wkEnd==null&&Object.keys(S.wins||{}).length>=3,h:'Your week, your way',p:'If your week doesn’t end on a Sunday, change it in Settings, then Week ends on.'});
// at most two tips a day, so they help without nagging
let TIPN=0;new MutationObserver(ms=>{for(const m of ms)for(const n of m.addedNodes)if(n.classList&&n.classList.contains('ftip')){const d=realToday();if(S.tipD!==d){S.tipD=d;S.tipN=0}S.tipN++;save()}}).observe(document.body,{childList:true});
{const _tc=tipCheck;tipCheck=function(){if(FS||$('#bed,#bcs'))return;if(!PREVIEW&&S.tipD===realToday()&&(S.tipN||0)>=2)return;return _tc.apply(this,arguments)}}
// in the preview, show tips sooner and start fresh each visit, so you can see how they appear
if(PREVIEW){TIPGAP=0;try{if(!sessionStorage.getItem('tips48')){sessionStorage.setItem('tips48','1');S.tips={};save()}}catch(_){}
 setInterval(()=>{if(TIPT&&Date.now()-TIPT>9000&&!$('.ftip')){TIPT=1;try{tipCheck()}catch(_){}}},1500)}

/* ---------- what's new ---------- */
{const R=RELEASES.find(r=>r.v==='2026.11.23');if(R){R.items.push(
 {i:'<path d="M12 3.5c3.2 4 6 7.2 6 10.5a6 6 0 0 1-12 0c0-3.3 2.8-6.5 6-10.5z"/>',h:'Water',p:'A new Water widget with a bottle that fills as you drink. Add a glass or your own bottle in one tap. Reminders are there if you want them, off until you turn them on.'},
 {i:'<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/>',h:'Sleep',p:'Tap Going to bed and Swell says goodnight, then glows softly until you tap I’m awake. Rate your night, see your week, and set a bedtime reminder.'},
 {i:'<rect x="3.5" y="8.5" width="17" height="7" rx="3.5" transform="rotate(-35 12 12)"/>',h:'Supplements',p:'Add what you take, with one usual time or a time of its own. Tick them off each day.'},
 {i:'<path d="M4 6v12M7 6v12M10.5 6v12M14 6v12M16.5 6v12M20 6v12"/>',h:'Scan a barcode',p:'Log packaged food from its barcode in a second, using Open Food Facts. Scan label is still there, and works offline.'},
 {i:'<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M8 14l3-3 5 5"/>',h:'Share as an image',p:'Share a plan or a saved meal as a picture. Friends add it to their Swell from the image, exactly as you made it.'},
 {i:'<rect x="4" y="5" width="16" height="15" rx="3"/><path d="M4 10h16"/>',h:'Your week, your way',p:'Choose the day your week ends in Settings. Your reports now include sleep, water and supplements too.'});
 R.tour=(R.tour||[]).concat([{t:'home',q:'.wd[data-id=water]',h:'Water, sleep and supplements',p:'Tap any of these widgets to open it. Hold one to move or resize it, like the others.'},{t:'diet',q:'.sctiles',h:'Scan a barcode',p:'Scan barcode looks packaged food up in a second. Scan label still works with no signal.'}])}}

/* ---------- preview: a few days of sample water, sleep and supplements ---------- */
if(PREVIEW&&!S.v48demo){S.v48demo=1;const t=realToday();S.water=S.water||{};S.sleep=S.sleep||{};S.supl=S.supl||{};
 S.sup={t:'08:00',list:[{id:'s1',n:'Creatine',dose:'5 g',t:null,days:[]},{id:'s2',n:'Vitamin D',dose:'1 tablet',t:null,days:[]},{id:'s3',n:'Omega 3',dose:'2 capsules',t:null,days:[]},{id:'s4',n:'Magnesium',dose:'1 capsule',t:'22:00',days:[]}]};
 [[150,590,3],[120,560,2],[180,600,3],[200,570,2],[95,555,4],[160,640,3],[130,570,3]].forEach(([a,b,q],i)=>{const d=addDays(t,-6+i);S.sleep[d]={a,b,q};if(i<6){S.water[d]=1500+((i*370)%900);S.supl[d]=['s1','s2','s3','s4'].slice(0,3+(i%2))}});
 S.water[t]=1250;S.supl[t]=['s1','s2','s3'];save()}


/* starting again on a new phone, or after re-adding Swell: bring a backup straight back from the first screen */
{const _o=onb;onb=function(){const h=_o.apply(this,arguments);if(S.user||!/class="card sgn"/.test(h))return h;
 return h+`<div class="card" style="margin-top:14px"><h2>Already use Swell?</h2><p class="sm" style="margin:0 0 10px">Swell keeps your data on your phone, not in an online account. If you saved a backup from Settings, restore it and everything comes back.</p><button class="btn big" data-a="rspick">Restore my backup</button></div>`}}

