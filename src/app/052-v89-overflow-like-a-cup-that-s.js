/* ===== v89: overflow like a cup that's too full ===== */
// Research notes for this block:
// - Water can stand a little above a full rim before it goes over, because surface tension holds it in a dome
//   (de Gennes, Brochard-Wyart and Quéré 2004, "Capillarity and Wetting Phenomena"). So the tank brims first, then
//   runs over the top edge on the side nearest the middle of the screen.
// - Liquid that pours slowly clings to a surface and follows it round corners, the "teapot effect" (Duez et al. 2010,
//   Nature Physics). Here every widget is a rounded box the water can't enter: it sticks lightly to the outside, runs
//   down the sides, collects on the tops below, flows along them like a gutter and drips off the ends.
// - Movement is a small particle fluid using double density relaxation (Clavet, Beaudoin and Poulin 2005, Symposium on
//   Computer Animation), the method most 2D game water is built on: drops pull together into streams and beads without
//   a full simulation. It's believable rather than exact, which is what reads as "real" in a stylised UI (Fleming 2014
//   on how people judge liquids by motion and highlights rather than physical accuracy).
// - Drawn once per frame at half resolution with a bright upper edge and a darker rim, so a phone keeps 60 fps. The page
//   background stops drifting while it runs, so the glass widgets don't have to re-blur every frame.
(function(){const st=document.createElement('style');st.textContent='html.lqrun #bgl.drift i{animation-play-state:paused}';document.head.appendChild(st)})();
const FL={h:14,r0:3.6,rho0:5,k:.06,kn:.35,g:.36,sig:.18,max:220,q:.75};
function flRects(src){const Y=scrollY,out=[];document.querySelectorAll('#app .wd,#app .whero:not(.inw),#app>.card,#app .pills2>*').forEach(e=>{if(!e.offsetParent)return;const r=e.getBoundingClientRect();if(r.bottom<-50||r.top>innerHeight+50)return;
 let R=parseFloat(getComputedStyle(e).borderTopLeftRadius)||14;R=Math.min(R,r.width/2,r.height/2);out.push({x0:r.left,x1:r.right,y0:r.top+Y,y1:r.bottom+Y,cx:(r.left+r.right)/2,cy:(r.top+r.bottom)/2+Y,hw:r.width/2,hh:r.height/2,R,src:e===src})});return out}
// distance from a point to a rounded box, and the outward direction
function flSDF(B,x,y){const dx=x-B.cx,dy=y-B.cy,ax=Math.abs(dx)-B.hw+B.R,ay=Math.abs(dy)-B.hh+B.R,sx=dx<0?-1:1,sy=dy<0?-1:1;
 if(ax>0&&ay>0){const l=Math.hypot(ax,ay)||1e-4;return[l-B.R,sx*ax/l,sy*ay/l]}if(ax>ay)return[ax-B.R,sx,0];return[ay-B.R,0,sy]}
spill=function(el,k,amt){spillStop();const wd=el.closest('.wd')||el,r=wd.getBoundingClientRect(),left=r.left+r.width/2>innerWidth/2,Y=scrollY;
 const c=document.createElement('canvas');c.id='lqspill';document.body.appendChild(c);const q=FL.q;c.width=Math.ceil(innerWidth*q);c.height=Math.ceil(innerHeight*q);
 SP={c,q,k,K:LQK[k],src:wd,dir:left?-1:1,top:r.top+Y,x0:r.left,x1:r.right,left:Math.round(Math.min(FL.max,90+amt*60)),P:[],t:0,t0:performance.now(),R:[],img:null};
 document.documentElement.classList.add('lqrun');lqSplash(k,left?0:1,5);
 wd.animate([{transform:'none'},{transform:`translateY(-1px) rotate(${left?-.5:.5}deg)`},{transform:'none'}],{duration:420,easing:'cubic-bezier(.3,1.4,.5,1)'});
 SPRAF=requestAnimationFrame(spFrame)};
