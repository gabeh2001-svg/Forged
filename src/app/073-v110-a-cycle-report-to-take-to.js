/* ===== v110: a cycle report to take to a doctor ===== */
// Research notes for this block:
// - What a GP looks at first is the FIGO 2018 bleeding pattern (Munro et al., Int J Gynaecol Obstet 143:393): frequency
//   (normal 24 to 38 days), regularity (shortest to longest cycle within 7 to 9 days), duration (8 days or fewer) and
//   volume, plus bleeding between periods. The summary table shows each against its range, and absent periods for
//   90 days or more are flagged (FIGO's definition of amenorrhoea).
// - NICE quality standard QS47 (heavy menstrual bleeding): the history should cover how heavy the bleeding is, pain and
//   irregularity, the effect on daily life (leaking onto clothes or bedding, needing double protection, not going
//   out, missing work or school) and anything that affects treatment (other conditions, medicines). Those are the
//   optional questions asked before the report is made; flooding and clots over 2.5 cm are signs of heavy bleeding
//   (MSD Manual, from FIGO).
// - PMS is diagnosed from symptoms recorded day by day over at least two cycles, since recall is unreliable: the GP
//   checks they're cyclical, ease once a period starts and leave a symptom-free week (RCOG Green-top 48, via GP
//   Notebook). So the report shows when each symptom falls (week before, during, rest of cycle), whether the week
//   after a period was clear, and how many cycles there are.
// - Food, weight, training and sleep are optional pages: low energy availability and heavy training can stop or
//   upset periods (functional hypothalamic amenorrhoea, Endocrine Society guideline 2017), and iron intake matters
//   with heavy bleeding. Shown as logged, with blanks left blank, never filled in or judged.
// - It's a record, not a diagnosis, and says so. Made on the phone; nothing is uploaded. Save as PDF uses the phone's
//   print sheet; Share sends the same report as a file.
(function(){const st=document.createElement('style');st.textContent=`
#rpt{position:fixed;inset:0;z-index:300;background:#e9e7e2;overflow:auto;-webkit-overflow-scrolling:touch;color:#1b1b1b}
#rpt .rpbar{position:sticky;top:0;z-index:2;display:flex;gap:8px;align-items:center;padding:calc(10px + env(safe-area-inset-top)) 14px 10px;background:rgba(20,20,20,.92);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px)}
#rpt .rpbar b{flex:1;color:#f3f1ec;font-size:15px}#rpt .rpbar button{border:0;border-radius:999px;padding:9px 14px;font:inherit;font-size:14px;font-weight:700;background:rgba(255,255,255,.12);color:#f3f1ec}#rpt .rpbar button.on{background:var(--ac,#f3f1ec);color:var(--on-ac,#141412)}
.rp{font-family:-apple-system,system-ui,'Segoe UI',Roboto,sans-serif;font-size:11px;line-height:1.45;color:#1b1b1b}
.rp .rppg{background:#fff;width:min(210mm,100%);margin:14px auto;padding:14mm 13mm;box-sizing:border-box;box-shadow:0 4px 24px rgba(0,0,0,.12)}
.rp h1{font-size:20px;margin:0;letter-spacing:-.01em}.rp h2{font-size:13px;margin:18px 0 6px;padding-bottom:4px;border-bottom:1.5px solid #1b1b1b;text-transform:uppercase;letter-spacing:.06em}
.rp h3{font-size:11.5px;margin:12px 0 4px}.rp .rpmut{color:#666}.rp p{margin:4px 0}
.rp .rphd{display:flex;justify-content:space-between;gap:12px;align-items:flex-end;padding-bottom:10px;border-bottom:3px solid #b3123c}
.rp .rphd .rpwho{text-align:right;font-size:11px}
.rp .rpmeta{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin:10px 0 0}.rp .rpmeta div{background:#f6f4f1;border-radius:6px;padding:6px 8px}.rp .rpmeta small{display:block;color:#666;font-size:9px;text-transform:uppercase;letter-spacing:.05em}.rp .rpmeta b{font-size:12px}
.rp table{width:100%;border-collapse:collapse;margin:4px 0}.rp th,.rp td{text-align:left;padding:4px 6px;border-bottom:1px solid #e3e0da;vertical-align:top}.rp th{font-size:9.5px;text-transform:uppercase;letter-spacing:.04em;color:#555;border-bottom:1.5px solid #bbb}
.rp td.rpn,.rp th.rpn{text-align:right;font-variant-numeric:tabular-nums}
.rp .rpfl{display:inline-block;padding:1px 6px;border-radius:4px;font-size:9.5px;font-weight:700}.rp .rpfl.rpok{background:#e5f3ea;color:#1c6b3a}.rp .rpfl.rpout{background:#fbe3e8;color:#9b1033}.rp .rpfl.rpna{background:#eee;color:#666}
.rp .rpnt{background:#f6f4f1;border-left:3px solid #b3123c;padding:8px 10px;border-radius:4px;margin:8px 0}
.rp svg{display:block;width:100%!important;max-width:100%!important;height:auto!important}
.rp .rplg{display:flex;flex-wrap:wrap;gap:10px;font-size:9.5px;color:#444;margin:4px 0}.rp .rplg i{display:inline-block;width:10px;height:10px;border-radius:2px;margin-right:4px;vertical-align:-1px}
.rp .rpdl td,.rp .rpdl th{padding:2.5px 4px;font-size:9.5px}.rp .rpdl tr.rppd td{background:#fdf1f4}
.rp .rpft{margin-top:14px;padding-top:8px;border-top:1px solid #ddd;font-size:9px;color:#777}
.rp .rptwo{display:grid;grid-template-columns:1fr 1fr;gap:14px}
@media (max-width:600px){.rp .rppg{padding:18px 14px;margin:10px 0}.rp .rpmeta{grid-template-columns:1fr 1fr}.rp .rptwo{grid-template-columns:1fr}}
@media print{@page{size:A4;margin:12mm}html,body{background:#fff!important}body>*:not(#rpt){display:none!important}#rpt{position:static;overflow:visible;background:#fff}#rpt .rpbar{display:none}
 .rp .rppg{box-shadow:none;margin:0;padding:0;width:auto;page-break-after:always}.rp .rppg:last-child{page-break-after:auto}.rp tr{page-break-inside:avoid}.rp h2{page-break-after:avoid}
 *{-webkit-print-color-adjust:exact;print-color-adjust:exact}}
.rps .lab2{font-size:12px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:var(--dim);margin:16px 2px 6px}
.rps .chips{padding:0;flex-wrap:wrap;overflow:visible}.rps textarea{width:100%;min-height:70px;box-sizing:border-box;border-radius:14px;padding:10px 12px;font:inherit;font-size:15px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.12);color:inherit;resize:vertical}`;document.head.appendChild(st)})();

