/* ===== src/views/motion.js: how full-screen pages open and close (2.0 Phase 7) =====
 fsClose was v56's close with six layers on top (v59, v76, v102, v112, v115, v132), each taking over in some cases and
 handing the rest down. With the nature looks the only looks, what actually ran came down to three cases, written
 out here side by side:
  1. Reduce Motion on (or nothing open): the page goes straight away.
  2. Opened from a Home widget that's on screen: the page shrinks back into its widget (v132's ghost, which moves a
     plain shape instead of the page itself, so it stays smooth on older phones).
  3. Anything else (opened from Workout, Diet or a widget that's scrolled away): a short fade (v115).
 fsOpen is v56's (the base one in v48 was replaced outright): the page grows out of its widget, or rises in.
 Timings and curves are unchanged. Research (from those blocks' notes, from memory): continuity between where a page
 comes from and goes back to helps people keep their place (Material motion, "container transform"; Apple HIG,
 "Motion"); exits shorter than entrances (NN/g, "Animation duration"). */
function fsOpen(k){const w=$(`#app .grid .wd[data-id="${k}"]`);FSO=k;FS=k;fsr();const o=$('#fs');if(!o)return;const wr=o.querySelector('.fsw');
 if(MRM())return;const r=w&&w.getBoundingClientRect();
 if(!r||r.bottom<0||r.top>innerHeight){o.animate([{transform:'translateY(24px)',opacity:0},{transform:'none',opacity:1}],{duration:300,easing:'cubic-bezier(.16,1,.3,1)'});return}
 fsCT(o,fsClip(r),'inset(0px 0px 0px 0px round 0px)',460,()=>{o.style.clipPath=o.style.webkitClipPath=''});
 if(wr){wr.style.transformOrigin='0 0';const a=wr.animate([{transform:fsMap(o,r),opacity:0},{opacity:1,offset:.45},{transform:'none',opacity:1}],{duration:460,easing:FSE});a.onfinish=()=>{wr.style.transformOrigin=''}}}
function fsClose(){const o=$('#fs');if(FS)try{FXQ=Date.now()}catch(_){}FSLAST=null;
 // 1. nothing open, or Reduce Motion
 if(!o){FS=null;return}
 if(MRM()){FS=null;o.style.pointerEvents='none';o.remove();lockOff();try{render()}catch(_){}return}
 const k=FS,wid=k==='food'&&!$('#app .grid .wd[data-id="food"]')?'shop':k,fromHome=tab==='home'&&!!$(`#app .grid .wd[data-id="${wid}"]`);
 FS=null;o.style.pointerEvents='none';o.id='fsout';
 // draw the page underneath first, quietly
 try{render();document.querySelectorAll('#app .fx-in').forEach(el=>{el.getAnimations().forEach(a=>a.cancel());el.style.animation='none'})}catch(_){}
 o.getAnimations().forEach(a=>a.cancel());const wr=o.querySelector('.fsw');wr&&wr.getAnimations().forEach(a=>a.cancel());
 const w=fromHome&&$(`#app .grid .wd[data-id="${wid}"]`),r=w&&w.getBoundingClientRect(),vis=r&&r.width&&r.bottom>0&&r.top<innerHeight;const done=()=>{o.remove();try{lockOff()}catch(_){}};
 // 3. not from an on-screen widget: a short fade
 if(!vis){o.animate([{opacity:1,transform:'none'},{opacity:0,transform:'scale(.985)'}],{duration:220,easing:'cubic-bezier(.4,0,1,1)',fill:'forwards'}).onfinish=done;return}
 // 2. back into its widget
 const cs=getComputedStyle(w),g=document.createElement('div');g.className='fsghost';g.style.background='linear-gradient(180deg,#1c1c1e,#121214)';g.style.border='1px solid rgba(255,255,255,.12)';g.style.boxShadow='0 20px 60px rgba(0,0,0,.5)';
 Object.assign(g.style,{left:'0px',top:'0px',width:innerWidth+'px',height:innerHeight+'px',borderRadius:'0px'});document.body.appendChild(g);
 o.animate([{opacity:1},{opacity:0}],{duration:160,easing:'ease-out',fill:'forwards'}).onfinish=done;
 const D=440,rad=cs.borderRadius||'24px';w.style.visibility='hidden';
 g.animate([{left:'0px',top:'0px',width:innerWidth+'px',height:innerHeight+'px',borderRadius:'0px',opacity:1},{left:r.left+'px',top:r.top+'px',width:r.width+'px',height:r.height+'px',borderRadius:rad,opacity:1,offset:.82},{left:r.left+'px',top:r.top+'px',width:r.width+'px',height:r.height+'px',borderRadius:rad,opacity:0}],{duration:D,easing:'cubic-bezier(.32,.72,0,1)',fill:'forwards'}).onfinish=()=>g.remove();
 setTimeout(()=>{w.style.visibility='';w.animate([{opacity:0,transform:'scale(.98)'},{opacity:1,transform:'scale(1.01)',offset:.6},{opacity:1,transform:'none'}],{duration:320,easing:'cubic-bezier(.3,1.2,.5,1)'})},D*.72)}

