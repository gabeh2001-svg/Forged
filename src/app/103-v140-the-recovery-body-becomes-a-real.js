/* ===== v140: the recovery body becomes a real 3D figure with an x-ray look: see-through, with bright outlines, in a male,
   female or neutral build. You can turn it with a finger; it scans in, warms where you're recovering, and peels back to
   the muscle when you tap a part ===== */
// Research notes for this block:
// - Optical body scanners and DEXA reports show the body as an anonymous form: a mesh or contour avatar with no
//   face, skin or sex markers (Styku, Fit3D and ShapeScale use plain mesh avatars; DEXA reports use a greyscale
//   outline with regions boxed). Swell follows that: one average, unmarked figure made of measurement lines, so
//   nobody enters size or anything else to see themselves in it. (Products named from memory, not re-checked.)
// - It is drawn like a medical x-ray render: light gathers at the outline and the middle stays see-through, with no
//   face, skin or organs. The build follows the sex given at set-up (male, female, or a neutral one if left open),
//   so nobody enters anything extra. Scans are taken with the arms held a little away from the body, so it is too.
// - (Earlier note) It was first shaded like an artist's mannequin: matte grey, one soft light, no face or detail. Simple, abstract human
//   figures avoid the unease that near-realistic ones cause (Mori's 'uncanny valley', 1970; MacDorman and Ishiguro
//   2006), and a neutral average build doesn't ask anyone to match it.
// - Being able to turn an object yourself gives a better understanding of its shape than fixed views
//   (Harman, Humphrey and Goodale 1999, Current Biology, on active rotation and object learning).
// - Zoom and peel instead of a new page: "overview first, zoom and filter, then details on demand"
//   (Shneiderman 1996); a continuous move keeps people oriented (Bederson and Boltzman 1999).
// - Premium feel comes from restraint: few colours, slow purposeful motion that responds to the hand, nothing
//   decorative looping fast (see the sources listed in the v141 notes). The figure only drifts a few degrees at
//   rest, and stops entirely under "reduce motion" (WCAG 2.2, 2.3.3) or when it's off screen.
(function(){const st=document.createElement('style');st.textContent=`
.m3{position:relative;height:372px;margin:6px 0 0;border-radius:18px;overflow:hidden;touch-action:pan-y;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent}
.m3 canvas{position:absolute;inset:0;width:100%;height:100%;display:block;cursor:grab}
.m3.zm canvas{cursor:pointer}
.m3::after{content:'';position:absolute;inset:0;pointer-events:none;opacity:0;transition:opacity .6s;background:linear-gradient(90deg,transparent 46%,rgba(12,12,12,.86) 70%)}
.m3.zm::after{opacity:1}
.m3 .muxln,.m3 .muxpn,.m3 .muxbk,.m3 .muxlb{z-index:2}
.m3 .muxlb{transition:opacity .25s}.m3.drag .muxlb,.m3.drag .muxln{opacity:0}
.m3 .muxln{transition:opacity .25s}
.m3hint{position:absolute;left:50%;bottom:2px;transform:translateX(-50%);font-size:11.5px;color:rgba(243,241,236,.62);pointer-events:none;white-space:nowrap;transition:opacity .4s;z-index:2}
.m3.zm .m3hint,.m3.drag .m3hint{opacity:0}
.m3.zm~.muxrd{opacity:0}
canvas.m3s{display:block;width:100%;height:100%}
.mubody canvas.m3s{width:100%;height:100%}
.muw .mubody>div{aspect-ratio:.42}.muw.big .mubody>div{aspect-ratio:.42;height:100%}
.muw.s1 .rw1 canvas.m3s{height:94px;width:42px;flex:none}
.muw:not(.big):not(.s1) .mubody{width:112px!important}
`;document.head.appendChild(st)})();

// ---- the model: tubes of level rings. Stations are [height, centre x, half width, half depth, centre z], feet at 0, crown at 100
const M3K=Object.keys(MUS);
// three builds, chosen from the sex given at set-up: 'm', 'f', or a neutral one when it's left open
const M3B={
 m:{torso:[[84.9,0,3.9,3.5,0],[83.8,0,6.4,4.4,0],[81.6,0,11.6,5.7,0],[78,0,12.4,7,.5],[74,0,11.6,7,.5],[70,0,10.4,6.3,.3],[66,0,9.5,5.7,0],[62,0,9.5,5.8,0],[58,0,10.2,6.4,-.3],[54.5,0,10.8,6.9,-.5],[51.5,0,10.6,6.7,-.4],[49.6,0,9.6,6,-.2]],ax:1,ar:1,neck:1,leg:[1,1,1]},
 f:{torso:[[84.9,0,3.5,3.2,0],[83.8,0,5.6,4,0],[81.6,0,9.8,5.1,0],[78,0,10.6,6.6,.9],[75,0,10.3,7,1.3],[72,0,9.6,6.2,.6],[68,0,8.4,5.2,0],[65,0,8.2,5.1,0],[61,0,9.6,5.9,-.2],[57,0,11.4,6.9,-.5],[53.5,0,12,7.3,-.7],[51,0,11.6,7,-.5],[49.6,0,10.3,6.2,-.2]],ax:.9,ar:.84,neck:.88,leg:[1.04,.97,.92]},
 n:{torso:[[84.9,0,3.7,3.4,0],[83.8,0,6,4.2,0],[81.6,0,10.7,5.4,0],[78,0,11.5,6.8,.6],[74,0,11,7,.7],[70,0,10,6.3,.3],[66,0,9.1,5.5,0],[62,0,9.3,5.7,0],[58,0,10.6,6.6,-.3],[54.5,0,11.4,7,-.5],[51.5,0,11.1,6.8,-.4],[49.6,0,9.9,6.1,-.2]],ax:.95,ar:.92,neck:.94,leg:[1.02,1,.97]}};
