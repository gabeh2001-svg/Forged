/* ===== v146: the recovery body is drawn from a real anatomical model (MakeHuman, CC0) in an x-ray style with WebGL:
   true proportions, a plain mannequin head, male, female or in-between from set-up, muscles glowing by how recovered
   they are, and a fibre layer when you zoom into one. Drag, the scan, labels and the readout work as before ===== */
// Research notes for this block:
// - Body-scan products (DEXA reports, optical 3D scanners such as Styku and Fit3D) show an anonymous, faceless form so
//   the reading stays objective; Swell's head is smoothed into a plain mannequin shape for the same reason, and
//   avoids the unease of near-real faces (Mori 1970, "uncanny valley"; MacDorman and Ishiguro 2006). From memory.
// - An x-ray look (edges bright, middle clear) keeps the colour of recovering muscles readable against the figure:
//   colour carries the data and the figure stays neutral grey-blue (Tufte, data-ink; Ware, Information
//   Visualization, on luminance contrast). Each muscle is still named with a number, so colour is never the only cue
//   (WCAG 2.2, 1.4.1).
// - The model: MakeHuman base mesh and body-shape targets (CC0, makehumancommunity/makehuman), built into
//   body/body-1.json by tools/mkbody.py. Male and female builds average MakeHuman's three ethnic targets, so no one
//   look is the default; "prefer not to say" draws the halfway build.
(function(){const st=document.createElement('style');st.textContent=`
.m3.gl canvas{cursor:grab}.m3.gl.zm canvas{cursor:pointer}
.m3.gl::before{content:'';position:absolute;inset:0;pointer-events:none;background:radial-gradient(60% 45% at 50% 42%,rgba(140,190,230,.07),transparent 70%)}
.m3.gl.zm::after{background:linear-gradient(90deg,transparent 46%,color-mix(in srgb,var(--tone0,#0c0c0c) 88%,transparent) 70%)}
`;document.head.appendChild(st)})();

