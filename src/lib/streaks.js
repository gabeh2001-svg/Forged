// Streaks and winning days (2.0 Phase 2, from the base app and v55).
// A winning day: the workout is done and every food goal is green. The streak bends instead of snapping: a day with
// nothing logged is covered as a rest day, at most once a week, if the day before it counted.
// Research (from the v55 notes): streaks that tolerate a missed day keep more people going than strict ones, and
// "never miss twice" is easier to keep (Lally et al. 2010 on habit formation, from memory).
import {addDays,dayGap,daysInMonth} from './dates.js';
export const MACROS=['k','p','f','c'];
// how close each food total is to its goal: 0 green, 1 amber, 2 red
export const RULES={k:(v,g)=>{const d=Math.abs(v-g);return d<=100?0:d<=250?1:2},
 p:(v,g)=>v>=g?0:g-v<=25?1:2,
 f:(v,g)=>{const o=v-g;return o<=5?0:o<=15?1:2},
 c:(v,g)=>{const d=Math.abs(v-g);return d<=15?0:d<=30?1:2}};
// one state per macro (-1 when not logged or no goal)
export const rag=(m,goals)=>MACROS.map(k=>{const v=(m||{})[k],g=goals[k];return(v===undefined||v===''||!g)?-1:RULES[k](+v,+g)});
// the day's worst state, or -1 if anything is missing
export const dayRag=(m,goals)=>{if(!m)return -1;const s=rag(m,goals);return s.includes(-1)?-1:Math.max(...s)};
// a winning day: the workout finished that day and every macro green
export const won=(S,d)=>S.done===d&&rag((S.macros||{})[d],S.setup||{}).every(x=>x===0);
// did anything get logged that day (food, water, coffee, a supplement, a habit, a workout, cardio, a body measurement)
export function showed(S,d){const m=(S.macros||{})[d]||{};return!!((S.fd||{})[d]||((S.meals||{})[d]||[]).length||+((S.water||{})[d]||0)>0||((S.cafl||{})[d]||[]).length||((S.supl||{})[d]||[]).length||((S.checks||{})[d]||[]).length||(S.wins||{})[d]||MACROS.some(k=>+m[k]>0)||(S.bm||{})[d]||((S.clog||{})[d]||[]).length)}
// the streak up to today: n days, and the rest days that covered gaps
export function streak(today,counts){const rest=new Set();let d=counts(today)?today:addDays(today,-1),n=0,last=null;
 for(let i=0;i<1200;i++){if(counts(d))n++;else{if(n===0&&!counts(addDays(d,-1)))break;if(last&&dayGap(last,d)<7)break;if(!counts(addDays(d,-1)))break;rest.add(d);last=d}d=addDays(d,-1)}
 return{n,rest}}
// winning days in the 7 days from a week's first day, and in a month ('YYYY-MM')
export const weekWins=(wins,first)=>{let w=0;for(let i=0;i<7;i++)if(wins[addDays(first,i)])w++;return w};
export const monthWins=(wins,ym)=>Object.keys(wins).filter(k=>k.startsWith(ym)).length;
// a winning week or month: at least thr% of its days won
export const weekWon=(wins,first,thr)=>weekWins(wins,first)/7*100>=thr;
export const monthWon=(wins,ym,thr)=>monthWins(wins,ym)/daysInMonth(ym)*100>=thr;
