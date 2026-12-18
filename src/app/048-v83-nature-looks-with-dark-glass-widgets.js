/* ===== v83: nature looks with dark glass widgets ===== */
// Research notes for this block:
// - Colour: lower saturation lowers arousal and brighter colour feels more pleasant (Valdez and Mehrabian 1994, JEP:General;
//   Wilms and Oberfeld 2018, Psychological Research), so each look is a muted palette lifted from one natural thing, with
//   a single stronger accent kept for things you can tap (roughly 60/30/10).
// - Glass: depth cues (a lit top edge, a darker lower edge, a soft drop shadow and a faint frosted grain) separate a panel
//   from what's behind it and make it read as a physical layer, which is how Apple's materials are built (Apple HIG,
//   Materials). The grain is a 3% noise inside the glass only, so the background stays clean.
// - Readability: text inside the dark glass is always light; any accent used inside the glass is a lighter tint of the
//   look's accent so it keeps at least 4.5:1 contrast (WCAG 2.2, 1.4.3).
const NAT={
 basalt:{n:'Basalt',from:'Volcanic rock and ember',g:'d',tone:'#121212',p:'#E0643A',s:'#5A544E',ac:'#F07A4E',on:'#141210',cg:'rgba(20,19,18,.55)'},
 avocado:{n:'Avocado',from:'Avocado on slate',g:'d',tone:'#171A15',p:'#B4BF55',s:'#B07A4F',ac:'#C3CE63',on:'#141610',cg:'rgba(22,25,19,.55)'},
 tidepool:{n:'Tide pool',from:'Sea between wet rocks',g:'d',tone:'#0D181D',p:'#4F98B8',s:'#A07A55',ac:'#86C3D8',on:'#0D181D',cg:'rgba(10,22,27,.52)'},
 fig:{n:'Fig',from:'Ripe figs',g:'d',tone:'#1A1016',p:'#8C3E6A',s:'#E09484',ac:'#EBA190',on:'#1A1016',cg:'rgba(28,16,24,.55)'},
 matcha:{n:'Matcha',from:'Matcha, oat and clay',g:'l',tone:'#ECE7DB',p:'#9DB86A',s:'#C79A78',ac:'#B2CC74',on:'#151711',cg:'rgba(26,28,23,.80)'},
 coconut:{n:'Coconut',from:'Coconut against its husk',g:'l',tone:'#EEE7DD',p:'#B08A68',s:'#E8DCCB',ac:'#E2BE98',on:'#1A140F',cg:'rgba(30,24,19,.80)'},
 flamingo:{n:'Flamingo',from:'Flamingos in a lagoon',g:'l',tone:'#F6E4DE',p:'#FF8E7A',s:'#1E9AA0',ac:'#7FD8DB',on:'#0F1F21',cg:'rgba(14,34,37,.80)'},
 pistachio:{n:'Pistachio',from:'Pistachio kernel and skin',g:'l',tone:'#ECE7DA',p:'#9AA84E',s:'#8E3446',ac:'#C2CE73',on:'#161711',cg:'rgba(27,28,22,.80)'}};