const XR={data:null,p:null,mesh:{},gl:null,off:null};
const xrB64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer;
function xrLoad(){return XR.p||(XR.p=fetch('body/body-1.json').then(r=>{if(!r.ok)throw new Error('body '+r.status);return r.json()}).then(d=>{XR.data=d;return d}))}
const xrKind=()=>{const x=(S.setup||{}).sex;return x==='f'||x==='Female'?'f':x==='m'||x==='Male'?'m':'n'};
// the mesh for one build: positions, normals (the head shaded as a smooth egg), muscles, neighbours
function xrMesh(kind){if(XR.mesh[kind])return XR.mesh[kind];const d=XR.data;if(!d)return null;const nV=d.nV,sc=d.scale,qm=new Int16Array(xrB64(d.male)),qf=new Int16Array(xrB64(d.female)),P=new Float32Array(nV*3);
 const wm=kind==='m'?1:kind==='f'?0:.5;for(let i=0;i<nV*3;i++)P[i]=(qm[i]*wm+qf[i]*(1-wm))/sc;
 const I=new Uint16Array(xrB64(d.idx)),MU=new Uint8Array(xrB64(d.mus)),N=new Float32Array(nV*3);
 for(let t=0;t<I.length;t+=3){const a=I[t]*3,b=I[t+1]*3,c=I[t+2]*3,ux=P[b]-P[a],uy=P[b+1]-P[a+1],uz=P[b+2]-P[a+2],vx=P[c]-P[a],vy=P[c+1]-P[a+1],vz=P[c+2]-P[a+2],nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;for(const k of [a,b,c]){N[k]+=nx;N[k+1]+=ny;N[k+2]+=nz}}
 const hm=d.head.male,hf=d.head.female,hc=[0,1,2].map(k=>hm.c[k]*wm+hf.c[k]*(1-wm)),hr=[0,1,2].map(k=>hm.r[k]*wm+hf.r[k]*(1-wm)),chin=hm.chin*wm+hf.chin*(1-wm);
 for(let i=0;i<nV;i++){let x=N[i*3],y=N[i*3+1],z=N[i*3+2],l=Math.hypot(x,y,z)||1;x/=l;y/=l;z/=l;const py=P[i*3+1];
  if(py>chin-2.5){const ex=(P[i*3]-hc[0])/(hr[0]*hr[0]),ey=(py-hc[1])/(hr[1]*hr[1]),ez=(P[i*3+2]-hc[2])/(hr[2]*hr[2]),el=Math.hypot(ex,ey,ez)||1,w=Math.min(1,Math.max(0,(py-(chin-2.5))/3));x=x*(1-w)+ex/el*w;y=y*(1-w)+ey/el*w;z=z*(1-w)+ez/el*w;l=Math.hypot(x,y,z)||1;x/=l;y/=l;z/=l}
  N[i*3]=x;N[i*3+1]=y;N[i*3+2]=z}
 const nb=Array.from({length:nV},()=>[]);for(let t=0;t<I.length;t+=3)for(let a=0;a<3;a++){const u=I[t+a],v=I[t+(a+1)%3];nb[u].push(v);nb[v].push(u)}
 const keys=d.muscles,mid=new Float32Array(nV);
 // the shape the labels, taps and camera use: per muscle, points with their sideways normal and side
 const seg={},info={};keys.forEach(k=>seg[k]=[]);for(let i=0;i<nV;i++){if(MU[i]&&i%2===0){const x=P[i*3],y=P[i*3+1],z=P[i*3+2],nh=Math.hypot(N[i*3],N[i*3+2])||1;seg[keys[MU[i]-1]].push(x,y,z,x,y,z,N[i*3]/nh,N[i*3+2]/nh,Math.abs(x)>1?Math.sign(x):0)}}
 keys.forEach(k=>{const f=seg[k]=new Float32Array(seg[k]);const I2={};[1,-1,0].forEach(s=>{let n=0,x=0,y=0,z=0,nx=0,nz=0,y0=1e9,y1=-1e9,x0=1e9,x1=-1e9;for(let i=0;i<f.length;i+=9){if(s&&f[i+8]&&f[i+8]!==s)continue;n++;x+=f[i];y+=f[i+1];z+=f[i+2];nx+=f[i+6];nz+=f[i+7];y0=Math.min(y0,f[i+1]);y1=Math.max(y1,f[i+1]);x0=Math.min(x0,f[i]);x1=Math.max(x1,f[i])}if(n)I2[s]={c:[x/n,y/n,z/n],n:[nx/n,nz/n],h:y1-y0,w:x1-x0,y0,y1}});info[k]=I2});
 return XR.mesh[kind]={kind,nV,P,N,I,MU,mid,nb,keys,seg,info,heat:new Float32Array(nV*4),sig:''}}
// warmth per vertex from each muscle's recovery, softened across muscle edges
function xrHeat(m,L){const sig=m.keys.map(k=>(((L[k]||{}).lv||0)).toFixed(2)).join();if(m.sig===sig)return false;m.sig=sig;const nV=m.nV;let a=new Float32Array(nV*4),b=new Float32Array(nV*4);
 const col={};m.keys.forEach((k,i)=>{const lv=(L[k]||{}).lv||0;if(lv>.05){const c=muCol(lv),r=parseInt(c.substr(1,2),16)/255,g=parseInt(c.substr(3,2),16)/255,bl=parseInt(c.substr(5,2),16)/255;col[i]=[r,g,bl,Math.min(1,.45+.6*lv)]}});
 for(let i=0;i<nV;i++){const c=m.MU[i]?col[m.MU[i]-1]:null;if(c){a[i*4]=c[0]*c[3];a[i*4+1]=c[1]*c[3];a[i*4+2]=c[2]*c[3];a[i*4+3]=c[3]}}
 for(let it=0;it<3;it++){for(let i=0;i<nV;i++){const n=m.nb[i];let r=a[i*4]*2,g=a[i*4+1]*2,bl=a[i*4+2]*2,w=a[i*4+3]*2;for(let j=0;j<n.length;j++){const q=n[j]*4;r+=a[q];g+=a[q+1];bl+=a[q+2];w+=a[q+3]}const d=n.length+2;b[i*4]=r/d;b[i*4+1]=g/d;b[i*4+2]=bl/d;b[i*4+3]=w/d}const t=a;a=b;b=t}
 m.heat.set(a);return true}

