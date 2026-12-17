// Dates as Swell keeps them: 'YYYY-MM-DD' in the phone's own time zone (2.0 Phase 2, from the base app).
// Days are stepped at midday so the clocks changing never skips or repeats a day.
export const iso=d=>new Date(d.getTime()-d.getTimezoneOffset()*6e4).toISOString().slice(0,10);
export const addDays=(s,n)=>{const d=new Date(s+'T12:00');d.setDate(d.getDate()+n);return iso(d)};
// whole days from b to a
export const dayGap=(a,b)=>Math.round((new Date(a+'T12:00')-new Date(b+'T12:00'))/864e5);
export const daysInMonth=ym=>{const [y,m]=ym.split('-').map(Number);return new Date(y,m,0).getDate()};