const m3Kind=()=>{const x=(S.setup||{}).sex;return x==='f'||x==='Female'?'f':x==='m'||x==='Male'?'m':'n'};
function m3Make(kind){const B=M3B[kind]||M3B.n,cr=(a,b,c,d,t)=>.5*((2*b)+(-a+c)*t+(2*a-5*b+4*c-d)*t*t+(-a+3*b-3*c+d)*t*t*t),T=[];
 const tube=(seg,s,st,K,dy)=>{const R=[];for(let i=0;i<st.length-1;i++){const p0=st[i-1]||st[i],p1=st[i],p2=st[i+1],p3=st[i+2]||p2,n=Math.max(1,Math.round((p1[0]-p2[0])/dy));for(let j=0;j<n;j++){const t=j/n;R.push([0,1,2,3,4].map(q=>cr(p0[q],p1[q],p2[q],p3[q],t)))}}
  R.push(st[st.length-1].slice());R.forEach(r=>{r[1]*=s||1;r[2]=Math.max(.3,r[2]);r[3]=Math.max(.3,r[3])});T.push({seg,s:s||0,R,K})};
 tube('head',0,[[99.4,0,.6,.7,0],[98.6,0,2.7,3.1,0],[96.9,0,4.1,4.8,0],[94.5,0,4.7,5.5,0],[92.2,0,4.6,5.3,.2],[90.2,0,4,4.6,.5],[88.6,0,3.3,3.7,.6]].map(p=>[p[0],0,p[2]*(kind==='f'?.95:1),p[3]*(kind==='f'?.95:1),p[4]]),32,.9);
 tube('neck',0,[[88.2,0,3.1,3.4,.2],[86,0,3,3.2,0],[84,0,3.9,3.5,0]].map(p=>[p[0],0,p[2]*B.neck,p[3]*B.neck,p[4]]),26,.9);
 tube('torso',0,B.torso,48,1.1);
 // arms held a little away from the body, the way a scan is taken
 const ARM=[[83.3,12.3,1.5,2.1,0],[81.8,14,3.4,4,0],[79.2,15.3,3.9,4.3,0],[75.5,16.6,3.6,3.9,0],[71.5,17.8,3.4,3.6,.2],[68,18.8,3,3.2,.2],[65,19.7,2.7,2.8,.1],[62.5,20.4,2.9,2.9,.3],[58.5,21.5,2.7,2.6,.6],[54,22.7,2.1,2,.9],[50.5,23.6,1.7,1.4,1.1],[48,24.2,2,1.2,1.3],[44.8,24.9,1.8,1,1.5],[42.5,25.3,1,.7,1.6]].map(p=>[p[0],p[1]*B.ax,p[2]*B.ar,p[3]*B.ar,p[4]]);
 const LEG=[[51.6,6.1,5.8,6.6,-.3],[46,6.2,5.5,6.2,0],[40,5.9,4.9,5.5,.2],[34,5.5,4.2,4.8,.2],[29.5,5.2,3.6,4,.2],[27,5.1,3.4,3.7,0],[22.5,5,3.7,4.4,-.8],[17,4.8,3.1,3.6,-.6],[11,4.6,2.2,2.6,-.2],[6.5,4.5,1.8,2.2,0],[4,4.5,2,3.2,1.2],[1.6,4.6,2.3,4.8,2.6],[.4,4.6,2.1,4.6,2.8]].map(p=>{const k=p[0]>44?B.leg[0]:p[0]>28?B.leg[1]:B.leg[2];return[p[0],p[1]*(p[0]>44?B.leg[0]:1),p[2]*k,p[3]*k,p[4]]});
 [1,-1].forEach(s=>{tube('arm',s,ARM,22,1.15);tube('leg',s,LEG,28,1.15)});
 // which muscle a point belongs to: f = how far forward it faces, a = how far out to the side, o = outward on a limb
 const mus=(seg,s,y,th)=>{const f=Math.sin(th),c=Math.cos(th),a=Math.abs(c),o=c*(s||1);
  if(seg==='neck')return f<-.2?'traps':null;
  if(seg==='torso'){if(f>.15){if(y>=80.6)return'traps';if(y>=76.6)return a>.9?'lats':'uchest';if(y>=71)return a>.9?'lats':'chest';if(y>=57)return a<.62?'abs':'obl';return y>=53.5&&a<.3?'abs':'hipf'}
   if(f<-.15){if(y>=77)return a<.6?'traps':'ubk';if(y>=70)return a<.48?'ubk':'lats';if(y>=62)return a<.42?'lbk':'lats';if(y>=57)return'lbk';return a<.86?'glu':'abd'}
   return y>=71?'lats':y>=57?'obl':'abd'}
  if(seg==='arm'){if(y>=75.6)return f>.4?'fdelt':f<-.4?'rdelt':o>0?'sdelt':null;if(y>=64.6)return f>0?'bic':'tri';if(y>=49.6)return'fore';return null}
  if(seg==='leg'){if(y>=46.2){if(f<-.1)return'glu';if(Math.abs(f)<=.3&&o>0)return'abd'}if(y>=29.6){if(f>.25)return o<-.6?'add':'quad';if(f<-.25)return o<-.7?'add':'ham';return o>0?'quad':'add'}if(y>=11&&y<27)return f<.2?'calf':null}
  return null};
 // flatten to segments (ring pieces) and strands (lines down the body), grouped by muscle
 const G=new Map(),ST=new Map(),add=(M,k,v)=>{let a=M.get(k);if(!a)M.set(k,a=[]);a.push(v)};
 T.forEach(t=>{const K=t.K,R=t.R,pt=(r,j)=>{const th=j/K*6.2832;return[r[1]+r[2]*Math.cos(th),r[0],r[4]+r[3]*Math.sin(th)]},nm=(r,th)=>{const x=Math.cos(th)/r[2],z=Math.sin(th)/r[3],l=Math.hypot(x,z)||1;return[x/l,z/l]};
  R.forEach((r,i)=>{for(let j=0;j<K;j++){const thm=(j+.5)/K*6.2832,a=pt(r,j),b=pt(r,j+1),n=nm(r,thm),k=mus(t.seg,t.s,r[0],thm);add(G,k||'',[a[0],a[1],a[2],b[0],b[1],b[2],n[0],n[1],t.s]);
    if(k&&i<R.length-1){const q=pt(R[i+1],j),n2=nm(r,j/K*6.2832),k2=mus(t.seg,t.s,(r[0]+R[i+1][0])/2,j/K*6.2832);if(k2)add(ST,k2,[a[0],a[1],a[2],q[0],q[1],q[2],n2[0],n2[1],t.s])}}})});
 // the surface: one small panel between each pair of rings, with the way it faces, for shading
 const QA=[],QM=[],QT=[];T.forEach(t=>{QT.push({o:QM.length,K:t.K,n:t.R.length-1});const K=t.K,R=t.R,pt=(r,j)=>{const th=j/K*6.2832;return[r[1]+r[2]*Math.cos(th),r[0],r[4]+r[3]*Math.sin(th)]};
  for(let i=0;i<R.length-1;i++){const r=R[i],q=R[i+1],dy=Math.max(.2,r[0]-q[0]);for(let j=0;j<K;j++){const thm=(j+.5)/K*6.2832,a=pt(r,j),b=pt(r,j+1),c=pt(q,j+1),d=pt(q,j);let nx=Math.cos(thm)/((r[2]+q[2])/2),nz=Math.sin(thm)/((r[3]+q[3])/2);const l=Math.hypot(nx,nz)||1;nx/=l;nz/=l;
    const rr=(Math.hypot(q[2]*Math.cos(thm),q[3]*Math.sin(thm))-Math.hypot(r[2]*Math.cos(thm),r[3]*Math.sin(thm)))/dy,ny=Math.max(-1.2,Math.min(1.2,rr)),ln=Math.hypot(1,ny);
    QA.push(a[0],a[1],a[2],b[0],b[1],b[2],c[0],c[1],c[2],d[0],d[1],d[2],nx/ln,ny/ln,nz/ln,t.s);QM.push(mus(t.seg,t.s,(r[0]+q[0])/2,thm)||'')}}});
 const quad=new Float32Array(QA),qmus=QM;
 const pack=M=>{const o={};M.forEach((a,k)=>{const f=new Float32Array(a.length*9);a.forEach((v,i)=>f.set(v,i*9));o[k]=f});return o};
 const seg=pack(G),str=pack(ST),info={};
 Object.keys(seg).forEach(k=>{if(!k)return;const f=seg[k],I={};[1,-1,0].forEach(s=>{let n=0,x=0,y=0,z=0,nx=0,nz=0,y0=1e9,y1=-1e9,x0=1e9,x1=-1e9;for(let i=0;i<f.length;i+=9){if(s&&f[i+8]&&f[i+8]!==s)continue;if(s&&!f[i+8]&&Math.sign(f[i])!==s&&Math.abs(f[i])>1)continue;n++;x+=f[i];y+=f[i+1];z+=f[i+2];nx+=f[i+6];nz+=f[i+7];y0=Math.min(y0,f[i+1]);y1=Math.max(y1,f[i+1]);x0=Math.min(x0,f[i]);x1=Math.max(x1,f[i])}
   if(n)I[s]={c:[x/n,y/n,z/n],n:[nx/n,nz/n],h:y1-y0,w:x1-x0,y0,y1}});info[k]=I});
 return{kind,seg,str,info,quad,qmus,qn:QM.length,qt:QT}}
