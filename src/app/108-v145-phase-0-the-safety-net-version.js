/* ===== v145: Phase 0, the safety net. Version 2.0 shown in Settings; updates reach everyone on the next open with a
   calm Update line; a copy of everyone's data is kept on the phone before each update, with a way to put it back;
   a data version and an (empty) migration runner for the restructuring ahead; Settings shows whether the phone has
   agreed to keep Swell's data ===== */
// Research and sources for this block:
// - iOS doesn't apply Safari's 7-day storage clearing to apps added to the Home Screen: they keep their own count of
//   days of use, which only moves when the app is used (WebKit blog, "Full Third-Party Cookie Blocking and More",
//   2020, note on Home Screen web apps; read 17/12/2026). Data can still be lost if the icon is deleted or the phone
//   clears space, so backups stay prominent.
// - Asking the browser to keep storage (navigator.storage.persist) makes it exempt from clearing under storage
//   pressure where supported (WHATWG Storage Standard; MDN, "Storage quotas and eviction criteria"; from memory).
// - Never interrupt a task to update: interruptions mid-task raise errors and stress (Mark, Gudith and Klocke 2008,
//   CHI; from memory). So the Update line waits until no workout, log, Calm session, scan or tour is open, and the
//   new version otherwise takes over the next time Swell is opened from closed.
// - The service worker pattern (precache a whole version, wait, skipWaiting on request, reload on controllerchange)
//   follows web.dev, "The service worker lifecycle" (Jake Archibald; from memory).
const VERSION='2.0',DATA_VER=2;

// ---- copies of the data, kept in IndexedDB (roomier than LocalStorage), newest three only
const SNDB=()=>SNDB.p||(SNDB.p=new Promise((res,rej)=>{try{const r=indexedDB.open('swell-safety',1);r.onupgradeneeded=()=>r.result.createObjectStore('snap',{keyPath:'id'});r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)}catch(e){rej(e)}}));
const sndo=(mode,fn)=>SNDB().then(db=>new Promise((res,rej)=>{const t=db.transaction('snap',mode),st=t.objectStore('snap');let out;const rq=fn(st);if(rq)rq.onsuccess=()=>out=rq.result;t.oncomplete=()=>res(out);t.onerror=()=>rej(t.error);t.onabort=()=>rej(t.error)}));
const lsAll=()=>STORE.all();
async function snapPut(why,data){const id=Date.now(),rec={id,at:new Date().toISOString(),why,ver:VERSION,size:JSON.stringify(data).length,data};
 await sndo('readwrite',st=>st.put(rec));const all=await sndo('readonly',st=>st.getAllKeys());const old=(all||[]).sort((a,b)=>b-a).slice(3);for(const k of old)await sndo('readwrite',st=>st.delete(k));
 snapMeta();return id}
const snapNow=why=>snapPut(why,lsAll());
let SNAPS=[];
async function snapMeta(){try{const all=await sndo('readonly',st=>st.getAll());SNAPS=(all||[]).map(({id,at,why,ver,size})=>({id,at,why,ver,size})).sort((a,b)=>b.id-a.id)}catch(_){SNAPS=[]}return SNAPS}

// ---- on start: if this is a new version, or the data's shape needs updating, keep a copy first
(function(){const pre=window.__LS0;window.__LS0=null;if(PREVIEW)return;const known=!!(S.user||S.lastRunVer),newVer=S.lastRunVer!==VERSION,needMig=(S.dataVer||0)<DATA_VER;
 if(known&&(newVer||needMig)&&pre&&Object.keys(pre).length){snapPut(`Before version ${VERSION}`,pre).catch(()=>{})}
 // the migrations: each turns one data shape into the next. They run once, in order, are safe to run twice, and never
 // delete old data in the same release. 1 = the data version itself; nothing changes shape yet.
 // 2 (2.0, 18/12/2026): the classic look is retired. Anyone still on it moves to Basalt; their old colours are kept in
 // classicLook (never deleted in the same release). Safe to run twice: it only acts when no known look is set.
 const MIGR={1:s=>{},2:s=>{if(s.nat&&NAT[s.nat])return;if(!s.classicLook)s.classicLook={p:s.p,s:s.s,tone:s.tone,lights:s.lights,bg:s.bg,nat:s.nat||null};const L=NAT.basalt;s.nat='basalt';s.p=L.p;s.s=L.s;s.tone=L.tone;s.lights=null}};
 try{for(let v=(S.dataVer||0)+1;v<=DATA_VER;v++){if(MIGR[v])MIGR[v](S);S.dataVer=v}}catch(e){console.warn('Swell data update stopped',e)}
 S.lastRunVer=VERSION;save();snapMeta();try{natApply();applyBg()}catch(_){}})();

