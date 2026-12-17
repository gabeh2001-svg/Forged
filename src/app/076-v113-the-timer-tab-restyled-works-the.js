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
#app.tmv>.hdr{display:none}
#app.tmv>h1{font-family:'Archivo',system-ui,sans-serif;font-size:44px;font-weight:900;font-stretch:72%;letter-spacing:-.01em;margin:6px 2px 12px}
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
#app.tmv #rst,#app.tmv #swt{display:none}
.tmv .card>h2{display:flex;justify-content:space-between;align-items:center}`;document.head.appendChild(st)})();
const TMPRE=[[45,'0:45'],[60,'1:00'],[90,'1:30'],[120,'2:00'],[180,'3:00']];
const tdig=(ms,dp)=>{ms=Math.max(0,ms);const m=Math.floor(ms/6e4),s=Math.floor(ms%6e4/1e3),f=dp===1?Math.floor(ms%1e3/100):Math.floor(ms%1e3/10);return`<span>${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}</span><span class="ms">.${dp===1?f:String(f).padStart(2,'0')}</span>`};
function tmDress(){const A=$('#app');if(!A)return;A.classList.toggle('tmv',tab==='timer');if(tab!=='timer'||A.querySelector('.tmset,.tmrw'))return;
 const cards=[...A.querySelectorAll(':scope>.card')],by=t=>cards.find(c=>(c.querySelector('h2')?.textContent||'').trim()===t);
 const c1=by('Sets today'),c2=by('Rest timer'),c3=by('Stopwatch');
 if(c1){const n=c1.querySelector('.num')?.textContent||'0',add=c1.querySelector('[data-a=tal]'),minus=c1.querySelector('[data-a=talm]'),au=c1.querySelector('[data-a=auto]'),on=au&&au.classList.contains('on');
  const box=document.createElement('div');box.className='tmset';box.innerHTML=`<div><small>Sets today</small><div class="n">${esc(n)}</div></div><div class="r"></div>`;const r=box.querySelector('.r');if(add){add.classList.remove('big');add.textContent='+1 set';r.appendChild(add)}if(minus){minus.textContent='Minus one';r.appendChild(minus)}
  c1.innerHTML='';c1.appendChild(box);if(au)c1.insertAdjacentHTML('beforeend',`<div class="npr" style="margin-top:14px;padding-top:12px;border-top:1px solid rgba(255,255,255,.1)"><div><b>Start rest after each set</b><small>Rest begins when you tap +1 set.</small></div><button class="tg ${on?'on':''}" data-a="auto" role="switch" aria-checked="${on}" aria-label="Start rest after each set"></button></div>`)}
 if(c2){const go=c2.querySelector('[data-a=rgo]'),rs=c2.querySelector('[data-a=rrs]'),rowIn=c2.querySelector('.row'),rst=c2.querySelector('#rst'),R=96,C=2*Math.PI*R,cur=Math.round(T.r.ms/1e3);
  const ring=document.createElement('div');ring.className='tmrw';ring.innerHTML=`<svg viewBox="0 0 220 220" aria-hidden="true"><circle cx="110" cy="110" r="${R}" fill="none" stroke="rgba(255,255,255,.1)" stroke-width="10"/><circle class="tmarc" cx="110" cy="110" r="${R}" fill="none" stroke="var(--ac)" stroke-width="10" stroke-linecap="round" stroke-dasharray="${C.toFixed(1)}" stroke-dashoffset="0" transform="rotate(-90 110 110)"/></svg><div class="tdig" data-tdr>${tdig(rLeft(),1)}</div><div class="tlab">${T.r.run?'Resting':'Rest'}</div>`;
  const pre=document.createElement('div');pre.className='tmpre';pre.innerHTML=TMPRE.map(([s,l])=>`<button class="chip ${cur===s?'on':''}" data-a="tmpre" data-i="${s}">${l}</button>`).join('');
  const act=document.createElement('div');act.className='tmact';if(go)act.appendChild(go);if(rs)act.appendChild(rs);
  const cus=document.createElement('details');cus.className='tmcus';cus.innerHTML='<summary>Custom time</summary>';if(rowIn)cus.appendChild(rowIn);
  const h2=c2.querySelector('h2');c2.innerHTML='';c2.appendChild(h2);if(rst)c2.appendChild(rst);c2.append(ring,pre,act,cus);c2.dataset.c=C}
 if(c3){const go=c3.querySelector('[data-a=sgo]'),rs=c3.querySelector('[data-a=srs]'),sw=c3.querySelector('#swt'),h2=c3.querySelector('h2');c3.classList.add('tmsw');c3.innerHTML='';c3.appendChild(h2);if(sw)c3.appendChild(sw);c3.insertAdjacentHTML('beforeend',`<div class="tdig" data-tds>${tdig(swNow(),2)}</div>`);const act=document.createElement('div');act.className='tmact';if(go)act.appendChild(go);if(rs)act.appendChild(rs);c3.appendChild(act)}
 const sv=[...A.querySelectorAll(':scope>h2')].find(h=>/Saved timers/.test(h.textContent));if(sv){sv.className='fsec';sv.removeAttribute('style')}}
{const _r=render;render=function(){const r=_r.apply(this,arguments);try{tmDress()}catch(e){console.warn(e)}return r}}
(function tmTick(){try{if(tab==='timer'){const d=document.querySelector('[data-tdr]');if(d){const L=rLeft(),tot=T.r.ms||1,w=d.parentElement,arc=w.querySelector('.tmarc'),C=+w.closest('.card').dataset.c;d.innerHTML=tdig(L,1);if(arc&&C)arc.setAttribute('stroke-dashoffset',(C*(1-Math.min(1,L/tot))).toFixed(1));w.classList.toggle('low',T.r.run&&L<=5000)}
 const s=document.querySelector('[data-tds]');if(s)s.innerHTML=tdig(swNow(),2)}}catch(_){}requestAnimationFrame(tmTick)})();
window.addEventListener('click',e=>{const el=e.target.closest('[data-a=tmpre]');if(!el)return;e.stopImmediatePropagation();e.preventDefault();const s=+el.dataset.i,set=(k,v)=>{const i=document.querySelector(`[data-rt=${k}]`);if(i)i.value=v};
 set('m',Math.floor(s/60));set('s',s%60);set('ms',0);const i=document.querySelector('[data-rt=s]');if(i)i.dispatchEvent(new Event('change',{bubbles:true}));else{T.r.ms=s*1e3;T.r.run=false;T.r.left=undefined;render()}},true);

