/* ===== v93: Diet, redesigned to match Home ===== */
// Research notes for this block:
// - One number first: what's left today, big, with protein, fat and carbs as bars beside it (same pattern as the Home
//   widget, so it reads the same everywhere; consistency, Nielsen's heuristic 4). Bars on a shared scale are read more
//   accurately than rings (Cleveland and McGill 1984).
// - Logging is the main job, so the four ways in (label, barcode, check, eaten out) are equal tiles at the top, and the
//   type-it-yourself form is tucked away until it's needed (progressive disclosure, Nielsen Norman Group 2006). Fewer
//   visible fields means faster logging, which is what keeps people tracking (Burke, Wang and Sevick 2011, J Am Diet
//   Assoc: self-monitoring adherence drops as effort rises).
// - The page is grouped under short headings (Today, Nutrition, Plan ahead, Body and habits) so it can be scanned rather
//   than read, and settings people rarely change (body metrics, meal times) are collapsed (Nielsen Norman Group, "How
//   users read on the web": people scan headings and the first words).
// Only applies with a look picked; Classic Swell keeps its layout.
(function(){const st=document.createElement('style');st.textContent=`
html[data-look] .dsec{margin:22px 4px 10px;font-size:11.5px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:var(--dim)}
html[data-ground=l] .dsec{color:#5E5B53}
html[data-look] .deye{display:block;font-size:11px;font-weight:800;letter-spacing:.16em;color:var(--ac);margin-bottom:4px}
html[data-ground=l] .deye{color:var(--p)}
html[data-look] #app.dv>h1{display:none}
html[data-look] #app.dv .hdr .wk{margin-top:14px}
html[data-look] .dhero{display:flex;align-items:center;gap:18px}
html[data-look] .dhero .l{flex:none;display:flex;flex-direction:column;min-width:0}
html[data-look] .dhero .lab{font-size:10.5px;font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:rgba(243,241,236,.62)}
html[data-look] .dhero .big{font-family:'Archivo',system-ui,sans-serif;font-size:46px;font-weight:900;font-stretch:70%;line-height:1;margin-top:8px}
html[data-look] .dhero .l small{font-size:12.5px;color:rgba(243,241,236,.66);margin-top:3px}
html[data-look] .dhero .r{flex:1;min-width:0;display:flex;flex-direction:column;gap:10px}
html[data-look] .dhero .pb{margin:0}
html[data-look] .dhero .pbl{font-size:12.5px;margin-bottom:5px}
html[data-look] .dhero .pbt{height:5px}
html[data-look] .dp .dpa{display:flex;gap:16px;justify-content:flex-start;margin-top:14px;padding-top:12px;border-top:1px solid rgba(255,255,255,.08)}
html[data-look] .dp .dpa .btn{all:unset;cursor:pointer;font-size:13.5px;font-weight:700;color:var(--ac)}
html[data-look] .dadd>h2{display:none}
html[data-look] .dadd .dlab{display:block;font-size:10.5px;font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:rgba(243,241,236,.62);margin:0 2px 10px}
html[data-look] .dtiles{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;margin:0 0 14px}
html[data-look] .dtiles button{all:unset;box-sizing:border-box;cursor:pointer;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:7px;min-height:84px;padding:10px 4px;border-radius:18px;background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.09);text-align:center;font-size:12px;font-weight:700;line-height:1.2;color:#F3F1EC}
html[data-look] .dtiles button svg{width:24px;height:24px}
html[data-look] .dtiles button.pri{background:#F3F1EC;color:#141412;border-color:transparent}
html[data-look] .dadd .sctiles,html[data-look] .dadd .rtentry,html[data-look] .dadd .eobtn{display:none!important}
html[data-look] .dadd .dscr{font-size:12px;margin:6px 2px 4px!important}
html[data-look] .dman{margin-top:10px;border-top:1px solid rgba(255,255,255,.08);padding-top:4px}
html[data-look] .dman>summary{list-style:none;cursor:pointer;display:flex;justify-content:space-between;align-items:center;padding:10px 2px;font-size:14px;font-weight:700;color:rgba(243,241,236,.85)}
html[data-look] .dman>summary::-webkit-details-marker{display:none}
html[data-look] .dman>summary::after{content:"";width:8px;height:8px;border-right:2px solid currentColor;border-bottom:2px solid currentColor;transform:rotate(45deg);margin-right:4px;transition:transform .2s}
html[data-look] .dman[open]>summary::after{transform:rotate(-135deg)}
html[data-look] .logc>h2{font-size:10.5px!important;font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:rgba(243,241,236,.62);margin-bottom:8px}
html[data-look] .logc .sr{margin:0 0 6px;border-radius:14px;overflow:hidden}
html[data-look] .logc .sr .del{inset:2px!important;border-radius:13px}
html[data-look] .logc .sr .in{background:linear-gradient(var(--cg),var(--cg)),#161514!important;border:0!important;box-shadow:none!important;padding:11px 12px!important;border-radius:14px!important;display:grid;grid-template-columns:1fr auto;gap:2px 10px}
html[data-look] .logc .sr .in b{font-size:15px;font-weight:600}
html[data-look] .logc .sr .in .sm{grid-column:1/-1;font-size:12.5px}
html[data-look] .logc .sr .in em{font-style:normal;font-family:'Archivo',system-ui,sans-serif;font-weight:800;font-stretch:80%;font-size:16px;grid-row:1;grid-column:2}
html[data-look] .logc>p.sm{font-size:12px;margin-top:8px}
html[data-look] .mnc .mnh h2{font-size:10.5px!important;font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:rgba(243,241,236,.62)}

html[data-look] .mnmore{all:unset;cursor:pointer;display:block;margin:10px 2px 0;font-size:13.5px;font-weight:700;color:var(--ac)}
html[data-look] .dacc>h2{cursor:pointer;display:flex;justify-content:space-between;align-items:center;margin:0}
html[data-look] .dacc>h2::after{content:"";width:8px;height:8px;border-right:2px solid currentColor;border-bottom:2px solid currentColor;transform:rotate(45deg);opacity:.7;transition:transform .2s}
html[data-look] .dacc.open>h2::after{transform:rotate(-135deg)}
html[data-look] .dacc:not(.open)>*:not(h2):not(.dsum){display:none!important}
html[data-look] .dacc .dsum{margin:4px 0 0!important;padding:0!important;background:none!important;border:0!important;font-size:13px;color:rgba(243,241,236,.62)}
html[data-look] .dacc.open .dsum{display:none}
html[data-look] #app.dv>.card{margin-bottom:12px}
html[data-look] #app.dv>.card:not(.dacc)>h2{font-size:10.5px!important;font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:rgba(243,241,236,.62);margin-bottom:10px}`;document.head.appendChild(st)})();
const DGO={acc:new Set(),man:false,mn:false};
const DTI={scan:'<rect x="5" y="3" width="14" height="18" rx="3"/><path d="M8.5 8h7M8.5 12h7M8.5 16h4"/>',bc:'<path d="M4 6v12M7 6v12M10.5 6v12M14 6v12M16.5 6v12M20 6v12"/>',chk:'<circle cx="12" cy="12" r="8.5"/><path d="M8.5 12.5l2.3 2.3 4.7-5"/>',out:'<path d="M6 3v8a2 2 0 0 0 2 2h0a2 2 0 0 0 2-2V3M8 13v8M16 3c-1.7 1-2.5 3-2.5 6s1 4 2.5 4v8"/>'};
const dIco=k=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${DTI[k]}</svg>`;
/* dietDress: now built directly by src/views/diet-build.js (2.0 Phase 7) */
/* dietDress: now built directly by src/views/diet-build.js (2.0 Phase 7) */
window.addEventListener('click',e=>{const h=e.target.closest('#app.dv .dacc>h2');if(h){const c=h.parentElement,id=c.dataset.acc;c.classList.toggle('open');c.classList.contains('open')?DGO.acc.add(id):DGO.acc.delete(id);return}
 const m=e.target.closest('[data-a=mnmore]');if(m){e.stopImmediatePropagation();e.preventDefault();DGO.mn=!DGO.mn;const c=m.closest('.mnc');if(c)c.outerHTML=mnCard()}},true);
{const R=RELEASES.find(r=>r.v===APP_VER);if(R)R.items.push({i:'<circle cx="12" cy="13" r="7"/><path d="M12 3v3"/>',h:'A cleaner Diet page',p:'What’s left today up top, four quick ways to add food, and the page grouped so you can find things at a glance.'})}
