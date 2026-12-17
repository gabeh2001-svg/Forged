/* ===== v44: swipe in from the screen edge to change tab.
   Only from the very edge. Once the drag is clearly meant (a short distance inwards), the transition plays by itself:
   the current page and the next one travel together, like turning a page, with no gap in between. ===== */
(function(){const st=document.createElement('style');st.textContent=`
.swgh{position:fixed;inset:0;z-index:40;pointer-events:none;overflow:hidden}
.swgh>div{position:absolute;left:0;right:0;top:0;margin:0 auto}`;document.head.appendChild(st)})();
let NOFX=false;
if(typeof fxApply==='function'){const _fx=fxApply;fxApply=function(root){if(NOFX&&root&&root.id==='app')return;return _fx.apply(this,arguments)}}
{const EDGE=22,TRIG=64;let g=null,busy=false;
 const order=()=>[...document.querySelectorAll('#app .nav button[data-i]')].map(b=>b.dataset.i);
 const kids=()=>[...document.querySelectorAll('#app > *')].filter(c=>!c.classList.contains('nav')&&getComputedStyle(c).position!=='fixed');
 const free=t=>!busy&&!ED&&TU==null&&!AW&&!$('#sheet,#wn,#req,#lx2,#wr,#aw,#sc,#splash,#imp,#tour,.ftip,#fs,#bed,#bcs')&&!(t&&t.closest('input,textarea,select,.chipw,#lx2'));
 // a still copy of the page you're leaving, so it can slide away while the next page slides in
 const ghost=()=>{const app=document.getElementById('app'),cs=getComputedStyle(app),w=document.createElement('div');w.className='swgh';const inner=document.createElement('div');
  ['paddingTop','paddingRight','paddingBottom','paddingLeft','maxWidth','width','boxSizing','fontSize','lineHeight','color'].forEach(k=>inner.style[k]=cs[k]);inner.style.top=(app.getBoundingClientRect().top)+'px';
  kids().forEach(c=>{const k=c.cloneNode(true);k.querySelectorAll('[id]').forEach(x=>x.removeAttribute('id'));k.querySelectorAll('input,select,textarea').forEach((x,n)=>{});inner.appendChild(k)});
  w.appendChild(inner);document.body.appendChild(w);return w};
 const go=dir=>{const o=order(),i=o.indexOf(tab),j=i+dir;
  if(j<0||j>=o.length){if(!MRM())kids().forEach(c=>c.animate([{transform:'none'},{transform:`translateX(${-dir*14}px)`},{transform:'none'}],{duration:320,easing:'cubic-bezier(.16,1,.3,1)'}));return}
  const b=document.querySelector(`#app .nav button[data-i="${o[j]}"]`);if(!b)return;
  if(MRM()){NOFX=true;b.click();NOFX=false;return}
  busy=true;const W=innerWidth,gh=ghost();
  NOFX=true;b.click();NOFX=false;navigator.vibrate&&navigator.vibrate(6);
  const ease='cubic-bezier(.32,.72,0,1)',ms=420;
  gh.firstChild.animate([{transform:'none'},{transform:`translateX(${-dir*W}px)`}],{duration:ms,easing:ease,fill:'forwards'});
  const ins=kids().map(c=>c.animate([{transform:`translateX(${dir*W}px)`},{transform:'none'}],{duration:ms,easing:ease}));
  Promise.all(ins.map(a=>a.finished.catch(()=>{}))).then(()=>{gh.remove();busy=false})};
 addEventListener('touchstart',e=>{g=null;if(e.touches.length!==1||!S.user||!S.setup||!S.setup.done)return;const t=e.touches[0],W=innerWidth;
  if(t.clientX>EDGE&&t.clientX<W-EDGE)return;if(!free(e.target))return;g={x0:t.clientX,y0:t.clientY,side:t.clientX<=EDGE?'l':'r'}},{passive:true});
 addEventListener('touchmove',e=>{if(!g)return;const t=e.touches[0],dx=t.clientX-g.x0,dy=t.clientY-g.y0;
  if(Math.abs(dy)>18&&Math.abs(dy)>Math.abs(dx)){g=null;return}
  const inward=(g.side==='l'&&dx>0)||(g.side==='r'&&dx<0);if(!inward){if(Math.abs(dx)>8)g=null;return}
  if(Math.abs(dx)>10&&e.cancelable)e.preventDefault();
  if(Math.abs(dx)>=TRIG&&Math.abs(dx)>Math.abs(dy)*1.8){const dir=g.side==='r'?1:-1;g=null;go(dir)}},{passive:false});
 addEventListener('touchend',()=>{g=null},{passive:true});addEventListener('touchcancel',()=>{g=null},{passive:true})}
RELEASES.push({v:'2026.11.23',date:'27 Oct',items:[]});RELEASES.find(r=>r.v==='2026.11.23').items.push({i:'<path d="M4 12h16M14 6l6 6-6 6"/><path d="M4 4v16"/>',h:'Swipe between tabs',p:'Swipe in from the very edge of the screen and the next tab slides in. Swipes anywhere else work as normal, so it only happens when you mean it.'});