let M3=m3Make(m3Kind());
function m3Sync(){return hrun('m3Sync',m3Sync_0,this,arguments)}
function m3Sync_0(){const k=m3Kind();if(M3.kind!==k){M3=m3Make(k);M3ORD=M3DEP=M3HT=null}}

// ---- drawing
const M3S={yaw:0,base:0,sel:null,ss:1,seen:0,inst:null};
function m3Proj(v){const sy=Math.sin(v.yaw),cy=Math.cos(v.yaw),sp=Math.sin(v.pitch),cp=Math.cos(v.pitch),fx=v.f[0]*cy-v.f[2]*sy,fd=v.f[0]*sy+v.f[2]*cy,fy=v.f[1]*cp-fd*sp,k=v.s*v.z;
 return(x,y,z)=>{const rx=x*cy-z*sy,d=x*sy+z*cy,ry=y*cp-d*sp;return[v.X+(rx-fx)*k,v.Y-(ry-fy)*k,d]}}
const M3RGB=h=>[parseInt(h.substr(1,2),16),parseInt(h.substr(3,2),16),parseInt(h.substr(5,2),16)];
let M3ORD=null,M3DEP=null,M3HT=null;/* reused buffers: projected corners, brightness level, heat */
// where it's warm: each muscle's colour, softened across its edges so it reads as warmth, not a painted panel
function m3Heat(L){const sig=M3K.map(k=>(((L[k]||{}).lv||0)).toFixed(2)).join();if(M3HT&&M3HT.sig===sig)return M3HT;const N=M3.qn,a=new Float32Array(N*4),b=new Float32Array(N*4),hk={};
 for(const k of M3K){const lv=(L[k]||{}).lv||0;if(lv>.05){const c=M3RGB(muCol(lv)),m=Math.min(.95,.08+lv*1.05);hk[k]=[c[0]*m,c[1]*m,c[2]*m,m]}}
 for(let q=0;q<N;q++){const h=hk[M3.qmus[q]];if(h){a[q*4]=h[0];a[q*4+1]=h[1];a[q*4+2]=h[2];a[q*4+3]=h[3]}}
 let src=a,dst=b;for(let pass=0;pass<3;pass++){for(const t of M3.qt){for(let i=0;i<t.n;i++)for(let j=0;j<t.K;j++){const q=t.o+i*t.K+j,l=t.o+i*t.K+(j+t.K-1)%t.K,r=t.o+i*t.K+(j+1)%t.K,u=i?q-t.K:q,d=i<t.n-1?q+t.K:q;for(let c=0;c<4;c++)dst[q*4+c]=(src[q*4+c]*2+src[l*4+c]+src[r*4+c]+src[u*4+c]+src[d*4+c])/6}}const x=src;src=dst;dst=x}
 return M3HT={sig,h:src}}