const _spStop=spillStop;spillStop=function(){_spStop();document.documentElement.classList.remove('lqrun')};
spillShake=function(){if(!SP)return;SP.P.forEach(p=>{p.vx+=(Math.random()-.5)*10;p.vy-=2+Math.random()*4});SP.left=0;SP.shook=performance.now()};
spFrame=function(now){SPRAF=0;const S2=SP;if(!S2||document.hidden)return spillStop();const age=now-S2.t0;S2.t++;
 if(S2.t%12===1)S2.R=flRects(S2.src);
 // the water rises out of the top edge, more of it towards the side it's going to pour from
 for(let i=0;i<(age<300?1:3)&&S2.left>0;i++){S2.left--;const w=S2.x1-S2.x0,u=Math.pow(Math.random(),.6),x=S2.dir<0?S2.x0+14+u*(w*.55):S2.x1-14-u*(w*.55);S2.P.push({x,y:S2.top-FL.r0-1,vx:S2.dir*(.2+Math.random()*.5),vy:-.4-Math.random()*.6,px:0,py:0})}
 const P=S2.P,n=P.length,H=FL.h,tilt=(()=>{let t=0;for(const k in LQS)t=LQS[k].tilt||0;return t})(),gx=Math.sin(tilt)*FL.g,gy=Math.cos(tilt)*FL.g;
 // gravity, then move, remembering where each drop was
 for(const p of P){p.vx+=gx;p.vy+=gy;p.px=p.x;p.py=p.y;p.x+=p.vx;p.y+=p.vy}
 // neighbours on a grid
 const G=new Map(),key=(i,j)=>i*4096+j;for(let i=0;i<n;i++){const p=P[i],k=key(p.x/H|0,p.y/H|0);let a=G.get(k);if(!a)G.set(k,a=[]);a.push(i)}
 for(let i=0;i<n;i++){const p=P[i],ci=p.x/H|0,cj=p.y/H|0;let rho=0,rn=0;const nb=[];
  for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const L=G.get(key(ci+a,cj+b));if(!L)continue;for(const j of L){if(j<=i)continue;const o=P[j],dx=o.x-p.x,dy=o.y-p.y,d2=dx*dx+dy*dy;if(d2<H*H&&d2>1e-6){const d=Math.sqrt(d2),qq=1-d/H;rho+=qq*qq;rn+=qq*qq*qq;nb.push([o,dx/d,dy/d,qq])}}}
  const Pr=FL.k*(rho-FL.rho0),Pn=FL.kn*rn;
  for(const [o,ux,uy,qq] of nb){const D=Pr*qq+Pn*qq*qq,hx=ux*D*.5,hy=uy*D*.5;o.x+=hx;o.y+=hy;p.x-=hx;p.y-=hy;
   // a touch of viscosity, so the stream holds together
   const u=(p.vx-o.vx)*ux+(p.vy-o.vy)*uy;if(u>0){const I=qq*FL.sig*u*.5;p.vx-=I*ux;p.vy-=I*uy;o.vx+=I*ux;o.vy+=I*uy}}}
 // the widgets: water never goes in, clings a little to the outside, and runs off the tops like a gutter
 const rp=FL.r0,R=S2.R;
 for(const p of P){for(const B of R){if(p.x<B.x0-12||p.x>B.x1+12||p.y<B.y0-12||p.y>B.y1+12)continue;const [d,nx,ny]=flSDF(B,p.x,p.y);
   if(d<rp){p.x+=nx*(rp-d);p.y+=ny*(rp-d)}
   if(d<rp+3){p.cl=1;if(ny<-.7){const end=B.src?S2.dir:(p.x<B.cx?-1:1);p.x+=end*.16+gx*2}else if(ny>-.2){p.x-=nx*.25;if(ny>.6)p.y-=ny*.12}}}}
 // velocity from how far each drop actually moved
 for(const p of P){p.vx=(p.x-p.px)*.995;p.vy=(p.y-p.py)*.995;if(p.cl){p.vx*=.96;p.cl=0}}
 const Y=scrollY;S2.P=P.filter(p=>p.y-Y<innerHeight+40&&p.x>-40&&p.x<innerWidth+40&&p.y-Y>-300);
 if(age>5200)S2.P.forEach(p=>{p.vy+=.3});
 const fade=Math.max(0,Math.min(1,(8000-age)/1400));spDraw2(S2,Y,fade);
 if((S2.P.length||S2.left>0)&&age<8000)SPRAF=requestAnimationFrame(spFrame);else spillStop()};
