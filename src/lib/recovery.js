// Recovery: which muscles an exercise works, and how recovered each muscle is (2.0 Phase 2, from v134 and v136).
// Pure: data in, answers out. The app gathers the sessions (src/app/097) and draws the results.
// Sources (from the v134 notes): recovery usually within 48 to 72 hours, larger muscles and multi-joint lifts longer
// (NSCA Essentials of Strength Training; McLester et al. 2003, from memory); failure adds up to 24 to 48 hours
// (Moran-Navarro et al. 2017, checked in v134); secondary muscles count half (Pelland et al. 2024, from memory).

// key: [name, section, hours to recover after a typical session, search words]
export const MUSCLES={chest:['Chest','Chest',72,'pecs'],uchest:['Upper chest','Chest',72,'incline pecs clavicular'],
 fdelt:['Front delts','Shoulders',60,'shoulders anterior deltoid'],sdelt:['Side delts','Shoulders',60,'shoulders lateral deltoid'],rdelt:['Rear delts','Shoulders',60,'shoulders posterior deltoid'],traps:['Traps','Shoulders',60,'trapezius neck'],
 lats:['Lats','Back',72,'latissimus wings'],ubk:['Upper back','Back',72,'rhomboids mid back'],lbk:['Lower back','Back',72,'erectors spinal'],
 bic:['Biceps','Arms',48,'arms'],tri:['Triceps','Arms',48,'arms'],fore:['Forearms','Arms',48,'grip wrist'],
 abs:['Abs','Abs',48,'core six pack rectus'],obl:['Obliques','Abs',48,'core sides waist'],
 glu:['Glutes','Glutes',72,'bum butt gluteus maximus'],abd:['Hip abductors','Glutes',60,'glute medius outer hip'],
 quad:['Quads','Legs',72,'thighs quadriceps'],ham:['Hamstrings','Legs',72,'hammies back of thigh'],add:['Adductors','Legs',60,'inner thigh groin'],calf:['Calves','Legs',48,'lower leg'],hipf:['Hip flexors','Legs',48,'psoas']};
export const SECTIONS=['Chest','Shoulders','Back','Arms','Abs','Glutes','Legs'];
// exercise name patterns: [pattern, primary muscles, secondary muscles]; the first match wins, so specific ones come first
export const NAME_MAP=[
 [/close.?grip (bench|press)|jm press/,'tri chest','fdelt'],[/incline.*(fly|flye)/,'uchest','fdelt'],[/incline|landmine press/,'uchest fdelt','tri'],[/decline/,'chest','tri'],
 [/(bench|chest|floor) press|bench\b|press.?ups?|push.?ups?|svend/,'chest','fdelt tri'],[/(fly|flye|pec deck|crossover|cable cross)/,'chest','fdelt'],
 [/bench dips?|chair dips?|tricep dips?/,'tri','chest fdelt'],[/\bdips?\b/,'chest tri','fdelt'],
 [/face ?pulls?/,'rdelt','ubk traps'],[/rear delt|reverse (fly|flye|pec)/,'rdelt','ubk'],[/upright rows?/,'sdelt traps','fdelt'],
 [/(overhead|shoulder|military|arnold|push) press|\bohp\b|pike push/,'fdelt sdelt','tri traps uchest'],[/lateral raise|side raise|lat raise/,'sdelt','traps'],[/front raise/,'fdelt','uchest'],[/shrugs?/,'traps',''],
 [/chin.?ups?/,'lats bic','ubk'],[/pull.?ups?|pulldown|pull.?down|lat pull/,'lats','bic ubk rdelt'],[/straight.?arm|pull.?over/,'lats','chest tri'],
 [/(bent.?over|barbell|pendlay|yates).*rows?/,'ubk lats','bic rdelt lbk'],[/rows?\b|t.?bar|inverted/,'ubk lats','bic rdelt'],
 [/romanian|\brdl\b|stiff.?leg|single.?leg deadlift/,'ham glu','lbk'],[/sumo/,'glu quad add','ham lbk'],[/deadlift|rack pull|trap bar/,'ham glu lbk','quad traps fore lats'],[/good mornings?/,'ham lbk','glu'],
 [/hyperextension|back extension|superman/,'lbk','glu ham'],[/hip thrust|glute bridge|bridges?\b/,'glu','ham'],[/kickback.*(glute|cable)|glute kickback|donkey kick/,'glu','ham'],
 [/abduct|clamshell|fire hydrant|lateral walk|band walk/,'abd','glu'],[/adduct|copenhagen/,'add',''],
 [/front squat|hack squat|leg press|sissy|leg extension|extension.*leg/,'quad','glu'],[/split squat|bulgarian|lunges?|step.?ups?|pistol/,'quad glu','ham add'],[/squat|thruster/,'quad glu','add lbk'],
 [/nordic|leg curl|ham(string)? curl|glute.?ham/,'ham','calf'],[/calf|calves|heel raise/,'calf',''],
 [/hammer curl|reverse curl/,'bic fore',''],[/wrist|farmer|grip|dead ?hang|\bhang\b/,'fore','traps lats'],[/curl/,'bic','fore'],
 [/tricep|triceps|push.?down|pushdown|skull|kickback|overhead extension|french press/,'tri',''],
 [/russian twist|oblique|side plank|woodchop|wood chop|pallof|side bend/,'obl','abs'],[/plank|crunch|sit.?ups?|\babs?\b|leg raise|knee raise|hollow|rollout|ab wheel|v.?ups?|toes.?to.?bar|dead ?bug|flutter|mountain climber/,'abs','hipf obl'],
 [/kettlebell swing|kb swing|swings?\b/,'glu ham','lbk'],[/clean|snatch/,'glu quad traps','ham sdelt'],[/burpee/,'quad chest','abs fdelt'],[/sled|prowler/,'quad glu','calf']];
