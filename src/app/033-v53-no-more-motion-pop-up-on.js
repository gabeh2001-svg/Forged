/* ===== v53: no more motion pop-up on every launch ===== */
// iPhone Home Screen apps forget motion permission each time they're fully closed, so asking on the first tap of every
// visit made the pop-up keep coming back. Now the light on widget edges drifts slowly by itself, which needs no permission,
// and following your phone's tilt is a choice you make in Settings, knowing your iPhone will ask each time.
GL.tap=0;
window.addEventListener('pointerdown',e=>{if(e.target.closest&&e.target.closest('[data-a=glset]'))GL.tap=Date.now()},true);
{hk('glAsk',function(next){if(GL.need&&!S.glTilt&&Date.now()-GL.tap>4000)return Promise.resolve(false);return next.apply(this,[...arguments].slice(1))});}
const glWant=()=>(GL.need?S.glint===true:S.glint!==false)&&!MRM();
if(!S.glTilt)glStop();
setInterval(()=>{if(document.hidden||!glWant()||(S.glTilt&&GL.on&&GL.seen))return;const t=Date.now();
 glPaint(GLS.a+16*Math.sin(t/16000*Math.PI*2),.36+.08*Math.sin(t/11000*Math.PI*2))},100);
glStatus=function(){if(!glWant())return MRM()?'Paused, because Reduce Motion is on in your phone’s settings':'Off';
 if(!S.glTilt)return'Drifts gently across the widget edges';return GL.seen||!GL.need?'Follows your phone’s tilt':'Follows tilt. Tap any button to allow motion access'};
function glSheet(){const m=!glWant()?'off':S.glTilt?'tilt':'drift',o=[['off','Off','Widget edges stay plain.'],['drift','Drifts gently','The light moves slowly round the edges by itself.'],['tilt','Follows tilt',GL.need?'The light moves as you tilt your phone. iPhone asks for motion access each time you open Swell, so you’ll see that pop-up once per visit.':'The light moves as you tilt your phone.']];
 sheet(`<h2>Light on widgets</h2>${o.map(([k,n,p])=>`<button class="npr" data-a="glset" data-i="${k}" style="width:100%;text-align:left;background:none;border:0;color:inherit;padding:12px 2px"><div><b>${n}</b><small>${p}</small></div><span class="tg ${m===k?'on':''}" aria-hidden="true"></span></button>`).join('')}<button class="btn big" data-a="shx" style="margin-top:8px">Done</button>`)}
window.addEventListener('click',async e=>{const el=e.target.closest('[data-a=glset]');if(!el)return;e.stopImmediatePropagation();e.preventDefault();const k=el.dataset.i;
 if(k!=='off'&&MRM()){toast('Reduce Motion is on in your phone’s settings, so Swell keeps things still.');return}
 if(k==='off'){S.glint=false;S.glTilt=false;glStop();glPaint(GLS.a,.34)}
 else if(k==='drift'){S.glint=true;S.glTilt=false;glStop()}
 else{S.glint=true;S.glTilt=true;const ok=await glAsk();if(!ok&&GL.need){S.glTilt=false;toast('Motion access wasn’t allowed, so the light drifts instead.')}}
 save();glSheet()},true);
