/* ===== v50: caffeine (optional widget, drinks that also count as food, a daily plan built around your sleep and training),
   training time of day, a bedtime goal that eases you in, reminders that learn when you use Swell, and the new icon ===== */
(function(){const st=document.createElement('style');st.textContent=`
.cafw{display:flex;align-items:center;gap:14px;width:100%;height:100%;text-align:left}
.cafw .ct{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}
.cafw .ct b{font-size:24px;font-variant-numeric:tabular-nums}.cafw .ct b span{font-size:14px;color:var(--dim);font-weight:600}
.cafw .ct>span{font-size:13px;color:var(--dim);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.cafw .btn{flex:none;margin:0;align-self:center}
.cpl{display:flex;flex-direction:column;gap:0}
.cpl .r{display:grid;grid-template-columns:86px 1fr;gap:10px;padding:10px 0;border-top:1px solid rgba(255,255,255,.08)}
.cpl .r:first-child{border-top:0;padding-top:2px}
.cpl .r .tm{font-weight:700;font-variant-numeric:tabular-nums;font-size:14px}
.cpl .r b{display:block;font-size:15px}.cpl .r small{display:block;font-size:13px;color:var(--dim);line-height:1.4;margin-top:1px}
.cpl .r.done .tm,.cpl .r.done b{color:var(--dim);text-decoration:line-through;text-decoration-color:rgba(255,255,255,.35)}
.cpl .r.cut{background:rgba(255,197,61,.08);border-radius:12px;padding:10px;border-top:0;margin-top:6px}
.cchart{width:100%;height:auto;display:block;margin-top:8px}
.cins{display:flex;gap:10px;align-items:flex-start;padding:10px 12px;border-radius:14px;background:rgba(255,255,255,.07);font-size:14px;line-height:1.4}
.cins+.cins{margin-top:8px}.cins i{flex:none;width:8px;height:8px;border-radius:50%;margin-top:6px;background:var(--A)}
.csci{margin:0;padding:0 0 0 18px;display:flex;flex-direction:column;gap:8px;font-size:14px;line-height:1.45;color:rgba(255,255,255,.85)}
.csci a{color:#9bd0ff}
.clog .sprow .x{flex:none;width:36px;height:36px;border:0;background:none;color:var(--dim);font-size:20px;cursor:pointer}
.dsum{display:flex;justify-content:space-between;gap:10px;padding:12px 14px;border-radius:16px;background:rgba(255,255,255,.07);margin:12px 0 4px;font-variant-numeric:tabular-nums}
.dsum b{font-size:18px}.dsum span{font-size:13px;color:var(--dim)}
.dsel .chips{margin-bottom:8px}
.dstep{display:flex;align-items:center;gap:10px}.dstep b{min-width:22px;text-align:center;font-variant-numeric:tabular-nums}
.dstep button{width:40px;height:40px;border-radius:50%;border:1px solid var(--edge);background:rgba(255,255,255,.1);color:#fff;font-size:20px;line-height:1;cursor:pointer}
details.csc summary{cursor:pointer;font-weight:650;font-size:17px;list-style:none}
details.csc summary::-webkit-details-marker{display:none}
details.csc summary::after{content:'+';float:right;color:var(--dim)}details.csc[open] summary::after{content:'−'}
.adp{display:flex;flex-direction:column;gap:6px;padding:12px 14px;border-radius:16px;background:rgba(255,255,255,.07);margin-top:10px;font-size:14px}`;document.head.appendChild(st)})();
Object.assign(NM,{caf:'Caffeine'});
Object.assign(WIS,{cup:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 9h11v6a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4z"/><path d="M16 11h1.5a2.5 2.5 0 0 1 0 5H16"/><path d="M8 3.5c0 1.2 1 1.3 1 2.5M11.5 3.5c0 1.2 1 1.3 1 2.5"/></svg>'});
const hhmm=m=>pad2(Math.floor(((m%1440)+1440)%1440/60))+':'+pad2(((m%60)+60)%60);
const nowMin=()=>{const d=new Date();return d.getHours()*60+d.getMinutes()};

/* ---------- training time of day ---------- */
const TRB={morning:['Morning',7*60],afternoon:['Afternoon',13*60],evening:['Evening',18*60]};
function trainStart(d){const a=S.trainAt;if(!a||a==='varies'||!isWorkDay(d))return null;return S.trainT?toMin(S.trainT):TRB[a][1]}
function trainSheet(){const a=S.trainAt||'';sheet(`<h2>When do you usually train?</h2><p class="sm">Swell uses this to time your workout reminder and your pre-workout caffeine.</p>
 <div class="chips">${[['morning','Morning'],['afternoon','Afternoon'],['evening','Evening'],['varies','It varies']].map(([k,n])=>`<button class="chip ${a===k?'on':''}" data-a="trat" data-i="${k}">${n}</button>`).join('')}</div>
 ${a&&a!=='varies'?`<label class="sm" style="display:block;margin-top:10px">Usual start time (optional)<input type="time" data-trt="1" value="${S.trainT||hhmm(TRB[a][1])}"></label>`:''}
 <button class="btn big on" data-a="shx" style="margin-top:12px">Done</button>`)}
{const _ss=settingsSheet;settingsSheet=function(){_ss.apply(this,arguments);const L=$('#sheet .setl');if(!L||L.querySelector('[data-a=trsheet]'))return;const a=S.trainAt;
 const h=`<button data-a="trsheet">${ico('<path d="M6 8v8M18 8v8M3 10v4M21 10v4M6 12h12"/>')}<span>When you train<small>${a?(a==='varies'?'It varies':TRB[a][0]+(S.trainT?' at '+hm12f(toMin(S.trainT)):'')):'Not set. Helps time reminders and caffeine.'}</small></span></button>`;
 const w=L.querySelector('[data-a=wkend]');w?w.insertAdjacentHTML('afterend',h):L.insertAdjacentHTML('beforeend',h)}}

/* ---------- caffeine maths ---------- */
const CAFP=()=>{S.cafp=S.cafp||{};const c=S.cafp;c.goal=c.goal||'focus';c.sens=c.sens||'normal';return c};
const kgNow=()=>{let w=(bmL().w&&bmL().w.v)||+(S.setup&&S.setup.w)||75;if(U()==='lb')w=w/2.2046;return Math.max(35,Math.min(200,w))};
const cafHL=()=>({normal:5,sensitive:6.5,tolerant:4}[CAFP().sens]||5)*60;
// daily limit: EFSA says up to 400 mg a day is fine for healthy adults (about 5.7 mg per kg); under 18s far less
function cafLim(){const c=CAFP();if(c.lim)return +c.lim;const age=+(S.setup&&S.setup.age)||30,kg=kgNow();if(age<18)return Math.min(100,Math.round(2.5*kg/10)*10);
 let l=Math.min(400,Math.round(5.7*kg/10)*10);if(c.sens==='sensitive')l=Math.round(l*.75/10)*10;return l}
const cafLog=d=>((S.cafl||{})[d||today()]||[]);
// how much is still in you at a given minute: absorbs over about 45 minutes, then halves every half-life
function inBody(doses,at){const hl=cafHL();return doses.reduce((s,x)=>{const dt=at-x.t;if(dt<=0)return s;const a=Math.min(1,dt/45);return s+x.mg*a*Math.pow(.5,Math.max(0,dt-45)/hl)},0)}
function wakeMin(){const k=slpKey(),n=(S.sleep||{})[k];return n?(SB+n.b)%1440:(S.slp&&S.slp.wake?toMin(S.slp.wake):7*60)}
function bedMin(){const b=bedEff();let m=b!=null?b:23*60;if(m<12*60)m+=1440;return m}
// latest time a dose can be had and still be down to about 30 mg at bedtime. For a 100 mg coffee that's about 8.7 hours,
// which lines up with the 8.8 hours found by Gardiner and colleagues (2023)
const SLEEPSAFE=30;
function cutoffFor(mg){let c=bedMin()-cafHL()*Math.log2(Math.max(mg,SLEEPSAFE)/SLEEPSAFE);if(lateEater())c-=30;return Math.round(c/5)*5}
function lateEater(){const T=S.mealT||{},r=realToday();let n=0;for(let i=1;i<=7;i++){const v=T[addDays(r,-i)];if(v!=null&&v>=21*60)n++}return n>=3}
const SHOT=63;
function cafPlan(d){d=d||today();const c=CAFP(),kg=kgNow(),lim=cafLim(),wk=wakeMin(),win=[wk+60,wk+90],ts=trainStart(d),P=[];let budget=lim-cafLog(d).reduce((a,x)=>a+x.mg,0);
 const add=(o)=>{const cut=cutoffFor(o.mg);if(o.t>cut){if(o.flex){const mg=Math.max(0,Math.floor(SLEEPSAFE*Math.pow(2,(bedMin()-o.t)/cafHL())/10)*10);if(mg>=40){o.mg=mg;o.why+=` Kept to ${mg} mg so it’s mostly gone by bedtime.`}else{o.skip=1;o.why='Too close to bedtime for caffeine to clear in time. Skip it today, or try a decaf.'}}else{o.skip=1}}
  if(!o.skip){o.mg=Math.min(o.mg,Math.max(0,budget));if(o.mg<40){o.skip=1;o.why='You’ve already had most of today’s caffeine, so skip this one.'}else budget-=o.mg}P.push(o)};
 const firstT=c.first?toMin(c.first):win[0];
 add({k:'first',t:firstT,mg:c.goal==='easy'?SHOT:Math.min(130,Math.round(1.5*kg/10)*10),h:'First coffee',why:c.first?(firstT<win[0]?`You’ve set ${hm12(firstT)}. That’s before the 60 to 90 minute window, which is fine: the evidence for waiting is weak.`:`Your usual time, ${Math.round((firstT-wk)/60*10)/10} hours after you wake.`):`About 60 to 90 minutes after you wake at ${hm12(wk)}. The evidence for waiting is weak, so earlier is fine if you need it.`});
 if(ts!=null&&(c.goal==='train'||c.goal==='both'))add({k:'pre',t:ts-45,mg:Math.min(300,Math.round(3*kg/10)*10),flex:1,h:'Pre-workout',why:`3 mg per kg of body weight, about 45 minutes before your ${TRB[S.trainAt][0].toLowerCase()} session. This is the dose most studies find works.`});
 if(c.goal==='focus'||c.goal==='both'){const t=Math.max(firstT+240,wk+360);if(!P.some(p=>Math.abs(p.t-t)<150&&!p.skip))add({k:'top',t,mg:100,flex:1,h:'Focus top-up',why:'A smaller dose for the early-afternoon dip, timed so it clears before bed.'})}
 return P.sort((a,b)=>a.t-b.t)}
const cafGoalTxt={focus:['Steady focus','Spread out, moderate doses for a clear head all day.'],train:['Big session','Saves your caffeine for a strong pre-workout dose.'],both:['Both','A morning coffee, a pre-workout dose, and nothing late.'],easy:['Go easy','One coffee, early. Best for recovery days or after a bad night.']};

/* ---------- drinks: caffeine, and food values from the milk and extras ---------- */
const MILK={none:['No milk',0,0,0,0],whole:['Whole',63,3.4,3.6,4.7],semi:['Semi-skimmed',46,3.5,1.7,4.8],skim:['Skimmed',35,3.5,.2,5],oat:['Oat',59,1,3,6.6],almond:['Almond',24,.5,1.8,1.6],soy:['Soy',39,3,1.8,2.5],coconut:['Coconut',27,.2,1.7,2.7]};
// shots: default shots; milk: ml by size small/regular/large; mg: fixed caffeine where it isn't shot-based
const DRK={espresso:{n:'Espresso',shots:1,milk:[0,0,0]},americano:{n:'Americano',shots:2,milk:[30,30,30],splash:1},flatwhite:{n:'Flat white',shots:2,milk:[120,150,190]},latte:{n:'Latte',shots:2,milk:[200,280,360]},
 cappuccino:{n:'Cappuccino',shots:2,milk:[150,200,260]},mocha:{n:'Mocha',shots:2,milk:[180,250,330],choc:1},iced:{n:'Iced latte',shots:2,milk:[160,220,290]},
 filter:{n:'Filter coffee',mg:[100,140,180],milk:[30,30,40],splash:1},coldbrew:{n:'Cold brew',mg:[150,200,250],milk:[0,0,0],splash:1},instant:{n:'Instant coffee',mg:[50,60,80],milk:[30,30,40],splash:1},
 tea:{n:'Black tea',mg:[35,45,60],milk:[25,30,35],splash:1},green:{n:'Green tea',mg:[20,30,40],milk:[0,0,0]},matcha:{n:'Matcha latte',mg:[50,70,90],milk:[200,280,360]}};
let DA=null;
function daNew(cat){DA={cat:cat||'coffee',type:'latte',size:1,shots:2,milk:'semi',sugar:0,syrup:0,t:hhmm(nowMin()),name:'',mg:'',kcal:'',ml:250};return DA}
function daCalc(){const a=DA;if(a.cat!=='coffee'&&a.cat!=='tea')return{mg:+a.mg||0,k:+a.kcal||0,p:0,f:0,c:+a.carbs||0,n:a.name||'Caffeine'};
 const D=DRK[a.type],ml=a.milk==='none'?0:D.milk[a.size],M=MILK[a.milk],sz=['Small','Regular','Large'][a.size];
 let mg=D.mg?D.mg[a.size]:SHOT*a.shots,k=M[1]*ml/100,p=M[2]*ml/100,f=M[3]*ml/100,c=M[4]*ml/100;
 if(D.choc){k+=70*(a.size+1)/2;p+=1;f+=2;c+=12*(a.size+1)/2}k+=a.sugar*16+a.syrup*20;c+=a.sugar*4+a.syrup*5;
 const nm=(D.mg||D.milk[2]?sz+' ':'')+(D.shots&&!D.mg&&a.shots!==D.shots?({1:'single',2:'double',3:'triple',4:'quad'}[a.shots]+' ').replace(/^/,''):'')+D.n.toLowerCase();
 const name=(nm.charAt(0).toUpperCase()+nm.slice(1))+(ml?`, ${M[0].toLowerCase()} milk`:'');
 return{mg:Math.round(mg),k:Math.round(k),p:Math.round(p*10)/10,f:Math.round(f*10)/10,c:Math.round(c*10)/10,n:name}}
function daSheet(){const a=DA,v=daCalc(),D=DRK[a.type];const cats=[['coffee','Coffee'],['tea','Tea'],['energy','Energy drink'],['other','Other']];
 let body='';
 if(a.cat==='coffee'||a.cat==='tea'){const types=a.cat==='coffee'?['espresso','americano','flatwhite','latte','cappuccino','mocha','iced','filter','coldbrew','instant']:['tea','green','matcha'];
  body=`<div class="dsel"><p class="sm" style="margin:10px 2px 6px">Drink</p><div class="chips">${types.map(k=>`<button class="chip ${a.type===k?'on':''}" data-a="dat" data-i="${k}">${DRK[k].n}</button>`).join('')}</div>
  ${D.milk[2]||D.mg?`<p class="sm" style="margin:4px 2px 6px">Size</p><div class="chips">${['Small','Regular','Large'].map((n,i)=>`<button class="chip ${a.size===i?'on':''}" data-a="das" data-i="${i}">${n}</button>`).join('')}</div>`:''}
  ${D.shots?`<div class="npr" style="border:0;padding:4px 2px"><div><b>Shots</b><small>${SHOT} mg each</small></div><div class="dstep"><button data-a="dash" data-i="-1" aria-label="One less shot">−</button><b>${a.shots}</b><button data-a="dash" data-i="1" aria-label="One more shot">+</button></div></div>`:''}
  ${D.milk[2]?`<p class="sm" style="margin:4px 2px 6px">Milk</p><div class="chips">${Object.entries(MILK).filter(([k])=>k!=='none'||D.splash||a.type==='espresso').map(([k,m])=>`<button class="chip ${a.milk===k?'on':''}" data-a="dam" data-i="${k}">${m[0]}</button>`).join('')}</div>`:''}
  <div class="npr" style="border:0;padding:4px 2px"><div><b>Sugar</b><small>Teaspoons</small></div><div class="dstep"><button data-a="dasu" data-i="-1" aria-label="Less sugar">−</button><b>${a.sugar}</b><button data-a="dasu" data-i="1" aria-label="More sugar">+</button></div></div>
  ${a.cat==='coffee'?`<div class="npr" style="border:0;padding:4px 2px"><div><b>Syrup</b><small>Pumps</small></div><div class="dstep"><button data-a="dasy" data-i="-1" aria-label="Less syrup">−</button><b>${a.syrup}</b><button data-a="dasy" data-i="1" aria-label="More syrup">+</button></div></div>`:''}</div>`}
 else if(a.cat==='energy')body=`<button class="btn" data-a="bcgo" data-i="caf" style="width:100%;margin:10px 0">${ico('<path d="M4 6v12M7 6v12M10.5 6v12M14 6v12M16.5 6v12M20 6v12"/>')} Scan the can</button>
  <div class="chips">${[['Can (250 ml)',80,110],['Big can (500 ml)',160,220],['Sugar-free can (500 ml)',160,10]].map(([n,mg,k])=>`<button class="chip" data-a="dapre" data-n="${n}" data-mg="${mg}" data-k="${k}">${n}</button>`).join('')}</div>
  <input placeholder="Name, like Monster Ultra" data-da="name" value="${esc(a.name)}"><div class="row"><label>Caffeine (mg)<input type="number" data-da="mg" value="${esc(a.mg)}"></label><label>Calories<input type="number" data-da="kcal" value="${esc(a.kcal)}"></label></div>`;
 else body=`<div class="chips" style="margin-top:10px">${[['Pre-workout scoop',200,5],['Caffeine tablet',200,0],['Half tablet',100,0],['Cola (330 ml)',32,139],['Diet cola (330 ml)',42,1],['Dark chocolate (25 g)',20,150]].map(([n,mg,k])=>`<button class="chip" data-a="dapre" data-n="${n}" data-mg="${mg}" data-k="${k}">${n}</button>`).join('')}</div>
  <input placeholder="What was it?" data-da="name" value="${esc(a.name)}"><div class="row"><label>Caffeine (mg)<input type="number" data-da="mg" value="${esc(a.mg)}"></label><label>Calories<input type="number" data-da="kcal" value="${esc(a.kcal)}"></label></div>`;
 sheet(`<h2>Add caffeine</h2><div class="chips">${cats.map(([k,n])=>`<button class="chip ${a.cat===k?'on':''}" data-a="dac" data-i="${k}">${n}</button>`).join('')}</div>${body}
 <label class="sm" style="display:block;margin-top:8px">Time<input type="time" data-da="t" value="${a.t}"></label>
 <div class="dsum"><div><b data-dv="mg">${v.mg} mg</b><br><span>caffeine</span></div><div style="text-align:right"><b data-dv="k">${v.k} kcal</b><br><span data-dv="m">${v.p}g protein · ${v.f}g fat · ${v.c}g carbs</span></div></div>
 <p class="sm" style="margin:0 2px 10px">${v.k>=5?'Also added to today’s food, so your macros stay right.':'No calories worth counting, so nothing is added to your food.'}</p>
 <button class="btn big on" data-a="daadd">Add</button><button class="btn big" data-a="shx">Cancel</button>`)}
function daRefresh(){const c=$('#sheet .mwc');if(!c)return daSheet();const t=document.createElement('div'),_s=sheet;sheet=h=>{t.innerHTML=h};try{daSheet()}finally{sheet=_s}const y=c.scrollTop;c.innerHTML=t.innerHTML;c.scrollTop=y}
function cafAdd(x){S.cafl=S.cafl||{};const d=today();(S.cafl[d]=S.cafl[d]||[]).push({t:x.t,mg:x.mg,n:x.n,k:x.k||0});
 if((x.k||0)>=5){S.meals=S.meals||{};(S.meals[d]=S.meals[d]||[]).push({n:x.n,k:x.k,p:x.p||0,f:x.f||0,c:x.c||0,caf:1});addTot({k:x.k,p:x.p||0,f:x.f||0,c:x.c||0},1)}
 save();render();if(FS==='caf')fsr();try{evalDay()}catch(_){}const tot=cafLog(d).reduce((a,y)=>a+y.mg,0),lim=cafLim();
 toast(tot>lim?`${x.n} added. That’s ${tot} mg today, over your ${lim} mg guide.`:`${x.n} added. ${tot} of ${lim} mg today.`)}

/* ---------- the caffeine page ---------- */
function cafChart(){const d=today(),L=cafLog(d),wk=wakeMin(),bed=bedMin(),P=cafPlan(d).filter(p=>!p.skip),t0=Math.min(wk,...L.map(x=>x.t)),t1=Math.max(bed,t0+600),W=320,H=110,lim=cafLim();
 const now=today()===realToday()?nowMin():null,planned=L.concat(P.filter(p=>now==null||p.t>now).map(p=>({t:p.t,mg:p.mg})));
 const ys=[];let mx=0;for(let t=t0;t<=t1;t+=10){const a=inBody(L,t),b=inBody(planned,t);ys.push([t,a,b]);mx=Math.max(mx,a,b)}mx=Math.max(mx,SLEEPSAFE*3,120);
 const X=t=>(t-t0)/(t1-t0)*W,Y=v=>H-6-v/mx*(H-16),pth=k=>ys.map((r,i)=>(i?'L':'M')+X(r[0]).toFixed(1)+' '+Y(r[k]).toFixed(1)).join(' ');
 const tick=[];for(let t=Math.ceil(t0/180)*180;t<=t1;t+=180)tick.push(t);
 return`<svg class="cchart" viewBox="0 -4 ${W} ${H+22}" role="img" aria-label="Caffeine in your body through the day">
 <rect x="0" y="${Y(SLEEPSAFE)}" width="${W}" height="${H-6-Y(SLEEPSAFE)}" fill="rgba(140,170,255,.10)"/>
 <path d="${pth(2)} L${W} ${H-6} L0 ${H-6}Z" fill="rgba(255,200,120,.10)"/><path d="${pth(2)}" fill="none" stroke="rgba(255,210,150,.55)" stroke-width="2" stroke-dasharray="4 4"/>
 <path d="${pth(1)}" fill="none" stroke="#ffcf8a" stroke-width="2.6" stroke-linejoin="round"/>
 <line x1="${X(bed)}" x2="${X(bed)}" y1="0" y2="${H-6}" stroke="rgba(199,214,255,.7)" stroke-width="1.5"/><text x="${X(bed)-4}" y="10" text-anchor="end" font-size="10" fill="rgba(199,214,255,.9)">Bed ${hm12(bed)}</text>
 ${now!=null&&now>t0&&now<t1?`<circle cx="${X(now)}" cy="${Y(inBody(L,now))}" r="4" fill="#fff"/>`:''}
 <text x="4" y="${Y(SLEEPSAFE)-4}" font-size="9.5" fill="rgba(199,214,255,.75)">Sleep-friendly level</text>
 ${tick.map(t=>`<text x="${X(t)}" y="${H+12}" text-anchor="middle" font-size="10" fill="rgba(255,255,255,.55)">${hm12(t)}</text>`).join('')}</svg>`}
function cafInsights(){const o=[],k=slpKey(),n=(S.sleep||{})[k],d=today(),L=cafLog(d),tot=L.reduce((a,x)=>a+x.mg,0),lim=cafLim(),c=CAFP();
 if(n&&n.b-n.a<6*60)o.push('Short night. Caffeine does help after poor sleep, so a coffee soon after waking is fine today. Keep to the cutoff so tonight is better.');
 if(lateEater())o.push('You’ve been eating late most nights. Late meals and late caffeine both push sleep back, so your cutoff is 30 minutes earlier.');
 if(tot>lim)o.push(`You’re at ${tot} mg, over your ${lim} mg guide. Side effects like jitters and a racing heart rise with dose, without extra benefit.`);
 const late=L.filter(x=>x.t>cutoffFor(x.mg));if(late.length)o.push(`${late[0].n} was after your cutoff, so expect a little more caffeine in you at bedtime.`);
 const P=cafPlan(d),pre=P.find(p=>p.k==='pre');if(pre&&pre.skip)o.push('Evening session: it’s too late for a full pre-workout dose to clear before bed. A decaf, or a small dose earlier, is the trade-off.');
 if(!S.trainAt&&(c.goal==='train'||c.goal==='both'))o.push('Tell Swell when you usually train, below, so it can time your pre-workout dose.');
 return o}
function cafV(){const c=CAFP(),d=today(),L=cafLog(d),tot=L.reduce((a,x)=>a+x.mg,0),lim=cafLim(),now=d===realToday()?nowMin():null,inb=now!=null?Math.round(inBody(L,now)):null,P=cafPlan(d),P2=npGet(),cut=cutoffFor(100),ins=cafInsights(),kg=kgNow();
 const done=p=>p.done;
 return`<h1>Caffeine</h1><p class="sub2">${d===realToday()?'Today':esc(dLbl(d))}</p>
 <div class="card"><div class="cafw" style="height:auto">${cupSVG(tot/lim,'f',74)}<div class="ct"><b>${tot} <span>of ${lim} mg</span></b><span>${inb!=null?`About ${inb} mg in your system now`:`${L.length} drink${L.length===1?'':'s'}`}</span><span>Last caffeine by ${hm12f(cut)}</span></div></div>
 <div class="row2" style="margin-top:14px"><button class="btn on" data-a="dago" data-i="coffee">+ Coffee</button><button class="btn" data-a="dago" data-i="energy">+ Energy drink</button></div><button class="glink" data-a="dago" data-i="other" style="margin-top:6px">Tea, pre-workout or something else</button></div>
 <div class="card"><h2>Your plan for today</h2><div class="cpl">${P.map(p=>`<div class="r ${done(p)?'done':''}"><span class="tm">${p.skip&&!p.done?'Skip':hm12(p.t)}</span><div><b>${p.h}${p.skip?'':` · ${p.mg} mg`}</b><small>${p.why}</small></div></div>`).join('')}
 <div class="r cut"><span class="tm">${hm12(cut)}</span><div><b>Last caffeine</b><small>After this, a coffee is still in you at bedtime (${hm12(bedMin())}). Caffeine halves about every ${Math.round(cafHL()/6)/10} hours.</small></div></div></div>
 ${cafChart()}<p class="sm" style="margin:6px 0 0">Solid line: what you’ve had. Dashed: your plan for the rest of the day.</p></div>
 ${ins.length?`<div class="card"><h2>Swell noticed</h2>${ins.map(t=>`<div class="cins"><i></i><span>${esc(t)}</span></div>`).join('')}</div>`:''}
 <div class="card fset"><h2>What’s caffeine for today?</h2><div class="chips">${Object.entries(cafGoalTxt).map(([k,[n]])=>`<button class="chip ${c.goal===k?'on':''}" data-a="cgoal" data-i="${k}">${n}</button>`).join('')}</div><p class="sm" style="margin:0">${cafGoalTxt[c.goal][1]} There’s no single best setting: more caffeine buys alertness and costs sleep, so pick what today needs.</p></div>
 <div class="card fset"><h2>Your day</h2>
 <p class="sm" style="margin:0">When do you usually train?</p><div class="chips">${[['morning','Morning'],['afternoon','Afternoon'],['evening','Evening'],['varies','It varies']].map(([k,n])=>`<button class="chip ${S.trainAt===k?'on':''}" data-a="trat" data-i="${k}">${n}</button>`).join('')}</div>
 <p class="sm" style="margin:4px 0 0">When can you have your first coffee?</p><div class="chips"><button class="chip ${c.first?'':'on'}" data-a="cfirst" data-i="auto">Best window for me</button><button class="chip ${c.first?'on':''}" data-a="cfirst" data-i="set">At a set time</button></div>
 ${c.first?`<input type="time" data-k="cft" data-cft="1" value="${c.first}">`:''}
 <p class="sm" style="margin:4px 0 0">How does caffeine affect you?</p><div class="chips">${[['sensitive','Hits me hard'],['normal','Normal'],['tolerant','I barely notice it']].map(([k,n])=>`<button class="chip ${c.sens===k?'on':''}" data-a="csens" data-i="${k}">${n}</button>`).join('')}</div>
 <label class="sm">Daily guide (mg)<input type="number" data-k="clim" data-clim="1" value="${c.lim||''}" placeholder="${lim} (worked out for ${Math.round(kg)} kg)"></label></div>
 <div class="card fset"><div class="npr"><div><b>Reminders</b><small>Off unless you turn them on. When your first-coffee window opens, your pre-workout dose, and a last call before your cutoff.</small></div><button class="tg ${P2.caf?'on':''}" data-a="crem" role="switch" aria-checked="${!!P2.caf}" aria-label="Caffeine reminders"></button></div></div>
 ${L.length?`<div class="card clog"><h2>Today’s drinks</h2>${L.map((x,i)=>`<div class="sprow"><span class="spn" style="pointer-events:none"><b>${esc(x.n)}</b><small>${hm12(x.t)} · ${x.mg} mg${x.k>=5?` · ${x.k} kcal`:''}</small></span><button class="x" data-a="cdel" data-i="${i}" aria-label="Remove ${esc(x.n)}">×</button></div>`).join('')}</div>`:''}
 <details class="card csc"><summary>The science, in plain English</summary><ul class="csci" style="margin-top:12px">
 <li><b>How much:</b> up to 400 mg a day is considered safe for most healthy adults (about 5.7 mg per kg), and up to 200 mg at once. Pregnancy: 200 mg a day. Under 18s: much less.</li>
 <li><b>For training:</b> 3 to 6 mg per kg about an hour before exercise reliably helps strength and endurance. Doses around 9 mg per kg add side effects, not performance.</li>
 <li><b>For sleep:</b> a 2023 review of 24 studies found caffeine cuts about 45 minutes of sleep. To avoid that, have a coffee at least 8.8 hours before bed, and a typical pre-workout at least 13.2 hours before.</li>
 <li><b>Waiting 90 minutes after waking:</b> a popular idea, but it has never been properly tested, and a 2024 sports nutrition review found no real basis for it. If waiting suits you, great. If you need coffee earlier, have it.</li>
 <li><b>Everyone is different:</b> genes like CYP1A2 change how fast you clear caffeine, which is why Swell asks how it affects you.</li>
 <li><b>The bottom line:</b> as the International Society of Sports Nutrition puts it, you can’t out-caffeinate poor sleep.</li></ul></details>`}
// the cup: fills with coffee as you get closer to your daily guide
function cupSVG(f,id,size){f=Math.max(0,Math.min(1,f||0));const lv=78-f*48,s=size||60;
 return`<svg viewBox="0 0 80 90" width="${s}" height="${s*90/80}" aria-hidden="true"><defs><clipPath id="cc${id}"><path d="M10 26h48v34a16 16 0 0 1-16 16H26a16 16 0 0 1-16-16z"/></clipPath><linearGradient id="cg${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c98a55"/><stop offset="1" stop-color="#6b3b1f"/></linearGradient></defs>
 <g clip-path="url(#cc${id})"><rect x="0" y="0" width="80" height="90" fill="rgba(255,255,255,.08)"/><rect x="0" y="${lv}" width="80" height="90" fill="url(#cg${id})"/><rect x="0" y="${lv}" width="80" height="3" fill="#e8c39e" opacity=".8"/></g>
 <path d="M10 26h48v34a16 16 0 0 1-16 16H26a16 16 0 0 1-16-16z" fill="none" stroke="rgba(255,255,255,.6)" stroke-width="3"/><path d="M58 34h5a10 10 0 0 1 0 20h-5" fill="none" stroke="rgba(255,255,255,.6)" stroke-width="3"/>
 ${f>0?'<path d="M26 8c0 5 5 5 5 10M38 6c0 5 5 5 5 10" fill="none" stroke="rgba(255,255,255,.4)" stroke-width="3" stroke-linecap="round"/>':''}</svg>`}
{const _nw=newW;newW=function(l){if(l.id!=='caf')return _nw.apply(this,arguments);const d=today(),L=cafLog(d),tot=L.reduce((a,x)=>a+x.mg,0),lim=cafLim(),cut=cutoffFor(100);
 if(l.w===1&&l.h===1)return`${wlab('cup','Caffeine')}<div class="wm"><b>${tot} mg</b><span>Last by ${hm12(cut)}</span></div><span class="wbt">${cupSVG(tot/lim,'w1',30)}</span>`;
 if(l.h===1)return`<div class="cafw">${cupSVG(tot/lim,'w',46)}<div class="ct">${wlab('cup','Caffeine')}<b>${tot} <span>of ${lim} mg</span></b><span>Last caffeine by ${hm12(cut)}</span></div><button class="btn on" data-a="dago" data-i="coffee">+ Coffee</button></div>`;
 const P=cafPlan(d).filter(p=>!p.skip&&(d!==realToday()||p.t>nowMin()))[0];
 return`<div class="w22">${wlab('cup','Caffeine')}${cupSVG(tot/lim,'w2',62)}<b style="font-size:24px;font-variant-numeric:tabular-nums">${tot} <span style="font-size:14px;color:var(--dim)">of ${lim} mg</span></b><span class="sm" style="margin:0">${P?`Next: ${P.h.toLowerCase()} at ${hm12(P.t)}`:`Last caffeine by ${hm12(cut)}`}</span><button class="btn on" data-a="dago" data-i="coffee">+ Coffee</button></div>`}}

/* ---------- caffeine actions ---------- */
window.addEventListener('click',e=>{const el=e.target.closest('[data-a]');if(!el)return;const a=el.dataset.a,i=el.dataset.i;const H={
 dago:()=>{daNew(i);daSheet()},
 dac:()=>{const reg=CAFP().reg;DA.cat=i;DA.size=0;if(i==='tea'){Object.assign(DA,reg&&reg.cat==='tea'?reg:{type:'tea',milk:'semi'})}if(i==='coffee'){Object.assign(DA,reg&&reg.cat==='coffee'?reg:{type:'flatwhite',shots:2,milk:'whole'})}daRefresh()},
 dash:()=>{DA.shots=Math.max(1,Math.min(4,DA.shots+ +i));daRefresh()},dam:()=>{DA.milk=i;daRefresh()},
 dasu:()=>{DA.sugar=Math.max(0,Math.min(4,DA.sugar+ +i));daRefresh()},dasy:()=>{DA.syrup=Math.max(0,Math.min(4,DA.syrup+ +i));daRefresh()},
 dapre:()=>{DA.name=el.dataset.n;DA.mg=el.dataset.mg;DA.kcal=el.dataset.k;daRefresh()},
 cdel:()=>cafRemove(+i),
 cgoal:()=>{CAFP().goal=i;save();fsr();render();try{remSync(true)}catch(_){}},
 csens:()=>{CAFP().sens=i;save();fsr();render()},
 cfirst:()=>{CAFP().first=i==='set'?(CAFP().first||hhmm(wakeMin()+60)):null;save();fsr();try{remSync(true)}catch(_){}},
 crem:()=>{const P=npGet();P.caf=!P.caf;save();fsr();if(P.caf&&pushState()!=='on')setTimeout(pushNeed,60);try{remSync(true)}catch(_){}},
 trat:()=>{S.trainAt=i;if(i==='varies')S.trainT=null;save();if($('#sheet'))trainSheet();if(FS)fsr();render();try{remSync(true)}catch(_){}},
 trsheet:()=>trainSheet()};
 if(H[a]){e.stopImmediatePropagation();e.preventDefault();H[a]()}},true);
document.addEventListener('input',e=>{const el=e.target;if(!el.dataset)return;if(el.dataset.da&&DA){DA[el.dataset.da]=el.value;const v=daCalc(),q=k=>$(`#sheet [data-dv=${k}]`);if(q('mg'))q('mg').textContent=v.mg+' mg';if(q('k'))q('k').textContent=v.k+' kcal'}});
document.addEventListener('change',e=>{const el=e.target;if(!el.dataset)return;
 if(el.dataset.cft){CAFP().first=el.value||null;save();fsr();try{remSync(true)}catch(_){}}
 if(el.dataset.clim){const v=Math.round(+el.value);CAFP().lim=v>0?Math.min(1000,v):0;save();fsr();render()}
 if(el.dataset.trt){S.trainT=el.value||null;save();render();try{remSync(true)}catch(_){}}});
// barcode for energy drinks: read the caffeine from Open Food Facts when it's there
{const _bp=bcProd;bcProd=function(j){const p=_bp.apply(this,arguments),n=(j.product||{}).nutriments||{};let c=n.caffeine_100g??n['caffeine_100ml'];if(c!=null&&c!==''){c=+c;if(c<1)c*=1000;p.caf100=Math.round(c*10)/10}return p}}
{const _bd=bcDone;bcDone=function(p){const mode=BC&&BC.mode;if(mode!=='caf')return _bd.apply(this,arguments);bcClose();
 const ml=p.sg||(p.ss&&/500/.test(p.ss)?500:250);DA=DA||daNew('energy');DA.cat='energy';DA.name=[p.b,p.n].filter(Boolean).join(' ').slice(0,40);DA.mg=p.caf100!=null?String(Math.round(p.caf100*ml/100)):'';DA.kcal=p.k100!=null?String(Math.round(p.k100*ml/100)):'';DA.carbs=p.c100!=null?Math.round(p.c100*ml/10)/10:0;
 daSheet();toast(p.caf100!=null?`Found it. ${DA.mg} mg in a ${ml} ml can.`:'Found it, but it doesn’t list caffeine. Most cans say it on the side.')}}
{const _bl=bcLook;bcLook=function(code){if(BC&&BC.mode==='caf'){const h=(S.bc||{})[String(code).replace(/\D/g,'')];if(h&&h.n){BC.code=String(code).replace(/\D/g,'');return bcDone(h)}}return _bl.apply(this,arguments)}}
window.addEventListener('click',e=>{const el=e.target.closest('[data-a=bcgo][data-i=caf]');if(!el)return;e.stopImmediatePropagation();e.preventDefault();bcOpen('caf')},true);

/* ---------- bedtime that eases you in ---------- */
// if you aim for 10pm but keep falling asleep at midnight, the reminder starts near where you actually are and moves 15 minutes
// earlier each week you manage it, until it reaches your goal
function slpAvgBed(){const k=slpKey(),a=[];for(let i=0;i<7;i++){const n=(S.sleep||{})[addDays(k,-i)];if(n)a.push(SB+n.a)}return a.length>=4?Math.round(a.reduce((x,y)=>x+y,0)/a.length):null}
function bedEff(){const sl=SLP();if(!sl.bed){const av=slpAvgBed();return av!=null?av%1440:null}let goal=toMin(sl.bed);if(goal<12*60)goal+=1440;if(sl.ease===false)return goal%1440;
 const av=slpAvgBed();const wk=realToday().slice(0,10),st=sl.step;
 if(av==null||av<=goal+20){sl.step=null;return goal%1440}
 // move the step at most once a week, and only earlier once they're managing the current one
 if(st==null||!sl.stepAt||addDays(sl.stepAt,7)<=wk){const nx=st==null?Math.max(goal,Math.round((av-15)/5)*5):(av<=st+15?Math.max(goal,st-15):st);sl.step=nx;sl.stepAt=wk;save()}
 return sl.step%1440}
{const _sv=sleepV;sleepV=function(){let h=_sv.apply(this,arguments);const sl=SLP();if(!sl.bed||BDE)return h;const eff=bedEff(),goal=toMin(sl.bed);
 const note=eff!==goal%1440&&sl.ease!==false?`<div class="adp"><b>Easing you in</b><span>You’ve been going to sleep around ${hm12f(slpAvgBed()%1440)}. Rather than jump straight to ${hm12f(goal)}, Swell nudges you to ${hm12f(eff)} this week, and moves 15 minutes earlier each week you manage it.</span><button class="glink" data-a="sease" style="align-self:flex-start">Use my goal straight away</button></div>`:sl.ease===false?`<div class="adp"><span>Reminders use your goal of ${hm12f(goal)} every night.</span><button class="glink" data-a="sease" style="align-self:flex-start">Ease me in gradually instead</button></div>`:'';
 if(note&&eff!==goal%1440&&sl.ease!==false&&sl.lead!=null){const was=sl.lead?`, at ${hm12f(goal-sl.lead)}`:'';h=h.replace(was?`before${was}</small>`:'Reminder at bedtime</small>',sl.lead?`before, at ${hm12f(eff-sl.lead)} this week</small>`:`Reminder at ${hm12f(eff)} this week</small>`)}
 return h.replace('<button class="glink" data-a="bdset">Change time</button>','<button class="glink" data-a="bdset">Change time</button>'+note)}}
window.addEventListener('click',e=>{if(!e.target.closest('[data-a=sease]'))return;e.stopImmediatePropagation();const sl=SLP();sl.ease=sl.ease===false;sl.step=null;sl.stepAt=null;save();fsr();try{remSync(true)}catch(_){}},true);

/* ---------- reminders that fit how you use Swell ---------- */
// remember roughly when you open Swell and when you log food, so reminders can move to those times
function useTick(){if(!S.user)return;const d=realToday(),h=new Date().getHours();S.useD=S.useD||{};const k=d+'|'+h;if(S.useD[k])return;S.useD[k]=1;
 const ks=Object.keys(S.useD);if(ks.length>400)ks.sort().slice(0,ks.length-400).forEach(x=>delete S.useD[x]);save()}
useTick();document.addEventListener('visibilitychange',()=>{if(!document.hidden)useTick()});setInterval(useTick,20*60e3);
{let last=null;const _r=render;render=function(){_r.apply(this,arguments);try{const d=realToday(),n=((S.meals||{})[d]||[]).filter(m=>!m.caf).length;if(last!=null&&n>last&&today()===d){S.mealT=S.mealT||{};S.mealT[d]=nowMin();S.logH=S.logH||[];S.logH.push(new Date().getHours());if(S.logH.length>120)S.logH=S.logH.slice(-120);save()}last=n}catch(_){}}}
function usage(){const L=S.logH||[],eve=L.filter(h=>h>=17),cnt={};eve.forEach(h=>cnt[h]=(cnt[h]||0)+1);const top=Object.entries(cnt).sort((a,b)=>b[1]-a[1])[0];
 const days=new Set(Object.keys(S.useD||{}).map(k=>k.split('|')[0])).size,mid=Object.keys(S.useD||{}).filter(k=>{const h=+k.split('|')[1];return h>=11&&h<17}).length;
 return{n:L.length,days,batch:L.length>=10&&eve.length/L.length>=.7,logHour:top&&top[1]>=4?+top[0]:null,midday:days?mid/days:0}}
{const _rp=remPlan;remPlan=function(){let L=_rp.apply(this,arguments);const P=npGet(),t=realToday(),now=Date.now(),u=usage(),on=S.adapt!==false;
 // the bedtime reminder follows the eased-in time
 L=L.map(x=>{if(x.t!=='bed')return x;const m=(bedEff()??toMin(SLP().bed))-SLP().lead,d=x.k.split('|')[1],dd=(((m%1440)+1440)%1440)<12*60?addDays(d,1):d;return{...x,k:'bed|'+d+'|'+m,at:at(dd,hhmm(m)),p:{n:hm12f(bedEff()??toMin(SLP().bed))}}});
 // only on days with a workout (rest days used to slip through)
 L=L.filter(x=>x.t!=='workout'||(S.sch||{})[x.k.split('|')[1]]!=null);
 // workout reminders arrive before your usual training time, not at a fixed 8am
 if(S.trainAt&&S.trainAt!=='varies')L=L.map(x=>{if(x.t!=='workout')return x;const d=x.k.split('|')[1],st=trainStart(d)??TRB[S.trainAt][1],m=S.trainAt==='morning'?Math.max(6*60+30,st-30):st-90;return{...x,at:at(d,hhmm(m))}});
 if(on&&u.batch){// they log meals in one go in the evening: one nudge then, instead of one per meal
  const days=new Set();L=L.filter(x=>{if(x.t==='meal'&&x.at.getHours()<17){days.add(x.k.split('|')[1]);return false}return true});
  days.forEach(d=>L.push({k:'mealb|'+d,t:'mealb',at:at(d,hhmm((u.logHour??20)*60))}))}
 if(on&&u.logHour!=null)L=L.map(x=>x.t==='log'?{...x,at:at(x.k.split('|')[1],hhmm(Math.max(u.logHour,18)*60+30))}:x);
 if(P.caf){for(let i=0;i<2;i++){const d=addDays(t,i);cafPlan(d).filter(p=>!p.skip&&!p.done).forEach(p=>L.push({k:'caf|'+d+'|'+p.k+'|'+p.t,t:p.k==='pre'?'cafp':'cafw',at:at(d,hhmm(p.t)),p:{n:p.mg+' mg'}}));const c=cutoffFor(100);L.push({k:'cafl|'+d+'|'+c,t:'cafl',at:at(d,hhmm(c-30)),p:{n:hm12(c)}})}}
 return L.filter(x=>x.at.getTime()>now+60e3).sort((a,b)=>a.at-b.at).slice(0,40)}}
{const _rs=remSig;remSig=function(){return _rs.apply(this,arguments)+JSON.stringify([S.cafp||0,S.trainAt||'',S.trainT||'',(S.slp||{}).step,(S.slp||{}).ease,S.adapt,usage().batch,usage().logHour,(cafLog(realToday())||[]).length])}}
NT.push(['caf','Caffeine','Your first-coffee window, pre-workout dose and a last call, if you use the Caffeine widget.',false]);
{const _ns=notifSheet;notifSheet=function(){{const w=NT.find(x=>x[0]==='workout');if(w)w[2]=S.trainAt&&S.trainAt!=='varies'?`Before your usual ${TRB[S.trainAt][0].toLowerCase()} session, on days with a planned workout.`:'The morning of a planned workout, at 8am.'}const all=NT.slice();if(!S.lay||!S.lay.some(l=>l.id==='caf')){const k=NT.findIndex(x=>x[0]==='caf');if(k>=0&&!npGet().caf)NT.splice(k,1)}
 try{_ns.apply(this,arguments)}finally{NT.splice(0,NT.length,...all)}const u=usage(),c=$('#sheet .npl');if(!c)return;
 const lines=[];if(u.batch)lines.push(`You log most meals in the evening, so Swell sends one reminder at ${hm12((u.logHour??20)*60)} instead of one per meal.`);if(u.logHour!=null)lines.push(`Your “Log your day” reminder moves to ${hm12(Math.max(u.logHour,18)*60+30)}, just after you usually check in.`);
 if(S.slp&&S.slp.step!=null&&S.slp.ease!==false)lines.push(`Your bedtime reminder is easing you towards ${hm12f(toMin(S.slp.bed))}, starting at ${hm12f(S.slp.step%1440)}.`);
 c.insertAdjacentHTML('beforebegin',`<div class="adp" style="margin:0 0 6px"><div class="npr" style="border:0;padding:0"><div><b>Fit reminders to my day</b><small>${S.adapt===false?'Off. Reminders stay exactly as set.':lines.length?lines.join(' '):'Swell is learning when you use it. After a week or so, reminders shift to match.'}</small></div><button class="tg ${S.adapt!==false?'on':''}" data-a="adapt" role="switch" aria-checked="${S.adapt!==false}" aria-label="Fit reminders to my day"></button></div></div>`)}}
window.addEventListener('click',e=>{if(!e.target.closest('[data-a=adapt]'))return;e.stopImmediatePropagation();S.adapt=S.adapt===false?true:false;save();notifSheet();try{remSync(true)}catch(_){}},true);

/* ---------- tips and what's new ---------- */
const coffeeMeals=()=>Object.values(S.meals||{}).reduce((a,l)=>a+(l||[]).filter(m=>!m.caf&&/coffee|latte|espresso|flat white|cappuccino|americano|mocha|monster|red bull|energy/i.test(m.n||'')).length,0);
TIPS.push({id:'u-caf',t:'home',q:'.grid',w:2,u:1,ok:()=>coffeeMeals()>=3&&!(S.lay||[]).some(l=>l.id==='caf'),h:'Logging coffees?',p:'Add the Caffeine widget: hold any widget, tap + Caffeine. It counts the caffeine, adds the milk to your food, and plans your day around your sleep.'},
 {id:'u-train',t:'plan',q:'[data-a=newp]',w:1,u:1,ok:()=>!S.trainAt&&Object.keys(S.fd||{}).length>=3,h:'When do you train?',p:'Set it in Settings, then When you train. Workout reminders and caffeine timing follow it.'});
TIPS.sort((a,b)=>(b.w||2)-(a.w||2));
{const R=RELEASES.find(r=>r.v==='2026.11.23');if(R){R.items.push(
 {i:'<path d="M5 9h11v6a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4z"/><path d="M16 11h1.5a2.5 2.5 0 0 1 0 5H16"/>',h:'Caffeine, if you want it',p:'An optional widget: log coffees by type, shots and milk, with sizes the way cafés serve them, and the milk counts towards your food. Save your usual as My regular, or just have the same drink twice in a row and Swell learns it, and it’s one tap. Change it any time on the Caffeine page. Swell plans your caffeine around when you wake, train and sleep. Hold a widget and tap + Caffeine to add it.'},
 {i:'<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/>',h:'A bedtime that meets you halfway',p:'If you’re falling asleep later than your goal, your bedtime reminder starts near where you are and moves 15 minutes earlier each week.'},
 {i:'<path d="M12 8v4l3 2"/><circle cx="12" cy="12" r="8"/>',h:'Reminders that fit your day',p:'Swell learns when you actually use it. Log your meals in one go in the evening? You get one reminder then, not one per meal. You can turn this off in Notifications.'},
 {i:'<rect x="4" y="4" width="16" height="16" rx="5"/><path d="M9 15c1.2 1 4.8 1 5-1s-5-2-5-4 3.6-2 5-1"/>',h:'A new icon and opening',p:'Swell has a new icon, and a new opening where the name fills with water. To see it, first back up in Settings, then remove Swell from your Home Screen, add it again from Safari, and tap Restore my backup.'})}}

/* preview: show the caffeine widget with a coffee already logged, and an evening training time */
if(PREVIEW&&!S.v50demo){S.v50demo=1;const t=realToday();S.lay=S.lay||[];if(!S.lay.some(l=>l.id==='caf'))S.lay.push({id:'caf',w:2,h:1});S.trainAt=S.trainAt||'evening';
 S.cafl=S.cafl||{};S.cafl[t]=[{t:8*60+40,mg:126,n:'Flat white, oat milk',k:89}];S.meals=S.meals||{};(S.meals[t]=S.meals[t]||[]).push({n:'Flat white, oat milk',k:89,p:1.5,f:4.5,c:9.9,caf:1});save()}
