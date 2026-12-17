/* ===== v138: the recovery body, redrawn: one smooth figure that scans in, glows where you're still recovering, turns
   front to back with a swipe, and zooms in on any muscle you tap, turned to an angle with its readout beside it ===== */
// Research notes for this block:
// - A soft heat map on a body outline is read faster and more accurately than a table of the same values, because
//   position does the work (Cleveland and McGill 1984, JASA, on position vs. lookup; body-map heat scales are the
//   standard in sports load reporting). Only muscles that are still recovering glow, so the eye lands on them:
//   fewer marks, each one meaning something (Tufte, The Visual Display of Quantitative Information, data-ink).
// - Callout lines that connect a label straight to the part it names remove the legend look-up step (Mayer's
//   spatial contiguity principle, Multimedia Learning 2009).
// - Motion is one short scan when the figure first comes into view, then only responses to a touch; animation
//   that explains a change helps, decorative looping motion distracts (Nielsen Norman Group, animation
//   guidance; Material motion guidelines). All of it is skipped under "reduce motion" (WCAG 2.2, 2.3.3).
// - Tapping a muscle zooms and pans to it instead of opening a separate page: a continuous zoom keeps people
//   oriented because they see where the detail sits in the whole (Bederson and Boltzman 1999, zoomable interfaces and
//   animation; Shneiderman 1996, 'overview first, zoom and filter, then details on demand').
// - The figure is drawn as level contour bands, the way optical 3D body scanners show a body (a point cloud turned
//   into a mesh avatar; Styku and Fit3D use a plain mannequin-style avatar, ShapeScale a mesh). It is one neutral
//   outline with no skin, face or sex markers, so nobody has to enter size or anything else to see themselves in it.
// - Zooming peels the surface back to the muscle with its fibre direction, like an anatomy atlas plate: layered
//   reveal shows detail only when asked for (progressive disclosure, Nielsen 2006).
// - Colour is never the only signal: every callout carries the muscle's name, per cent recovered and when it's
//   ready (WCAG 2.2, 1.4.1).
(function(){const st=document.createElement('style');st.textContent=`
.mux{position:relative;height:348px;margin:6px 0 0;touch-action:pan-y;user-select:none;-webkit-user-select:none}
.muxfig{position:absolute;left:50%;top:4px;width:128px;height:340px;margin-left:-64px;transform-origin:50% 50%}
.muxfig svg{position:absolute;inset:0;width:100%;height:100%;display:block;overflow:visible}
.muxfig svg.ht path[data-mu]{cursor:pointer}
.mux.pend svg.ht .heat{opacity:0}
.mux.go svg.ht .heat{animation:muxrev 1.25s cubic-bezier(.65,0,.35,1) both}
@keyframes muxrev{from{clip-path:inset(0 0 100% 0);opacity:1}to{clip-path:inset(0 0 0 0);opacity:1}}
.muxscan{position:absolute;left:-26px;right:-26px;top:0;height:1px;background:linear-gradient(90deg,transparent,var(--ac,#F07A4E) 30%,#fff 50%,var(--ac,#F07A4E) 70%,transparent);box-shadow:0 0 14px 2px color-mix(in srgb,var(--ac,#F07A4E) 60%,transparent);opacity:0;pointer-events:none}
.mux.go .muxscan{animation:muxsc 1.25s cubic-bezier(.65,0,.35,1) both}
@keyframes muxsc{0%{top:0;opacity:0}8%{opacity:1}92%{opacity:1}100%{top:100%;opacity:0}}
.muxln{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;overflow:visible}
.muxln path{fill:none;stroke:rgba(243,241,236,.5);stroke-width:1;vector-effect:non-scaling-stroke}
.muxln circle.d{fill:#F3F1EC}.muxln circle.r{fill:none;stroke:#F3F1EC;stroke-width:1;opacity:.5}
.muxlb{position:absolute;width:104px;pointer-events:none;line-height:1.2}
.muxlb.R{text-align:right}
.muxlb b{display:block;font-size:13px;font-weight:650;color:#F3F1EC;letter-spacing:.01em}
.muxlb span{display:block;font-size:11.5px;color:rgba(243,241,236,.62);margin-top:2px;white-space:nowrap}
.muxlb span i{font-style:normal;font-weight:700}
.muxrd{min-height:36px;margin:8px 2px 0;font-size:13px;line-height:1.4;color:rgba(243,241,236,.72);text-align:center}
.muxrd b{color:#F3F1EC;font-weight:650}
.muxsd{display:flex;justify-content:center;gap:4px;margin:6px 0 2px}
.muxsd button{all:unset;cursor:pointer;font-size:12.5px;font-weight:650;padding:6px 14px;border-radius:999px;color:rgba(243,241,236,.55);transition:color .2s,background .2s}
.muxsd button.on{color:#141412;background:#F3F1EC}
.mucard .mulg{margin-top:10px}
.mulg i{height:3px;border-radius:2px;background:linear-gradient(90deg,#E5484D,#EF7D3C 35%,#E9B44C 65%,rgba(126,146,170,.55))}

.mux{border-radius:18px}
.mux.zm{overflow:hidden;-webkit-mask-image:linear-gradient(180deg,transparent,#000 7%,#000 90%,transparent);mask-image:linear-gradient(180deg,transparent,#000 7%,#000 90%,transparent)}
.mux::after{content:'';position:absolute;inset:0;pointer-events:none;opacity:0;transition:opacity .5s;background:linear-gradient(90deg,transparent 44%,rgba(13,13,13,.88) 66%)}.mux.zm::after{opacity:1}
.muxpn,.muxbk,.muxln{z-index:2}
.mux::before{content:'';position:absolute;inset:0;border-radius:inherit;pointer-events:none;opacity:0;transition:opacity .5s;background:repeating-radial-gradient(circle at 30% 47%,transparent 0 37px,rgba(243,241,236,.05) 37px 38px);-webkit-mask-image:radial-gradient(circle at 30% 47%,#000 20%,transparent 68%);mask-image:radial-gradient(circle at 30% 47%,#000 20%,transparent 68%)}
.mux.zm::before{opacity:1}
.muxfig,.muxfig svg{will-change:transform}
.mux.zm .muxfig svg:not(.ht){opacity:.8}
.muxfig svg .selp{fill-opacity:.14;stroke:#F3F1EC;stroke-width:1;vector-effect:non-scaling-stroke;stroke-linejoin:round;pointer-events:none}
.muxfig svg .selr{fill:none;stroke:#F3F1EC;stroke-opacity:.45;stroke-width:1;vector-effect:non-scaling-stroke;stroke-dasharray:1.5 4;pointer-events:none}
.muxpn{position:absolute;right:2px;z-index:2;top:50%;width:45%;transform:translateY(-50%);pointer-events:none;line-height:1.2}
.muxpn .zsc{font-size:11.5px;font-weight:650;color:rgba(243,241,236,.55)}
.muxpn .znm{font-size:19px;font-weight:700;color:#F3F1EC;margin-top:2px}
.muxpn .zpc{margin-top:12px}
.muxpn .zpc b{font-family:'Archivo',system-ui,sans-serif;font-stretch:72%;font-size:44px;font-weight:900;line-height:.9;letter-spacing:-.01em}
.muxpn .zpc span{display:block;margin-top:5px;font-size:12.5px;color:rgba(243,241,236,.65)}
.muxpn .zbr{height:2px;border-radius:1px;background:rgba(255,255,255,.12);margin:10px 0 4px;overflow:hidden}
.muxpn .zbr i{display:block;height:100%;border-radius:1px;transform-origin:0 50%}
.muxpn dl{margin:8px 0 0;display:grid;grid-template-columns:auto 1fr;gap:5px 10px;font-size:12.5px}
.muxpn dt{color:rgba(243,241,236,.55)}.muxpn dd{margin:0;text-align:right;color:#F3F1EC;font-weight:600}
.muxpn .zly{display:flex;align-items:center;gap:6px;margin:10px 0 2px;font-size:11.5px;color:rgba(243,241,236,.55)}.muxpn .zly i{width:6px;height:6px;border-radius:50%;border:1px solid rgba(243,241,236,.5)}.muxpn .zly i.on{background:#F3F1EC;border-color:#F3F1EC;margin-left:8px}
.mux svg.ht .heat>g{animation:muxbr 5.2s ease-in-out infinite}@keyframes muxbr{50%{opacity:.8}}
.muxbk{all:unset;position:absolute;left:0;top:14px;cursor:pointer;display:flex;align-items:center;gap:5px;font-size:12.5px;font-weight:650;color:rgba(243,241,236,.8);padding:7px 12px 7px 8px;border-radius:999px;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.1)}
.muxbk svg{width:14px;height:14px}
.muxrd{transition:opacity .25s}.mux.zm~.muxrd{opacity:0}
@media(prefers-reduced-motion:reduce){.mux svg.ht .heat>g{animation:none}.muxfig,.muxfig svg{transition:none!important}.mux.go svg.ht .heat,.mux.go .muxscan{animation:none}.mux.pend svg.ht .heat{opacity:1}}
`;document.head.appendChild(st)})();

