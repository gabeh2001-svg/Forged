/* ===== src/views/pages.js: the Water, Caffeine, Sleep and Supplements pages, built in one place (2.0 Phase 7) =====
 Each page used to be drawn by its base view (v48, v50), rewritten by 9 wrappers that searched its HTML (v49, v50, v51
 ×2, v55, v56 ×2, v75 ×2, v120), then restyled on screen by fsDress (v112) and v114 after every draw. Now each page's
 HTML is finished before it goes on screen: the base view with those changes folded in, then the same restyling
 applied to a detached copy (pageDress). Only the motion stays after drawing (fsr: the page's entrance and gauge).
 Pinned by tests/golden area pagesx (every block's visible text and buttons, each page empty and in use). */
function waterBase(){const w=WAT(),g=watGoal(),ml=watOn(),auto=!w.goal,wk=isWorkDay(today()),P=npGet(),tdy=today()===realToday();
 const gl=[0,1500,2000,2500,3000];
 return`<h1>Water</h1>${tdy?'':`<p class="sub2">${esc(dLbl(today()))}</p>`}
 <div class="card wtop">${btl('f',120,217)}<div class="wnum">${L1(ml)}<span> of ${L1(g)} L</span></div><p class="sm">${watLeft()}</p>
 <div class="row2"><button class="btn on" data-a="wadd" data-i="${w.glass}">+ Glass</button><button class="btn" data-a="wadd" data-i="${w.btl.ml}">+ ${esc(w.btl.n)}</button></div>
 <div class="chips"><button class="chip" data-a="wadd" data-i="100">+100 ml</button><button class="chip" data-a="wadd" data-i="330">+330 ml</button><button class="chip" data-a="wadd" data-i="500">+500 ml</button>${ml?`<button class="chip" data-a="wadd" data-i="-${w.glass}">Take off a glass</button>`:''}</div></div>
 <div class="card fset"><h2>Your goal</h2><p class="sm" style="margin:0">${auto?`${L1(watBase())} L a day from drinks, based on EFSA guidance, plus 500 ml on workout days.${wk?' Today’s a workout day.':''}`:`${L1(w.goal)} L every day, set by you.`}</p>
 <div class="chips">${gl.map(v=>`<button class="chip ${(w.goal||0)===v?'on':''}" data-a="wgoal" data-i="${v}">${v?L1(v)+' L':'Automatic'}</button>`).join('')}</div></div>
 <div class="card fset"><h2>Your bottle</h2><p class="sm" style="margin:0">The one you carry most, so it’s one tap to add. A glass counts as ${w.glass} ml.</p>
 <div class="inl"><label>Name<input data-k="wbn" data-wb="n" value="${esc(w.btl.n)}" maxlength="20"></label><label>Size (ml)<input data-k="wbm" data-wb="ml" type="number" inputmode="numeric" value="${w.btl.ml}"></label></div></div>
 <div class="card fset"><div class="npr"><div><b>Reminders</b><small>Off unless you turn them on. They stop for the day once you hit your goal.</small></div><button class="tg ${P.water?'on':''}" data-a="wrem" role="switch" aria-checked="${!!P.water}" aria-label="Water reminders"></button></div>
 ${P.water?`<div class="chips">${[1,2,3].map(h=>`<button class="chip ${w.ev===h?'on':''}" data-a="wev" data-i="${h}">${h===1?'Every hour':`Every ${h} hours`}</button>`).join('')}</div><div class="inl"><label>From<input type="time" data-k="wf" data-wt="from" value="${w.from}"></label><label>Until<input type="time" data-k="wu" data-wt="to" value="${w.to}"></label></div>`:''}</div>`}