(function(){const l=document.createElement('link');l.rel='stylesheet';l.href='https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..125,500..900&display=swap';document.head.appendChild(l)})();
const GRAIN=`url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 .07 0'/%3E%3C/filter%3E%3Crect width='160' height='160' filter='url(%23n)'/%3E%3C/svg%3E")`;
(function(){const st=document.createElement('style');st.textContent=`
html[data-look] .card,html[data-look] .wd{background:${GRAIN},linear-gradient(165deg,rgba(255,255,255,.11),rgba(255,255,255,.025) 34%,rgba(255,255,255,0) 58%,rgba(0,0,0,.10)),var(--cg)!important;
 backdrop-filter:blur(22px) saturate(150%)!important;-webkit-backdrop-filter:blur(22px) saturate(150%)!important;border:1px solid rgba(255,255,255,.10)!important;
 box-shadow:inset 0 1px 0 rgba(255,255,255,.20),inset 0 -1px 0 rgba(0,0,0,.45),inset 1px 0 0 rgba(255,255,255,.04),0 20px 40px -18px rgba(0,0,0,.6),0 2px 8px rgba(0,0,0,.22)!important;color:#F3F1EC}
html[data-look] .card .sm,html[data-look] .wd .sm{color:rgba(243,241,236,.72)}
html[data-look] .btn.on,html[data-look] .btn.big.on{background:var(--ac)!important;color:var(--on-ac)!important;border-color:transparent!important}
html[data-look] h1,html[data-look] .wl span,html[data-look] .wnum,html[data-look] .wqv b,html[data-look] .wm b{font-family:'Archivo',system-ui,sans-serif;font-stretch:78%;letter-spacing:-.005em}
html[data-look] h1{font-weight:900}
html[data-look] .wl span{font-stretch:100%;font-weight:700;letter-spacing:.1em;text-transform:uppercase;font-size:11px}
html[data-look] .wqv b,html[data-look] .wm b,html[data-look] .wnum{font-weight:900;font-stretch:70%}
html[data-look] .nav{background:${GRAIN},linear-gradient(180deg,rgba(255,255,255,.08),rgba(255,255,255,0)),var(--cg)!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.18),0 18px 40px -14px rgba(0,0,0,.65)!important}
html[data-ground=l] body,html[data-ground=l] #app{color:#22231E}
html[data-ground=l] #app>h1,html[data-ground=l] #app>.sub2,html[data-ground=l] #app>p.sm,html[data-ground=l] #app>.hdr *,html[data-ground=l] #app .wk *,html[data-ground=l] #app>h2{color:#22231E}
html[data-ground=l] .card,html[data-ground=l] .wd,html[data-ground=l] #sheet,html[data-ground=l] #fs .card,html[data-ground=l] .nav{color:#F3F1EC}
.natl{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
.natl button{border:1px solid var(--edge);border-radius:18px;overflow:hidden;padding:0;background:rgba(255,255,255,.04);color:inherit;font:inherit;text-align:left}
.natl button.on{outline:2px solid #fff;outline-offset:1px}.natl .sw{height:64px;display:flex}.natl .sw i{flex:6}.natl .sw i+i{flex:3}.natl .sw i+i+i{flex:1}
.natl b{display:block;padding:8px 10px 0;font-size:14px}.natl small{display:block;padding:0 10px 10px;color:var(--dim);font-size:12px}`;document.head.appendChild(st)})();
function natApply(){const R=document.documentElement,L=S.nat&&NAT[S.nat];if(!L){delete R.dataset.look;delete R.dataset.ground;return}
 R.dataset.look=S.nat;R.dataset.ground=L.g;R.style.setProperty('--ac',L.ac);R.style.setProperty('--on-ac',L.on);R.style.setProperty('--cg',L.cg)}
function natSet(id){if(!NAT[id])id='basalt'; /* no classic look since 2.0 */const L=NAT[id];S.nat=id;S.p=L.p;S.s=L.s;S.tone=L.tone;S.lights=null;save();natApply();try{applyBg()}catch(_){}try{applyLights()}catch(_){}render()}
{const _r=render;render=function(){natApply();return _r.apply(this,arguments)}}
function natSheet(){sheet(`<h2>Look</h2><p class="sm" style="margin:-2px 0 12px">Each look comes from something in nature. Your widgets stay dark glass.</p><div class="natl">${Object.entries(NAT).map(([k,L])=>`<button class="${S.nat===k?'on':''}" data-a="natpick" data-i="${k}"><span class="sw"><i style="background:${L.tone}"></i><i style="background:${L.p}"></i><i style="background:${L.s}"></i></span><b>${L.n}</b><small>${L.from}</small></button>`).join('')}</div>
 <button class="btn big" data-a="natcu" style="margin-top:12px">Make your own colours</button><button class="btn big on" data-a="shx">Done</button>`)}
window.addEventListener('click',e=>{const el=e.target.closest('[data-a=natpick],[data-a=natopen]');if(!el)return;e.stopImmediatePropagation();e.preventDefault();if(el.dataset.a==='natopen')return natSheet();natSet(el.dataset.i||null);natSheet()},true);
{const _ss=settingsSheet;settingsSheet=function(){const r=_ss.apply(this,arguments);try{const L=$('#sheet .setl');if(L&&!L.querySelector('[data-a=natopen]')){L.insertAdjacentHTML('afterbegin',`<button data-a="natopen">${ico('<path d="M5 19c0-8 5-13 14-14-1 9-6 14-14 14z"/>')}<span>Look<small>${S.nat&&NAT[S.nat]?NAT[S.nat].n:'Classic'}</small></span></button>`);setGroup()}}catch(_){}return r}}
try{const g=SETG.find(x=>x[0]==='Look and feel');if(g&&!g[1].includes('natopen'))g[1].unshift('natopen')}catch(_){}
natApply();