const MUXW=1.1;
// one smooth outline, drawn through points on the left half and mirrored; a neutral, average build
const MUXP=[[80,6],[72,9],[68,18],[68,27],[71,35],[75,40],[75,47],[66,52],[54,56],[46,61],[42,70],[41,84],[40,100],[38,118],[36,134],[34,152],[33,168],[31,178],[31,188],[35,194],[40,192],[43,183],[44,170],[47,152],[50,134],[51,120],[53,104],[55,90],[57,82],[57,98],[58,114],[60,130],[58,146],[55,162],[53,180],[53,200],[55,222],[58,244],[57,258],[56,276],[58,296],[61,314],[62,326],[58,336],[56,342],[62,345],[72,345],[74,338],[72,326],[73,306],[75,286],[74,266],[74,252],[76,232],[78,212],[80,198]].map(([x,y])=>[y<50?x:Math.round((80-(80-x)*MUXW)*10)/10,y]);
const muxCR=P=>{let d=`M${P[0][0]},${P[0][1]}`;for(let i=0;i<P.length-1;i++){const a=P[i-1]||P[i],b=P[i],c=P[i+1],e=P[i+2]||c,r=n=>Math.round(n*10)/10;d+=` C${r(b[0]+(c[0]-a[0])/6)},${r(b[1]+(c[1]-a[1])/6)} ${r(c[0]-(e[0]-b[0])/6)},${r(c[1]-(e[1]-b[1])/6)} ${c[0]},${c[1]}`}return d};
const MUXL=muxCR(MUXP),MUXR=muxCR(MUXP.map(p=>[160-p[0],p[1]]));
// the scan: level contour bands across the body, each bowed a little so the figure reads as a solid form
const MUXCT=(()=>{const P=MUXP,pl=[];for(let i=0;i<P.length-1;i++){const a=P[i-1]||P[i],b=P[i],c=P[i+1],e=P[i+2]||c,c1=[b[0]+(c[0]-a[0])/6,b[1]+(c[1]-a[1])/6],c2=[c[0]-(e[0]-b[0])/6,c[1]-(e[1]-b[1])/6];for(let t=0;t<1;t+=.125){const u=1-t;pl.push([u*u*u*b[0]+3*u*u*t*c1[0]+3*u*t*t*c2[0]+t*t*t*c[0],u*u*u*b[1]+3*u*u*t*c1[1]+3*u*t*t*c2[1]+t*t*t*c[1]])}}pl.push(P[P.length-1]);
 let d='',d5='',n=0;for(let y=9;y<345;y+=2.7,n++){const xs=[];for(let i=0;i<pl.length-1;i++){const a=pl[i],b=pl[i+1];if((a[1]<=y&&b[1]>y)||(b[1]<=y&&a[1]>y))xs.push(a[0]+(y-a[1])/(b[1]-a[1])*(b[0]-a[0]))}xs.sort((a,b)=>a-b);
  const sg=[];if(xs.length%2){const x=xs.pop();sg.push([x,160-x])}for(let i=0;i+1<xs.length;i+=2){sg.push([xs[i],xs[i+1]]);sg.push([160-xs[i+1],160-xs[i]])}
  sg.forEach(([a,b])=>{const w=b-a;if(w<1.4)return;const bow=Math.min(4.6,w*.16),s=`M${a.toFixed(1)},${y.toFixed(1)}Q${((a+b)/2).toFixed(1)},${(y+bow).toFixed(1)} ${b.toFixed(1)},${y.toFixed(1)}`;if(n%6===0)d5+=s;else d+=s})}return[d,d5]})();
