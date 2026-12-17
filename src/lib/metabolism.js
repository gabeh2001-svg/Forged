// Food targets: the first estimate and the maintenance Swell learns from your logs (2.0 Phase 2, from v24, v120, v122).
// Pure: answers, given E (what the person entered) and ctx {unit: 'kg' or 'lb', h: height in cm, bmrM: a measured BMR
// if known, est: the sign-up answers (steps, job, wk, type, min, bf)}.
// Research (from those blocks' notes):
// - Mifflin-St Jeor predicts resting metabolism within 10% for about 70 to 80% of non-obese adults (Frankenfield et al.
//   2005), so it's only a start; activity multipliers are the midpoints of the standard bands, blended over one workout
//   fewer and one more because real weeks vary.
// - Protein: 2.2 g/kg when losing or recomposing, 2.0 building, 1.8 maintaining (1.4 if training under 3 days), as v24
//   set them. Floors: 1,500 kcal men, 1,200 women.
// - Burn from parts (v122, the FAO/WHO/UNU 2004 factorial method): resting (Katch-McArdle when body fat is known, or a
//   measured BMR), steps (about 0.5 kcal per kg per 1,000 steps, ACSM), job, training (minutes x MET, Ainsworth
//   Compendium 2011), and 10% for digestion. Multipliers overestimate for people who train but otherwise sit (Westerterp 2013).
// - Learning maintenance: intake minus the energy in weight change (about 7,700 kcal per kg, Hall 2008), with a trend
//   line through weigh-ins so water swings don't count; at least 14 logged days, 4 weigh-ins over 14 days.
import {addDays,dayGap} from './dates.js';
import {KG_PER_LB} from './units.js';
export const LB=KG_PER_LB;
export const DAYM=[1.2,1.3,1.375,1.45,1.55,1.6,1.675,1.725];
export const LIFE=[['sit','Mostly sitting',0],['feet','On my feet a fair bit',.075],['phys','Physical job',.15]];
export const PROT={lose:2.2,maintain:1.8,recomp:2.2,gain:2.0};
const r10=x=>Math.round(x/10)*10;
export function actMult(d,life){const m=x=>DAYM[Math.max(0,Math.min(7,x))]+((LIFE.find(l=>l[0]===life)||LIFE[0])[2]);
 return{m:m(d-1)*.25+m(d)*.5+m(d+1)*.25,lo:m(d-1),hi:m(d+1)}}

// burn built from parts, from the sign-up answers
export function burnParts(E,ctx){const X=ctx.est||{},kg=ctx.unit==='lb'?+E.w*LB:+E.w,h=+ctx.h,age=+E.age;if(!(kg>0&&h>0&&age>0))return null;
 const sx=E.sex==='Male'?'m':'f',bf=+X.bf;let bmr=+ctx.bmrM>500?+ctx.bmrM:bf>3&&bf<60?370+21.6*kg*(1-bf/100):10*kg+6.25*h-5*age+(sx==='m'?5:-161);
 const steps=+X.steps||0,job=X.job==='phys'?.15:X.job==='feet'?.075:0,met=X.type==='cardio'?7.5:X.type==='mixed'?6:5,wk=+X.wk||0,min=+X.min||45;
 const stepK=steps*kg*.0005,jobK=bmr*job,exK=wk*min*(met-1)*3.5*kg/200/7,tdee=(bmr+stepK+jobK+exK)/.9;return{bmr:Math.round(bmr),stepK:Math.round(stepK),jobK:Math.round(jobK),exK:Math.round(exK),tef:Math.round(tdee*.1),tdee:r10(tdee)}}