function m3Paint(ctx,W,H,v,L,o){m3Sync();o=o||{};const dpr=o.dpr||1,sy=Math.sin(v.yaw),cy=Math.cos(v.yaw),sp=Math.sin(v.pitch),cp=Math.cos(v.pitch),P=m3Proj(v),sel=o.sel,pl=o.peel||0,scan=o.scan==null?-1:o.scan,ac=o.ac||'#9FD2EE';
 ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,W,H);ctx.lineCap='round';ctx.lineJoin='round';ctx.globalAlpha=1;
 const Q=M3.quad,N=M3.qn,qm=M3.qmus,HT=m3Heat(L).h,selSide=o.side||0,NL=32;
 // an x-ray look: each panel glows by how edge-on it is, so outlines are bright and the middle stays see-through.
 // panels are grouped by brightness (front and back apart) and added as light, so no sorting is needed.
 const fx=v.f[0]*cy-v.f[2]*sy,fd=v.f[0]*sy+v.f[2]*cy,fy=v.f[1]*cp-fd*sp,kk=v.s*v.z,VX=v.X,VY=v.Y;
 if(!M3ORD){M3ORD=new Float32Array(N*8);M3DEP=new Int16Array(N)}const X=M3ORD,B=M3DEP,bk=[];for(let i=0;i<NL*2;i++)bk.push([]);const hot=[];
 for(let q=0;q<N;q++){const i=q*16;if(scan>=0&&Q[i+1]<scan){B[q]=-1;continue}const nx=Q[i+12],ny=Q[i+13],nz=Q[i+14],rz0=nx*sy+nz*cy,rz=rz0*cp+ny*sp;
  const j=q*8;let off=0;for(let c=0;c<4;c++){const x=Q[i+c*3],y=Q[i+c*3+1],z=Q[i+c*3+2],d=x*sy+z*cy,px=VX+(x*cy-z*sy-fx)*kk,py=VY-(y*cp-d*sp-fy)*kk;X[j+c*2]=px;X[j+c*2+1]=py;if(px<-40||px>W+40||py<-40||py>H+40)off++}if(off===4){B[q]=-1;continue}
  const e=1-Math.abs(rz),k=qm[q],isSel=sel&&k===sel&&(!selSide||!Q[i+15]||Q[i+15]===selSide);let it=.075+e*e*(.42+.6*e)+(rz>0?.13*Math.max(0,-.45*(nx*cy-nz*sy)+.55*ny+.35):0);if(rz<0)it*=.55;if(Q[i+15]){const y=Q[i+1];if(y>47&&y<53&&Math.abs(Q[i])<13.5)it*=Math.max(.12,1-(y-47)/4.2);else if(y>80)it*=Math.max(.15,1-(y-80)/3)}if(sel&&!isSel)it*=.45;if(isSel)it*=1-.8*pl;
  const lv=Math.min(NL-1,Math.max(0,Math.round(it*NL/.9)));bk[(rz>0?NL:0)+lv].push(q);B[q]=lv;
  if(rz>0&&HT[q*4+3]>.03)hot.push(q)}
 ctx.globalCompositeOperation='lighter';
 for(let g=0;g<NL*2;g++){const a=bk[g];if(!a.length)continue;const it=((g%NL)+.5)/NL*.9;ctx.beginPath();for(let u=0;u<a.length;u++){const j=a[u]*8;ctx.moveTo(X[j],X[j+1]);ctx.lineTo(X[j+2],X[j+3]);ctx.lineTo(X[j+4],X[j+5]);ctx.lineTo(X[j+6],X[j+7]);ctx.closePath()}ctx.fillStyle=`rgba(214,232,244,${it.toFixed(3)})`;ctx.fill()}
 // warmth where muscles are still recovering, laid over the front
 for(let u=0;u<hot.length;u++){const q=hot[u],j=q*8,hm=HT[q*4+3],k=qm[q],isSel=sel&&k===sel;let a=hm*(.42+.5*Math.min(1,B[q]/NL));if(sel&&!isSel)a*=.4;if(isSel)a*=1-.7*pl;ctx.fillStyle=`rgba(${HT[q*4]/hm|0},${HT[q*4+1]/hm|0},${HT[q*4+2]/hm|0},${a.toFixed(3)})`;ctx.beginPath();ctx.moveTo(X[j],X[j+1]);ctx.lineTo(X[j+2],X[j+3]);ctx.lineTo(X[j+4],X[j+5]);ctx.lineTo(X[j+6],X[j+7]);ctx.closePath();ctx.fill()}
 ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1;
 // under the surface: strands running down the chosen muscle, drawn in from the top
 if(sel&&pl>0&&M3.str[sel]){const f=M3.str[sel],I=(M3.info[sel]||{})[selSide]||(M3.info[sel]||{})[0],lv=(L[sel]||{}).lv||0,col=lv>.05?muCol(lv):'#A9C4DA',yc=I?I.y1-(I.y1-I.y0+1)*pl:-1;
  // cross bands first, so the strands read as fibres over a form
  if(M3.seg[sel]){const g=M3.seg[sel];ctx.beginPath();for(let i=0;i<g.length;i+=9){if(selSide&&g[i+8]&&g[i+8]!==selSide)continue;if(g[i+1]<yc)continue;if(g[i+6]*sy+g[i+7]*cy<=0)continue;const p=P(g[i],g[i+1],g[i+2]),q=P(g[i+3],g[i+4],g[i+5]);ctx.moveTo(p[0],p[1]);ctx.lineTo(q[0],q[1])}ctx.strokeStyle=col;ctx.globalAlpha=.28;ctx.lineWidth=.8;ctx.stroke()}
  ctx.beginPath();for(let i=0;i<f.length;i+=9){if(selSide&&f[i+8]&&f[i+8]!==selSide)continue;if(f[i+1]<yc)continue;if(f[i+6]*sy+f[i+7]*cy<=0)continue;const p=P(f[i],f[i+1],f[i+2]),q=P(f[i+3],f[i+4],f[i+5]);ctx.moveTo(p[0],p[1]);ctx.lineTo(q[0],q[1])}
  ctx.strokeStyle=col;ctx.globalAlpha=.2;ctx.lineWidth=3.4;ctx.stroke();ctx.globalAlpha=1;ctx.lineWidth=1.05;ctx.stroke()}
 // the scan line
 if(scan>=0&&scan<100){ctx.beginPath();for(const k of Object.keys(M3.seg)){const f=M3.seg[k];for(let i=0;i<f.length;i+=9){if(Math.abs(f[i+1]-scan)>.9)continue;const p=P(f[i],f[i+1],f[i+2]),q=P(f[i+3],f[i+4],f[i+5]);ctx.moveTo(p[0],p[1]);ctx.lineTo(q[0],q[1])}}
  ctx.strokeStyle=ac;ctx.globalAlpha=.4;ctx.lineWidth=5;ctx.stroke();ctx.strokeStyle='#fff';ctx.globalAlpha=1;ctx.lineWidth=1.2;ctx.stroke()}
 ctx.globalAlpha=1}