function suppBase(){const sp=SUP(),d=today(),due=supDue(d),tk=supTaken(d),not=sp.list.filter(x=>!due.includes(x)),P=npGet();
 const row=(x,off)=>`<div class="sprow ${off?'off':''}">${off?'<span class="spck" aria-hidden="true"><i></i></span>':`<button class="spck ${tk.includes(x.id)?'on':''}" data-a="sptk" data-i="${x.id}" role="checkbox" aria-checked="${tk.includes(x.id)}" aria-label="${esc(x.n)} taken"><i>${TICK}</i></button>`}<button class="spn" data-a="sped" data-i="${x.id}"><b>${esc(x.n)}</b><small>${[x.dose,off?daysTxt(x):hm12(toMin(supTime(x)))+(x.t?'':''),].filter(Boolean).map(esc).join(' · ')}</small></button></div>`;
 return`<h1>Supplements</h1><p class="sub2">${due.length?`${today()===realToday()?'Today':esc(dLbl(d))}: ${due.filter(x=>tk.includes(x.id)).length} of ${due.length} taken`:'Keep track of what you take and when.'}</p>
 <div class="card">${due.length?due.map(x=>row(x)).join(''):`<p class="sm" style="margin:0">${sp.list.length?'Nothing due today.':'Nothing added yet. Add what you take, and tick it off each day.'}</p>`}
 ${not.length?`<p class="sm" style="margin:12px 0 0">Not today</p>${not.map(x=>row(x,1)).join('')}`:''}</div>
 <button class="btn big on" data-a="spadd" style="margin:0 0 14px">Add a supplement</button>
 <div class="card fset"><h2>Your usual time</h2><p class="sm" style="margin:0">Everything uses this time unless you give it its own.</p><input type="time" data-k="sut" data-sut="1" value="${sp.t}"></div>
 <div class="card fset"><div class="npr"><div><b>Reminders</b><small>A nudge at each time, only for the ones you haven’t ticked off.</small></div><button class="tg ${P.supp?'on':''}" data-a="sprem" role="switch" aria-checked="${!!P.supp}" aria-label="Supplement reminders"></button></div></div>`}
