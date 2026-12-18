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
html[data-look] .mnc:not(.all) .mnl .mnb:nth-child(n+7){display:none}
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
function dietDress(){if(!S.nat||!NAT[S.nat]||tab!=='diet')return;const A=$('#app');if(!A||A.querySelector(':scope>.dsec'))return;A.classList.add('dv');
 const cards=[...A.querySelectorAll(':scope>.card')],by=f=>cards.find(f),h2=t=>c=>{const h=c.querySelector(':scope>h2,:scope>.mnh h2');return h&&h.textContent.trim()===t};
 const hero=by(c=>c.classList.contains('dp')),add=by(h2('Log a meal')),logc=by(c=>c.classList.contains('logc')),mn=by(c=>c.classList.contains('mnc')),fp=by(c=>c.classList.contains('fpc')),rc=by(c=>c.classList.contains('rcl')),
  sv=by(h2('Saved meals')),bm=by(h2('Body metrics')),eat=by(c=>c.classList.contains('eat')),rp=by(h2('Diet reports'));
 const t=today(),m=S.macros[t]||{},g=S.setup||{},kc=Math.round(+m.k||0),gk=+g.k||0,left=Math.max(0,gk-kc),meals=((S.meals||{})[t]||[]).length;
 // header: an eyebrow and today's line
 const H=A.querySelector(':scope>.hdr');if(H){const tl=H.querySelector('.tl');if(tl&&tl.firstChild&&tl.firstChild.nodeType===3)tl.firstChild.nodeValue=WK7[new Date(t+'T12:00').getDay()];
  const row=H.querySelector('.row');if(row&&!H.querySelector('.hsub')){const L=row.firstElementChild,w=document.createElement('div');row.insertBefore(w,L);w.insertAdjacentHTML('afterbegin','<span class="deye">DIET</span>');w.appendChild(L);
   let wl='';try{wl=L1(watOn())+' L water'}catch(_){}w.insertAdjacentHTML('beforeend',`<span class="hsub">${[kc.toLocaleString('en-GB')+' kcal',meals+' meal'+(meals===1?'':'s'),wl].filter(Boolean).join(' · ')}</span>`)}
  const sb=H.querySelector('.stkb');if(sb&&!sb.querySelector('small')){const n=(sb.textContent||'').trim();sb.innerHTML=`<b>${esc(n)}</b><small>DAY STREAK</small>`}}
 // the summary: what's left, with the macro bars
 if(hero&&!hero.querySelector('.dhero')){const pb2=hero.querySelector('.pb2'),dph=hero.querySelector('.dph'),big=hero.querySelector(':scope>.pb');
  const box=document.createElement('div');box.className='dhero';box.innerHTML=`<div class="l"><span class="lab">${gk?'Left today':'Eaten today'}</span><span class="big">${(gk?left:kc).toLocaleString('en-GB')}</span><small>${gk?`${kc.toLocaleString('en-GB')} of ${gk.toLocaleString('en-GB')} kcal`:'kcal'}</small></div><div class="r"></div>`;
  if(pb2){[...pb2.children].forEach(x=>box.querySelector('.r').appendChild(x));pb2.remove()}if(dph)dph.remove();if(big)big.remove();hero.prepend(box)}
 // adding food: four equal ways in, then describe it, then type it yourself
 if(add&&!add.querySelector('.lgbox')){add.classList.add('dadd');const last=(S.rth||[])[0];
  // 2.0 Phase 4: one Log box and a camera, in place of four tiles (src/views/log.js); the describe box below shows only
  // while an estimate is open
  add.insertAdjacentHTML('afterbegin',`<span class="dlab">Add food</span><div class="lgbox"><button class="lgopen" data-a="lgopen"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4 4"/></svg><span>Search or describe it</span></button><button class="lgcam" data-a="lgcam" aria-label="Scan a barcode or label">${LGCAM}</button></div>`);
  add.classList.toggle('dscon',!!(typeof DSC!=='undefined'&&DSC&&DSC.text));
  const dsc=add.querySelector('.dscw');const fields=[...add.children].filter(x=>!x.classList.contains('lgbox')&&!x.classList.contains('dlab')&&x!==dsc&&!x.matches('h2,.sctiles,.rtentry,.eobtn,input[type=file]')&&!x.classList.contains('scbox')&&!x.querySelector('.scbox'));
  const hasM=typeof M==='object'&&M&&['n','k','p','f','c'].some(k=>M[k]!==undefined&&M[k]!=='');
  const det=document.createElement('details');det.className='dman';if(DGO.man||hasM||SCAN)det.open=true;det.innerHTML='<summary>Type it in yourself</summary>';fields.forEach(x=>det.appendChild(x));add.appendChild(det);
  det.addEventListener('toggle',()=>{DGO.man=det.open})}
 // the meal list: kcal on the right
 if(logc)logc.querySelectorAll('.sr .in').forEach(x=>{if(x.querySelector('em'))return;const s=x.querySelector('.sm');const mm=s&&s.textContent.match(/^(\d[\d,]*)\s*kcal,?\s*/);if(mm){x.insertAdjacentHTML('beforeend',`<em>${mm[1]}<small style="font-size:11px;font-weight:600;opacity:.6"> kcal</small></em>`);s.textContent=s.textContent.replace(mm[0],'').replace(/^./,c=>c.toUpperCase())}});
 if(logc){const h=logc.querySelector(':scope>h2');if(h)h.textContent=meals?`Today’s food · ${meals}`:'Today’s food'}
 // nutrients: the lowest six, with the rest a tap away
 if(mn&&!mn.querySelector('.mnmore')){if(DGO.mn)mn.classList.add('all');const n=mn.querySelectorAll('.mnl .mnb').length;if(n>6)mn.querySelector('.mnl').insertAdjacentHTML('afterend',`<button class="mnmore" data-a="mnmore">${DGO.mn?'Show fewer':`Show all ${n}`}</button>`)}
 // rarely changed: collapsed, with a one-line summary
 const acc=(c,id,sum)=>{if(!c)return;c.classList.add('dacc');c.dataset.acc=id;if(DGO.acc.has(id))c.classList.add('open');const h=c.querySelector(':scope>h2');if(h&&!c.querySelector('.dsum'))h.insertAdjacentHTML('afterend',`<p class="dsum">${esc(sum)}</p>`)};
 const bmd=(()=>{try{const ks=Object.keys(S.bm||{}).filter(k=>S.bm[k]&&S.bm[k].w).sort();if(ks.length){const k=ks[ks.length-1];return`Last weight ${S.bm[k].w} kg, ${new Date(k+'T12:00').toLocaleDateString('en-GB',{day:'numeric',month:'short'})}`}}catch(_){}return'Weight, body fat and more'})();
 acc(bm,'bm',bmd);acc(eat,'eat',(S.eat||[]).length?`${(S.eat||[]).length} meal time${(S.eat||[]).length===1?'':'s'} set`:'Optional meal-time nudges');
 // put it in order, under headings
 const sec=t=>{const h=document.createElement('h3');h.className='dsec';h.textContent=t;return h};
 const nav=A.querySelector(':scope>nav');const known=new Set([hero,add,logc,mn,fp,rc,sv,bm,eat,rp]);const other=cards.filter(c=>!known.has(c));
 const order=[hero,sec('Today'),add,...other,logc,mn&&sec('Nutrition'),mn,sec('Plan ahead'),fp,rc,sv,sec('Body and habits'),rp,bm,eat].filter(Boolean);
 order.forEach(el=>A.insertBefore(el,nav||null))}
{const _r=render;render=function(){const r=_r.apply(this,arguments);try{if(tab!=='diet')$('#app').classList.remove('dv');dietDress()}catch(e){}return r}}
window.addEventListener('click',e=>{const h=e.target.closest('#app.dv .dacc>h2');if(h){const c=h.parentElement,id=c.dataset.acc;c.classList.toggle('open');c.classList.contains('open')?DGO.acc.add(id):DGO.acc.delete(id);return}
 const m=e.target.closest('[data-a=mnmore]');if(m){e.stopImmediatePropagation();e.preventDefault();DGO.mn=!DGO.mn;const c=m.closest('.mnc');c.classList.toggle('all',DGO.mn);m.textContent=DGO.mn?'Show fewer':`Show all ${c.querySelectorAll('.mnl .mnb').length}`}},true);
{const R=RELEASES.find(r=>r.v===APP_VER);if(R)R.items.push({i:'<circle cx="12" cy="13" r="7"/><path d="M12 3v3"/>',h:'A cleaner Diet page',p:'What’s left today up top, four quick ways to add food, and the page grouped so you can find things at a glance.'})}