/* ---- how a redraw animates (2.0 Phase 7) ----
 fxApply was v21's engine with nine layers on top (v33, v41, v44, v58, v59 ×2, v76, v115, v123), each claiming a
 situation and handing the rest down. The same decisions, in the same order, as one list. Timings unchanged.
 Research (from those blocks' notes, from memory): motion that follows the direction of travel (tabs left to right,
 days earlier to later) helps people keep their bearings (Material motion, "shared axis"); short, staggered entrances
 read as one arrival (NN/g, "Animation for attention and comprehension"). */
const fxEach=(root,f)=>[...root.children].forEach(c=>{if(c.classList.contains('nav')||getComputedStyle(c).position==='fixed')return;f(c)});
function fxApply(root,pre,same){const app=root&&root.id==='app';
 // a quiet redraw (a session switched on Workout): the hero only flashes (v123)
 if(app&&Date.now()-QFX<700){QFX=0;try{const h=root.querySelector('.wkhero,.whero,[class*=wkh]');if(h&&!MRM())h.animate([{opacity:.4},{opacity:1}],{duration:220,easing:'cubic-bezier(.2,.8,.2,1)'})}catch(_){}return}
 // a different day picked moments ago: a soft fade, leaving the header and calendar still (v115)
 if(app&&VDFROM!=null&&Date.now()-VDT<800&&!same){VDFROM=null;if(!MRM())[...root.children].forEach(c=>{if(c.classList.contains('nav')||c.classList.contains('hdr')||c.classList.contains('cal')||c.querySelector&&c.querySelector(':scope>.cal')||getComputedStyle(c).position==='fixed')return;
   c.getAnimations().forEach(a=>{if(!(a instanceof CSSAnimation))a.cancel()});c.animate([{opacity:.72},{opacity:1}],{duration:200,easing:'cubic-bezier(.2,.8,.2,1)'})});return}
 // just after closing a full page, the page underneath arrives as a new screen (v76)
 if(Date.now()-FXQ<1500)same=false;
 fxPick(root,pre,same,app);
 // the calendar snaps without animating (v59)
 if(CALSNAP&&app){const c=$('#app .cal');if(c){c.getAnimations().forEach(a=>a.cancel());c.querySelectorAll('*').forEach(x=>x.getAnimations().forEach(a=>a.cancel()))}}}
function fxPick(root,pre,same,app){
 // a day change landing late (only reachable just after closing a page): slide in the day's direction (v59)
 if(VDFROM!=null&&Date.now()-VDT>800)VDFROM=null;
 if(!same&&app&&VDFROM!=null&&!MRM()){const dir=today()>VDFROM?1:today()<VDFROM?-1:0;VDFROM=null;
  fxEach(root,c=>{const isCal=c.classList.contains('cal');c.animate(isCal?[{opacity:.55},{opacity:1}]:[{opacity:.4,transform:`translateX(${dir*14}px)`},{opacity:1,transform:'none'}],{duration:isCal?180:240,easing:'cubic-bezier(.2,.8,.2,1)'})});
  const w=$('#app .cal .cw7');if(w&&dir)w.animate([{opacity:.3,transform:`translateX(${dir*28}px)`},{opacity:1,transform:'none'}],{duration:260,easing:'cubic-bezier(.2,.8,.2,1)'});return}
 // a tab switch: slide towards the tab you picked (v58)
 if(!same&&app&&TABFROM!=null&&!MRM()){const o=[...document.querySelectorAll('#app .nav button[data-i]')].map(b=>b.dataset.i),dir=Math.sign(o.indexOf(tab)-o.indexOf(TABFROM))||1;TABFROM=null;
  fxEach(root,c=>c.animate([{opacity:.4,transform:`translateX(${dir*18}px)`},{opacity:1,transform:'none'}],{duration:240,easing:'cubic-bezier(.2,.8,.2,1)'}));return}
 if(!same)TABFROM=null;
 // a swipe from the screen edge (v44) and the guided workout (v41) animate themselves
 if(NOFX&&app)return;if(root&&root.id==='aw')return;
 // any other new screen: the cards arrive one after another (v33)
 if(!(same||!root||MRM())){let j=0;fxEach(root,c=>{const fixedIn=c.querySelector('[style*="position:fixed"],.nav');const k=Math.min(j++,8);c.animate(fixedIn?[{opacity:0},{opacity:1}]:[{opacity:0,transform:'translateY(10px)'},{opacity:1,transform:'none'}],{duration:420,delay:k*28,easing:'cubic-bezier(.16,1,.3,1)',fill:'backwards'})});return}
 // the same screen redrawn: cards glide to their new places (v21)
 fxBase(root,pre,same)}