function sleepBase(){const sl=SLP(),L=slpLast(),v=sbVals(),q=L&&L.n.q,P=npGet(),k=slpKey();
 const wk=[];for(let i=6;i>=0;i--){const d=addDays(k,-i),n=(S.sleep||{})[d];wk.push({d,m:n?n.b-n.a:0})}
 const mx=Math.max(sl.goal+60,...wk.map(x=>x.m)),avg=wk.filter(x=>x.m).reduce((a,x,_,A)=>a+x.m/A.length,0);
 const ticks=[0,240,480,720,960].map(m=>`<span>${hm12(SB+m)}</span>`).join('');
 const bedT=sl.bed?toMin(sl.bed):null;
 const rem=sl.bed&&!BDE?`<div class="npr"><div><b>Bedtime ${hm12f(bedT)}</b><small>${sl.lead?`Reminder ${sl.lead} minutes before, at ${hm12f(bedT-sl.lead)}`:'Reminder at bedtime'}</small></div><button class="tg ${P.bed?'on':''}" data-a="bdtg" role="switch" aria-checked="${!!P.bed}" aria-label="Bedtime reminder"></button></div><button class="glink" data-a="bdset">Change time</button>`
  :BDE?`<h2>Bedtime reminder</h2><div class="inl"><label>Bedtime<input type="time" data-k="bdt" data-bd="t" value="${BDE.t}"></label></div><p class="sm" style="margin:0">Remind me</p><div class="chips">${[0,15,30,60].map(n=>`<button class="chip ${BDE.lead===n?'on':''}" data-a="bdlead" data-i="${n}">${n?n===60?'An hour before':n+' min before':'At bedtime'}</button>`).join('')}</div><div class="row2"><button class="btn on" data-a="bdsave">Save reminder</button><button class="btn" data-a="bdcan">Cancel</button></div>`
  :`<h2>Bedtime reminder</h2><p class="sm" style="margin:0">Get a nudge when it’s time to wind down. Nothing is sent until you set it up.</p><button class="btn" data-a="bdset" style="align-self:flex-start">Set up a reminder</button>`;
 return`<h1>Sleep</h1>
 <div class="card"><div class="slt"><span class="k">${k===realToday()?'Last night':'Night before '+esc(dLbl(k))}</span><b class="dur">${durTxt(v.b-v.a)}</b><span class="tm">${hm12f(SB+v.a)} to ${hm12f(SB+v.b)}</span><span class="gd">${v.has?gdTxt(v.b-v.a):'Not logged yet'}</span></div>
 <div class="sbar2" data-sbar><div class="trk"></div><div class="fil" data-h="m"></div><button class="hnd" data-h="a" aria-label="Bedtime"></button><button class="hnd" data-h="b" aria-label="Wake time"></button></div>
 <div class="sticks">${ticks}</div><p class="slh">${v.has?'Slide the bar to move your night, or drag an end.':'Drag the ends to log last night.'}</p></div>
 ${v.has?`<div class="card fset"><h2>How did you sleep?</h2><div class="qg">${['Rough','Okay','Good','Great'].map((t,i)=>`<button class="chip ${q===i+1?'on':''}" data-a="sq" data-i="${i+1}">${t}</button>`).join('')}</div></div>`:''}
 <div class="card"><div class="row" style="justify-content:space-between;align-items:baseline;margin:0 0 10px"><h2 style="margin:0">This week</h2><span class="sm">${avg?'Average '+durTxt(avg):''}</span></div>
 <div class="swk"><i class="gl" style="bottom:${(sl.goal/mx*96).toFixed(1)}px"></i>${wk.map((x,i)=>`<i class="${i===6?'now':''}" style="height:${(x.m/mx*96).toFixed(1)}px"></i>`).join('')}</div>
 <div class="swl">${wk.map(x=>`<span>${WK7[new Date(x.d+'T12:00').getDay()].slice(0,1)}</span>`).join('')}</div></div>
 <div class="card fset">${rem}</div>
 <div class="card fset"><h2>Your sleep goal</h2><div class="chips">${[420,450,480,510,540].map(m=>`<button class="chip ${sl.goal===m?'on':''}" data-a="sgoal" data-i="${m}">${m%60?Math.floor(m/60)+'½':m/60} hours</button>`).join('')}</div></div>
 <button class="btn big on" data-a="bedgo" style="margin:0">Going to bed</button>`}