let RPO=null;
const rpDef=()=>({m:6,food:1,body:1,imp:'',q:[],note:''});
const RPQ=[['leak','Leaking onto clothes or bedding'],['dbl','Needing two products at once (like a pad and a tampon)'],['hr','Changing protection every hour or two'],['clot','Clots bigger than a 10p coin (2.5 cm)'],['miss','Missing work, school or plans'],['pain','Pain that painkillers don’t help'],['sex','Bleeding after sex'],['meno','Hot flushes or night sweats']];
function rpSheet(){return hrun('rpSheet',rpSheet_0,this,arguments)}
function rpSheet_0(){RPO=RPO||rpDef();const o=RPO,ch=(a,v,l,on)=>`<button class="chip ${on?'on':''}" data-a="${a}" data-i="${v}">${l}</button>`;
 sheet(`<div class="rps"><h2>Report for a doctor</h2><p class="sm" style="margin:4px 2px 0">A clear summary of your cycles and symptoms to show a GP or nurse. Made on your phone; nothing is sent anywhere unless you share it.</p>
 <p class="lab2">How far back</p><div class="chips">${[[3,'3 months'],[6,'6 months'],[12,'12 months']].map(([v,l])=>ch('rpm',v,l,o.m===v)).join('')}</div>
 <p class="lab2">Include</p><div class="chips">${ch('rpinc','food','Food and drink each day',o.food)}${ch('rpinc','body','Weight, training and sleep',o.body)}</div>
 <p class="lab2">How much do your periods affect daily life? (optional)</p><div class="chips">${['Not at all','A little','Quite a lot','A lot'].map(l=>ch('rpimp',l,l,o.imp===l)).join('')}</div>
 <p class="lab2">Any of these? (optional)</p><div class="chips">${RPQ.map(([k,l])=>ch('rpq',k,l,o.q.includes(k))).join('')}</div>
 <p class="lab2">Anything else for the doctor (optional)</p><textarea id="rpnote" placeholder="Medicines, other conditions, what you’d like to ask">${esc(o.note)}</textarea>
 <button class="btn big on" data-a="rpgo" style="margin-top:14px">Make the report</button></div>`)}