// which way each muscle's fibres run (degrees from level), for the layer under the surface
const MUXFA={chest:12,uchest:24,fdelt:74,sdelt:88,rdelt:34,traps:56,lats:60,ubk:14,lbk:88,bic:90,tri:90,fore:90,abs:0,obl:50,glu:34,abd:70,quad:90,ham:90,add:80,calf:90,hipf:70};
let MUXN=0;
// layers: 'base' = body and outline, 'heat' = glow and touch targets, 'all' = both in one drawing (widgets)
function muxSvg(B,L,layer){const id='mx'+(++MUXN),parts=Object.entries(B.parts),SX=`transform="translate(80 0) scale(${MUXW} 1) translate(-80 0)"`,deep=layer==='base';
 const angs=deep?[...new Set(parts.flatMap(([k])=>{const a=MUXFA[k]==null?90:MUXFA[k];return[a,180-a]}))]:[];
 const defs=`<defs><clipPath id="${id}c"><path d="${MUXL} L80.6,198 L80.6,6 Z"/><path d="${MUXR} L79.4,198 L79.4,6 Z"/></clipPath><filter id="${id}b" x="-30%" y="-10%" width="160%" height="120%"><feGaussianBlur stdDeviation="3.6"/></filter><linearGradient id="${id}g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".1"/><stop offset=".5" stop-color="#fff" stop-opacity=".05"/><stop offset="1" stop-color="#fff" stop-opacity=".02"/></linearGradient>${deep?`<clipPath id="${id}k"><circle class="zc" r="0"/></clipPath><mask id="${id}m" maskUnits="userSpaceOnUse" x="14" y="0" width="132" height="352"><rect x="14" y="0" width="132" height="352" fill="#fff"/><circle class="zc" r="0" fill="#000"/></mask>${angs.map(a=>`<pattern id="${id}f${a}" width="2.2" height="2.2" patternUnits="userSpaceOnUse" patternTransform="rotate(${a})"><rect width="2.2" height=".5" fill="#F3F1EC" opacity=".34"/></pattern>`).join('')}`:''}</defs>`;
 const surf=`<g clip-path="url(#${id}c)"><rect x="14" y="0" width="132" height="352" fill="url(#${id}g)"/><path d="${MUXCT[0]}" fill="none" stroke="#F3F1EC" stroke-opacity=".2" stroke-width=".4"/><path d="${MUXCT[1]}" fill="none" stroke="#F3F1EC" stroke-opacity=".42" stroke-width=".5"/></g>`;
 const under=deep?`<g class="mlay" clip-path="url(#${id}k)"><g clip-path="url(#${id}c)"><rect x="14" y="0" width="132" height="352" fill="#fff" opacity=".03"/><g ${SX} stroke="#F3F1EC" stroke-opacity=".5" stroke-width=".45" stroke-linejoin="round">${parts.map(([k,d])=>{const a=MUXFA[k]==null?90:MUXFA[k];return`<path d="${d}" fill="url(#${id}f${a})"/><path d="${MIR(d)}" fill="url(#${id}f${180-a})"/>`}).join('')}</g></g></g>`:'';
 const base=`${deep?`<g class="ctr" mask="url(#${id}m)">${surf}</g>`:surf}${under}<g fill="none" stroke="#F3F1EC" stroke-opacity=".5" stroke-width=".7" stroke-linejoin="round"><path d="${MUXL}"/><path d="${MUXR}"/></g>`;
 const hot=parts.filter(([k])=>((L[k]||{}).lv||0)>.05);
 const heat=`<g class="heat"><g clip-path="url(#${id}c)"><g filter="url(#${id}b)" ${SX}>${hot.map(([k,d])=>{const lv=L[k].lv,c=muCol(lv),o=(.42+.58*lv).toFixed(2);return`<path d="${d}" fill="${c}" opacity="${o}"/><path d="${MIR(d)}" fill="${c}" opacity="${o}"/>`}).join('')}</g></g></g>`;
 const hit=layer==='heat'?`<g class="hitg" fill="transparent" ${SX}>${parts.map(([k,d])=>`<path d="${d}" data-mu="${k}" data-s="L"><title>${MUS[k][0]}</title></path><path d="${MIR(d)}" data-mu="${k}" data-s="R"><title>${MUS[k][0]}</title></path>`).join('')}</g>`:'';
 return`<svg viewBox="14 0 132 352" ${layer==='heat'?'class="ht"':'role="img" aria-label="Muscle recovery"'}>${defs}${layer==='heat'?'':layer==='all'?heat+base:base}${layer==='heat'?heat:''}${hit}</svg>`}