// ---- WebGL
const XRVS=`attribute vec3 p;attribute vec3 n;attribute vec4 h;attribute float mu;
uniform float yaw,pitch,k,X,Y,W,H,fx,fy;varying float vf,vy,vx,vmu;varying vec4 vh;
void main(){float cy=cos(yaw),sy=sin(yaw),cp=cos(pitch),sp=sin(pitch);float rx=p.x*cy-p.z*sy,d=p.x*sy+p.z*cy,ry=p.y*cp-d*sp;
 float nd=n.x*sy+n.z*cy;vf=nd*cp+n.y*sp;vy=p.y;vx=p.x;vmu=mu;vh=h;
 float sx=X+(rx-fx)*k,sy2=Y-(ry-fy)*k;gl_Position=vec4(sx/W*2.-1.,1.-sy2/H*2.,-d*.002,1.);}`;
const XRFS=`precision mediump float;varying float vf,vy,vx,vmu;varying vec4 vh;
uniform float scan,sel,selSide,peel,yc,ink,dpr;uniform vec2 fdir;uniform vec3 acc;
void main(){if(scan>=0.&&vy<scan)discard;float e=pow(1.-min(1.,abs(vf)),2.4);bool back=vf<0.;
 float a=.028+e*.5;if(back)a*=.55;
 bool isSel=sel>=0.&&vmu>.5&&(selSide==0.||sign(vx)==selSide||abs(vx)<1.);
 if(sel>=0.&&!isSel)a*=.42;if(isSel)a*=1.-.78*peel;
 vec3 base=mix(vec3(.50,.64,.78),vec3(.90,.96,1.),e)*a;
 float hw=vh.a>.02?1.:0.;vec3 heat=vh.rgb*(back?.35:1.)*(.30+.55*e+.15*(1.-e));if(sel>=0.&&!isSel)heat*=.4;if(isSel)heat*=1.-.6*peel;
 vec3 c=base+heat*.9;float al=a+vh.a*.9;
 if(isSel&&peel>0.&&vy>yc&&!back){vec2 fc=gl_FragCoord.xy/dpr;float u=dot(fc,fdir)/4.5;float s=abs(fract(u+sin(dot(fc,vec2(fdir.y,-fdir.x))*.03)*.5)-.5);float fib=smoothstep(.22,.42,s);vec3 fcol=vh.a>.02?vh.rgb/max(vh.a,.01):vec3(.66,.77,.86);c+=fcol*(.18+.7*fib)*peel;al+=.4*peel;}
 if(scan>=0.){float l=1.-smoothstep(0.,.9,abs(vy-scan));c+=mix(acc,vec3(1.),l)*l*.9;al+=l;}
 if(ink>.5){gl_FragColor=vec4(vec3(.10,.15,.20)*min(1.,al),min(1.,al*.9));}else{gl_FragColor=vec4(c,min(1.,al));}}`;
function xrGL(canvas){const gl=canvas.getContext('webgl',{antialias:true,premultipliedAlpha:true,alpha:true,preserveDrawingBuffer:false});if(!gl)return null;
 const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(o));return o};
 const pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,XRVS));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,XRFS));gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS))throw new Error('link');gl.useProgram(pr);
 const U={};['yaw','pitch','k','X','Y','W','H','fx','fy','scan','sel','selSide','peel','yc','ink','dpr','fdir','acc'].forEach(n=>U[n]=gl.getUniformLocation(pr,n));
 const A={};['p','n','h','mu'].forEach(n=>A[n]=gl.getAttribLocation(pr,n));return{gl,pr,U,A,bufs:{},mesh:null}}
