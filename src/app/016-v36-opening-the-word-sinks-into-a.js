/* ===== v36: opening: the word sinks into a water line, a wave rises out of it and the logo builds around the wave ===== */
spRun=function(d,finish){
 const q=s=>d.querySelector(s),cl=v=>v<0?0:v>1?1:v,lerp=(a,b,k)=>a+(b-a)*k,seg=(t,a,b)=>cl((t-a)/(b-a));
 const eio=k=>k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2,eout=k=>1-Math.pow(1-k,4),ein=k=>k*k*k,eback=(k,c=1.15)=>k<=0?0:k>=1?1:1+(c+1)*Math.pow(k-1,3)+c*Math.pow(k-1,2);
 const CX=180,CY=300,SC=.7,ns='http://www.w3.org/2000/svg',mk=(tag,at,par)=>{const e=document.createElementNS(ns,tag);for(const k in at)e.setAttribute(k,at[k]);par.appendChild(e);return e};
 const fs=74,tc=q('#qtc');tc.setAttribute('font-size',fs);tc.setAttribute('x',CX);const base=CY+fs*.3;tc.setAttribute('y',base);
 const bb=tc.getBBox(),G={x0:bb.x,x1:bb.x+bb.width,top:bb.y+bb.height*.14,bot:base+4};
 const svg=q('svg'),defs=q('defs'),logo=q('#qlogo'),word=q('#qword');
 const HY=CY+SC*(165.7-120),HX0=CX+SC*(20-120),HX1=CX+SC*(220-120),W0=(G.x1-G.x0)/2+12;
 // the word is hidden below the water line as it sinks
 const wc=mk('clipPath',{id:'qwlc'},defs);mk('rect',{x:-400,y:-1000,width:1200,height:1000+HY},wc);
 const wg=document.createElementNS(ns,'g');wg.setAttribute('clip-path','url(#qwlc)');word.parentNode.insertBefore(wg,word);wg.appendChild(word);
 const ln=mk('path',{fill:'none',stroke:'#eef2f8','stroke-width':2.4*SC,'stroke-linecap':'round','stroke-linejoin':'round'},svg);
 q('#qring').setAttribute('opacity',0);
 const dr=(e,k)=>{e.setAttribute('stroke-dasharray',`${k.toFixed(4)} 2`);e.setAttribute('visibility',k>0?'visible':'hidden')},pl=e=>{e.setAttribute('pathLength',1);dr(e,0)};
 const arcs=mk('g',{fill:'none',stroke:'#eef2f8','stroke-width':2.6,'stroke-linecap':'round'},logo);
 const AR=['M47.1 165.7 A86 86 0 0 1 120 34','M192.9 165.7 A86 86 0 0 0 120 34','M47.1 165.7 A86 86 0 0 0 120 206','M192.9 165.7 A86 86 0 0 1 120 206'].map(x=>{const e=mk('path',{d:x},arcs);pl(e);return e});
 const sc=q('[clip-path="url(#qsunc)"]'),sm=document.createElementNS(ns,'g');while(sc.firstChild)sm.appendChild(sc.firstChild);sc.appendChild(sm);
 q('#qsunlv').setAttribute('d','M0 0H240V165.7H0Z');
 // the wave: every point starts flat on the water line and rises in turn, so the swell travels and the crest curls over last
 const wl=q('#qwvLine'),wf=q('#qwvFill'),fc=[...q('#qface').children];fc.forEach(pl);
 const WD='M-4 156 C40 154 80 144 106 120 C124 102 136 80 160 70 C184 60 208 70 212 92 C214 104 206 112 198 108 C204 100 200 90 190 90 C177 92 170 106 170 122 C170 138 176 150 192 158';
 const N=WD.match(/-?[\d.]+/g).map(Number),PT=[];for(let k=0;k<N.length;k+=2)PT.push([N[k],N[k+1]]);
 const wave=t=>{const n=PT.length,ps=PT.map(([x,y],k)=>{const h=eback(seg(t,3500+k/(n-1)*650,3500+k/(n-1)*650+520));return[x,158+(y-158)*h]});
  let s=`M${ps[0][0]} ${ps[0][1].toFixed(2)}`;for(let k=1;k<ps.length;k+=3)s+=` C${ps[k][0]} ${ps[k][1].toFixed(2)} ${ps[k+1][0]} ${ps[k+1][1].toFixed(2)} ${ps[k+2][0]} ${ps[k+2][1].toFixed(2)}`;return s};
 q('#qwv').setAttribute('opacity',1);q('#qsea').setAttribute('stroke','#7fd6e6');q('#qhz').setAttribute('opacity',0);
 const surf=(level,A,ph,off,x0,x1)=>{let s='';for(let x=x0;x<=x1+6;x+=5){const y=level+A*Math.sin(x*.05+ph+off)+A*.45*Math.sin(x*.11-ph*1.4+off);s+=(s?'L':'M')+x.toFixed(1)+' '+y.toFixed(1)}return s};
 const kids=()=>[...document.querySelectorAll('#app > *')];let shown=false,swapped=false;
 const X0=5800,t0=performance.now();
 const frame=now=>{if(!d.isConnected)return;const t=now-t0,ph=t/1000*3.2;
  // 1. water fills the word, then keeps rippling gently while it waits
  const pf=seg(t,300,2000),level=lerp(G.bot+6,G.top-8,eio(pf)),A=t<2000?lerp(6,1.4,pf):lerp(1.4,.9,seg(t,2000,2400));
  const x0=G.x0-14,x1=G.x1+14,b=G.bot+40;q('#qwFront').setAttribute('d',surf(level,A,ph,0,x0,x1)+`L${x1} ${b}L${x0} ${b}Z`);q('#qwBack').setAttribute('d',surf(level-3,A*1.1,ph*.8,2.1,x0,x1)+`L${x1} ${b}L${x0} ${b}Z`);
  // 2. a water line draws out from the middle under the word
  const hw=W0*eout(seg(t,2050,2500))+(HX1-HX0)/2*0,cw=lerp(hw,(HX1-HX0)/2,eio(seg(t,3150,3650)));
  // 3. a small lift, then the word sinks below the line, speeding up as it goes
  const lift=-4*eio(seg(t,2400,2620)),sink=ein(seg(t,2620,3050))*(G.bot-bb.y+10);
  word.setAttribute('transform',`translate(0 ${(lift+sink).toFixed(2)})`);word.setAttribute('opacity',t>3100?0:1);
  // 4. ripples spread out along the line where it went under, then fade
  const rk=seg(t,2800,3700),ramp=3.2*Math.sin(Math.PI*Math.min(1,rk*3))*(1-rk);
  if(!swapped){let s='';const n=48;for(let k=0;k<=n;k++){const x=CX-cw+2*cw*k/n,dx=x-CX,y=HY+ramp*Math.exp(-Math.pow(dx/(30+rk*90),2))*Math.sin(dx*.16-rk*14);s+=(k?'L':'M')+x.toFixed(1)+' '+y.toFixed(2)}ln.setAttribute('d',cw>.5?s:'');}
  if(t>=3650&&!swapped){swapped=true;ln.remove();q('#qhz').setAttribute('opacity',1)}
  // 5. the wave rises out of the line and curls over
  const wd=wave(t);wl.setAttribute('d',wd);wf.setAttribute('d',wd+' L192 158 L-4 158 Z');wl.setAttribute('visibility',t>=3500?'visible':'hidden');
  wf.setAttribute('opacity',eio(seg(t,4100,4800)).toFixed(3));
  // 6. the ring draws up and round from the ends of the horizon, the sea and sun settle in behind
  const ka=eio(seg(t,3800,4500)),kb=eio(seg(t,4000,4600));AR.forEach((a,i)=>dr(a,i<2?ka:kb));
  q('#qseaF').setAttribute('opacity',eio(seg(t,4000,4400)).toFixed(3));
  sm.setAttribute('transform',`translate(0 ${lerp(135,0,eout(seg(t,4200,5100))).toFixed(2)})`);
  fc.forEach((f,i)=>dr(f,eio(seg(t,4500+i*130,4950+i*130))));
  q('#qsea').setAttribute('opacity',(eio(seg(t,4700,5100))*.9).toFixed(3));
  const so=lerp(1,.78,seg(t,4800,5400));[wl,q('#qhz'),arcs].forEach(e=>e.setAttribute('stroke-opacity',so));q('#qface').setAttribute('stroke-opacity',lerp(1,.55,seg(t,4800,5400)));
  q('#qglow').setAttribute('opacity',(seg(t,4800,5500)*.9).toFixed(3));
  // 7. hand over to the app: the logo eases up and fades as the app rises in
  q('.qbg').style.opacity=(1-eio(seg(t,5400,6500))).toFixed(3);
  const xe=eio(seg(t,X0,X0+900)),s2=SC*lerp(1,.72,xe),yy=lerp(CY,CY-60,xe),lo=1-eio(seg(t,X0+100,X0+800));
  logo.setAttribute('transform',`translate(${CX} ${yy.toFixed(2)}) scale(${s2.toFixed(4)}) translate(-120 -120)`);logo.setAttribute('opacity',lo.toFixed(3));
  if(t>X0+300&&!shown){shown=true;document.body.classList.remove('spon');kids().forEach((e,i)=>e.animate&&e.animate([{opacity:0,transform:'translateY(34px) scale(.97)'},{opacity:1,transform:'none'}],{duration:850,delay:i*80,easing:'cubic-bezier(.16,1,.3,1)',fill:'backwards'}))}
  if(t>X0+950){d.dataset.done=1;d.remove();return}
  requestAnimationFrame(frame)};
 requestAnimationFrame(frame);
};
RELEASES.push({v:'2026.10.27',date:'27 Oct',items:[{i:'<circle cx="12" cy="12" r="8"/><path d="M4 14h16"/>',h:'A new opening',p:'When Swell opens, the name sinks into the water and a wave rises out of it to build the logo.'}]});