const m3View=(W,H)=>({yaw:0,pitch:.16,z:1,s:H*.9/100,X:W/2,Y:H*.49,f:[0,50,0]});
// small, still figures for widgets
function m3Still(){return hrun('m3Still',m3Still_0,this,arguments)}
function m3Still_0(c){const W=c.clientWidth,H=c.clientHeight;if(!W||!H)return;const dpr=Math.min(3,window.devicePixelRatio||1);c.width=W*dpr;c.height=H*dpr;const v=m3View(W,H);v.yaw=(+c.dataset.yaw||0)*Math.PI/180;v.pitch=.1;m3Paint(c.getContext('2d'),W,H,v,muLoad().m,{dpr,thin:H<150});c.dataset.i=1}
muFig=function(B){return`<canvas class="m3s" data-yaw="${B===BODYB?180:0}" role="img" aria-label="Muscle recovery, ${B===BODYB?'back':'front'}"></canvas>`};
muBody=function(L,lab){return lab?m3HTML():`<div class="mubody"><div>${muFig(BODYF)}</div><div>${muFig(BODYB)}</div></div>`};

// ---- the interactive figure
function m3HTML(){return`<div class="m3" tabindex="-1"><canvas aria-label="Your body, coloured by how recovered each muscle is. Drag to turn it, tap a muscle to look closer." role="img"></canvas><svg class="muxln"></svg>${S.m3h?'':'<span class="m3hint">Drag to turn</span>'}</div><div class="muxsd" role="tablist"><button data-a="m3side" data-i="0" class="${Math.cos(M3S.base)>=0?'on':''}">Front</button><button data-a="m3side" data-i="180" class="${Math.cos(M3S.base)<0?'on':''}">Back</button></div><div class="muxrd"></div>`}
muCard=function(){const miss=muMissing();
 return`<div class="card mucard"><div class="mut"><h2>Recovery</h2><button data-a="muopen">Details</button></div>${m3HTML()}${muLegend()}
 ${miss.length?`<div class="munudge"><span>${miss.length===1?`Swell can’t tell what “${esc(miss[0].n)}” works.`:`${miss.length} exercises need their muscles picked.`}</span><button class="btn" data-a="mufix">Pick</button></div>`:''}</div>`};
