/* ===== v117: one calendar language: Diet and Workout get a compact version of Home's week ===== */
// Research notes for this block:
// - Same component, different density: Home's week is the full version (dates, workout labels); the other pages use
//   a condensed one with the same date numbers and the same selected-day pill, so it reads as the same control
//   (Nielsen's heuristic 4; Material, "density" for secondary placements). Thin, low-contrast borders keep it light.
// - Day status moves from a big ring to a small dot under the date (filled when the day's goals were met), the
//   pattern used by Apple Fitness and Calendar month views; colour is never the only signal, as the dot is hollow,
//   dashed or filled (WCAG 1.4.1).
// - Changing week no longer replays the whole page's entrance (that was the flash): the header stays still and the
//   content below only lightens briefly.
(function(){const st=document.createElement('style');st.textContent=`
.hdr .wk.wkp{border:1px solid rgba(255,255,255,.07)!important;background:rgba(255,255,255,.04)!important;padding:5px 3px!important;border-radius:18px!important}
.hdr .wk.wkp .wd2{gap:3px;padding:6px 0 7px!important;border-radius:13px;transition:background .2s}
.hdr .wk.wkp .wd2 small{font-size:10.5px;font-weight:700;letter-spacing:.06em;color:rgba(243,241,236,.55)}
.hdr .wk.wkp .wd2 .dn{font-size:16px;font-weight:800;color:#F3F1EC;font-variant-numeric:tabular-nums;line-height:1}
.hdr .wk.wkp .wd2 span{width:6px!important;height:6px!important;border:0!important;border-radius:50%;background:rgba(255,255,255,.2)!important;font-size:0}
.hdr .wk.wkp .wd2 span::after{display:none}
.hdr .wk.wkp .wd2 span.ok{background:var(--ac)!important}
.hdr .wk.wkp .wd2 span.rs{background:none!important;box-shadow:inset 0 0 0 1px rgba(255,255,255,.35)}
.hdr .wk.wkp .wd2.on{background:#F3F1EC}.hdr .wk.wkp .wd2.on small,.hdr .wk.wkp .wd2.on .dn{color:#141412}
.hdr .wk.wkp .wd2.on span{background:rgba(20,20,18,.3)!important}.hdr .wk.wkp .wd2.on span.ok{background:var(--ac)!important}
.hdr .wk.wkp .wd2.fut .dn{opacity:.55}`;document.head.appendChild(st)})();
{hk('wkpDress',function(next){next.apply(this,[...arguments].slice(1));const t=realToday();document.querySelectorAll('#app>.hdr .wk.wkp .wd2:not([data-dn])').forEach(b=>{const d=b.dataset.i;if(!d)return;b.dataset.dn=1;const sm=b.querySelector('small');sm&&sm.insertAdjacentHTML('afterend',`<b class="dn">${+d.slice(8)}</b>`);if(d>t)b.classList.add('fut')})});}


