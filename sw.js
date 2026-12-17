/* Swell offline support: keeps a copy of the app on the phone so it opens instantly with no signal.
   Also hosts OneSignal push notifications (both share this one worker at the root).
   Version 2.0 (Phase 0): each version is saved whole, in a cache named after it, before it takes over, so a
   half-saved version is never used. A new version waits until the person taps Update or next opens Swell from
   closed. Big data files (food tables, OCR, libraries) live in a separate cache that survives updates, since their
   file names change whenever their contents do. Redirected responses are never stored as they are, because Safari
   refuses a saved page that came from a redirect. */
try{importScripts('https://cdn.onesignal.com/sdks/web/v16/OneSignalSDK.sw.js')}catch(e){}
const VERSION='2.0';
const CACHE='swell-'+VERSION;
const DATA='swell-data';
const CORE=['./','manifest.json','swell-icon-180.png','swell-icon-512.png'];
const isData=p=>/\/(food|ocr|lib|body)\//.test(p);
// a redirected response can't be served for a page in Safari, so store a plain copy instead
const plain=async r=>{if(!r||!r.redirected)return r;const b=await r.blob();return new Response(b,{status:r.status,statusText:r.statusText,headers:r.headers})};
self.addEventListener('install',e=>{e.waitUntil((async()=>{const c=await caches.open(CACHE);
  // fetch everything first; only store once every file has arrived, so the version is complete or not there at all
  const got=await Promise.all(CORE.map(async u=>{const r=await fetch(new Request(u,{cache:'reload'}));if(!r.ok)throw new Error('missing '+u);return[u,await plain(r)]}));
  await Promise.all(got.map(([u,r])=>c.put(u,r)));
  // coming from a version before 2.0 (which had no Update line): take over at once so the new page loads on the next open
  const ks=await caches.keys();if(ks.some(k=>/^swell-v\d+$/.test(k)))self.skipWaiting()})())});
self.addEventListener('activate',e=>{e.waitUntil((async()=>{const ks=await caches.keys();await Promise.all(ks.filter(k=>/^swell-/.test(k)&&k!==CACHE&&k!==DATA).map(k=>caches.delete(k)));await self.clients.claim()})())});
// rough meter of what this phone fetches from the site, so Swell can keep an eye on its monthly credits
let MET=null;const META='/__swell/meta';
const meta=()=>MET?Promise.resolve(MET):caches.open(DATA).then(c=>c.match(META)).then(r=>r?r.json():null).catch(()=>null).then(m=>MET=m||{b:0,r:0,lv:0});
const metaSave=()=>caches.open(DATA).then(c=>c.put(META,new Response(JSON.stringify(MET)))).catch(()=>{});
const guess=u=>/traineddata/.test(u)?4.2e6:/wasm\.js$/.test(u)?4e6:/\.png$/.test(u)?7e4:1.3e5;
const tally=(u,r)=>{try{if(new URL(u).origin!==location.origin)return}catch(_){return}meta().then(m=>{m.r++;m.b+=Number(r.headers.get('content-length'))||guess(u);metaSave()})};
const net=(req,cache,key)=>fetch(req).then(async r=>{tally(req.url||String(req),r);if(r&&(r.ok||r.type==='opaque')){const cp=await plain(r.clone());caches.open(cache).then(c=>c.put(key||req,cp))}return r});
self.addEventListener('message',e=>{const d=e.data||{},port=e.ports&&e.ports[0];
 if(d.t==='skip')self.skipWaiting();
 if(d.t==='ver')port&&port.postMessage({v:VERSION});
 if(d.t==='meter')meta().then(m=>port&&port.postMessage({b:m.b,r:m.r}));
 if(d.t==='metered')meta().then(m=>{m.b=Math.max(0,m.b-(d.b||0));m.r=Math.max(0,m.r-(d.r||0));metaSave()});
 if(d.t==='lv')meta().then(m=>{m.lv=d.lv|0;metaSave()})});
self.addEventListener('fetch',e=>{const req=e.request;if(req.method!=='GET')return;const u=new URL(req.url);
 // the version check and the worker itself always go to the network
 if(u.origin===location.origin&&/\/(version\.json|sw\.js)$/.test(u.pathname))return;
 // the app page: always this version's saved copy (updates arrive as a whole new version, not page by page)
 if(req.mode==='navigate'||(u.origin===location.origin&&/\/(index\.html)?$/.test(u.pathname))){
  e.respondWith(caches.open(CACHE).then(c=>c.match('./')).then(hit=>hit||net(new Request('./'),CACHE,'./').catch(()=>caches.match('./'))));return}
 // food tables, OCR and libraries: kept across updates, fetched once
 if(u.origin===location.origin&&isData(u.pathname)){e.respondWith(caches.open(DATA).then(c=>c.match(req)).then(hit=>hit||net(req,DATA)));return}
 // icons, fonts and the confetti script: this version's copy, fetched once if missing
 if(u.origin===location.origin||/fonts\.(googleapis|gstatic)\.com$|cdnjs\.cloudflare\.com$/.test(u.hostname)){
  e.respondWith(caches.match(req).then(hit=>hit||net(req,CACHE).catch(()=>hit)))}});