const m3Wrap=a=>{a=(a+Math.PI)%(2*Math.PI);if(a<0)a+=2*Math.PI;return a-Math.PI};
function m3Start(){return hrun('m3Start',m3Start_0,this,arguments)}
function m3Start_0(el){el.dataset.i=1;const c=el.querySelector('canvas'),ctx=c.getContext('2d'),ln=el.querySelector('.muxln'),rd=el.parentElement.querySelector('.muxrd'),rm=MRM();
 const I={el,c,W:0,H:0,dpr:1,v:null,t:null,drag:null,vel:0,vis:false,raf:0,peel:0,scan:-1,scanT:0,labels:[],t0:performance.now(),dirty:true,lab:0};M3S.inst=I;
 const size=()=>{I.W=el.clientWidth;I.H=el.clientHeight;I.dpr=Math.min(3,window.devicePixelRatio||1);c.width=I.W*I.dpr;c.height=I.H*I.dpr;const yaw=I.v?I.v.yaw:M3S.yaw;I.v=m3View(I.W,I.H);I.v.yaw=yaw;I.t=m3Target(I);if(M3S.sel){Object.assign(I.v,{z:I.t.z,X:I.t.X,Y:I.t.Y,f:I.t.f.slice(),yaw:I.t.yaw,pitch:I.t.pitch});I.peel=1;el.classList.add('zm')}ln.setAttribute('viewBox',`0 0 ${I.W} ${I.H}`);I.dirty=true};
 size();
 if(Date.now()-M3S.seen>90000&&!rm){M3S.sel=null;el.classList.remove('zm');I.t=m3Target(I);I.scan=100;I.pending=true}
 const L=()=>muLoad();
 const frame=now=>{I.raf=0;if(!el.isConnected){return}if(I.calm&&!I.drag&&!I.dirty&&now-(I.lastT||0)<31){I.raf=requestAnimationFrame(frame);return}I.lastT=now;const v=I.v,t=I.t,M=L();let moving=false;
  if(I.pending){m3Paint(ctx,I.W,I.H,v,M.m,{dpr:I.dpr,scan:100});if(I.vis){I.pending=false;I.scanT=now;M3S.seen=Date.now();try{navigator.vibrate&&navigator.vibrate(6)}catch(_){}}I.raf=requestAnimationFrame(frame);return}
  if(I.scanT){const p=Math.min(1,(now-I.scanT)/1500),e=p<.5?4*p*p*p:1-Math.pow(-2*p+2,3)/2;I.scan=100-101*e;if(p>=1){I.scan=-1;I.scanT=0;I.lab=0}moving=true}
  if(I.drag){moving=true}else{const sway=!rm&&!M3S.sel?Math.sin((now-I.t0)/2600)*.13:0,ty=t.yaw+sway,k=rm?1:.12;
   if(Math.abs(I.vel)>.0005){t.yaw=M3S.base=m3Wrap(t.yaw+I.vel);I.vel*=.92;v.yaw=m3Wrap(v.yaw+I.vel);moving=true}else{const d=m3Wrap(ty-v.yaw);v.yaw=m3Wrap(v.yaw+d*k);if(Math.abs(d)>.002)moving=true}
   ['z','X','Y','pitch'].forEach(q=>{const d=t[q]-v[q];v[q]+=d*k;if(Math.abs(d)>(q==='z'||q==='pitch'?.002:.3))moving=true});for(let i=0;i<3;i++){const d=t.f[i]-v.f[i];v.f[i]+=d*k;if(Math.abs(d)>.05)moving=true}
   const pt=M3S.sel&&Math.abs(t.z-v.z)<t.z*.25?1:0;if(I.peel!==pt){I.peel+=Math.sign(pt-I.peel)*(rm?1:.035);I.peel=Math.max(0,Math.min(1,I.peel));moving=true}
   I.calm=!moving;if(sway||!rm&&!M3S.sel)moving=true}
  M3S.yaw=v.yaw;m3Paint(ctx,I.W,I.H,v,M.m,{dpr:I.dpr,sel:M3S.sel,side:M3S.sel?M3S.ss:0,peel:I.peel,scan:I.scan});
  m3Labels(I,M,now);
  if(I.vis&&(moving||I.dirty)){I.dirty=false;I.raf=requestAnimationFrame(frame)}};
 I.kick=()=>{if(!I.raf)I.raf=requestAnimationFrame(frame)};
 if('IntersectionObserver'in window){new IntersectionObserver(es=>{I.vis=es.some(e=>e.isIntersecting&&e.intersectionRatio>.35);if(I.vis)I.kick()},{threshold:[0,.35,.6]}).observe(el)}else I.vis=true;
 // turning with a finger, tapping to pick
 c.addEventListener('pointerdown',e=>{I.drag={x:e.clientX,y:e.clientY,yaw:I.v.yaw,mv:0,lx:e.clientX,lt:performance.now(),lock:0};I.vel=0});
 c.addEventListener('pointermove',e=>{const d=I.drag;if(!d)return;const dx=e.clientX-d.x,dy=e.clientY-d.y;if(!d.lock){if(Math.abs(dx)<7&&Math.abs(dy)<7)return;d.lock=Math.abs(dx)>Math.abs(dy)?1:2;if(d.lock===1){try{c.setPointerCapture(e.pointerId)}catch(_){}el.classList.add('drag');if(!S.m3h){S.m3h=1;try{save()}catch(_){}const h=el.querySelector('.m3hint');h&&h.remove()}}}
  if(d.lock!==1)return;d.mv=1;const now=performance.now();I.v.yaw=m3Wrap(d.yaw+dx*.012);I.vel=(e.clientX-d.lx)*.012*Math.min(1,16/Math.max(1,now-d.lt));d.lx=e.clientX;d.lt=now;I.kick()});
 const up=e=>{const d=I.drag;if(!d)return;I.drag=null;el.classList.remove('drag');
  if(d.mv){if(M3S.sel){I.t.yaw=I.v.yaw;I.vel=0}else{I.t.yaw=M3S.base=I.v.yaw}I.lab=0;m3Side(el);I.kick();return}
  if(e.type==='pointercancel'||d.lock===2)return;const r=c.getBoundingClientRect(),hit=m3Pick(I,e.clientX-r.left,e.clientY-r.top);
  if(hit&&!(hit.k===M3S.sel&&hit.s===M3S.ss)){M3S.sel=hit.k;M3S.ss=hit.s||1}else M3S.sel=null;try{navigator.vibrate&&navigator.vibrate(4)}catch(_){}m3Go(I)};
 c.addEventListener('pointerup',up);c.addEventListener('pointercancel',up);
 I.size=size;m3Go(I,true)}