// ---- updates: check on every open and every return to Swell, whatever the saver level
const UPD={reg:null,ready:false,last:0,remote:null,go:false};
const updBusy=()=>!!(AW||$('#sheet')||$('#br')||$('#rt')||$('#aw')||TU!=null||$('#wn')||$('#req')||$('#splash')||(document.activeElement&&/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName)));
function updWatch(reg){if(!reg||reg.__sw)return;reg.__sw=1;UPD.reg=reg;const chk=()=>{if(reg.waiting&&navigator.serviceWorker.controller){UPD.ready=true;updShow()}};chk();
 reg.addEventListener('updatefound',()=>{const w=reg.installing;if(w)w.addEventListener('statechange',()=>{if(w.state==='installed')chk()})})}
async function updCheck(force){if(PREVIEW||!('serviceWorker' in navigator))return;const now=Date.now();if(!force&&now-UPD.last<30000)return;UPD.last=now;
 try{const reg=UPD.reg||await navigator.serviceWorker.getRegistration();if(reg){updWatch(reg);reg.update().catch(()=>{})}}catch(_){}
 try{const r=await fetch('version.json',{cache:'no-store'});if(r.ok){const j=await r.json();UPD.remote=j&&j.v||null}}catch(_){}
 updShow();return UPD}
function updShow(){let el=$('#updl');if(!(UPD.ready&&!UPD.go&&!updBusy())){if(el)el.remove();return}if(el)return;
 el=document.createElement('div');el.id='updl';el.setAttribute('role','status');el.innerHTML='<span>A new version is ready</span><button data-a="upgo">Update</button>';document.body.appendChild(el);
 if(!MRM())el.animate([{opacity:0,transform:'translate(-50%,8px)'},{opacity:1,transform:'translate(-50%,0)'}],{duration:240,easing:'cubic-bezier(.2,.8,.2,1)'})}
async function updGo(){const reg=UPD.reg;if(!reg||!reg.waiting){location.reload();return}UPD.go=true;updShow();try{await snapNow('Before updating')}catch(_){}
 let done=false;const fin=()=>{if(done)return;done=true;location.reload()};navigator.serviceWorker.addEventListener('controllerchange',fin);reg.waiting.postMessage({t:'skip'});setTimeout(fin,4000)}