function xrBind(R,m){const gl=R.gl;if(R.mesh===m)return;const put=(name,data,size)=>{let b=R.bufs[name];if(!b)b=R.bufs[name]=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,data,name==='h'||name==='mu'?gl.DYNAMIC_DRAW:gl.STATIC_DRAW);gl.enableVertexAttribArray(R.A[name]);gl.vertexAttribPointer(R.A[name],size,gl.FLOAT,false,0,0)};
 put('p',m.P,3);put('n',m.N,3);put('h',m.heat,4);put('mu',m.mid,1);R.selI=-2;if(!R.bufs.i)R.bufs.i=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,R.bufs.i);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,m.I,gl.STATIC_DRAW);R.mesh=m;R.sig=''}
// fibre direction on screen for each muscle (degrees from horizontal): long muscles run up and down, chest across
const XRFIB={chest:15,uchest:28,fdelt:75,sdelt:90,rdelt:105,bic:90,tri:90,fore:85,traps:35,ubk:20,lats:60,lbk:90,abs:90,obl:55,glu:30,abd:80,add:80,hipf:70,quad:88,ham:90,calf:90};
// ink (dark lines) only where the card itself is light, judged by its text colour: dark text means a light card
const xrLight=()=>{try{const c=getComputedStyle(document.querySelector('.mucard,.muw,.card')||document.body).color.match(/\d+/g);return !!c&&(+c[0]*.299+ +c[1]*.587+ +c[2]*.114)<110}catch(_){return false}};
function xrDraw(R,m,W,H,dpr,v,L,o){o=o||{};const gl=R.gl,U=R.U;xrBind(R,m);if(xrHeat(m,L)||R.sig!==m.sig){gl.bindBuffer(gl.ARRAY_BUFFER,R.bufs.h);gl.bufferData(gl.ARRAY_BUFFER,m.heat,gl.DYNAMIC_DRAW);R.sig=m.sig}
 gl.viewport(0,0,gl.drawingBufferWidth,gl.drawingBufferHeight);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.disable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE);gl.enable(gl.BLEND);
 const ink=o.ink?1:0;if(ink)gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);else gl.blendFuncSeparate(gl.ONE,gl.ONE,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
 const cy=Math.cos(v.yaw),sy=Math.sin(v.yaw),cp=Math.cos(v.pitch),sp=Math.sin(v.pitch),fx=v.f[0]*cy-v.f[2]*sy,fd=v.f[0]*sy+v.f[2]*cy,fy=v.f[1]*cp-fd*sp;
 gl.uniform1f(U.yaw,v.yaw);gl.uniform1f(U.pitch,v.pitch);gl.uniform1f(U.k,v.s*v.z);gl.uniform1f(U.X,v.X);gl.uniform1f(U.Y,v.Y);gl.uniform1f(U.W,W);gl.uniform1f(U.H,H);gl.uniform1f(U.fx,fx);gl.uniform1f(U.fy,fy);
 const si=o.sel?m.keys.indexOf(o.sel):-1;if(R.selI!==si||R.selM!==m){R.selI=si;R.selM=m;for(let i=0;i<m.nV;i++)m.mid[i]=si>=0&&m.MU[i]===si+1?1:0;gl.bindBuffer(gl.ARRAY_BUFFER,R.bufs.mu);gl.bufferData(gl.ARRAY_BUFFER,m.mid,gl.DYNAMIC_DRAW)}const inf=si>=0?(m.info[o.sel][o.side||0]||m.info[o.sel][0]):null;gl.uniform1f(U.sel,si);gl.uniform1f(U.selSide,o.side||0);gl.uniform1f(U.peel,o.peel||0);gl.uniform1f(U.yc,inf?inf.y1-(inf.y1-inf.y0+1)*(o.peel||0):1e3);
 const ang=(XRFIB[o.sel]||90)*Math.PI/180;gl.uniform2f(U.fdir,Math.sin(ang),Math.cos(ang));gl.uniform1f(U.scan,o.scan==null?-1:o.scan);gl.uniform1f(U.ink,ink);gl.uniform1f(U.dpr,dpr);gl.uniform3f(U.acc,.62,.82,.95);
 gl.drawElements(gl.TRIANGLES,m.I.length,gl.UNSIGNED_SHORT,0)}