muFig=function(B,L){return muxSvg(B,L,'all')};

const MUX={side:null,sel:null,seen:0};
const muxSideLv=(B,L)=>Object.keys(B.parts).reduce((a,k)=>a+((L[k]||{}).lv||0),0);
function muxFigHTML(L){const B=MUX.side==='b'?BODYB:BODYF;return muxSvg(B,L,'base')+muxSvg(B,L,'heat')+'<i class="muxscan"></i>'}
function muxHTML(L){if(!MUX.side)MUX.side=muxSideLv(BODYB,L)>muxSideLv(BODYF,L)?'b':'f';
 return`<div class="mux" tabindex="-1"><div class="muxfig">${muxFigHTML(L)}</div><svg class="muxln"></svg></div><div class="muxsd" role="tablist"><button data-a="muxside" data-i="f" class="${MUX.side==='f'?'on':''}">Front</button><button data-a="muxside" data-i="b" class="${MUX.side==='b'?'on':''}">Back</button></div><div class="muxrd"></div>`}
muBody=function(L,lab){return lab?muxHTML(L):`<div class="mubody"><div>${muFig(BODYF,L)}</div><div>${muFig(BODYB,L)}</div></div>`};
muCard=function(){const M=muLoad(),miss=muMissing();
 return`<div class="card mucard"><div class="mut"><h2>Recovery</h2><button data-a="muopen">Details</button></div>${muxHTML(M.m)}${muLegend()}
 ${miss.length?`<div class="munudge"><span>${miss.length===1?`Swell can’t tell what “${esc(miss[0].n)}” works.`:`${miss.length} exercises need their muscles picked.`}</span><button class="btn" data-a="mufix">Pick</button></div>`:''}</div>`};