// where the camera should sit: the whole body, or close on the chosen muscle at a three-quarter angle
function m3Target(I){const W=I.W,H=I.H,s=H*.9/100,k=M3S.sel,inf=k&&M3.info[k]&&(M3.info[k][M3S.ss]||M3.info[k][0]);
 if(!inf)return{yaw:M3S.base,pitch:.16,z:1,X:W/2,Y:H*.49,f:[0,50,0]};
 const face=Math.atan2(inf.n[0],inf.n[1]),off=(inf.c[0]>1?-1:inf.c[0]<-1?1:-1)*.42,z=Math.max(1.8,Math.min(2.9,H*.36/(Math.max(inf.h,inf.w*.9,7)*s)));
 let yaw=-face+off;yaw=I.v?I.v.yaw+m3Wrap(yaw-I.v.yaw):yaw;return{yaw,pitch:.24,z,X:W*.3,Y:H*.47,f:inf.c.slice()}}
function m3Pick(){return hrun('m3Pick',m3Pick_0,this,arguments)}
function m3Pick_0(I,x,y){const v=I.v,P=m3Proj(v),sy=Math.sin(v.yaw),cy=Math.cos(v.yaw);let best=null,bd=20*20;for(const k of Object.keys(M3.seg)){if(!k)continue;const f=M3.seg[k];for(let i=0;i<f.length;i+=9){if(f[i+6]*sy+f[i+7]*cy<=.05)continue;const p=P((f[i]+f[i+3])/2,f[i+1],(f[i+2]+f[i+5])/2),d=(p[0]-x)*(p[0]-x)+(p[1]-y)*(p[1]-y);if(d<bd){bd=d;best={k,s:f[i+8]||(Math.abs(f[i])>1?Math.sign(f[i]):0)}}}}return best}
function m3Side(el){const on=Math.cos(M3S.base)>=0?'0':'180';el.parentElement.querySelectorAll('.muxsd button').forEach(b=>b.classList.toggle('on',b.dataset.i===on))}
// after a pick or a turn: move the camera and rebuild the labels or the readout panel
function m3Go(I,first){const el=I.el,M=muLoad(),L=M.m,rd=el.parentElement.querySelector('.muxrd'),k=M3S.sel;I.t=m3Target(I);I.lab=0;I.t0=performance.now()-0;
 el.querySelectorAll('.muxlb,.muxpn,.muxbk').forEach(x=>x.remove());el.querySelector('.muxln').innerHTML='';el.classList.toggle('zm',!!k);I.labels=[];
 if(k){const o=L[k]||{},lv=o.lv||0,col=lv>.05?muCol(lv):'#F3F1EC',pc=Math.round((1-lv)*100),w=Math.round((M.wk[k]||0)*10)/10,pn=document.createElement('div');pn.className='muxpn';
  pn.innerHTML=`${MUS[k][1]!==MUS[k][0]?`<div class="zsc">${esc(MUS[k][1])}</div>`:''}<div class="znm">${esc(MUS[k][0])}</div><div class="zpc"><b style="color:${col}">${pc}%</b><span>recovered</span></div><div class="zbr"><i style="width:${pc}%;background:${lv>.05?col:'#7FD6A0'}"></i></div><dl><dt>Ready</dt><dd>${lv>.05?muReady(o.ready):'now'}</dd><dt>Last trained</dt><dd>${o.last?new Date(o.last).toLocaleDateString('en-GB',{day:'numeric',month:'short'}):'Not lately'}</dd><dt>This week</dt><dd>${w} set${w===1?'':'s'}</dd></dl>`;el.appendChild(pn);
  const bk=document.createElement('button');bk.className='muxbk';bk.dataset.a='m3out';bk.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>Whole body';el.appendChild(bk);
  if(!MRM()&&!first){pn.animate([{opacity:0,transform:'translate(12px,-50%)'},{opacity:1,transform:'translate(0,-50%)'}],{duration:480,delay:380,easing:'cubic-bezier(.16,1,.3,1)',fill:'backwards'});bk.animate([{opacity:0},{opacity:1}],{duration:300,delay:380,fill:'backwards'});const bi=pn.querySelector('.zbr i');bi.style.transformOrigin='0 50%';bi.animate([{transform:'scaleX(0)'},{transform:'scaleX(1)'}],{duration:800,delay:620,easing:'cubic-bezier(.16,1,.3,1)',fill:'backwards'})}}
 if(rd){const all=Object.keys(MUS),avg=Math.round(all.reduce((a,q)=>a+(1-((L[q]||{}).lv||0)),0)/all.length*100);rd.innerHTML=`<b>${avg}% recovered</b> overall. Tap a muscle.`}
 m3Side(el);I.dirty=true;I.kick()}