// ---- the adapter: labels, taps and the camera keep using M3, now filled from the real mesh
{const _sync=m3Sync;m3Sync=function(){if(XR.data&&XR.ok){const k=xrKind(),m=xrMesh(k);if(m&&M3!==m){M3=m;M3.kind=k}return}return _sync.apply(this,arguments)}}
const xrPick=(I,x,y)=>{const m=M3;if(!m||!m.P)return m3Pick0(I,x,y);const v=I.v,P=m3Proj(v),sy=Math.sin(v.yaw),cy=Math.cos(v.yaw);let best=null,bd=22*22;
 for(let i=0;i<m.nV;i+=1){if(!m.MU[i])continue;const nd=m.N[i*3]*sy+m.N[i*3+2]*cy;if(nd<=.08)continue;const q=P(m.P[i*3],m.P[i*3+1],m.P[i*3+2]),dd=(q[0]-x)*(q[0]-x)+(q[1]-y)*(q[1]-y);if(dd<bd){bd=dd;best={k:m.keys[m.MU[i]-1],s:Math.abs(m.P[i*3])>1?Math.sign(m.P[i*3]):0}}}return best};
const m3Pick0=m3Pick;m3Pick=function(I,x,y){return XR.data&&M3&&M3.P?xrPick(I,x,y):m3Pick0(I,x,y)};

// ---- the interactive figure on WebGL (the canvas drawing from v140 stays as the fallback)
const m3Start0=m3Start;
m3Start=function(el){if(el.dataset.i)return;const c=el.querySelector('canvas');let R=null;try{R=xrGL(c)}catch(e){console.warn('Swell body: WebGL failed, using the simple figure',e)}
 if(!R){return m3Start0(el)}XR.ok=true;el.dataset.i=1;el.classList.add('gl');
 const go=()=>{m3Sync();if(!M3||!M3.P){return}xrRun(el,c,R)};
 if(XR.data)go();else xrLoad().then(go).catch(e=>{console.warn('Swell body: model not loaded',e);el.dataset.i='';const n=c.cloneNode();c.replaceWith(n);delete el.dataset.i;m3Start0(el)})};