const rpF=d=>new Date(d+'T12:00').toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'});
const rpS=d=>new Date(d+'T12:00').toLocaleDateString('en-GB',{day:'numeric',month:'short'});
const rpMed=a=>{if(!a.length)return null;const s=a.slice().sort((x,y)=>x-y),m=s.length>>1;return s.length%2?s[m]:(s[m-1]+s[m])/2};
function rpData(o){const c=CYC(),t=realToday(),from=addDays(t,-Math.round(o.m*30.44)),st=cycStats();
 const P=c.p.slice().sort((a,b)=>a.s<b.s?-1:1),inR=P.filter(x=>x.s>=from||(x.e||t)>=from);
 const pEnd=x=>x.e||(cyDD(x.s,t)<10?t:addDays(x.s,st.pl-1));
 const per=new Set();P.forEach(x=>{for(let d=x.s;d<=pEnd(x);d=addDays(d,1))per.add(d)});
 const cyc=[];for(let i=0;i<P.length;i++){const x=P[i],nx=P[i+1];if(pEnd(x)<from&&!(nx&&nx.s>=from))continue;const len=nx?cyDD(x.s,nx.s):null,pl=cyDD(x.s,pEnd(x))+1;
  const fl=[];for(let k=0;k<pl;k++){const d=addDays(x.s,k);fl.push((c.d[d]||{}).fl||'p')}
  const imb=[];if(nx)for(let d=addDays(pEnd(x),1);d<nx.s;d=addDays(d,1)){const v=c.d[d];if(v&&v.fl)imb.push(d)}
  cyc.push({s:x.s,e:pEnd(x),len,pl,fl,imb,ongoing:!nx,sofar:nx?null:cyDD(x.s,t)+1})}
 const L=cyc.filter(x=>x.len).map(x=>x.len),PL=cyc.filter(x=>!x.ongoing||x.e<t).map(x=>x.pl);
 const gaps=[];for(let i=1;i<P.length;i++)gaps.push(cyDD(P[i-1].s,P[i].s));const last=P[P.length-1],since=last?cyDD(last.s,t):null;
 const heavy=cyc.map(x=>x.fl.filter(f=>f==='h').length);
 // symptoms by timing: week before a period, during, the week after (the "symptom-free" week), other days
 const starts=P.map(x=>x.s),sy={},days=[];let wkAfterSym=0,wkAfterDays=0;
 for(let d=from;d<=t;d=addDays(d,1)){const v=c.d[d]||{},nx=starts.find(s=>s>d),pv=[...starts].reverse().find(s=>s<=d),toN=nx?cyDD(d,nx):null,cd=pv?cyDD(pv,d)+1:null;
  const zone=per.has(d)?'dur':toN!=null&&toN<=7?'pre':cd!=null&&cd>=6&&cd<=12&&!per.has(d)?'post':'oth';
  (v.sy||[]).forEach(s=>{const o2=sy[s]=sy[s]||{n:0,pre:0,dur:0,post:0,oth:0};o2.n++;o2[zone]++});
  if(zone==='post'){wkAfterDays++;if((v.sy||[]).filter(s=>s!=='Good energy').length)wkAfterSym++}
  days.push({d,cd,per:per.has(d),fl:v.fl,sy:v.sy||[]})}
 return{c,t,from,P,cyc,L,PL,gaps,since,heavy,sy,days,wkAfterSym,wkAfterDays,st}}

