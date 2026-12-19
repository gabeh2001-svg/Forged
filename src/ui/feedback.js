// The feedback pill (2.0 Phase 3): one pill at the bottom for a short message, or for what just happened with Undo.
// Replaces the base toast, toastUndo (v39) and their de-duplicating layers (v58). Messages are read out by screen
// readers (role="status"). Research (from v132): feedback close to the action, Undo over confirmations (Nielsen
// heuristic 3, user control and freedom); about 5 seconds to undo.
let cur=null;
const kill=()=>{if(cur){const c=cur;cur=null;clearTimeout(c._t);c.classList.add('out');setTimeout(()=>c.remove(),260)}};
function pill(msg,undoFn,ms){if(typeof document==='undefined')return;kill();const t=document.createElement('div');t.className='sw-pill'+(undoFn?' u':'');t.setAttribute('role','status');t.setAttribute('aria-live','polite');
 const s=document.createElement('span');s.textContent=msg;t.appendChild(s);
 if(undoFn){const b=document.createElement('button');b.type='button';b.textContent='Undo';b.onclick=()=>{kill();undoFn()};t.appendChild(b)}
 document.body.appendChild(t);cur=t;t._t=setTimeout(()=>{if(cur===t)kill()},ms);return t}
export const message=m=>pill(String(m||''),null,3400);
export const undo=(m,fn)=>pill(String(m||''),fn,5500);
export const clear=kill;