function xrRun(el,c,R){const ln=el.querySelector('.muxln'),rm=MRM();
 const I={el,c,W:0,H:0,dpr:1,v:null,t:null,drag:null,vel:0,vis:false,raf:0,peel:0,scan:-1,scanT:0,labels:[],t0:performance.now(),dirty:true,lab:0};M3S.inst=I;
 const size=()=>{I.W=el.clientWidth;I.H=el.clientHeight;I.dpr=Math.min(I.lite?1.25:2.5,window.devicePixelRatio||1);c.width=Math.round(I.W*I.dpr);c.height=Math.round(I.H*I.dpr);const yaw=I.v?I.v.yaw:M3S.yaw;I.v=m3View(I.W,I.H);I.v.yaw=yaw;I.t=m3Target(I);if(M3S.sel){Object.assign(I.v,{z:I.t.z,X:I.t.X,Y:I.t.Y,f:I.t.f.slice(),yaw:I.t.yaw,pitch:I.t.pitch});I.peel=1;el.classList.add('zm')}ln.setAttribute('viewBox',`0 0 ${I.W} ${I.H}`);I.dirty=true;I.ink=xrLight()};
 size();
 if(Date.now()-M3S.seen>90000&&!rm){M3S.sel=null;el.classList.remove('zm');I.t=m3Target(I);I.scan=100;I.pending=true}
 const paint=(M,o)=>{m3Sync();xrDraw(R,M3,I.W,I.H,I.dpr,I.v,M.m,Object.assign({ink:I.ink},o))};
 // 2.0 Phase 5: a performance budget. The idle sway stops 8 s after the last touch, so nothing is drawn while you just
 // look; a phone that can't keep frames under about 28 ms (or is low on battery and not charging) gets the light mode:
 // lower resolution, no sway (Chrome's web performance guidance: idle pages shouldn't animate; RAIL, 16 ms a frame).
 I.touch=performance.now();I.lite=false;I.ft=[];window.__m3perf=I;
 try{navigator.getBattery&&navigator.getBattery().then(b=>{if(b.level<.2&&!b.charging){I.lite=true;size();I.kick()}}).catch(()=>{})}catch(_){}
 const budget=now=>{if(I.lite||I.drag)return;if(I.lastF&&now-I.lastF<100)I.ft.push(now-I.lastF);I.lastF=now;if(I.ft.length>=45){const avg=I.ft.reduce((a,b)=>a+b,0)/I.ft.length;I.ft=[];if(avg>28){I.lite=true;size()}}};
 const frame=now=>{I.raf=0;if(!el.isConnected){try{R.gl.getExtension('WEBGL_lose_context')?.loseContext()}catch(_){}return}const v=I.v,t=I.t,M=muLoad();let moving=false;
  if(I.pending){paint(M,{scan:100});if(I.vis){I.pending=false;I.scanT=now;M3S.seen=Date.now();try{navigator.vibrate&&navigator.vibrate(6)}catch(_){}}I.raf=requestAnimationFrame(frame);return}
  if(I.scanT){const p=Math.min(1,(now-I.scanT)/1600),e=p<.5?4*p*p*p:1-Math.pow(-2*p+2,3)/2;I.scan=101-102*e;if(p>=1){I.scan=-1;I.scanT=0;I.lab=0}moving=true}
  if(I.drag){moving=true}else{const sway=!rm&&!M3S.sel&&!I.lite&&now-I.touch<8000?Math.sin((now-I.t0)/2600)*.13*Math.min(1,(8000-(now-I.touch))/1500):0,ty=t.yaw+sway,k=rm?1:.12;
   if(Math.abs(I.vel)>.0005){t.yaw=M3S.base=m3Wrap(t.yaw+I.vel);I.vel*=.92;v.yaw=m3Wrap(v.yaw+I.vel);moving=true}else{const d=m3Wrap(ty-v.yaw);v.yaw=m3Wrap(v.yaw+d*k);if(Math.abs(d)>.002)moving=true}
   ['z','X','Y','pitch'].forEach(q=>{const d=t[q]-v[q];v[q]+=d*k;if(Math.abs(d)>(q==='z'||q==='pitch'?.002:.3))moving=true});for(let i=0;i<3;i++){const d=t.f[i]-v.f[i];v.f[i]+=d*k;if(Math.abs(d)>.05)moving=true}
   const pt=M3S.sel&&Math.abs(t.z-v.z)<t.z*.25?1:0;if(I.peel!==pt){I.peel+=Math.sign(pt-I.peel)*(rm?1:.03);I.peel=Math.max(0,Math.min(1,I.peel));moving=true}
   if(sway)moving=true}
  M3S.yaw=v.yaw;budget(now);paint(M,{sel:M3S.sel,side:M3S.sel?M3S.ss:0,peel:I.peel,scan:I.scan});m3Labels(I,M,now);
  if(I.vis&&(moving||I.dirty)){I.dirty=false;I.raf=requestAnimationFrame(frame)}};
 I.kick=()=>{if(!I.raf)I.raf=requestAnimationFrame(frame)};
 if('IntersectionObserver'in window){new IntersectionObserver(es=>{I.vis=es.some(e=>e.isIntersecting&&e.intersectionRatio>.35);if(I.vis)I.kick()},{threshold:[0,.35,.6]}).observe(el)}else I.vis=true;
 c.addEventListener('webglcontextlost',e=>{e.preventDefault()});
 c.addEventListener('pointerdown',e=>{I.touch=performance.now();I.drag={x:e.clientX,y:e.clientY,yaw:I.v.yaw,mv:0,lx:e.clientX,lt:performance.now(),lock:0};I.vel=0});
 c.addEventListener('pointermove',e=>{const d=I.drag;if(!d)return;const dx=e.clientX-d.x,dy=e.clientY-d.y;if(!d.lock){if(Math.abs(dx)<7&&Math.abs(dy)<7)return;d.lock=Math.abs(dx)>Math.abs(dy)?1:2;if(d.lock===1){try{c.setPointerCapture(e.pointerId)}catch(_){}el.classList.add('drag');if(!S.m3h){S.m3h=1;try{save()}catch(_){}const h=el.querySelector('.m3hint');h&&h.remove()}}}
  if(d.lock!==1)return;d.mv=1;const now=performance.now();I.v.yaw=m3Wrap(d.yaw+dx*.012);I.vel=(e.clientX-d.lx)*.012*Math.min(1,16/Math.max(1,now-d.lt));d.lx=e.clientX;d.lt=now;I.kick()});
 const up=e=>{const d=I.drag;if(!d)return;I.drag=null;el.classList.remove('drag');
  if(d.mv){if(M3S.sel){I.t.yaw=I.v.yaw;I.vel=0}else{I.t.yaw=M3S.base=I.v.yaw}I.lab=0;m3Side(el);I.kick();return}
  if(e.type==='pointercancel'||d.lock===2)return;const r=c.getBoundingClientRect(),hit=m3Pick(I,e.clientX-r.left,e.clientY-r.top);
  if(hit&&!(hit.k===M3S.sel&&hit.s===M3S.ss)){M3S.sel=hit.k;M3S.ss=hit.s||1}else M3S.sel=null;try{navigator.vibrate&&navigator.vibrate(4)}catch(_){}m3Go(I)};
 c.addEventListener('pointerup',up);c.addEventListener('pointercancel',up);
 I.size=size;m3Go(I,true)}