function rpBar(cyc){const rows=cyc.slice().reverse().slice(0,14),W=520,lh=17,top=18,lw=78,mx=Math.max(40,...rows.map(r=>r.len||r.sofar||0)),sc=(W-lw-8)/mx,H=top+rows.length*lh+6;
 const col={h:'#9b1033',m:'#d64a6e',l:'#f0a3b6',s:'#f7d4dd',p:'#e07a95'};
 let g=`<svg viewBox="0 0 ${W} ${H}" font-family="-apple-system,system-ui,sans-serif"><rect x="${lw+23*sc}" y="${top-4}" width="${(38-23)*sc}" height="${rows.length*lh+4}" fill="#e5f3ea"/>`;
 [1,7,14,21,28,35,42,49,56].filter(d=>d<=mx).forEach(d=>{g+=`<line x1="${lw+(d-.5)*sc}" x2="${lw+(d-.5)*sc}" y1="${top-4}" y2="${H-4}" stroke="#ddd" stroke-width=".6"/><text x="${lw+(d-.5)*sc}" y="${top-7}" font-size="8" text-anchor="middle" fill="#777">${d}</text>`});
 rows.forEach((r,i)=>{const y=top+i*lh;g+=`<text x="0" y="${y+11}" font-size="8.5" fill="#333">${rpS(r.s)}</text><text x="${lw-4}" y="${y+11}" font-size="8.5" text-anchor="end" fill="#333" font-weight="700">${r.len?r.len+'d':'now'}</text>`;
  const n=r.len||r.sofar||r.pl;g+=`<rect x="${lw}" y="${y+3}" width="${n*sc}" height="${lh-7}" rx="2" fill="#f1efeb"/>`;
  r.fl.forEach((f,k)=>{g+=`<rect x="${lw+k*sc+.4}" y="${y+3}" width="${sc-.8}" height="${lh-7}" rx="1.5" fill="${col[f]||col.p}"/>`});
  r.imb.forEach(d=>{const k=cyDD(r.s,d);g+=`<circle cx="${lw+(k+.5)*sc}" cy="${y+lh/2-.5}" r="2.6" fill="#7a0b28"/>`})});
 return g+'</svg>'}
function rpLen(cyc){const R=cyc.filter(x=>x.len).slice(-14),W=520,H=120,l=26,b=18,mx=Math.max(45,...R.map(r=>r.len)),y=v=>H-b-(v/mx)*(H-b-8),bw=(W-l)/Math.max(R.length,1);
 let g=`<svg viewBox="0 0 ${W} ${H}" font-family="-apple-system,system-ui,sans-serif"><rect x="${l}" y="${y(38)}" width="${W-l}" height="${y(24)-y(38)}" fill="#e5f3ea"/><text x="${W-2}" y="${y(38)-3}" font-size="8" text-anchor="end" fill="#1c6b3a">Usual range 24 to 38 days</text>`;
 [0,20,40].filter(v=>v<=mx).forEach(v=>{g+=`<text x="${l-4}" y="${y(v)+3}" font-size="8" text-anchor="end" fill="#777">${v}</text><line x1="${l}" x2="${W}" y1="${y(v)}" y2="${y(v)}" stroke="#e5e5e5" stroke-width=".6"/>`});
 R.forEach((r,i)=>{const x=l+i*bw+bw*.2,out=r.len<24||r.len>38;g+=`<rect x="${x}" y="${y(r.len)}" width="${bw*.6}" height="${y(0)-y(r.len)}" rx="2" fill="${out?'#b3123c':'#6b6b6b'}"/><text x="${x+bw*.3}" y="${y(r.len)-3}" font-size="8" text-anchor="middle" fill="#333">${r.len}</text><text x="${x+bw*.3}" y="${H-5}" font-size="7.5" text-anchor="middle" fill="#777">${rpS(r.s)}</text>`});
 return g+'</svg>'}

