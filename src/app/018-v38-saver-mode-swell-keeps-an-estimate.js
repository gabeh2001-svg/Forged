/* ===== v38: saver mode. Swell keeps an estimate of its Netlify credits and eases off before the monthly limit ===== */
const BUD_URL='/.netlify/functions/budget',BUD_SITE=/netlify\.app$/.test(location.hostname),RESET_DAY=22,monthNow=(d=new Date())=>new Date(Date.UTC(d.getUTCFullYear(),d.getUTCDate()>=RESET_DAY?d.getUTCMonth():d.getUTCMonth()-1,RESET_DAY)).toISOString().slice(0,10);
function budLv(){const b=S.bud;return b&&b.m===monthNow()?b.lv|0:0}
S.budOpens=(S.budOpens||0)+1;save();
{const _f=window.fetch;window.fetch=function(u){try{if(String(u&&u.url||u).includes('/.netlify/functions/'))S.budFn=(S.budFn||0)+1}catch(_){}return _f.apply(this,arguments)}}
const swAsk=m=>new Promise(ok=>{const c=navigator.serviceWorker&&navigator.serviceWorker.controller;if(!c)return ok(null);const ch=new MessageChannel();const to=setTimeout(()=>ok(null),1500);ch.port1.onmessage=e=>{clearTimeout(to);ok(e.data)};try{c.postMessage(m,[ch.port2])}catch(_){ok(null)}});
const swTell=m=>{try{const c=navigator.serviceWorker&&navigator.serviceWorker.controller;c&&c.postMessage(m)}catch(_){}};
let BUDBUSY=false;
async function budCheck(force){if(!BUD_SITE||BUDBUSY||!navigator.onLine)return;const lv=budLv(),gap=(lv>=2?72:20)*36e5,b=S.bud;
 if(!force&&b&&b.m===monthNow()&&Date.now()-b.t<gap)return;BUDBUSY=true;
 try{const met=(await swAsk({t:'meter'}))||{b:0,r:0},body={uid:S.uid||'',b:met.b,r:met.r,f:S.budFn||0,o:S.budOpens||0};
  const r=await fetch(BUD_URL,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body)});if(!r.ok)throw 0;const j=await r.json();
  swTell({t:'metered',b:met.b,r:met.r});S.budFn=0;S.budOpens=0;const before=lv;
  S.bud={lv:Math.max(0,Math.min(3,j.lv|0)),t:Date.now(),m:j.month||monthNow(),left:j.left,err:j.err?1:0};save();swTell({t:'lv',lv:S.bud.lv});
  if(S.bud.lv>before&&S.bud.lv>=1&&!S.budSeen)S.budSeen=S.bud.m+':'+S.bud.lv;
  if(S.bud.lv<3&&S.remHold){S.remHold=0;save();try{remSync(true)}catch(_){}}}
 catch(_){}finally{BUDBUSY=false}}
setTimeout(()=>budCheck(),4000);setInterval(()=>budCheck(),6*36e5);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)budCheck()});
// the brakes
if(typeof remSync==='function'){hk('remSync',function(next){if(budLv()>=3){S.remHold=1;save();return Promise.resolve()}return next.apply(this,[...arguments].slice(1))});}
if(typeof restPush==='function'){hk('restPush',function(next){if(budLv()>=3)return Promise.resolve();return next.apply(this,[...arguments].slice(1))});}
{hk('scanFx',function(next,src){if(budLv()<2)return next.apply(this,[...arguments].slice(1));
 Promise.resolve(window.caches?caches.match(new URL('ocr/eng.traineddata',location.href).href):null).then(hit=>{if(hit||OCRW)return next.call(this,src);toast('Label scanning is resting until the new month to keep Swell online. You can type the numbers in for now.')}).catch(()=>next.call(this,src))});}
const NEXT1=()=>{const st=new Date(monthNow()+'T12:00:00Z');return new Date(Date.UTC(st.getUTCFullYear(),st.getUTCMonth()+1,RESET_DAY,12)).toLocaleDateString('en-GB',{day:'numeric',month:'short'})};
const budNote=()=>{const lv=budLv();if(!lv)return'';const what=['','updates arrive a little slower','updates arrive a little slower and label scanning rests on phones that haven’t used it yet','reminders and updates are paused'][lv];
 return`<div class="npst budn"><i style="background:var(--A)"></i><span>Saver mode is on until ${NEXT1()}: ${what}, so Swell stays online. Everything else works as normal.</span></div>`};
{SMW.push(function(next,h){next(h);try{if(!h||!budLv())return;const o=$('#sheet .mwc'),t=o&&o.querySelector('h2');if(t&&/^(Settings|Notifications)$/.test(t.textContent.trim())&&!o.querySelector('.budn'))t.insertAdjacentHTML('afterend',budNote())}catch(_){}});}