if(!PREVIEW&&'serviceWorker' in navigator){navigator.serviceWorker.ready.then(updWatch).catch(()=>{});addEventListener('load',()=>setTimeout(()=>updCheck(true),1200));
 document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')updCheck()});setInterval(updShow,2500)}
window.addEventListener('click',e=>{const el=e.target.closest&&e.target.closest('[data-a=upgo],[data-a=updchk]');if(!el)return;e.stopImmediatePropagation();e.preventDefault();
 if(el.dataset.a==='upgo'){updGo();return}
 el.disabled=true;el.textContent='Checking…';updCheck(true).then(()=>setTimeout(()=>{if(UPD.ready){aboutSheet()}else{el.textContent='You’re up to date';setTimeout(()=>{if(el.isConnected){el.disabled=false;el.textContent='Check for updates'}},2200)}},1800))},true);

// ---- Settings: About, Your data
(function(){const st=document.createElement('style');st.textContent=`
#updl{position:fixed;left:50%;bottom:calc(92px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);z-index:60;display:flex;align-items:center;gap:14px;padding:7px 7px 7px 18px;border-radius:999px;background:color-mix(in srgb,var(--tone0,#121212) 86%,#000);border:1px solid rgba(255,255,255,.12);box-shadow:0 12px 30px -10px rgba(0,0,0,.7);backdrop-filter:blur(24px);-webkit-backdrop-filter:blur(24px);white-space:nowrap;font-size:14px;color:#F3F1EC}
#updl button{all:unset;cursor:pointer;font-size:13.5px;font-weight:700;padding:8px 15px;border-radius:999px;background:#F3F1EC;color:#141412}
.abt .vrow{display:flex;justify-content:space-between;align-items:baseline;padding:12px 0;border-bottom:1px solid rgba(255,255,255,.08);font-size:15px}.abt .vrow:last-of-type{border-bottom:0}
.abt .vrow span{color:rgba(243,241,236,.6)}.abt .vrow b{font-weight:650}
.snl .opt{display:flex;align-items:center;gap:12px;padding:13px 0;border-top:1px solid rgba(255,255,255,.08)}.snl .opt:first-of-type{border-top:0}
.snl .opt span{flex:1;min-width:0}.snl .opt b{display:block;font-size:15.5px;font-weight:650}.snl .opt small{display:block;font-size:12.5px;color:rgba(243,241,236,.6);margin-top:2px}
.snl .opt button{flex:none;white-space:nowrap}
`;document.head.appendChild(st)})();
const kb=n=>n>1e6?(n/1e6).toFixed(1)+' MB':Math.max(1,Math.round(n/1e3))+' KB';
const snapWhen=a=>{const d=new Date(a);return d.toLocaleDateString('en-GB',{day:'numeric',month:'short'})+', '+d.toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'})};
let KEEP=null;try{navigator.storage&&navigator.storage.persisted&&navigator.storage.persisted().then(v=>{KEEP=v;if(!v&&navigator.storage.persist)navigator.storage.persist().then(x=>KEEP=x).catch(()=>{})}).catch(()=>{})}catch(_){}
function aboutSheet(){const st=UPD.ready?'A new version is ready':UPD.remote&&UPD.remote!==VERSION?`Version ${esc(UPD.remote)} is on its way`:'Up to date';
 sheet(`<div class="abt"><h2>About Swell</h2><div class="vrow"><span>Version</span><b>${VERSION}</b></div><div class="vrow"><span>Updates</span><b>${st}</b></div>${UPD.ready?'<button class="btn big on" data-a="upgo">Update now</button>':PREVIEW?'':'<button class="btn big" data-a="updchk">Check for updates</button>'}</div>`)}
function keepSheet(){sheet(`<h2>Kept on this phone</h2><p class="sm">${KEEP?'Your phone has agreed to keep Swell’s data, so it won’t clear it to free up space.':'Swell’s data is saved on this phone. Phones can clear website data when space runs very low, so keep a backup too.'}</p><p class="sm">Deleting Swell from your Home Screen deletes its data, so back up first if you ever re-add it.</p><button class="btn big on" data-a="bkup">Back up my data</button>`)}
async function putSheet(){await snapMeta();const L=SNAPS;
 sheet(`<div class="snl"><h2>Put back my data</h2><p class="sm">Swell keeps a copy of your data on this phone before each update. Putting one back replaces what’s here now, and keeps a copy of today’s data first.</p>${L.length?L.map(x=>`<div class="opt"><span><b>${esc(x.why)}</b><small>${snapWhen(x.at)} · ${kb(x.size)}</small></span><button class="btn" data-a="snput" data-i="${x.id}">Put back</button></div>`).join(''):'<p class="sm">No copies yet. One is made before the next update.</p>'}</div>`)}
async function snapRestore(id){const rec=await sndo('readonly',st=>st.get(id));if(!rec||!rec.data)return toast('That copy couldn’t be read. Nothing has changed.');
 try{await snapNow('Before putting back an older copy')}catch(_){}
 NOSAVE=true;STORE.hold=true;try{STORE.replaceAll(rec.data)}catch(e){NOSAVE=false;STORE.hold=false;toast('There isn’t enough room on this phone to put it back. Free up some space and try again.');return}
 try{sessionStorage.setItem('ptr','1')}catch(_){}location.reload()}
window.addEventListener('click',e=>{const el=e.target.closest&&e.target.closest('[data-a=aboutsw],[data-a=datakeep],[data-a=dataput],[data-a=snput]');if(!el)return;e.stopImmediatePropagation();e.preventDefault();const a=el.dataset.a;
 if(a==='aboutsw')return aboutSheet();if(a==='datakeep')return keepSheet();if(a==='dataput')return putSheet();
 // a heavy action: ask on the button itself, not in a pop-up
 if(!el.dataset.sure){el.dataset.sure=1;el.textContent='Are you sure?';el.classList.add('on');setTimeout(()=>{if(el.isConnected){delete el.dataset.sure;el.textContent='Put back';el.classList.remove('on')}},4000);return}
 snapRestore(+el.dataset.i)},true);
{const _ss=settingsSheet;settingsSheet=function(){const r=_ss.apply(this,arguments);try{const L=$('#sheet .setl');if(L&&!L.querySelector('[data-a=aboutsw]')){const I=p=>ico(p);
  L.insertAdjacentHTML('beforeend',`<button data-a="datakeep">${I('<path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6z"/>')}<span>Kept on this phone<small>${KEEP?'Your phone has agreed to keep it':'Saved here. Keep a backup too'}</small></span></button>`+
   (SNAPS.length?`<button data-a="dataput">${I('<path d="M4 12a8 8 0 1 0 2.3-5.7"/><path d="M4 4v4h4"/>')}<span>Put back my data<small>From before an update</small></span></button>`:'')+
   `<button data-a="aboutsw">${I('<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>')}<span>About Swell<small>Version ${VERSION}${UPD.ready?', update ready':''}</small></span></button>`);
  const g=SETG.find(x=>x[0]==='Your data');if(g)['datakeep','dataput'].forEach(k=>{if(!g[1].includes(k))g[1].push(k)});const h=SETG.find(x=>x[0]==='Help');if(h&&!h[1].includes('aboutsw'))h[1].push('aboutsw');setGroup()}}catch(_){}return r}}

// ---- What's new for 2.0, and the release key moves on (blocks above added to the 12 Dec release by its key)
RELEASES.push({v:'2026.12.22',date:'Next update',items:[
 {i:'<path d="M4 12a8 8 0 0 1 14-5.3L20 9"/><path d="M20 4v5h-5"/><path d="M20 12a8 8 0 0 1-14 5.3L4 15"/>',h:'Updates arrive straight away',p:'When there’s a new version, a small Update button appears. It never interrupts a workout or a log.'},
 {i:'<path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6z"/>',h:'A copy before every update',p:'Swell keeps a copy of your data on this phone before each update. Put it back from Settings if anything looks wrong.'},
 {i:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',h:'Version 2.0',p:'See which version you’re on in Settings, under About Swell.'}]});
APP_VER='2026.12.22';