function spDraw2(S2,Y,fade){const {c,q,K}=S2,x=c.getContext('2d'),cw=c.width,ch=c.height;x.clearRect(0,0,cw,ch);if(!S2.P.length)return;
 let x0=cw,y0=ch,x1=0,y1=0;const ps=[],RR=FL.r0*2.4*q;for(const p of S2.P){const px=p.x*q,py=(p.y-Y)*q;if(py<-RR||py>ch+RR)continue;ps.push(px,py);if(px-RR<x0)x0=px-RR;if(py-RR<y0)y0=py-RR;if(px+RR>x1)x1=px+RR;if(py+RR>y1)y1=py+RR}
 x0=Math.max(0,x0|0);y0=Math.max(0,y0|0);x1=Math.min(cw,Math.ceil(x1));y1=Math.min(ch,Math.ceil(y1));const w=x1-x0,h=y1-y0;if(w<3||h<3)return;
 const F=new Float32Array(w*h),R2=RR*RR;for(let k=0;k<ps.length;k+=2){const px=ps[k],py=ps[k+1],ax=Math.max(x0,px-RR|0),bx=Math.min(x1-1,px+RR|0),ay=Math.max(y0,py-RR|0),by=Math.min(y1-1,py+RR|0);
  for(let yy=ay;yy<=by;yy++){const dy=yy-py,row=(yy-y0)*w-x0;for(let xx=ax;xx<=bx;xx++){const dx=xx-px,d2=dx*dx+dy*dy;if(d2<R2){const u=1-d2/R2;F[row+xx]+=u*u*u}}}}
 const im=x.createImageData(w,h),D=im.data,T=K.top,B=K.bot,th=.32;
 for(let yy=1;yy<h-1;yy++)for(let xx=1;xx<w-1;xx++){const i=yy*w+xx,f=F[i];if(f<th*.7)continue;
  const a=Math.min(1,Math.max(0,(f-th*.7)/(th*.9))),gx=F[i+1]-F[i-1],gy=F[i+w]-F[i-w],gl=Math.hypot(gx,gy)+1e-5,nx=gx/gl,ny=gy/gl,edge=Math.max(0,1-(f-th)/.8);
  // light from the top left: a bright line on upper edges, a darker rim lower down, a clearer middle
  const lit=nx*.5+ny*.86,hi=Math.pow(Math.max(0,lit),6)*edge,dk=Math.max(0,-lit)*edge*.45,dp=Math.min(1,(f-th)*.9);
  const o=i*4;for(let c2=0;c2<3;c2++){let v=T[c2]+(B[c2]-T[c2])*dp*.45;v=v*(1-dk*.8);v=v+(255-v)*Math.min(1,hi*1.3+edge*.12);D[o+c2]=v}
  D[o+3]=(a*(.74+.22*edge)+hi*.2)*255*fade}
 x.putImageData(im,x0,y0)}
// lighter tanks: cap the canvas resolution, and pause the background while anything's moving
{const _k=lqKick;lqKick=function(){document.documentElement.classList.add('lqrun');clearTimeout(lqKick.t);lqKick.t=setTimeout(()=>{if(!SP&&!LQRAF)document.documentElement.classList.remove('lqrun')},1500);return _k.apply(this,arguments)}}