// callouts: the three most worked muscles on this side, or the one you tapped
function muxDraw(el,anim){const M=muLoad(),L=M.m,B=MUX.side==='b'?BODYB:BODYF,ln=el.querySelector('.muxln'),rd=el.parentElement.querySelector('.muxrd');if(!ln)return;
 if(MUX.sel&&B.parts[MUX.sel])return muxZoom(el,M,anim);if(muxUnzoom(el)&&!MRM()){clearTimeout(MUX.t);MUX.t=setTimeout(()=>{if(el.isConnected&&!MUX.sel)muxDraw(el,true)},740);return}
 el.querySelectorAll('.muxlb').forEach(x=>x.remove());const W=el.clientWidth,H=el.clientHeight,er=el.getBoundingClientRect();ln.setAttribute('viewBox',`0 0 ${W} ${H}`);
 let ks=Object.keys(B.parts).filter(k=>((L[k]||{}).lv||0)>.05).sort((a,b)=>L[b].lv-L[a].lv).slice(0,3);
 const items=ks.map((k,i)=>{const s=i%2?'R':'L',p=el.querySelector(`svg.ht [data-mu="${k}"][data-s="${s}"]`);if(!p)return null;const r=p.getBoundingClientRect();return{k,s,ax:r.left+r.width/2-er.left,ay:r.top+r.height/2-er.top}}).filter(Boolean);
 ['L','R'].forEach(s=>{const g=items.filter(x=>x.s===s).sort((a,b)=>a.ay-b.ay);let last=-99;g.forEach(x=>{x.ly=Math.max(34,Math.min(H-8,Math.max(x.ay-10,last+46)));last=x.ly})});
 let svg='';items.forEach((x,i)=>{const o=L[x.k]||{},lv=o.lv||0,pc=Math.round((1-lv)*100),lw=104,x0=x.s==='L'?0:W,x1=x.s==='L'?lw+4:W-lw-4,dly=anim?i*140:0;
  const d=`M${x.ax.toFixed(1)},${x.ay.toFixed(1)} L${x1},${x.ly} L${x0},${x.ly}`;
  svg+=`<circle class="r" cx="${x.ax.toFixed(1)}" cy="${x.ay.toFixed(1)}" r="5" data-d="${dly}"/><circle class="d" cx="${x.ax.toFixed(1)}" cy="${x.ay.toFixed(1)}" r="1.8"/><path d="${d}" data-d="${dly}"/>`;
  const lb=document.createElement('div');lb.className='muxlb '+x.s;lb.style.cssText=`${x.s==='L'?'left:0':'right:0'};bottom:${H-x.ly+5}px`;
  lb.innerHTML=`<b>${esc(MUS[x.k][0])}</b><span>${lv>.05?`<i style="color:${muCol(lv)}">${pc}%</i> · ${muReady(o.ready)}`:'Ready'}</span>`;el.appendChild(lb);
  if(anim&&!MRM())lb.animate([{opacity:0,transform:'translateY(4px)'},{opacity:1,transform:'none'}],{duration:320,delay:dly+260,easing:'cubic-bezier(.16,1,.3,1)',fill:'backwards'})});
 ln.innerHTML=svg;
 if(anim&&!MRM()){ln.querySelectorAll('path').forEach(p=>{const n=p.getTotalLength();p.style.strokeDasharray=n;p.animate([{strokeDashoffset:n},{strokeDashoffset:0}],{duration:420,delay:+p.dataset.d,easing:'cubic-bezier(.65,0,.35,1)',fill:'backwards'})});
  ln.querySelectorAll('circle.r').forEach(c=>c.animate([{r:1,opacity:.9},{r:9,opacity:0}],{duration:700,delay:+c.dataset.d,easing:'ease-out',fill:'both'}))}
 if(rd){if(MUX.sel&&MUS[MUX.sel]){const k=MUX.sel,o=L[k]||{},lv=o.lv||0,w=Math.round((M.wk[k]||0)*10)/10;
   rd.innerHTML=`<b>${esc(MUS[k][0])}</b> ${lv>.05?`${Math.round((1-lv)*100)}% recovered, ready ${muReady(o.ready)}`:'is ready to train'}. ${o.last?`Last trained ${new Date(o.last).toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'short'})}, `:''}${w} set${w===1?'':'s'} this week.`}
  else{const all=Object.keys(MUS),avg=Math.round(all.reduce((a,k)=>a+(1-((L[k]||{}).lv||0)),0)/all.length*100);rd.innerHTML=`<b>${avg}% recovered</b> overall. ${items.length?'Tap a muscle to zoom in.':'Everything on this side is ready to train.'}`}}}