function rpHTML(){return hrun('rpHTML',rpHTML_0,this,arguments)}
function rpHTML_0(o){const D=rpData(o),c=D.c,g=S.setup||{},u=U(),fl={h:'Heavy',m:'Medium',l:'Light',s:'Spotting'};
 const med=rpMed(D.L),mn=D.L.length?Math.min(...D.L):null,mxx=D.L.length?Math.max(...D.L):null,vr=D.L.length>1?mxx-mn:null,pm=rpMed(D.PL),pmx=D.PL.length?Math.max(...D.PL):null,imbN=D.cyc.reduce((s,x)=>s+x.imb.length,0),gap90=D.gaps.some(x=>x>=90)||(D.since!=null&&D.since>=90);
 const flag=(ok,txt)=>ok==null?'<span class="rpfl rpna">Not enough data</span>':ok?'<span class="rpfl rpok">Within range</span>':`<span class="rpfl rpout">${txt}</span>`;
 const rows=[['Cycle length (start to start)',med!=null?`${med} days typical; ${mn} to ${mxx} days`:'Not enough cycles yet','24 to 38 days',med==null?null:(mn>=24&&mxx<=38),mn!=null&&mn<24?'Shorter than usual':'Longer than usual'],
  ['Regularity (longest minus shortest)',vr!=null?`${vr} days`:'Needs two or more cycles','7 to 9 days or less',vr==null?null:vr<=9,'Irregular'],
  ['Period length',pm!=null?`${pm} days typical; longest ${pmx}`:'Not logged','8 days or fewer',pm==null?null:pmx<=8,'Prolonged'],
  ['Bleeding between periods',imbN?`${imbN} day${imbN===1?'':'s'} logged`:'None logged','None',D.cyc.length?imbN===0:null,'Present'],
  ['Days with heavy flow per period',D.heavy.length?`${(D.heavy.reduce((a,b)=>a+b,0)/D.heavy.length).toFixed(1)} on average`:'Not logged','Patient-defined',null,''],
  ['Longest gap without a period',D.gaps.length||D.since!=null?`${Math.max(...D.gaps,D.since||0)} days`:'—','Under 90 days',D.gaps.length||D.since!=null?!gap90:null,'90 days or more']];
 const age=+g.age||null,hc=c.hc==='y'?'Yes':c.hc==='n'?'No':'Not recorded',bmi=(()=>{const w=Object.entries(S.bm||{}).filter(x=>+x[1].w).sort().pop(),h=+g.h;if(!w||!h)return null;const kg=SWL.units.toKg(w[1].w,u);return(kg/((h/100)**2)).toFixed(1)})();
 const supL=((S.sup&&S.sup.list)||[]).map(x=>x.n+(x.dose?` (${x.dose})`:'')).join(', ');
 // page 1
 let h=`<div class="rp"><div class="rppg"><div class="rphd"><div><h1>Menstrual cycle report</h1><p class="rpmut" style="margin:2px 0 0">${rpF(D.from)} to ${rpF(D.t)} · recorded day by day in the Swell app</p></div><div class="rpwho"><b>${esc(S.user||'')}</b><br>${age?`Age ${age}<br>`:''}Made ${rpF(D.t)}</div></div>
 <div class="rpmeta"><div><small>Cycles recorded</small><b>${D.cyc.filter(x=>x.len).length} complete</b></div><div><small>Last period started</small><b>${D.P.length?rpF(D.P[D.P.length-1].s):'—'}</b></div><div><small>Hormonal contraception</small><b>${hc}</b></div><div><small>${bmi?'BMI (latest weight)':'Day of cycle today'}</small><b>${bmi||(D.since!=null?D.since+1:'—')}</b></div></div>
 ${o.imp||o.q.length||o.note?`<div class="rpnt">${o.imp?`<p><b>Effect on daily life:</b> ${esc(o.imp)}</p>`:''}${o.q.length?`<p><b>Also reports:</b> ${o.q.map(k=>esc((RPQ.find(x=>x[0]===k)||[0,k])[1].toLowerCase())).join('; ')}.</p>`:''}${o.note?`<p><b>In their words:</b> ${esc(o.note)}</p>`:''}</div>`:''}
 <h2>Bleeding pattern against FIGO 2018 normal limits</h2><table><tr><th>Measure</th><th>From the log</th><th>Normal range</th><th>Result</th></tr>${rows.map(r=>`<tr><td>${r[0]}</td><td>${r[1]}</td><td class="rpmut">${r[2]}</td><td>${r[3]===null&&r[0].startsWith('Days with heavy')?'<span class="rpfl rpna">For discussion</span>':flag(r[3],r[4])}</td></tr>`).join('')}</table>
 <h2>Each cycle, day by day</h2><div class="rplg"><span><i style="background:#9b1033"></i>Heavy</span><span><i style="background:#d64a6e"></i>Medium</span><span><i style="background:#f0a3b6"></i>Light</span><span><i style="background:#f7d4dd"></i>Spotting</span><span><i style="background:#e07a95"></i>Period, flow not logged</span><span><i style="background:#7a0b28;border-radius:50%"></i>Bleeding between periods</span><span><i style="background:#e5f3ea"></i>Next period usually due (day 24 to 38)</span></div>${D.cyc.length?rpBar(D.cyc):'<p class="rpmut">No periods logged in this time.</p>'}
 ${D.L.length?`<h2>Cycle lengths</h2>${rpLen(D.cyc)}`:''}
 <div class="rpft">This is a record of what was logged in the app, not a diagnosis. Days with nothing logged are left blank. Normal limits: Munro MG et al. FIGO systems for normal and abnormal uterine bleeding, 2018 revisions. Int J Gynaecol Obstet 2018;143:393–408.</div></div>`;
 // page 2: symptoms
 const S2=Object.entries(D.sy).sort((a,b)=>b[1].n-a[1].n),cyN=D.cyc.filter(x=>x.len).length;
 h+=`<div class="rppg"><h2>Symptoms and when they happen</h2><p class="rpmut">Logged on the day. “Week before” is the 7 days before a period starts; “Week after” is cycle days 6 to 12, the week a premenstrual disorder would usually be symptom-free.</p>
 ${S2.length?`<table><tr><th>Symptom</th><th class="rpn">Days</th><th class="rpn">Week before</th><th class="rpn">During period</th><th class="rpn">Week after</th><th class="rpn">Other days</th></tr>${S2.map(([k,v])=>`<tr><td>${esc(k)}</td><td class="rpn">${v.n}</td><td class="rpn">${v.pre}</td><td class="rpn">${v.dur}</td><td class="rpn">${v.post}</td><td class="rpn">${v.oth}</td></tr>`).join('')}</table>
 <p style="margin-top:8px"><b>Week after a period:</b> ${D.wkAfterDays?`${D.wkAfterSym} of ${D.wkAfterDays} days had a symptom logged.`:'no days in range yet.'} <b>Complete cycles logged:</b> ${cyN}${cyN<2?' (two or more are needed to judge a premenstrual pattern)':''}.</p>`:'<p class="rpmut">No symptoms logged in this time.</p>'}
 <h2>Day-by-day log</h2><table class="rpdl"><tr><th>Date</th><th class="rpn">Cycle day</th><th>Bleeding</th><th>Symptoms</th></tr>${D.days.filter(x=>x.per||x.fl||x.sy.length).map(x=>`<tr class="${x.per?'rppd':''}"><td>${rpS(x.d)}</td><td class="rpn">${x.cd||''}</td><td>${x.fl?fl[x.fl]:x.per?'Period':''}</td><td>${esc(x.sy.join(', '))}</td></tr>`).join('')||'<tr><td colspan="4" class="rpmut">Nothing logged.</td></tr>'}</table>
 <div class="rpft">Premenstrual disorders are assessed from symptoms recorded prospectively over at least two cycles (RCOG Green-top Guideline 48).</div></div>`;
 // page 3: food, weight, training, sleep
 if(o.food||o.body){const mi=(m,k)=>{const x=m&&m.mi;if(!x)return 0;if(Array.isArray(x))return +x[MK.indexOf(k)]||0;return +x[k]||0};
  const R=D.days.map(x=>{const ms=(S.meals||{})[x.d]||[],mc=(S.macros||{})[x.d]||{},k=+mc.k||ms.reduce((a,m)=>a+(+m.k||0),0),p=+mc.p||ms.reduce((a,m)=>a+(+m.p||0),0),fe=ms.reduce((a,m)=>a+mi(m,'fe'),0),w=(S.water||{})[x.d],sl=(S.sleep||{})[x.d],bm=(S.bm||{})[x.d],tr=(S.fd||{})[x.d];
   return{...x,k,p,fe,w,sl:sl&&sl.b>sl.a?(sl.b-sl.a)/60:null,wt:bm&&+bm.w?+bm.w:null,tr:!!tr,has:k||w||sl||(bm&&bm.w)||tr}}).filter(x=>x.has);
  const av=f=>{const v=R.map(f).filter(x=>x>0);return v.length?v.reduce((a,b)=>a+b,0)/v.length:null},fmt=(v,dp=0)=>v==null?'—':(+v).toFixed(dp);
  const ak=av(x=>x.k),ap=av(x=>x.p),afe=av(x=>x.fe),asl=av(x=>x.sl),trw=R.filter(x=>x.tr).length/Math.max(1,o.m*4.35),W=R.filter(x=>x.wt);
  h+=`<div class="rppg"><h2>Food, body and training</h2><p class="rpmut">Averages are over days that have something logged. Targets set in the app: ${g.k?`${g.k} kcal and ${g.p||'—'} g protein a day`:'none set'}.</p>
  <div class="rpmeta">${o.food?`<div><small>Average intake</small><b>${fmt(ak)} kcal</b></div><div><small>Average protein</small><b>${fmt(ap)} g</b></div><div><small>Average iron (from foods logged)</small><b>${afe?fmt(afe,1)+' mg':'—'}</b></div>`:''}${o.body?`<div><small>Training</small><b>${trw.toFixed(1)} sessions a week</b></div><div><small>Average sleep</small><b>${asl?fmt(asl,1)+' h':'—'}</b></div><div><small>Weight</small><b>${W.length?`${W[0].wt} to ${W[W.length-1].wt} ${u}`:'—'}</b></div>`:''}</div>
  ${supL?`<p style="margin-top:8px"><b>Supplements taken:</b> ${esc(supL)}.</p>`:''}
  <h3>Each day</h3><table class="rpdl"><tr><th>Date</th><th class="rpn">Cycle day</th>${o.food?'<th class="rpn">kcal</th><th class="rpn">Protein g</th><th class="rpn">Iron mg</th><th class="rpn">Water L</th>':''}${o.body?'<th class="rpn">Sleep h</th><th>Trained</th><th class="rpn">Weight</th>':''}</tr>
  ${R.map(x=>`<tr class="${x.per?'rppd':''}"><td>${rpS(x.d)}</td><td class="rpn">${x.cd||''}</td>${o.food?`<td class="rpn">${x.k?Math.round(x.k):''}</td><td class="rpn">${x.p?Math.round(x.p):''}</td><td class="rpn">${x.fe?x.fe.toFixed(1):''}</td><td class="rpn">${x.w?(x.w/1000).toFixed(1):''}</td>`:''}${o.body?`<td class="rpn">${x.sl?x.sl.toFixed(1):''}</td><td>${x.tr?'Yes':''}</td><td class="rpn">${x.wt||''}</td>`:''}</tr>`).join('')||'<tr><td colspan="9" class="rpmut">Nothing logged.</td></tr>'}</table>
  <div class="rpft">Shaded rows are period days. Low energy intake and heavy training can affect periods (Gordon CM et al. Functional hypothalamic amenorrhea: an Endocrine Society clinical practice guideline, 2017). Intake is only what was logged.</div></div>`}
 return h+'</div>'}

