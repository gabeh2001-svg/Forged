/* ===== v35: nav highlight glides and stays (no swap at the end) ===== */
(function(){const st=document.createElement('style');st.textContent=`.nav.glide2 button.on,.nav.glide2 button{background:transparent!important;transition:transform .22s var(--e-spring),filter .2s!important}.nav .navhl2{position:absolute;top:0;left:0;border-radius:16px;background:rgba(255,255,255,.2);pointer-events:none;z-index:0;will-change:transform,width}`;document.head.appendChild(st)})();
let NAVP=null;
navGlide=function(){const n=document.querySelector('#app .nav'),b=n&&n.querySelector('button.on');if(!b)return;
 const nr=n.getBoundingClientRect(),br=b.getBoundingClientRect(),to={x:br.left-nr.left,y:br.top-nr.top,w:br.width,h:br.height};
 let from=NAVP;const old=NAVP&&NAVP.el;
 if(old&&old.isConnected===false&&old.__live){from=old.__live()}
 const hl=document.createElement('i');hl.className='navhl2';hl.style.cssText=`width:${to.w}px;height:${to.h}px;transform:translate(${to.x}px,${to.y}px)`;n.appendChild(hl);n.classList.add('glide2');
 NAVP={...to,el:hl};
 if(!from||(Math.abs(from.x-to.x)<1&&Math.abs(from.w-to.w)<1)||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 const a=hl.animate([{transform:`translate(${from.x}px,${from.y}px)`,width:from.w+'px'},{transform:`translate(${to.x}px,${to.y}px)`,width:to.w+'px'}],{duration:380,easing:'cubic-bezier(.22,1,.36,1)'});
 const t0=performance.now();hl.__live=()=>{const k=Math.min(1,(performance.now()-t0)/380),e=1-Math.pow(1-k,4);return{x:from.x+(to.x-from.x)*e,y:to.y,w:from.w+(to.w-from.w)*e,h:to.h}}};