// zooming: the figure glides so the muscle sits left of centre, turned a little, with its readout on the right
const MUXE='cubic-bezier(.16,1,.3,1)';
function muxUnzoom(el){if(!el.classList.contains('zm'))return false;el.classList.remove('zm');const f=el.querySelector('.muxfig');f.style.transform='translate(0px,0px) scale(1)';f.querySelectorAll('svg').forEach(s=>s.style.transform='');
 el.querySelectorAll('.selp,.selr,.muxpn,.muxbk').forEach(x=>x.remove());el.querySelectorAll('.zc').forEach(c=>c.setAttribute('r',0));el.querySelector('.muxln').innerHTML='';return true}
function muxZoom(el,M,anim){const k=MUX.sel,L=M.m,f=el.querySelector('.muxfig'),ln=el.querySelector('.muxln'),ht=f.querySelector('svg.ht'),p=ht&&(ht.querySelector(`[data-mu="${k}"][data-s="${MUX.ss||'L'}"]`)||ht.querySelector(`[data-mu="${k}"]`));if(!p)return;
 const W=el.clientWidth,H=el.clientHeight,b0=p.getBBox(),bb={x:80+(b0.x-80)*MUXW,y:b0.y,width:b0.width*MUXW,height:b0.height},u=f.clientWidth/132,px=(bb.x+bb.width/2-14)*u,py=(bb.y+bb.height/2)*u,z=Math.max(1.9,Math.min(3.3,118/(Math.max(bb.width,bb.height*.8)*u))),X=W*.3,Y=H*.47,mv=anim&&!MRM();
 el.querySelectorAll('.muxlb,.selp,.selr,.muxpn,.muxbk').forEach(x=>x.remove());ln.innerHTML='';ln.setAttribute('viewBox',`0 0 ${W} ${H}`);el.classList.remove('pend');el.classList.add('zm');
 const tr=mv?`transform .72s ${MUXE}`:'none';f.style.transformOrigin='0 0';f.style.transition=tr;f.style.transform=`translate(${(X-f.offsetLeft-z*px).toFixed(1)}px,${(Y-f.offsetTop-z*py).toFixed(1)}px) scale(${z.toFixed(3)})`;
 const right=MUX.ss==='R';f.querySelectorAll('svg').forEach(s=>{s.style.transformOrigin=`${px.toFixed(1)}px ${py.toFixed(1)}px`;s.style.transition=tr;s.style.transform=`perspective(560px) rotateY(${right?-20:-14}deg) rotateX(5deg)`});
 const NS='http://www.w3.org/2000/svg',o=L[k]||{},lv=o.lv||0,col=lv>.05?muCol(lv):'#8FA3B8',sp=document.createElementNS(NS,'path');sp.setAttribute('d',p.getAttribute('d'));sp.setAttribute('class','selp');sp.setAttribute('fill',col);
 const rg=document.createElementNS(NS,'circle');rg.setAttribute('class','selr');rg.setAttribute('cx',bb.x+bb.width/2);rg.setAttribute('cy',bb.y+bb.height/2);const rr=Math.max(bb.width,bb.height)/2+5;rg.setAttribute('r',rr);ht.appendChild(rg);(ht.querySelector('.hitg')||ht).appendChild(sp);
 // the surface peels back inside the ring to show the muscle underneath
 f.querySelectorAll('.zc').forEach(c=>{c.setAttribute('cx',bb.x+bb.width/2);c.setAttribute('cy',bb.y+bb.height/2);c.setAttribute('r',rr);c.style.transformBox='fill-box';c.style.transformOrigin='center';if(mv)c.animate([{transform:'scale(0)'},{transform:'scale(1)'}],{duration:900,delay:560,easing:'cubic-bezier(.65,0,.35,1)',fill:'backwards'})});
 const pc=Math.round((1-lv)*100),w=Math.round((M.wk[k]||0)*10)/10,pn=document.createElement('div');pn.className='muxpn';
 pn.innerHTML=`${MUS[k][1]!==MUS[k][0]?`<div class="zsc">${esc(MUS[k][1])}</div>`:''}<div class="znm">${esc(MUS[k][0])}</div><div class="zpc"><b style="color:${lv>.05?col:'#F3F1EC'}">${pc}%</b><span>recovered</span></div><div class="zbr"><i style="width:${pc}%;background:${lv>.05?col:'#7FD6A0'}"></i></div><div class="zly"><i></i>Surface<i class="on"></i>Muscle</div><dl><dt>Ready</dt><dd>${lv>.05?muReady(o.ready):'now'}</dd><dt>Last trained</dt><dd>${o.last?new Date(o.last).toLocaleDateString('en-GB',{day:'numeric',month:'short'}):'Not lately'}</dd><dt>This week</dt><dd>${w} set${w===1?'':'s'}</dd></dl>`;el.appendChild(pn);
 const bk=document.createElement('button');bk.className='muxbk';bk.dataset.a='muxout';bk.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>Whole body';el.appendChild(bk);
 const x1=X+rr*u*z*.72,x2=W-pn.offsetWidth-8;ln.innerHTML=x2>x1+6?`<circle class="d" cx="${x1.toFixed(1)}" cy="${Y}" r="1.8"/><path d="M${x1.toFixed(1)},${Y} L${x2},${Y}"/>`:'';
 if(mv){const n=sp.getTotalLength();sp.style.strokeDasharray=n;sp.animate([{strokeDashoffset:n,fillOpacity:0},{strokeDashoffset:0,fillOpacity:.14}],{duration:700,delay:260,easing:'cubic-bezier(.65,0,.35,1)',fill:'backwards'});
  rg.animate([{opacity:0,transform:'scale(1.5)'},{opacity:1,transform:'scale(1)'}],{duration:600,delay:200,easing:MUXE,fill:'backwards'});rg.style.transformOrigin=`${bb.x+bb.width/2}px ${bb.y+bb.height/2}px`;
  ln.querySelectorAll('path').forEach(q=>{const m=q.getTotalLength();q.style.strokeDasharray=m;q.animate([{strokeDashoffset:m},{strokeDashoffset:0}],{duration:380,delay:480,easing:'cubic-bezier(.65,0,.35,1)',fill:'backwards'})});ln.querySelectorAll('circle').forEach(c=>c.animate([{opacity:0},{opacity:1}],{duration:200,delay:460,fill:'backwards'}));
  pn.animate([{opacity:0,transform:'translate(12px,-50%)'},{opacity:1,transform:'translate(0,-50%)'}],{duration:460,delay:420,easing:MUXE,fill:'backwards'});bk.animate([{opacity:0},{opacity:1}],{duration:300,delay:420,fill:'backwards'});
  const bi=pn.querySelector('.zbr i');bi.animate([{transform:'scaleX(0)'},{transform:'scaleX(1)'}],{duration:700,delay:620,easing:MUXE,fill:'backwards'})}}
