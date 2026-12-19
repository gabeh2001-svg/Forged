// Cycle tracking (2.0 Phase 2, from v77, v108 and v111). Pure: the cycle record in, answers out.
// The record (S.cyc): p = periods [{s: start, e: end or missing while ongoing}], d = day logs {date: {sy: symptoms}},
// len and plen = the person's own usual lengths before there's enough history.
// Research (from those blocks' notes):
// - Only about 13% of cycles are exactly 28 days (Bull et al. 2019, npj Digital Medicine), so forecasts use the median
//   of the last six cycles, 28 until there are two. Ovulation is 14 days before the next period (Lenton et al. 1984).
// - PMS starts 2 to 14 days before a period (RCOG Green-top 48): 5 days (ACOG) until two cycles have symptoms logged,
//   then the median of the person's own, kept between 3 and 10.
// - Appetite rises about 168 kcal a day in the luteal phase (Hazell et al. 2025, Nutrition Reviews), so targets shift
//   (up to +150 before a period, +50 in the rest of the luteal phase) and take the same back over the period and
//   follicular days, summing to zero; never below 1,200 kcal.
import {addDays,dayGap} from './dates.js';
const dd=(a,b)=>dayGap(b,a); // days from a to b
export const median=a=>{if(!a.length)return null;const s=a.slice().sort((x,y)=>x-y),m=s.length>>1;return s.length%2?s[m]:(s[m-1]+s[m])/2};

// usual cycle length (len), period length (pl), the recent lengths (L), how many (n), how much they vary (sd)
export function stats(c){const P=(c.p||[]).slice().sort((a,b)=>a.s<b.s?-1:1),L=[];for(let i=1;i<P.length;i++){const n=dd(P[i-1].s,P[i].s);if(n>=15&&n<=60)L.push(n)}
 const last=L.slice(-6),len=last.length>=1?Math.round(median(last)):(+c.len||28),pls=P.filter(x=>x.e).slice(-6).map(x=>dd(x.s,x.e)+1),pl=pls.length?Math.round(median(pls)):(+c.plen||5);
 const sd=last.length>=3?Math.sqrt(last.reduce((a,x)=>a+(x-len)**2,0)/last.length):0;return{len,pl,L:last,n:last.length,sd,P}}

// how many days before a period PMS usually starts
export function pmsLen(c){let v=5;const P=(c.p||[]).map(x=>x.s).sort(),D=c.d||{},B=[];
 for(let i=1;i<P.length;i++){let first=null;for(let k=10;k>=1;k--){const x=D[addDays(P[i],-k)];if(x&&(x.sy||[]).some(s=>s!=='Good energy')){first=k;break}}if(first)B.push(first)}
 if(B.length>=2)v=Math.max(3,Math.min(10,Math.round(median(B))));return v}

// where day d sits: day of cycle, next period, ovulation, phase (period, follicular, ovulation, luteal, pms, late)
// Overdue (fixed in 2.0): once the usual length has passed with no new period logged, the next period stays the one that
// was expected, so the app can say "due today" or "2 days late"; it used to jump to the following cycle and call it
// follicular. Within 3 days of the usual length it's still "before your period" (cycles vary by a few days, NHS),
// after that "late". Past a month overdue (logging stopped), the forecast rolls on as before.
export function now(c,d,pmsL=pmsLen(c)){const st=stats(c),P=st.P.filter(x=>x.s<=d);if(!P.length)return null;const cur=P[P.length-1],day=dd(cur.s,d)+1,over=day>st.len&&day<=st.len+30,next=over?addDays(cur.s,st.len):addDays(cur.s,st.len*Math.max(1,Math.ceil(day/st.len))),ov=addDays(next,-14);
 const inP=cur.e?d<=cur.e:day<=Math.max(st.pl,1),ongoing=!cur.e&&day<=10,ovd=dd(d,ov),toNext=dd(d,next);
 let ph=inP||ongoing&&day<=st.pl?'period':Math.abs(ovd)<=1?'ovulation':ovd>1?'follicular':'luteal';if(day>st.len+3)ph='late';
 if(ph==='luteal')ph=toNext>=0&&toNext<=pmsL?'pms':'luteal';
 if(over&&!inP&&!(ongoing&&day<=st.pl))ph=day>st.len+3?'late':'pms';
 return{day,next,ov,ph,cur,st,toNext,ongoing:!cur.e}}

// the phase of any calendar day, past or forecast (period, o, pms, l, f), or null when too far to say
export function phaseOf(c,d,today,pmsL=pmsLen(c)){const st=stats(c),n=now(c,today,pmsL),len=st.len||28,pl=st.pl||5,S0=st.P.map(x=>x.s);if(!S0.length)return null;
 if(n)for(let k=0;k<14;k++)S0.push(addDays(n.next,k*len));const starts=[...new Set(S0)].sort();
 let s=null,nx=null;for(const x of starts){if(x<=d)s=x;else{nx=x;break}}if(!s)return null;if(!nx)nx=addDays(s,len);
 const day=dd(s,d)+1,toN=dd(d,nx);if(dd(s,nx)>45)return null;
 if(day<=pl)return'period';if(Math.abs(toN-14)<=1)return'o';if(toN<=pmsL)return'pms';if(toN<14)return'l';return'f'}

// periods left open more than 9 days get the usual period length as their end (changes c)
export function tidy(c,today){c.p=c.p||[];c.p.sort((a,b)=>a.s<b.s?-1:1);c.p.forEach(x=>{if(!x.e&&dd(x.s,today)>9)x.e=addDays(x.s,Math.max(2,Math.round(stats(c).pl||5))-1)})}

// one cycle day by day: [{i, ph, a: kcal added or taken back}], summing to exactly zero; base = the usual target
export function profile(st,base,pmsL){const len=Math.max(21,Math.min(40,st.len||28)),pl=Math.max(1,st.pl||5),ovd=len-13,D=[];
 for(let i=1;i<=len;i++){const toNext=len+1-i,ph=i<=pl?'period':Math.abs(i-ovd)<=1?'ovulation':i<ovd?'follicular':toNext<=pmsL?'pms':'luteal';D.push({i,ph,a:ph==='pms'?150:ph==='luteal'?50:0})}
 const lo=D.filter(x=>x.ph==='period'||x.ph==='follicular'),pos=D.reduce((s,x)=>s+x.a,0);
 let take=lo.length?pos/lo.length:0;take=Math.min(take,100,Math.max(0,base-1200));const scale=pos?take*lo.length/pos:0;
 D.forEach(x=>{if(x.a>0)x.a=Math.round(x.a*scale/5)*5;else if(x.ph==='period'||x.ph==='follicular')x.a=-Math.round(take/5)*5});
 // round-off goes to the first follicular day so the cycle sums to exactly zero
 const off=D.reduce((s,x)=>s+x.a,0),f=D.find(x=>x.ph==='follicular')||D.find(x=>x.ph==='period');if(f)f.a-=off;return D}
// today's targets from the usual ones (b = {k, f, c}) and the day's shift a: protein stays, the change goes a third to
// fat and two thirds to carbs
export const shift=(b,a)=>({k:b.k+a,c:b.c?Math.max(0,b.c+Math.round(a*2/3/4)):b.c,f:b.f?Math.max(0,b.f+Math.round(a/3/9)):b.f});