function cafBase(){const c=CAFP(),d=today(),L=cafLog(d),tot=L.reduce((a,x)=>a+x.mg,0),lim=cafLim(),now=d===realToday()?nowMin():null,inb=now!=null?Math.round(inBody(L,now)):null,P=cafPlan(d),P2=npGet(),cut=cutoffFor(100),ins=cafInsights(),kg=kgNow();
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
function pageDress(k,w){
 const mv=(from,to,sel)=>{from.querySelectorAll(sel).forEach(e=>{if(e.parentElement===from||from.contains(e))to.appendChild(e)})};
 let hero=null,p=0;
 try{
 if(k==='water'){const old=w.querySelector('.wtop'),g=watGoal(),ml=watOn();p=g?ml/g:0;
  old.insertAdjacentHTML('beforebegin',fhero(k,p,{liq:1,c1:'#7cc4ff',c2:'#2f63d6',arc:'#7cc4ff',mid:Math.round(Math.min(p,9.99)*100)+'%'},`${L1(ml)}<small>of ${L1(g)} L</small>`,esc(watLeft()),ml>g?`${L1(ml-g)} L over your goal`:''));
  hero=old.previousElementSibling;const A=hero.querySelector('.fha');mv(old,A,':scope>.rowm,:scope>.chips');old.remove();
  const vals=wk7(d=>+((S.water||{})[d]||0)+(d===today()?Math.max(0,ml-+((S.water||{})[d]||0)):0)),gs=wk7(d=>watGoal(d)),hit=vals.filter((v,i)=>v>=gs[i]).length,av=vals.reduce((a,b)=>a+b,0)/7;
  hero.insertAdjacentHTML('afterend',fweek('This week',`${hit} of 7 on goal`,vals,g,'#7cc4ff',[[`${L1(av)} L`,'Average a day'],[`${L1(Math.max(...vals))} L`,'Best day'],[`${hit}/7`,'Days on goal']],v=>L1(v)+' L',gs))}
 if(k==='caf'){const old=[...w.querySelectorAll(':scope>.card')].find(c=>c.querySelector('.cafw'));const L=cafLog(today()),tot=L.reduce((a,x)=>a+x.mg,0),lim=cafLim()||400;p=tot/lim;
  const sp=[...old.querySelectorAll('.ct>span')].map(s=>s.textContent);
  old.insertAdjacentHTML('beforebegin',fhero(k,p,{liq:1,c1:'#b07a50',c2:'#4a2814',crema:'#d9b48a',arc:'#d9a874',mid:Math.round(Math.min(p,9.99)*100)+'%'},`${Math.round(tot)}<small>of ${lim} mg</small>`,esc(sp[0]||''),esc(sp[1]||'')));
  hero=old.previousElementSibling;const A=hero.querySelector('.fha');mv(old,A,':scope>.rowm,:scope>.glink');old.remove();
  const vals=wk7(d=>cafLog(d).reduce((a,x)=>a+x.mg,0)),over=vals.filter(v=>v>lim).length,dn=vals.filter(v=>v>0).length,av=dn?vals.reduce((a,b)=>a+b,0)/dn:0;
  const plan=[...w.querySelectorAll(':scope>.card')].find(c=>/Your plan for today/.test(c.textContent));(plan||hero).insertAdjacentHTML('afterend',fweek('This week',`Guide ${lim} mg`,vals,lim,'#d9a874',[[`${Math.round(av)} mg`,'Average on days you had some'],[`${over}`,'Days over your guide'],[`${dn}/7`,'Days with caffeine']],v=>v+' mg'))}
 if(k==='sleep'){const old=[...w.querySelectorAll(':scope>.card')].find(c=>c.querySelector('.slt'));const sl=SLP(),goal=+sl.goal||480,Lt=slpLast(),mins=Lt&&Lt.n.b>Lt.n.a?Lt.n.b-Lt.n.a:0;p=goal?mins/goal:0;
  const dur=old.querySelector('.dur')?.textContent||'',tm=old.querySelector('.tm')?.textContent||'',gd=old.querySelector('.gd')?.textContent||'';
  old.insertAdjacentHTML('beforebegin',fhero(k,p,{liq:0,c1:'#9b9cff',arc:'#9b9cff',mid:Math.round(Math.min(p,9.99)*100)+'%',midS:'OF GOAL'},mins?esc(dur).replace(/(\d+)h\s*(\d+)m/,'$1<small>h</small> $2<small>m</small>'):'<small>Last night</small>',mins?esc(tm):'Not logged yet',mins?esc(gd):''));
  hero=old.previousElementSibling;const A=hero.querySelector('.fha');mv(old,A,':scope>.sbar2,:scope>.sticks,:scope>.slh');old.remove();
  const wkc=[...w.querySelectorAll(':scope>.card')].find(c=>/This week/.test(c.querySelector('h2')?.textContent||''));
  const vals=wk7(d=>{const x=(S.sleep||{})[d];return x&&x.b>x.a?x.b-x.a:0}),dn=vals.filter(v=>v>0),av=dn.length?dn.reduce((a,b)=>a+b,0)/dn.length:0,hm=v=>`${Math.floor(v/60)}h ${String(Math.round(v%60)).padStart(2,'0')}m`;
  const nw=document.createElement('div');nw.innerHTML=fweek('This week',av?`Average ${hm(av)}`:'',vals,goal,'#9b9cff',[[av?hm(av):'—','Average a night'],[`${vals.filter(v=>v>=goal).length}/7`,'Nights on goal'],[dn.length?hm(Math.max(...dn)):'—','Longest']],hm);
  if(wkc)wkc.replaceWith(nw.firstElementChild);else hero.after(nw.firstElementChild)}
 if(k==='supp'){const d=today(),due=supDue(d),tk=supTaken(d),n=due.filter(x=>tk.includes(x.id)).length;p=due.length?n/due.length:0;const nxt=due.find(x=>!tk.includes(x.id));
  const list=[...w.querySelectorAll(':scope>.card')].find(c=>c.querySelector('.sprow'));
  (list||w.querySelector('h1')).insertAdjacentHTML(list?'beforebegin':'afterend',fhero(k,p,{liq:0,c1:'var(--ac)',arc:'var(--ac)',mid:due.length?`${n}/${due.length}`:'0'},due.length?`${n}<small>of ${due.length} taken</small>`:'Nothing due',due.length?(n===due.length?'All done for today.':nxt?`Next: ${esc(nxt.n)}${supTime(nxt)?' at '+esc(hm12(toMin(supTime(nxt)))):''}`:''):'Add what you take and Swell keeps track.',''));
  hero=(list||w.querySelector('h1')).nextElementSibling===null?null:(list?list.previousElementSibling:w.querySelector('h1').nextElementSibling);
  const ab=w.querySelector(':scope>[data-a=spadd]');if(ab&&list){ab.classList.remove('big');ab.style.margin='12px 0 0';ab.classList.add('spadd2');list.appendChild(ab)}
  const vals=wk7(dd=>{const du=supDue(dd).length;return du?((S.supl||{})[dd]||[]).filter(id=>supDue(dd).some(x=>x.id===id)).length/du*100:0}),full=vals.filter(v=>v>=100).length;let sk=0;for(let i=6;i>=0;i--){if(vals[i]>=100)sk++;else if(i<6)break}
  const sub=w.querySelector(':scope>.sub2');sub&&sub.remove();
  const anchor=list||hero;anchor&&anchor.insertAdjacentHTML('afterend',fweek('This week',`${full} of 7 complete`,vals,100,'var(--ac)',[[`${Math.round(vals.reduce((a,b)=>a+b,0)/7)}%`,'Taken this week'],[`${full}/7`,'Full days'],[`${sk}`,sk===1?'Day in a row':'Days in a row']],v=>Math.round(v)+'%'))}
 }catch(err){console.warn('fsDress',err)}
 // settings: gathered into one card
 const keepCard=c=>/How did you sleep|What’s caffeine for today/.test(c.querySelector('h2')?.textContent||'');
 const S2=[...w.querySelectorAll(':scope>.card.fset')].filter(c=>!keepCard(c));
 if(S2.length){const box=document.createElement('div');box.className='card fset fset2';S2.forEach(c=>{const g=document.createElement('div');g.className='fg';const h=c.querySelector(':scope>h2');if(h){const h3=document.createElement('h3');h3.textContent=h.textContent;g.appendChild(h3);h.remove()}while(c.firstChild)g.appendChild(c.firstChild);box.appendChild(g)});
  const lab=document.createElement('p');lab.className='fsec';lab.textContent='Settings';S2[0].before(lab);lab.after(box);S2.forEach(c=>c.remove());
  const bg=w.querySelector(':scope>[data-a=bedgo]');if(bg&&hero){bg.classList.remove('big');bg.style.margin='14px 0 0';bg.style.width='100%';hero.querySelector('.fha').appendChild(bg)}}
 // long helper text: two lines, tap for the rest
 w.querySelectorAll('.card p.sm, .npr small').forEach(e=>{if(e.closest('.fhero,.fwk'))return;if((e.textContent||'').length>80)e.classList.add('clp')});
 return p}
// what the wrappers changed, in the order they applied
function waterPre(){let h=waterBase();const w=WAT(),raw=+((S.water||{})[today()]||0),c=cafWat(),on=w.cafw!==false;
 h+=`<div class="card fset"><div class="npr"><div><b>Count coffee and tea</b><small>${on?(c?`Today’s total includes ${L1(c)} L from coffee and tea.`:'Coffee and tea you log will count towards your water.'):'Only water you log counts.'} Moderate coffee hydrates about as well as water.</small></div><button class="tg ${on?'on':''}" data-a="cafw" role="switch" aria-checked="${on}" aria-label="Count coffee and tea towards water"></button></div></div>`;
 h=h.replace(`<div class="row2"><button class="btn on" data-a="wadd" data-i="${w.glass}">+ Glass</button>`,`<div class="rowm"><button class="btn mbtn" data-a="wadd" data-i="-${Math.min(w.glass,raw)||w.glass}" aria-label="Take off a glass" ${raw?'':'disabled'}>−</button><button class="btn on" data-a="wadd" data-i="${w.glass}">+ Glass</button>`);
 h=h.replace(/<button class="chip" data-a="wadd" data-i="-\d+">Take off a glass<\/button>/,raw?`<button class="chip" data-a="wempty">Empty it</button>`:'');
 try{const k=h.indexOf('<div class="card fset"><h2>Your goal</h2>');h=k>=0?h.slice(0,k)+elxCard()+h.slice(k):h+elxCard()}catch(_){}
 return h}
function suppPre(){let h=suppBase();const mk=supMissed();if(mk)h=h.replace('<div class="card">',`<div class="card">${smkRow(mk)}`);
 try{SUP().list.forEach(x=>{if(x.train)h=h.replace(new RegExp(`(data-a="sped" data-i="${x.id}"><b>[^<]*</b><small>)([^<]*)`),(m,a,b)=>a+(/Every day/.test(b)?b.replace('Every day','Training days'):b?b+' · Training days':'Training days'))})}catch(_){}
 try{SUP().list.forEach(x=>{if(x.med)h=h.replace(new RegExp(`(data-a="sped" data-i="${x.id}"><b>)([^<]*)(</b>)`),`$1$2<span class="medt">Medicine</span>$3`)});h=h.replace('>Add a supplement<','>Add a supplement or medicine<')}catch(_){}
 return h}
function sleepPre(){let h=sleepBase();const sl=SLP();if(!sl.bed||BDE)return h;const eff=bedEff(),goal=toMin(sl.bed);
 const note=eff!==goal%1440&&sl.ease!==false?`<div class="adp"><b>Easing you in</b><span>You’ve been going to sleep around ${hm12f(slpAvgBed()%1440)}. Rather than jump straight to ${hm12f(goal)}, Swell nudges you to ${hm12f(eff)} this week, and moves 15 minutes earlier each week you manage it.</span><button class="glink" data-a="sease" style="align-self:flex-start">Use my goal straight away</button></div>`:sl.ease===false?`<div class="adp"><span>Reminders use your goal of ${hm12f(goal)} every night.</span><button class="glink" data-a="sease" style="align-self:flex-start">Ease me in gradually instead</button></div>`:'';
 if(note&&eff!==goal%1440&&sl.ease!==false&&sl.lead!=null){const was=sl.lead?`, at ${hm12f(goal-sl.lead)}`:'';h=h.replace(was?`before${was}</small>`:'Reminder at bedtime</small>',sl.lead?`before, at ${hm12f(eff-sl.lead)} this week</small>`:`Reminder at ${hm12f(eff)} this week</small>`)}
 return h.replace('<button class="glink" data-a="bdset">Change time</button>','<button class="glink" data-a="bdset">Change time</button>'+note)}
function cafPre(){let h=cafBase();const r=CAFP().reg;
 if(r){const v=daCalc({...r});h=h.replace('<div class="row2" style="margin-top:14px"><button class="btn on" data-a="dago" data-i="coffee">+ Coffee</button><button class="btn" data-a="dago" data-i="energy">+ Energy drink</button></div><button class="glink" data-a="dago" data-i="other" style="margin-top:6px">Tea, pre-workout or something else</button>',
  `<div class="row2" style="margin-top:14px"><button class="btn on" data-a="careg">+ ${esc(DRK[r.type].n)}</button><button class="btn" data-a="dago" data-i="coffee">Other drink</button></div><p class="sm" style="margin:8px 2px 0">Your regular: ${esc(v.n.toLowerCase())}, ${v.mg} mg. Tea and energy drinks are under Other drink.</p><button class="glink" data-a="caregc" style="margin-top:6px">Change my regular</button>`)}
 h=h.replace(/<text x="4" y="[\d.-]+" font-size="9.5" fill="rgba\(199,214,255,.75\)">Sleep-friendly level<\/text>/,'').replace('Solid line: what you’ve had. Dashed: your plan for the rest of the day.','Solid line: what you’ve had. Dashed: your plan for the rest of the day. Below the blue band is little enough not to affect sleep.');
 const n=cafLog(today()).length;return h.replace('<div class="row2" style="margin-top:14px">',`<div class="rowm" style="margin-top:14px"><button class="btn mbtn" data-a="cafrm" aria-label="Remove the last drink" ${n?'':'disabled'}>−</button>`)}
// v114's touches to the dressed pages
function pageDress2(k,w){if(k==='water'){const A=w.querySelector('.fhero .fha'),ch=A&&A.querySelector('.chips'),mb=A&&A.querySelector('.mbtn');if(ch&&mb&&!ch.querySelector('[data-tk1]')){const b=document.createElement('button');b.className='chip';b.dataset.a=mb.dataset.a;b.dataset.i=mb.dataset.i;b.dataset.tk1=1;b.textContent='Take one off';const em=ch.querySelector('[data-a=wempty]');em?ch.insertBefore(b,em):ch.appendChild(b)}
  const el=w.querySelector('.card.elc');if(el&&!el.classList.contains('elc2')){el.classList.add('elc2');el.querySelectorAll(':scope>p.sm').forEach(p=>p.remove());const h=el.querySelector('h2');h&&h.insertAdjacentHTML('afterend','<p class="elx">Long or sweaty session, or a hot day? A little salt in your drink helps your body hold on to the water.</p>');const sb=el.querySelector('[data-a=elxscan]');if(sb){sb.textContent='Scan a pack'}}}
 if(k==='caf'){const A=w.querySelector('.fhero .fha'),gl=A&&A.querySelector('.glink'),mb=A&&A.querySelector('.mbtn');if(gl&&!gl.classList.contains('as-btn')){gl.classList.add('as-btn');gl.textContent='+ Tea, pre-workout or other'}
  if(mb&&!A.querySelector('[data-rmlast]')){A.insertAdjacentHTML('beforeend',`<button class="glink" data-rmlast="1" data-a="${mb.dataset.a}" style="display:block;margin:10px auto 0;font-size:14px">Remove the last drink</button>`)}}
 try{chipGrid(w)}catch(_){}}
// the finished page; FSP keeps its gauge's fill for the entrance (fsr)
let FSP={};
function pageBuild(k,pre){const w=document.createElement('div');w.innerHTML=pre();let p=0;try{p=pageDress(k,w)||0;pageDress2(k,w)}catch(e){console.warn('Swell page:',e)}FSP[k]=p;return w.innerHTML}
function waterV(){return pageBuild('water',waterPre)}
function suppV(){return pageBuild('supp',suppPre)}
function sleepV(){return pageBuild('sleep',sleepPre)}
function cafV(){return pageBuild('caf',cafPre)}