// callout lines follow the figure; labels are laid out once it has settled
function m3Labels(I,M,now){const el=I.el,ln=el.querySelector('.muxln');if(M3S.sel||I.scanT||I.pending||I.drag||Math.abs(m3Wrap(I.t.yaw-I.v.yaw))>.22||Math.abs(I.t.z-I.v.z)>.06){I.lab=0;if(I.labels.length){el.querySelectorAll('.muxlb').forEach(x=>x.remove());ln.innerHTML='';I.labels=[]}return}
 const v=I.v,P=m3Proj(v),sy=Math.sin(v.yaw),cy=Math.cos(v.yaw),L=M.m,W=I.W,H=I.H;
 const anchor=(k,s)=>{const f=M3.seg[k];let n=0,x=0,y=0;for(let i=0;i<f.length;i+=9){const ss=f[i+8]||(Math.abs(f[i])>1?Math.sign(f[i]):0);if(s&&ss&&ss!==s)continue;if(f[i+6]*sy+f[i+7]*cy<=.15)continue;const p=P(f[i],f[i+1],f[i+2]);n++;x+=p[0];y+=p[1]}return n>5?[x/n,y/n,n]:null};
 if(!I.lab){I.lab=1;el.querySelectorAll('.muxlb').forEach(x=>x.remove());const hot=Object.keys(M3.seg).filter(k=>k&&((L[k]||{}).lv||0)>.05).map(k=>({k,a:anchor(k,0)})).filter(x=>x.a&&x.a[2]>12).sort((a,b)=>L[b.k].lv-L[a.k].lv).slice(0,3);
  I.labels=hot.map((x,i)=>{const lr=i%2?'R':'L',sd=(lr==='L'?-1:1)*(Math.cos(v.yaw)>=0?1:-1)*-1;return{k:x.k,lr,s:M3.info[x.k][sd]?sd:0}});
  ['L','R'].forEach(lr=>{const g=I.labels.filter(x=>x.lr===lr).map(x=>{x.a=anchor(x.k,x.s)||anchor(x.k,0);return x}).filter(x=>x.a).sort((a,b)=>a.a[1]-b.a[1]);let last=-99;g.forEach(x=>{x.ly=Math.max(40,Math.min(H-30,Math.max(x.a[1]-12,last+48)));last=x.ly})});
  I.labels=I.labels.filter(x=>x.a);I.labels.forEach((x,i)=>{const o=L[x.k],lb=document.createElement('div');lb.className='muxlb '+x.lr;lb.style.cssText=`${x.lr==='L'?'left:0':'right:0'};bottom:${H-x.ly+5}px`;lb.innerHTML=`<b>${esc(MUS[x.k][0])}</b><span><i style="color:${muCol(o.lv)}">${Math.round((1-o.lv)*100)}%</i> · ${muReady(o.ready)}</span>`;el.appendChild(lb);
   if(!MRM())lb.animate([{opacity:0,transform:'translateY(4px)'},{opacity:1,transform:'none'}],{duration:340,delay:i*130,easing:'cubic-bezier(.16,1,.3,1)',fill:'backwards'})});
  ln.innerHTML=I.labels.map(()=>'<circle class="d" r="1.8"/><path/>').join('');if(!MRM())ln.animate([{opacity:0},{opacity:1}],{duration:420})}
 const ps=ln.querySelectorAll('path'),cs=ln.querySelectorAll('circle');I.labels.forEach((x,i)=>{const a=anchor(x.k,x.s)||x.a;if(!ps[i])return;const x0=x.lr==='L'?0:W,x1=x.lr==='L'?108:W-108;ps[i].setAttribute('d',`M${a[0].toFixed(1)},${a[1].toFixed(1)} L${x1},${x.ly} L${x0},${x.ly}`);cs[i].setAttribute('cx',a[0].toFixed(1));cs[i].setAttribute('cy',a[1].toFixed(1))})}
// finding figures as pages are drawn
{let q=0;const scan=()=>{q=0;document.querySelectorAll('.m3:not([data-i])').forEach(el=>{try{m3Start(el)}catch(e){console.warn(e)}});document.querySelectorAll('canvas.m3s:not([data-i])').forEach(c=>{try{m3Still(c)}catch(_){}})};
 TIDY.push(()=>{if(!q)q=requestAnimationFrame(scan)});
 addEventListener('resize',()=>{const I=M3S.inst;if(I&&I.el.isConnected){I.size();I.kick()}document.querySelectorAll('canvas.m3s').forEach(c=>{try{m3Still(c)}catch(_){}})})}
window.addEventListener('click',e=>{const t=e.target;if(!t.closest)return;const sd=t.closest('[data-a=m3side]'),out=t.closest('[data-a=m3out]');if(!sd&&!out)return;e.stopImmediatePropagation();e.preventDefault();const I=M3S.inst;if(!I||!I.el.isConnected)return;
 if(out){M3S.sel=null}else{M3S.sel=null;const want=+sd.dataset.i*Math.PI/180;M3S.base=I.v.yaw+m3Wrap(want-I.v.yaw)}try{navigator.vibrate&&navigator.vibrate(5)}catch(_){}m3Go(I)},true);

{const R=RELEASES.find(r=>r.v===APP_VER);if(R){const it=R.items.find(x=>x.h==='A new recovery body');const p='A 3D scan of the body that glows where you’re still recovering. Drag to turn it, and tap a muscle to zoom in and see beneath the surface.';if(it)it.p=p;else R.items.push({i:WIS.body.replace(/^<svg[^>]*>|<\/svg>$/g,''),h:'A new recovery body',p})}}