const GROUP={chest:'chest',uchest:'chest',fdelt:'shoulders',sdelt:'shoulders',rdelt:'shoulders'};

export function auto(n){const s=String(n||'').toLowerCase();for(const [re,p,sc] of NAME_MAP)if(re.test(s))return{p:p.split(' ').filter(Boolean),s:sc.split(' ').filter(Boolean)};return null}
// an exercise's muscles: its own list if set, otherwise from its name; cardio works none
export function of(e){if(!e||e.eq==='Cardio')return null;if(e.mu&&(e.mu.p||[]).length)return e.mu;return auto(e.n)}

// sessions: [{t: time in ms, sets, fail: true for sets to failure, m: {p:[...], s:[...]}}]
// For each muscle: lv (1 = just trained, 0 = recovered), ready (ms), last (ms); wk: sets per muscle in the last 7 days.
// Secondary muscles count half. More sets lengthen recovery (0.6x to 1.5x), failure adds 30%; overlapping sessions add
// 15% of the smaller one.
export function levels(sessions,now){const out={},wk={};
 sessions.forEach(x=>{const parts=[...x.m.p.map(k=>[k,1]),...(x.m.s||[]).map(k=>[k,.5])];parts.forEach(([k,f])=>{if(!MUSCLES[k])return;const sets=x.sets*f,T=MUSCLES[k][2]*Math.max(.6,Math.min(1.5,.55+.09*sets))*(x.fail?1.3:1)*36e5,left=x.t+T-now,lv=Math.max(0,Math.min(1,left/T));
  const o=out[k]=out[k]||{lv:0,ready:0,last:0,n:0};o.lv=Math.min(1,Math.max(o.lv,lv)+(o.lv>0&&lv>0?.15*Math.min(o.lv,lv):0));o.ready=Math.max(o.ready,x.t+T);o.last=Math.max(o.last,x.t);if(now-x.t<7*864e5)wk[k]=(wk[k]||0)+sets})});
 return{m:out,wk}}

// how well a session suits today: score (% of its work on fresh muscle), red (its main muscles at 60% or more), ready
export function fit(day,M){const w={};(day&&day.ex||[]).forEach(e=>{const m=of(e);if(!m)return;const s=+e.s||3;m.p.forEach(k=>w[k]=(w[k]||0)+s);(m.s||[]).forEach(k=>w[k]=(w[k]||0)+s*.5)});
 const ks=Object.keys(w);if(!ks.length)return null;let tot=0,fresh=0;ks.forEach(k=>{const lv=(M.m[k]||{}).lv||0;tot+=w[k];fresh+=w[k]*(1-lv)});
 const prim=new Set();(day.ex||[]).forEach(e=>{const m=of(e);if(m)m.p.forEach(k=>prim.add(k))});
 const red=[...prim].filter(k=>((M.m[k]||{}).lv||0)>=.6).sort((a,b)=>M.m[b].lv-M.m[a].lv);
 return{score:Math.round(fresh/tot*100),red,ready:red.length?Math.max(...red.map(k=>M.m[k].ready)):0}}
// the freshest session in a plan, leaving out one
export function best(p,M,skip){let b=null;(p&&p.days||[]).forEach((d,i)=>{if(d===skip)return;const f=fit(d,M);if(f&&(!b||f.score>b.f.score))b={d,i,f}});return b}
// "chest, shoulders and triceps"
export function names(ks){const n=[...new Set(ks.map(k=>GROUP[k]||MUSCLES[k][0].toLowerCase()))];return n.length>3?n.slice(0,3).join(', ')+' and more':n.length>1?n.slice(0,-1).join(', ')+' and '+n[n.length-1]:n[0]||''}
// "ready", "~5h", "tomorrow", "Sat" (local time)
export function readyText(ms,now=Date.now()){const h=Math.round((ms-now)/36e5);if(h<=0)return'ready';if(h<20)return`~${h}h`;const d=new Date(ms),t=new Date(now);t.setHours(0,0,0,0);const dd=Math.round((new Date(d.toDateString())-t)/864e5);return dd<=1?'tomorrow':d.toLocaleDateString('en-GB',{weekday:'short'})}
// recovered slate, then amber, orange and red as a muscle is more tired
export function colour(lv){const c=[[0,'#3E4B5C'],[.35,'#E9B44C'],[.7,'#EF7D3C'],[1,'#E5484D']];if(lv<=0)return c[0][1];for(let i=1;i<c.length;i++)if(lv<=c[i][0]){const [a,ca]=c[i-1],[b,cb]=c[i],t=(lv-a)/(b-a),h=x=>parseInt(x,16);const m=j=>Math.round(h(ca.substr(1+2*j,2))+(h(cb.substr(1+2*j,2))-h(ca.substr(1+2*j,2)))*t).toString(16).padStart(2,'0');return'#'+m(0)+m(1)+m(2)}return'#E5484D'}
