/* ===== v106: every widget in the same style, with a picture of the data at the wider sizes ===== */
// Research notes for this block:
// - One pattern everywhere (small label, one big number, a short line, then a visual) so each widget is read the same
//   way at a glance (Apple HIG, Widgets: "glanceable", one key piece of information; Nielsen's heuristic 4,
//   consistency).
// - The wider sizes show the data as a small chart instead of more words: people pick out trends and gaps from a
//   simple graphic much faster than from text (Cleveland and McGill 1984; Tufte's "data-ink" and sparklines, 2006).
// - Charts use length and position (bars, a ring of days), the encodings people judge most accurately.
(function(){const st=document.createElement('style');st.textContent=`
html[data-look] .wv2{display:flex;flex-direction:column;height:100%;min-height:0;color:#F3F1EC}
html[data-look] .wv2 .wl{display:flex!important;justify-content:flex-start!important;text-align:left!important;width:100%;align-self:stretch}
html[data-look] .wv2 .wl{margin:0}
html[data-look] .wv2 .big{font-family:'Archivo',system-ui,sans-serif;font-size:34px;font-weight:900;font-stretch:70%;line-height:1;letter-spacing:-.005em;margin-top:auto}
html[data-look] .wv2 .big small{font-family:system-ui,sans-serif;font-stretch:100%;font-size:15px;font-weight:700;color:rgba(243,241,236,.6);letter-spacing:0}
html[data-look] .wv2 .sub{font-size:12.5px;color:rgba(243,241,236,.66);margin-top:3px;line-height:1.3;overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}
html[data-look] .wv2.m{flex-direction:row;align-items:stretch;gap:14px}
html[data-look] .wv2.m>.l{flex:none;width:44%;display:flex;flex-direction:column;min-width:0}
html[data-look] .wv2.m>.r{flex:1;min-width:0;display:flex;align-items:center;justify-content:flex-end}
html[data-look] .wv2.m>.r>svg{width:100%}
html[data-look] .wv2.m>.r>.bigico{width:78px;height:78px;color:color-mix(in srgb,var(--ac) 70%,#fff);opacity:.85}
html[data-look] .wv2.m>.r>.bigico svg{width:100%;height:100%}
html[data-look] .wv2.lg>.art{flex:1;min-height:0;display:flex;align-items:center;justify-content:center;margin:10px 0}
html[data-look] .wv2 .art svg{display:block;width:100%;height:100%;overflow:visible}
html[data-look] .wv2 .rows{display:flex;flex-direction:column;margin-top:8px;font-size:13px}
html[data-look] .wv2 .rows div{display:flex;justify-content:space-between;gap:8px;padding:5px 0;border-top:1px solid rgba(255,255,255,.08)}
html[data-look] .wv2 .rows span+span{color:rgba(243,241,236,.62);white-space:nowrap}
html[data-look] .wv2 .ico{position:absolute;right:12px;top:10px;width:30px;height:30px;color:color-mix(in srgb,var(--ac) 75%,#fff);opacity:.9}
html[data-look] .wv2 .ico svg{width:100%;height:100%}
html[data-look] .wv2 .spl{display:flex;flex-direction:column;gap:4px;width:100%}
html[data-look] .wv2.m .spl .spck{width:20px;height:20px}html[data-look] .wv2.m .spl .sprow{font-size:13px;padding:2px 0;border:0}
html[data-look] .wv2 .spl .sprow{display:flex;align-items:center;gap:9px;font-size:13.5px;min-width:0}
html[data-look] .wv2 .spl .sprow span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
html[data-look] .wv2 .spl .spck{width:22px;height:22px;flex:none}
html[data-look] .wv2 .spd2{display:flex;gap:5px;margin-bottom:8px}.wv2 .spd2 i{width:16px;height:16px;border-radius:50%;border:2px solid rgba(243,241,236,.5);box-sizing:border-box}.wv2 .spd2 i.on{background:#F3F1EC;border-color:#F3F1EC}
html[data-look] .wv2 .wbtn{all:unset;cursor:pointer;margin-top:10px;align-self:flex-start;padding:9px 16px;border-radius:12px;background:var(--ac);color:var(--on-ac);font-weight:800;font-size:14px}`;document.head.appendChild(st)})();
const IC2={leaf:'<path d="M5 19c0-8 5-13 14-14-1 9-6 14-14 14z"/><path d="M5 19 13 11"/>',moon:'<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/>',bag:'<rect x="4" y="8" width="16" height="12" rx="3"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>',flag:'<path d="M5 21V4h11l-2 4 2 4H5"/>',pill:'<rect x="3.5" y="8.5" width="17" height="7" rx="3.5" transform="rotate(-35 12 12)"/><path d="M9.6 8.6l4.8 6.8"/>'};
const icoW=k=>`<span class="ico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${IC2[k]}</svg></span>`;
function W2(l,o){const lab=wlab(o.ic||'',o.lab),txt=`<span class="big">${o.big}</span>${o.sub?`<span class="sub">${o.sub}</span>`:''}`;
 if(l.w===1)return`<div class="wv2">${lab}${o.icon?icoW(o.icon):''}${txt}</div>`;
 if(l.h===1)return`<div class="wv2 m"><div class="l">${lab}${txt}</div><div class="r">${o.art||''}</div></div>`;
 return`<div class="wv2 lg">${lab}<div style="margin-top:8px">${txt.replace('margin-top:auto','')}</div><div class="art">${o.artL||o.art||''}</div>${o.rows||''}</div>`}
