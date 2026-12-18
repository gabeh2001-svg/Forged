/* ===== v113: the Timer tab, restyled (works the same) ===== */
// Research notes for this block:
// - Glanceable timing: big, fixed-width digits read at arm's length mid-set; a ring that empties shows how much rest is
//   left without reading numbers at all (NN/g on glanceability; tabular figures stop digits jumping as they change).
//   Three decimal places of milliseconds add noise, so the rest timer shows tenths and the stopwatch hundredths.
// - Rest presets: most programmes use 1 to 3 minutes for strength and hypertrophy, and 3 to 5 for heavy compound
//   lifts (Schoenfeld et al. 2016, J Strength Cond Res, 3 vs 1 minute rest; ACSM progression models 2009). One-tap
//   presets cover the common choices; exact minutes and seconds stay under "Custom".
// - Same layout language as the expanded widgets (hero, then sections), for consistency (Nielsen's heuristic 4).
(function(){const st=document.createElement('style');st.textContent=`
#app:has(>.tmh)>.hdr{display:none}
#app>h1.tmh{font-family:'Archivo',system-ui,sans-serif;font-size:44px;font-weight:900;font-stretch:72%;letter-spacing:-.01em;margin:6px 2px 12px}
.tmset{display:flex;align-items:center;gap:16px}.tmset .n{font-family:'Archivo',system-ui,sans-serif;font-size:76px;font-weight:900;font-stretch:72%;line-height:.9;min-width:1.2ch;font-variant-numeric:tabular-nums}
.tmset .r{flex:1;display:flex;flex-direction:column;gap:8px}.tmset .r .btn{margin:0;width:100%}.tmset small{display:block;color:var(--dim);font-size:12px;font-weight:700;letter-spacing:.1em;text-transform:uppercase;margin-bottom:4px}
.tmrw{position:relative;width:220px;height:220px;margin:6px auto 4px}.tmrw svg{width:100%;height:100%;display:block}
.tmrw .tmarc{transition:stroke .3s}.tmrw.low .tmarc{stroke:#ff6f61}
.tdig{font-family:'Archivo',system-ui,sans-serif;font-weight:900;font-stretch:78%;font-variant-numeric:tabular-nums;letter-spacing:-.01em;line-height:1}
.tdig .ms{font-size:.45em;opacity:.6;margin-left:2px}
.tmrw .tdig{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:46px}
.tmrw .tlab{position:absolute;left:0;right:0;top:66%;text-align:center;font-size:12px;color:var(--dim);font-weight:700;letter-spacing:.1em;text-transform:uppercase}
.tmpre{display:grid;grid-template-columns:repeat(5,1fr);gap:6px;margin:8px 0 2px}.tmpre .chip{margin:0;padding:9px 0;font-size:14px;text-align:center;justify-content:center}
.tmact{display:flex;gap:8px;margin-top:12px}.tmact .btn{flex:1;margin:0}
.tmcus{margin-top:10px}.tmcus summary{cursor:pointer;color:var(--dim);font-size:13px;font-weight:600;text-align:center;list-style:none}.tmcus summary::-webkit-details-marker{display:none}
.tmcus .row{margin-top:8px}
.tmsw .tdig{font-size:62px;text-align:center;margin:10px 0 4px}
.tmrest>h2,.tmsw>h2{display:flex;justify-content:space-between;align-items:center}`;document.head.appendChild(st)})();
const TMPRE=[[45,'0:45'],[60,'1:00'],[90,'1:30'],[120,'2:00'],[180,'3:00']];
const tdig=(ms,dp)=>{ms=Math.max(0,ms);const m=Math.floor(ms/6e4),s=Math.floor(ms%6e4/1e3),f=dp===1?Math.floor(ms%1e3/100):Math.floor(ms%1e3/10);return`<span>${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}</span><span class="ms">.${dp===1?f:String(f).padStart(2,'0')}</span>`};
// the cards are now drawn directly by src/views/timer.js (2.0 Phase 6)
(function tmTick(){try{if(tab==='timer'){const d=document.querySelector('[data-tdr]');if(d){const L=rLeft(),tot=T.r.ms||1,w=d.parentElement,arc=w.querySelector('.tmarc'),C=+w.closest('.card').dataset.c;d.innerHTML=tdig(L,1);if(arc&&C)arc.setAttribute('stroke-dashoffset',(C*(1-Math.min(1,L/tot))).toFixed(1));w.classList.toggle('low',T.r.run&&L<=5000)}
 const s=document.querySelector('[data-tds]');if(s)s.innerHTML=tdig(swNow(),2)}}catch(_){}requestAnimationFrame(tmTick)})();
window.addEventListener('click',e=>{const el=e.target.closest('[data-a=tmpre]');if(!el)return;e.stopImmediatePropagation();e.preventDefault();const s=+el.dataset.i,set=(k,v)=>{const i=document.querySelector(`[data-rt=${k}]`);if(i)i.value=v};
 set('m',Math.floor(s/60));set('s',s%60);set('ms',0);const i=document.querySelector('[data-rt=s]');if(i)i.dispatchEvent(new Event('change',{bubbles:true}));else{T.r.ms=s*1e3;T.r.run=false;T.r.left=undefined;render()}},true);