// the estimate: {bmr, mult, tdee, lo, hi, k, p, f, c, floored, pf, d}, plus own: 1 with a measured BMR and parts when
// the sign-up answers are there; null until weight, height, age, sex and workouts a week are known
export function estimate(E,ctx){const wkg=ctx.unit==='lb'?+E.w*LB:+E.w,h=+ctx.h,age=+E.age,d=E.days===''||E.days==null?NaN:+E.days;if(!(wkg>0&&h>0&&age>0&&E.sex&&d>=0))return null;
 const bmr=10*wkg+6.25*h-5*age+(E.sex==='Male'?5:-161),A=actMult(d,E.life||'sit'),tdee=bmr*A.m;
 let adj=E.goal==='lose'?-(+E.rate||.5)*1100:E.goal==='gain'?(+E.rate||.25)*1100:0;
 if(E.goal==='lose')adj=Math.max(adj,-tdee*.25);let k=r10(tdee+adj);const floor=E.sex==='Male'?1500:1200,floored=k<floor;if(floored)k=floor;
 let pf=PROT[E.goal]||1.8;if(E.goal==='maintain'&&d<3)pf=1.4;
 const p=Math.round(wkg*pf),f=Math.max(Math.round(k*.28/9),Math.round(wkg*.8)),c=Math.max(0,Math.round((k-p*4-f*9)/4));
 const r={bmr:Math.round(bmr),mult:A.m,tdee:r10(tdee),lo:r10(bmr*A.lo),hi:r10(bmr*A.hi),k,p,f,c,floored,pf,d};
 // a measured BMR replaces the formula's starting point, keeping the same activity
 const m=+ctx.bmrM;if(m>500&&m<4000&&r.bmr>0){const fct=r.tdee/r.bmr,nt=r10(m*fct),dd=nt-r.tdee;r.bmr=m;r.tdee=nt;r.k=Math.max(floor,r10(r.k+dd));r.c=Math.max(0,Math.round((r.k-r.p*4-r.f*9)/4));r.own=1}
 // the sign-up answers replace the activity guess
 const X=ctx.est;if(X&&X.steps!=null){const b=burnParts(E,ctx);if(b){const dd=b.tdee-r.tdee;r.tdee=b.tdee;r.bmr=b.bmr;if(r.lo!=null)r.lo=r10(r.lo+dd);if(r.hi!=null)r.hi=r10(r.hi+dd);r.k=Math.max(floor,r10(r.k+dd));r.c=Math.max(0,Math.round((r.k-r.p*4-r.f*9)/4));r.parts=b}}
 return r}

// maintenance learned from logs: {days, need, wts, span, win} and, once there's enough, tdee, avg (kcal eaten a day)
// and kgwk (weight change a week). macros and bm are Swell's day records; cycleLen widens the window to a full cycle.
export function adapt({today,macros={},bm={},unit='kg',cycleLen=null}){const need=14,win=Math.max(28,cycleLen?Math.min(45,(cycleLen||28)+7):28);
 const from=addDays(today,-win+1),K=[],W=[];for(let d=from;d<today;d=addDays(d,1)){const m=macros[d];if(m&&+m.k>=600)K.push(+m.k);const b=bm[d];if(b&&+b.w>0)W.push([dayGap(d,from),unit==='lb'?+b.w*LB:+b.w])}
 const st={days:K.length,need,wts:W.length,span:W.length?W[W.length-1][0]-W[0][0]:0,win};if(K.length<need||W.length<4||st.span<14)return st;
 const n=W.length,mx=W.reduce((a,x)=>a+x[0],0)/n,my=W.reduce((a,x)=>a+x[1],0)/n,sl=W.reduce((a,x)=>a+(x[0]-mx)*(x[1]-my),0)/Math.max(1e-9,W.reduce((a,x)=>a+(x[0]-mx)**2,0));
 const avg=K.reduce((a,b)=>a+b,0)/K.length,tdee=r10(avg-sl*7700);st.tdee=Math.max(1000,Math.min(5000,tdee));st.avg=Math.round(avg);st.kgwk=Math.round(sl*7*100)/100;return st}

// the new target from learned maintenance: 400 under when losing (about 0.4 kg a week), 250 over when building, never
// below 1,200; protein kept, fat 27% of calories, carbs the rest
export function fromMaintenance(tdee,goalType,p){const gt=String(goalType||''),adj=/lose/i.test(gt)?-400:/gain|muscle/i.test(gt)?250:0,k=Math.max(1200,r10(tdee+adj)),f=Math.round(k*.27/9);
 return{k,f,c:Math.max(0,Math.round((k-(+p||0)*4-f*9)/4))}}
