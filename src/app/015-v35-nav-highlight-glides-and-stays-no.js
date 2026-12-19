/* ===== v35: nav highlight glides and stays (no swap at the end) ===== */
(function(){const st=document.createElement('style');st.textContent=`.nav.glide2 button.on,.nav.glide2 button{background:transparent!important;transition:transform .22s var(--e-spring),filter .2s!important}.nav .navhl2{position:absolute;top:0;left:0;border-radius:16px;background:rgba(255,255,255,.2);pointer-events:none;z-index:0;will-change:transform,width}`;document.head.appendChild(st)})();
let NAVP=null;
/* navGlide: an older version, replaced outright later (removed in 2.0 Phase 7) */