const AC=()=>getComputedStyle(document.documentElement).getPropertyValue('--ac').trim()||'#E0643A';
// charts
function barsSVG(vals,max,o={}){const n=vals.length,w=100,h=o.h||60,g=o.gap??(n>12?2:5),bw=(w-g*(n-1))/n,ac=o.c||AC();
 return`<svg viewBox="0 0 ${w} ${h+(o.lab?12:0)}" preserveAspectRatio="none" style="height:${o.px||64}px">${vals.map((v,i)=>{const bh=Math.max(3,Math.min(1,(v||0)/Math.max(1,max))*h),x=i*(bw+g);const hi=o.hi===i;return`<rect x="${x.toFixed(1)}" y="${(h-bh).toFixed(1)}" width="${bw.toFixed(1)}" height="${bh.toFixed(1)}" rx="${Math.min(3,bw/2)}" fill="${o.cf?o.cf(v,i):(hi?'#F3F1EC':v>=max?ac:'rgba(243,241,236,.35)')}"/>${o.lab?`<text x="${(x+bw/2).toFixed(1)}" y="${h+10}" text-anchor="middle" font-size="7" font-weight="700" fill="rgba(243,241,236,.5)">${o.lab[i]}</text>`:''}`}).join('')}${o.goal?`<line x1="0" x2="${w}" y1="${(h-h*o.goal/max).toFixed(1)}" y2="${(h-h*o.goal/max).toFixed(1)}" stroke="rgba(243,241,236,.35)" stroke-dasharray="2 2" stroke-width=".6"/>`:''}</svg>`}
function cycRing(n,size){const st=cycStats(),len=st.len||28,pl=st.pl||5,day=Math.min(len,n.day),ov=len-14,R=40,cx=50,cy=50,seg=360/len;let p='';
 for(let i=0;i<len;i++){const a0=(i*seg-90+1.2)*Math.PI/180,a1=((i+1)*seg-90-1.2)*Math.PI/180,x0=cx+R*Math.cos(a0),y0=cy+R*Math.sin(a0),x1=cx+R*Math.cos(a1),y1=cy+R*Math.sin(a1);
  const col=i<pl?'#FF6B8B':i>=ov-3&&i<=ov+1?'#7FD8DB':'rgba(243,241,236,.18)';p+=`<path d="M${x0.toFixed(2)} ${y0.toFixed(2)}A${R} ${R} 0 0 1 ${x1.toFixed(2)} ${y1.toFixed(2)}" stroke="${col}" stroke-width="${i===day-1?11:7}" fill="none" stroke-linecap="butt" ${i===day-1?'':'opacity=".95"'}/>`}
 const a=((day-.5)*seg-90)*Math.PI/180;p+=`<circle cx="${(cx+R*Math.cos(a)).toFixed(2)}" cy="${(cy+R*Math.sin(a)).toFixed(2)}" r="6" fill="#F3F1EC" stroke="#141414" stroke-width="2"/>`;
 return`<svg viewBox="0 0 100 100" style="width:${size}px;height:${size}px">${p}<text x="50" y="48" text-anchor="middle" font-size="18" font-weight="900" fill="#F3F1EC" font-family="Archivo,system-ui" style="font-stretch:70%">${day}</text><text x="50" y="62" text-anchor="middle" font-size="8" font-weight="700" fill="rgba(243,241,236,.55)" letter-spacing="1">OF ${len}</text></svg>`}
// the widgets
/* a wd() layer: now a handler in src/views/widgets.js (2.0 Phase 7) */
