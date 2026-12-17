/* ===== v118: Settings becomes an icon in the header; Reports moves into Settings ===== */
// Research notes for this block:
// - Settings is used rarely, so a full-width button at the bottom of Home spends space on it every visit. A gear in
//   the top corner is the convention people look for first (NN/g, "Icon usability": the gear is one of the few
//   icons recognised without a label; Apple HIG puts account and settings in the top trailing corner). It has a text
//   label for screen readers and a 44 pt target.
// - Reports are reviewed occasionally (weekly or monthly), so they sit with the other "your data" items in Settings,
//   one tap from the gear; the weekly wrap-up still arrives on its own.
(function(){const st=document.createElement('style');st.textContent=`
#app .pills2{display:none!important}
.hdr .gearb{all:unset;box-sizing:border-box;cursor:pointer;width:44px;height:44px;border-radius:50%;display:grid;place-items:center;background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.1);color:#F3F1EC;flex:none}
.hdr .gearb svg{width:21px;height:21px}
.hdr .hrt{display:flex;flex-direction:column;align-items:flex-end;gap:6px;flex:none}
.hdr .hrt .stkb{padding:0!important}`;document.head.appendChild(st)})();
const GEAR='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>';
{const _r=render;render=function(){const r=_r.apply(this,arguments);try{if(tab==='home'&&S.user&&S.setup.done){const R=$('#app>.hdr>.row');if(R&&!R.querySelector('.gearb')){const s=R.querySelector('.stkb'),td=R.querySelector('.today2');const box=document.createElement('div');box.className='hrt';box.innerHTML=`<button class="gearb" data-a="settings" aria-label="Settings">${GEAR}</button>`;
  if(td){R.insertBefore(box,td);box.appendChild(td)}else if(s){R.insertBefore(box,s)}else R.appendChild(box);if(s)box.appendChild(s)}}}catch(_){}return r}}
// Reports, inside Settings
{const _ss=settingsSheet;settingsSheet=function(){const r=_ss.apply(this,arguments);try{const L=$('#sheet .setl');if(L&&!L.querySelector(':scope>[data-a=reports]')){
  L.insertAdjacentHTML('beforeend',`<button data-a="reports">${ico('<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>')}<span>Reports<small>Your weeks and months in numbers</small></span></button>`);setGroup();try{setDress()}catch(_){}}}catch(_){}return r}}
try{const g=SETG.find(x=>x[0]==='Your data');if(g&&!g[1].includes('reports'))g[1].unshift('reports')}catch(_){}

{const R=RELEASES.find(r=>r.v===APP_VER);if(R)R.items.push({i:'<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/>',h:'Settings is the gear',p:'Settings now sits behind the gear at the top of Home, and Reports live inside it under Your data.'})}
