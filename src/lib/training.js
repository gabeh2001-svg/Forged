// Training maths (2.0 Phase 5, from v59, v125 and v135): what to lift today, personal bests, estimated one-rep max
// and strength levels. Pure: an exercise, its history and the person's unit in, answers out.
// Research (from those blocks' notes):
// - Double progression: once every set reaches the top of the rep range at the same weight, add the smallest step
//   (2 kg or 5 lb for dumbbells and free weights, 2.5 kg or 5 lb on a bar or machine). A standard, well-tested way to
//   progress (NSCA Essentials; Helms et al., The Muscle and Strength Pyramid, from memory).
// - Estimated one-rep max: Epley, w x (1 + r/30), counted only up to 12 reps, where it's reasonably accurate
//   (LeSuer et al. 1997, from memory).
// - Strength levels are rough body-weight ratios per lift (common strength-standard tables, from memory), scaled by
//   0.65 for women.
// equipment groups: a bar, free weights (dumbbells, kettlebells), a machine (cables, Smith), or what's named
export const EQ={Barbell:'Bar','EZ bar':'Bar','EZ Bar':'Bar',Dumbbell:'Free Weights',Dumbbells:'Free Weights',Kettlebell:'Free Weights',Cable:'Machine',Smith:'Machine','Smith machine':'Machine'};
export const group=(e,guess='')=>EQ[e&&e.eq]||(e&&e.eq)||guess||'';
export const weighted=g=>['Bar','Free Weights','Machine'].includes(g);
// the last session before today with sets in it
export function last(hist,today){for(let i=hist.length-1;i>=0;i--){if(hist[i].d!==today&&(hist[i].s||[]).length)return hist[i]}return null}
// the reps to aim for: a range, an exact target, or a failure set with an aim (v125)
export function top(e){if(e&&e.t==='Until Failure'&&+e.flo>0&&+e.fhi>=+e.flo)return{lo:+e.flo,hi:+e.fhi,range:1,fail:1};
 if(e.t==='Rep Range'){const m=String(e.v||'').match(/(\d+)\s*[-–]\s*(\d+)/);return m?{lo:+m[1],hi:+m[2],range:1}:null}
 if(e.t==='Target Reps'||e.t==='Reps'){const n=parseInt(e.v,10);return n?{lo:n,hi:n,range:0}:null}return null}
export const step=(g,unit)=>unit==='lb'?5:g==='Free Weights'?2:2.5;
// today's weight and reps: the suggestion if every set hit the top last time, otherwise last time's, otherwise the plan's
export function plan(e,hist,today,unit,g){const L=last(hist,today),tp=top(e),w0=+e.w||0;if(!L)return{w:w0,r:tp?tp.lo:0,last:null,sug:null};
 const sets=L.s,lw=Math.max(...sets.map(x=>+x.w||0)),need=tp?(tp.range?tp.hi:tp.hi+1):null;
 const hit=need!=null&&weighted(g)&&lw>0&&sets.length>=(+e.s||1)&&sets.every(x=>(+x.r||0)>=need&&(+x.w||0)>=lw);
 const sug=hit?Math.round((lw+step(g,unit))*100)/100:null;return{w:sug||lw||w0,r:tp?tp.lo:(+sets[0].r||0),last:L,sug,need,tp}}
export const e1rm=(w,r)=>w>0&&r>0&&r<=12?w*(1+r/30):0;
export const fmtW=w=>(Math.round(w*100)/100).toString();
// a set against the best so far: the updated best and what to say (heaviest, best set by estimated max, most reps)
export function best(cur,set,name,unit){cur={w:0,e1:0,r:0,...(cur||{})};const e1=e1rm(set.w,set.r),msg=[];
 if(set.w>0){if(set.w>cur.w+1e-9){msg.push(`Heaviest ${name} yet: ${fmtW(set.w)}${unit}`);cur.w=set.w}if(e1>cur.e1+0.5){if(!msg.length)msg.push(`Best ${name} set yet: ${fmtW(set.w)}${unit} × ${set.r}`);cur.e1=Math.round(e1*10)/10}}
 else if(set.r>cur.r){msg.push(`Most ${name} reps yet: ${set.r}`);cur.r=set.r}return{cur,msg:msg[0]||null}}
// the main lifts: id, name, matches, excludes, body-weight ratios for Beginner to Elite
export const LIFTS=[['bench','Bench press',/bench press|^bench$/,/incline|decline|close|dumbbell|db\b/,[.5,.75,1,1.5,2]],['squat','Squat',/squat/,/split|goblet|front|hack|bulgarian|jump|sissy|pistol/,[.75,1.25,1.5,2.25,2.75]],
 ['dead','Deadlift',/deadlift/,/romanian|rdl|stiff|single/,[1,1.5,2,2.5,3]],['ohp','Overhead press',/overhead press|military|shoulder press|\bohp\b/,/dumbbell|db\b|seated|machine/,[.35,.55,.75,1,1.25]],['row','Barbell row',/barbell row|bent.?over row|pendlay/,/dumbbell|db\b/,[.5,.75,1,1.5,1.75]]];
export const LEVELS=['Beginner','Novice','Intermediate','Advanced','Elite'];
// the best estimated max per main lift, from the personal bests (keyed by exercise name)
export function lifts(pr){const out={};Object.entries(pr||{}).forEach(([k,v])=>{LIFTS.forEach(([id,,re,no])=>{if(re.test(k)&&!no.test(k)&&v&&v.e1>0&&(!out[id]||v.e1>out[id].e1))out[id]={e1:v.e1,k}})});return out}
// a lift's level: index into LEVELS, the ratio to body weight and where it sits on the scale (0 to 100)
export function level(id,e1,bw,female){const th=LIFTS.find(x=>x[0]===id)[4].map(x=>x*(female?.65:1)),r=bw?e1/bw:0;let lv=0;th.forEach((x,i)=>{if(r>=x)lv=i});return{lv,r,pos:bw?Math.max(0,Math.min(100,r/th[4]*100)):0}}

// Supersets in a day's list (28/12/2026): pair or unpair exercise i with the next one. Members of a superset share
// `g` and sit next to each other; a group of one is no group. `id` makes a new group id. Changes the list in place.
export function ssToggle(L,i,id=()=>'g'+Date.now().toString(36)){const a=L[i],b=L[i+1];if(!a||!b)return L;
 if(a.g&&a.g===b.g){const ng=id(),g=a.g;for(let j=i+1;j<L.length&&L[j].g===g;j++)L[j].g=ng}
 else{const g=a.g||b.g||id(),old=b.g;if(old&&old!==g)for(let j=i+1;j<L.length&&L[j].g===old;j++)L[j].g=g;a.g=g;b.g=g}
 const n={};L.forEach(e=>{if(e.g)n[e.g]=(n[e.g]||0)+1});L.forEach(e=>{if(e.g&&n[e.g]<2)delete e.g});return L}