function muxStart(el){el.dataset.i=1;const fresh=Date.now()-MUX.seen>90000&&!MRM();if(fresh)MUX.sel=null;
 if(!fresh){muxDraw(el,false);return}
 el.classList.add('pend');const go=()=>{if(el.dataset.go)return;el.dataset.go=1;MUX.seen=Date.now();el.classList.remove('pend');el.classList.add('go');try{navigator.vibrate&&navigator.vibrate(6)}catch(_){}setTimeout(()=>{if(el.isConnected)muxDraw(el,true)},900)};
 if('IntersectionObserver'in window){const io=new IntersectionObserver(es=>{if(es.some(e=>e.isIntersecting)){io.disconnect();go()}},{threshold:.55});io.observe(el)}else go()}
{let q=0;const scan=()=>{q=0;document.querySelectorAll('.mux:not([data-i])').forEach(el=>{try{muxStart(el)}catch(_){}})};
 new MutationObserver(()=>{if(!q)q=requestAnimationFrame(scan)}).observe(document.body,{childList:true,subtree:true});
 addEventListener('resize',()=>document.querySelectorAll('.mux[data-i]').forEach(el=>{try{muxDraw(el,false)}catch(_){}}))}
// turning: the figure narrows to an edge, swaps side and opens again
function muxTurn(el,side){if(side===MUX.side)return;MUX.side=side;MUX.sel=null;const f=el.querySelector('.muxfig'),L=muLoad().m;muxUnzoom(el);f.style.transition='none';f.style.transform='';f.style.transformOrigin='';
 el.parentElement.querySelectorAll('.muxsd button').forEach(b=>b.classList.toggle('on',b.dataset.i===side));el.querySelectorAll('.muxlb').forEach(x=>x.remove());el.querySelector('.muxln').innerHTML='';el.classList.remove('go','pend');
 const fin=()=>{f.innerHTML=muxFigHTML(L);muxDraw(el,true)};try{navigator.vibrate&&navigator.vibrate(6)}catch(_){}
 if(MRM()){fin();return}
 f.animate([{transform:'scaleX(1)',filter:'brightness(1)'},{transform:'scaleX(.02)',filter:'brightness(1.8)'}],{duration:170,easing:'cubic-bezier(.55,0,.9,.45)'}).onfinish=()=>{f.innerHTML=muxFigHTML(L);f.animate([{transform:'scaleX(.02)',filter:'brightness(1.8)'},{transform:'scaleX(1)',filter:'brightness(1)'}],{duration:260,easing:'cubic-bezier(.16,1,.3,1)'}).onfinish=()=>muxDraw(el,true)}}