function rpOpen(){return hrun('rpOpen',rpOpen_0,this,arguments)}
function rpOpen_0(){const o=RPO||rpDef();let el=$('#rpt');if(!el){el=document.createElement('div');el.id='rpt';document.body.appendChild(el)}
 el.innerHTML=`<div class="rpbar"><button data-a="rpx">Close</button><b>Report for a doctor</b><button data-a="rpshare">Share</button><button class="on" data-a="rppdf">Save as PDF</button></div>${rpHTML(o)}`;el.scrollTop=0}
function rpFile(){const css=[...document.head.querySelectorAll('style')].map(s=>s.textContent).filter(t=>t.includes('.rp ')).join('\n');
 return`<!doctype html><html lang="en-GB"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Menstrual cycle report</title><style>body{margin:0;background:#e9e7e2}${css}</style></head><body>${rpHTML(RPO||rpDef())}</body></html>`}
window.addEventListener('click',e=>{const el=e.target.closest('[data-a^=rp]');if(!el)return;const a=el.dataset.a;if(!/^(rpopen|rpm|rpinc|rpimp|rpq|rpgo|rpx|rppdf|rpshare)$/.test(a))return;e.stopImmediatePropagation();e.preventDefault();const o=RPO=RPO||rpDef(),i=el.dataset.i;
 const keep=()=>{const t=$('#rpnote');if(t)o.note=t.value.slice(0,600)};
 if(a==='rpopen')return rpSheet();
 if(a==='rpm'){keep();o.m=+i;return rpSheet()}
 if(a==='rpinc'){keep();o[i]=o[i]?0:1;return rpSheet()}
 if(a==='rpimp'){keep();o.imp=o.imp===i?'':i;return rpSheet()}
 if(a==='rpq'){keep();const k=o.q.indexOf(i);if(k>=0)o.q.splice(k,1);else o.q.push(i);el.classList.toggle('on',k<0);return}
 if(a==='rpgo'){keep();sheet(null);return rpOpen()}
 if(a==='rpx'){const r=$('#rpt');r&&r.remove();return}
 if(a==='rppdf'){try{window.print()}catch(_){toast('Printing isn’t available here. Try Share instead.')}return}
 if(a==='rpshare'){const f=new File([rpFile()],`cycle-report-${realToday()}.html`,{type:'text/html'});if(navigator.canShare&&navigator.canShare({files:[f]}))navigator.share({files:[f],title:'Menstrual cycle report'}).catch(()=>{});else toast('Sharing isn’t available here. Use Save as PDF.');return}},true);