// ---- still figures for widgets: drawn once on one shared WebGL canvas and copied
const m3Still0=m3Still;
m3Still=function(c){const W=c.clientWidth,H=c.clientHeight;if(!W||!H)return;if(!XR.data){c.dataset.i=1;xrLoad().then(()=>{delete c.dataset.i;m3Still(c)}).catch(()=>m3Still0(c));return}
 try{if(!XR.off){const o=document.createElement('canvas');XR.off=xrGL(o);if(!XR.off)throw 0;XR.off.c=o;XR.ok=true}const R=XR.off,dpr=Math.min(2.5,window.devicePixelRatio||1);R.c.width=Math.round(W*dpr);R.c.height=Math.round(H*dpr);
  m3Sync();const v=m3View(W,H);v.yaw=(+c.dataset.yaw||0)*Math.PI/180;v.pitch=.1;const ink=xrLight();xrDraw(R,M3,W,H,dpr,v,muLoad().m,{ink});
  c.width=R.c.width;c.height=R.c.height;const x=c.getContext('2d');x.clearRect(0,0,c.width,c.height);x.drawImage(R.c,0,0);c.dataset.i=1}catch(_){m3Still0(c)}};
// start loading as soon as Swell has opened, so the body is ready when Recovery comes into view
// fetch the body early only for people likely to see it (a workout plan or the Recovery widget), never on Data Saver (2.0 Phase 7)
setTimeout(()=>{try{if(navigator.connection&&navigator.connection.saveData)return;if(!((S.plans||[]).length||(S.lay||[]).some(l=>l.id==='musc')))return;xrLoad().catch(()=>{})}catch(_){}},2500);
// what's new: the body leads this update's notes
{const r=RELEASES.find(x=>x.v===APP_VER);if(r)r.items.unshift({i:'<circle cx="12" cy="4.5" r="2"/><path d="M8 9l4-1 4 1M12 8v6M9 21l3-7 3 7M6 13l2-4M18 13l-2-4"/>',h:'A new recovery body',p:'Recovery now shows a real anatomical body that glows where you’re still recovering. Drag to turn it, tap a muscle to look closer.'})}