window.addEventListener('click',e=>{const t=e.target;if(!t.closest)return;const sd=t.closest('[data-a=muxside]');
 if(sd){e.stopImmediatePropagation();e.preventDefault();const el=sd.parentElement.parentElement.querySelector('.mux');if(el)muxTurn(el,sd.dataset.i);return}
 const el=t.closest('.mux');if(!el||MUX.sw)return;e.stopImmediatePropagation();const m=t.closest('[data-mu]');const k=m?m.dataset.mu:null;const same=k&&k===MUX.sel&&m.dataset.s===MUX.ss;MUX.sel=k&&!same&&!t.closest('.muxbk')?k:null;if(m)MUX.ss=m.dataset.s;try{navigator.vibrate&&navigator.vibrate(4)}catch(_){}muxDraw(el,true)},true);
{let s=null;addEventListener('touchstart',e=>{const el=e.target.closest&&e.target.closest('.mux');s=el?{el,x:e.touches[0].clientX,y:e.touches[0].clientY}:null;MUX.sw=0},{passive:true});
 addEventListener('touchend',e=>{if(!s)return;const t=e.changedTouches[0],dx=t.clientX-s.x,dy=t.clientY-s.y;if(Math.abs(dx)>44&&Math.abs(dx)>Math.abs(dy)*1.5){MUX.sw=1;setTimeout(()=>MUX.sw=0,350);muxTurn(s.el,MUX.side==='f'?'b':'f')}s=null},{passive:true})}

{const R=RELEASES.find(r=>r.v===APP_VER);if(R){R.items.push({i:WIS.body.replace(/^<svg[^>]*>|<\/svg>$/g,''),h:'A new recovery body',p:'One clean figure that glows where you’re still recovering. Tap a muscle to zoom in on it, and swipe to turn the body round.'});R.items.push({i:'<path d="M4 7h16M4 12h10M4 17h13"/>',h:'A tidier look',p:'A floating tab bar, calmer cards and fixes across every page.'})}}

