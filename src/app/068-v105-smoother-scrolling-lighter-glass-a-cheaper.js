/* ===== v105: smoother scrolling (lighter glass, a cheaper grain, effects that rest while you scroll) ===== */
// Research notes for this block:
// - Live background blur (backdrop-filter) is one of the most expensive things a phone can paint: every blurred panel
//   is re-rendered each frame the page scrolls (WebKit and Chrome rendering guidance; web.dev, "Rendering performance").
//   Headless profiling here showed it costing about a third of each scroll frame. Widgets sit over a soft, slow
//   background, so a slightly more solid glass looks the same without the blur; the moving layers that sit over busy
//   content (tab bar, sheets, dock) keep it.
// - The grain was an SVG noise filter drawn for every card at every size. It's now one small noise tile made once.
// - Touch listeners that can block scrolling make the browser wait for the page before it scrolls (WICG passive event
//   listeners). The pinch-zoom blocker is replaced by CSS (touch-action), which costs nothing.
// - Decorative motion (water, light on widget edges) pauses while you scroll and picks up when you stop.
(function(){
 // one noise tile, drawn once
 let g='';try{const c=document.createElement('canvas');c.width=c.height=96;const x=c.getContext('2d'),im=x.createImageData(96,96);for(let i=0;i<im.data.length;i+=4){const v=Math.random()*255|0;im.data[i]=im.data[i+1]=im.data[i+2]=255;im.data[i+3]=v<128?0:Math.round((v-128)/127*18)}x.putImageData(im,0,0);g=`url(${c.toDataURL('image/png')})`}catch(_){g='none'}
 document.documentElement.style.setProperty('--grain',g);
 const st=document.createElement('style');st.textContent=`
html{touch-action:pan-x pan-y}
html[data-look] .card,html[data-look] .wd{backdrop-filter:none!important;-webkit-backdrop-filter:none!important;background:var(--grain),linear-gradient(165deg,rgba(255,255,255,.11),rgba(255,255,255,.025) 34%,rgba(255,255,255,0) 58%,rgba(0,0,0,.10)),var(--cgs,var(--cg))!important}
html[data-look] #sheet .card,html[data-look] #sheet .mwc{backdrop-filter:blur(22px) saturate(150%)!important;-webkit-backdrop-filter:blur(22px) saturate(150%)!important;background:var(--grain),linear-gradient(165deg,rgba(255,255,255,.11),rgba(255,255,255,0) 58%),var(--cg)!important}
html[data-look] .nav{background:var(--grain),linear-gradient(180deg,rgba(255,255,255,.08),rgba(255,255,255,0)),var(--cg)!important}
html.busy .grid *,html.busy .grid .wd::before,html.busy .grid .wd::after{animation-play-state:paused!important}
html[data-look] .edit .wd.rcol .hd{right:auto!important;left:9px;border-right:0!important;border-left:3.5px solid rgba(255,255,255,.95)!important;border-radius:0 0 0 7px!important}
html[data-look] #ov:not(.on) .lw path,html[data-look] #ov:not(.on) #q{animation:none!important}
#bgl.drift i{will-change:transform}
html[data-look] .edit .wd{padding-bottom:26px!important}html[data-look] .edit .wd.lqon{padding-bottom:0!important}`;document.head.appendChild(st)})();
// a more solid glass for widgets, since they no longer blur what's behind
{hk('natApply',function(next){const r=next.apply(this,[...arguments].slice(1));try{const L=S.nat&&NAT[S.nat];if(L){const m=String(L.cg).match(/rgba\(([^)]+),\s*([\d.]+)\)/);if(m){const a=Math.min(.92,+m[2]+(L.g==='l'?.08:.22));document.documentElement.style.setProperty('--cgs',`rgba(${m[1]},${a})`)}}}catch(_){}return r});}
try{natApply()}catch(_){}
// the water and coffee rest while the page is moving
// (v107: the water no longer pauses while scrolling; it runs a light 30 fps sway instead)
