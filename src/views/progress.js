/* ===== src/views/progress.js: one Progress view for training (2.0 Phase 5). Strength levels, estimated maxes,
   personal bests, milestones and workouts in one place, from Workout, Settings, the streak and the Home widget.
   Replaces the Achievements page (v130) and the strength section added to it (v135). =====
   Research:
   - Overview first: the four numbers, then each list's most useful few, the rest a tap away (NN/g, "Progressive
     disclosure"); lists of label and value, never paragraphs (brief: facts that update are a list).
   - Achievements stay quiet milestones, not badges to chase: extrinsic rewards can crowd out the enjoyment that keeps
     people exercising (self-determination theory, Teixeira et al. 2012, Int J Behav Nutr Phys Act; owner's ethos).
   - Personal bests sorted by estimated one-rep max make the strongest lifts easy to find; the estimate is labelled as
     one (Epley, accurate up to about 10 reps). */
(function(){const st=document.createElement('style');st.textContent=`
.prg details{margin:0}.prg details>summary{list-style:none;cursor:pointer;min-height:var(--sw-touch);display:flex;align-items:center;color:var(--sw-accent);font-weight:700;font-size:var(--sw-fs-s);padding:var(--sw-2) 0 0}
.prg details>summary::-webkit-details-marker{display:none}.prg details[open]>summary{display:none}
.prg .row3 em{white-space:nowrap}`;document.head.appendChild(st)})();
// a list showing its first n, the rest folded under "Show all"
const prgList=(rows,n,empty)=>!rows.length?`<p class="sm" style="margin:0">${empty}</p>`:rows.slice(0,n).join('')+(rows.length>n?`<details><summary>Show all ${rows.length}</summary>${rows.slice(n).join('')}</details>`:'');
function progressView(){const W=S.wlog||[],done=Math.max(W.filter(x=>!x.early).length,Object.keys(S.fd||{}).length),wins=Object.keys(S.wins||{}).length,P=S.pr||{},L=S.prl||[],u=U();let st=0;try{st=stk2().n}catch(_){}
 const pb=Object.entries(P).filter(([k,v])=>v&&(v.w>0||v.r>0)).sort((a,b)=>(b[1].e1||0)-(a[1].e1||0)||achName(a[0]).localeCompare(achName(b[0])));
 const pbRows=pb.map(([k,v])=>`<div class="row3"><span><b>${esc(achName(k))}</b><small>${v.w>0?`Heaviest ${fmtW(v.w)}${u}`:`Most reps ${v.r}`}</small></span><em>${v.e1>0?`about ${fmtW(Math.round(v.e1))}${u} for one`:''}</em></div>`);
 const msRows=L.map(x=>`<div class="row3"><b>${esc(x.t)}</b><em>${achDate(x.d)}</em></div>`);
 const wkRows=W.map(x=>`<div class="row3"><span><b>${esc(x.n)}<span class="tag ${x.early?'early':'ok'}">${x.early?'Ended early':'Done'}</span></b><small>${x.done} of ${x.of} exercises</small></span><em>${achDate(x.d)}</em></div>`);
 let strength='';try{strength=stSection()}catch(_){}
 return`<h1>Progress</h1><div class="ach prg">
 <div class="tiles"><div class="tile"><b>${done}</b><span>workouts done</span></div><div class="tile"><b>${wins}</b><span>winning days</span></div><div class="tile"><b>${pb.length}</b><span>personal bests</span></div><div class="tile"><b>${st}</b><span>day streak</span></div></div>
 ${strength}
 <h3>Personal bests</h3><div class="card">${prgList(pbRows,5,'Log weights and reps in guided workouts and your bests are kept here.')}${pb.some(([,v])=>v.e1>0)?'<p class="sm" style="margin:10px 0 0">One-rep maxes are estimates from your best set (Epley formula, most accurate under 10 reps).</p>':''}</div>
 <h3>Milestones</h3><div class="card">${prgList(msRows,5,'Beat a weight or a rep count in a guided workout, or win a week, and it shows up here.')}</div>
 <h3>Workouts</h3><div class="card">${prgList(wkRows,5,'Finished and ended-early guided workouts are listed here.')}</div></div>`}
FSX.ach=progressView;
// the strength section no longer repeats the Epley note (it's under Personal bests)
// names: it's Progress everywhere now
try{if(typeof WDESC!=='undefined'&&WDESC.ach){WDESC.ach[0]='Progress';WDESC.ach[1]='Strength, personal bests, milestones and workouts.'}}catch(_){}
{const r=RELEASES.find(x=>x.v===APP_VER);if(r)r.items.push({i:'<path d="M4 19h16M7 16l4-5 3 3 5-7"/>',h:'Progress, in one place',p:'Strength levels, personal bests, milestones and workouts together. Find it in Workout, under Reports.'})}
