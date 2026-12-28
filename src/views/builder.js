// ===== Plan builder: supersets set up in the list, and copying a day (28/12/2026, Gabe) =====
// Research notes:
// - Supersets move out of the exercise form into the list itself: a small link between two exercises pairs or
//   unpairs them in one tap. Acting on the thing you can see (direct manipulation) is quicker to learn and undo than
//   picking items from a second list (Shneiderman, "Direct manipulation", 1983; NN/g, "Direct manipulation: definition").
//   Popular trackers do the same: Strong and Hevy group supersets from the workout list, not the add form (from memory).
// - Undo instead of "Are you sure?" for both, as everywhere in Swell (NN/g, "Confirmation dialogs can prevent user
//   errors, if not overused").

// the day's exercises with a link between each pair: on = in the same superset
function bldList(d){const L=d.ex;if(!L.length)return'';let o='';
 L.forEach((e,i)=>{const st=e.g&&(i===0||L[i-1].g!==e.g),en=e.g&&(i===L.length-1||L[i+1].g!==e.g);
  if(st)o+=`<div class="ssg"><div class="ssh">${ico(SSI)}Superset</div>`;
  o+=`<div class="sr"><div class="del" data-a="delx" data-i="${i}">Delete</div><div class="in" data-a="xedit" data-i="${i}" style="cursor:pointer">${exBlock(e)}</div></div>`;
  const nx=L[i+1],on=!!(nx&&e.g&&e.g===nx.g);
  if(nx&&on)o+=`<button class="sslk on" data-a="sslk" data-i="${i}" aria-label="Unlink ${esc(e.n||'')} and ${esc(nx.n||'')}">${ico(SSI)}Linked</button>`;
  if(en)o+='</div>';
  if(nx&&!on)o+=`<button class="sslk" data-a="sslk" data-i="${i}" aria-label="Superset ${esc(e.n||'')} with ${esc(nx.n||'')}">${ico(SSI)}Superset</button>`});
 return o}
// pair or unpair exercise i with the next one; groups stay next to each other and a group of one is no group
const ssToggle=(L,i)=>SWL.training.ssToggle(L,i);
window.addEventListener('click',e=>{const el=e.target.closest('#app [data-a=sslk]');if(!el||!D)return;e.stopImmediatePropagation();e.preventDefault();
 const L=D.days[D.sel].ex,was=L.map(x=>x.g),i=+el.dataset.i,on=el.classList.contains('on');ssToggle(L,i);const y=scrollY;render();scrollTo(0,y);
 toastUndo(on?'Unlinked.':`${L[i].n||'Exercise'} and ${L[i+1].n||'exercise'} are a superset.`,()=>{L.forEach((x,j)=>{if(was[j])x.g=was[j];else delete x.g});const y2=scrollY;render();scrollTo(0,y2)})},true);

// copy the chosen day into another day, or as a new day
function cpSheet(){const s=D.days[D.sel];if(!s)return;
 sheet(`<h2>Copy ${esc(s.name)}</h2><div class="cpl">${D.days.map((x,i)=>i===D.sel?'':`<button class="btn big" data-a="cpto" data-i="${i}"><b>Into ${esc(x.name)}</b>${x.ex.length?`<small>Replaces its ${x.ex.length} exercise${x.ex.length===1?'':'s'}</small>`:''}</button>`).join('')}
 ${D.days.length<14?`<button class="btn big on" data-a="cpto" data-i="new"><b>As a new day</b></button>`:''}</div>`)}
window.addEventListener('click',e=>{const el=e.target.closest('#app [data-a=cpday],#sheet [data-a=cpto]');if(!el||!D)return;e.stopImmediatePropagation();e.preventDefault();
 if(el.dataset.a==='cpday')return cpSheet();
 const s=D.days[D.sel],cl=JSON.parse(JSON.stringify(s.ex)),tag='g'+Date.now().toString(36)+'_';cl.forEach(x=>{if(x.g)x.g=tag+x.g});sheet(null);
 if(el.dataset.i==='new'){const nd=Object.assign(JSON.parse(JSON.stringify(s)),{name:s.name+' (copy)',ex:cl});D.days.push(nd);D.total=D.days.length;const from=D.sel;D.sel=D.days.length-1;render();scrollTo(0,0);
  return toastUndo(`Added ${nd.name}.`,()=>{const k=D.days.indexOf(nd);if(k>=0){D.days.splice(k,1);D.total=D.days.length;D.sel=Math.min(from,D.days.length-1);render()}})}
 const t=D.days[+el.dataset.i];if(!t)return;const old=t.ex;t.ex=cl;const from=D.sel;D.sel=+el.dataset.i;render();scrollTo(0,0);
 toastUndo(`Copied ${s.name} into ${t.name}.`,()=>{t.ex=old;D.sel=from;render()})},true);
