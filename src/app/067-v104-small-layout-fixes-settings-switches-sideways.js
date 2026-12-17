/* ===== v104: small layout fixes (settings switches, sideways scroll, wrap-up tick, shopping list rows, back to Settings) ===== */
// Research notes for this block:
// - A sheet should only scroll the way it reads, up and down; sideways drift feels broken (Apple HIG, Scroll views).
// - Done on a screen you opened from Settings takes you back to Settings, not out of it: keep people where they came from
//   (NN/g, "Back button expectations"; Apple HIG, Navigation: hierarchical flows return to the parent).
(function(){const st=document.createElement('style');st.textContent=`
#sheet .mwc{overflow-x:hidden!important;overscroll-behavior-x:none;touch-action:pan-y}
#sheet .mwc *{max-width:100%}
html[data-look] #sheet .setv .sgrp>button.tog{position:relative;padding-right:78px!important}
html[data-look] #sheet .setv .sgrp>button.tog>i.sw{position:absolute;right:14px;top:50%;transform:translateY(-50%);margin:0}
#sheet .mwc:has(.wkr) .fopt button{padding-right:30px!important}
html[data-look] .wd .fpw .wi{padding:3px 0!important;font-size:14px;line-height:1.2;min-height:0!important}
html[data-look] .wd .fpw .wi .ck{width:20px!important;height:20px!important;min-height:0!important;padding:0!important}
html[data-look] .wd[style*="grid-row:span 1"] .fpw .wi:nth-of-type(n+4){display:flex!important}
html[data-look] .wd[style*="grid-row:span 1"] .fpw .wi:nth-of-type(n+5){display:none!important}
html[data-look] .wd .fpw .wl{margin-bottom:2px!important}`;document.head.appendChild(st)})();
// the Look screen goes back to Settings if that's where you came from
let LKFROM=false;
window.addEventListener('pointerdown',e=>{if(e.target.closest('#sheet .setv:not(.lkv) [data-a=natopen],#sheet .setv:not(.lkv) [data-a=lxopen]'))LKFROM=true},true);
window.addEventListener('click',e=>{const el=e.target.closest('#sheet .lkv [data-a=shx],#sheet .lkv .sx');if(!el||!LKFROM)return;e.stopImmediatePropagation();e.preventDefault();LKFROM=false;settingsSheet()},true);
{const _s=sheet;sheet=function(h){if(!h)LKFROM=LKFROM&&!!$('#sheet .lkv');return _s.apply(this,arguments)}}
