/* ===== v28: offline support, protected storage ===== */
if('serviceWorker' in navigator&&(location.protocol==='https:'||location.hostname==='localhost'))addEventListener('load',()=>{navigator.serviceWorker.register('sw.js').catch(()=>{})});
try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist()}catch(_){}
RELEASES.push({v:'2026.10.27',date:'27 Oct',items:[{i:'<path d="M2 9a15 15 0 0 1 20 0"/><path d="M5.5 12.5a10 10 0 0 1 13 0"/><path d="M9 16a5 5 0 0 1 6 0"/><circle cx="12" cy="19.5" r="1"/>',h:'Works with no signal',p:'Swell now keeps a copy of itself on your phone, so it opens instantly even with bad gym WiFi or no signal at all. Updates download quietly in the background and appear the next time you open it.'}]});