// the way in, on the cycle page
{hk('cycV',function(next){let h=next.apply(this,[...arguments].slice(1));try{if(CYC().p.length)h=h.replace('<div class="card fset">',`<div class="card"><h2>Seeing a doctor?</h2><p class="sm" style="margin:0 0 10px">Make a report of your cycles, flow and symptoms against the ranges doctors use. You can add food, weight, training and sleep too.</p><button class="btn on" data-a="rpopen" style="width:100%;margin:0">Make a report</button></div><div class="card fset">`)}catch(_){}return h});FSX.cyc=cycV}
{const R=RELEASES.find(r=>r.v===APP_VER);if(R)R.items.push({i:'<path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5M10 13h6M10 17h6"/>',h:'Report for a doctor',p:'From the cycle page, make a clear report of your cycles, flow and symptoms to show a GP, with food, weight, training and sleep if you want. Save it as a PDF or share it.'})}
// preview: a few cycles with symptoms so the report has something to show
setTimeout(()=>{try{if(typeof PREVIEW!=='undefined'&&PREVIEW&&S.cyc&&S.cyc.p&&!S.cyc.rpSeed){S.cyc.rpSeed=1;const c=S.cyc;c.p.forEach(x=>{if(!x.e)return;['h','h','m','l','s'].forEach((f,k)=>{const d=addDays(x.s,k);if(d<=x.e){c.d[d]=c.d[d]||{};c.d[d].fl=c.d[d].fl||f;if(k<2)c.d[d].sy=[...new Set([...(c.d[d].sy||[]),'Cramps'])]}});
  [-5,-4,-3,-2,-1].forEach(k=>{const d=addDays(x.s,k);c.d[d]=c.d[d]||{};c.d[d].sy=[...new Set([...(c.d[d].sy||[]),...(k>-3?['Bloating','Irritable']:['Cravings','Tired'])])]})});save()}}catch(_){}},0);
