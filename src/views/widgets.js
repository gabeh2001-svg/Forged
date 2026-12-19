/* ===== src/views/widgets.js: Home's widgets, built in one place (2.0 Phase 7) =====
 wd(l) drew a widget through 29 wrappers (v40 to v141), each claiming some widgets at some sizes and handing the rest
 down. Each is now a named handler, and each widget has its own chain listing only the handlers that can run for it,
 outermost first, ending at wdCore (v48, v41, v40 and the base). Same code, same order, so every widget draws the
 same HTML (pinned exactly by tests/golden area widgetsx: 17 widgets, 3 sizes, 4 situations).
 Left out because they could never run: v127 Meal prep (v128 replaces every size); v135 Mood (v141 replaces every size); v139 mood size class (v141 draws Calm before it). */
function wdBase(l){if(l.id==='next')return comingUp(l);if(l.id==='macros')return macroW(l);if(l.id==='goal')return goalW(l);return wd7(l)}
// v40: large Workout and Calories, the empty gym bag
function wd_v40(l,next){if(l&&l.h===2&&l.w===2){let h=null;try{h=l.id==='work'?bigWork():l.id==='macros'?bigMacros():null}catch(_){h=null}if(h)return h}
 let h=next(l);
 if(l&&l.h===2&&l.id==='bring'&&/Nothing to bring/.test(h))h=`<h2 style="font-size:15px;color:var(--dim);font-weight:500">Gym bag</h2><div class="wbig"><div class="wic">${WI.bag}</div><b class="t">Nothing to bring today</b><p class="sm">Add kit to a plan day, like shoes or a belt, and it shows up here on the day.</p></div>`;
 return h}
// v41: small widgets drawn by smallW, and labels
function wd_v41(l,next){let h=null;
 if(l&&!(l.w===2&&l.h===2)){try{h=smallW(l)}catch(_){h=null}if(h)return h}
 h=next(l);
 if(l&&l.id==='macros'){h=h.replace(/^<h2[^>]*>Macros<\/h2>/,wlab('plate','Macros'))}
 if(l&&l.w===2&&l.h===2){const ic={work:'lift',bring:'bag',macros:'plate',next:'cal',goal:'flag'}[l.id]||'cal';h=h.replace(/^<h2[^>]*>(.*?)<\/h2>/,(m,t)=>wlab(/Rest/.test(t)?'moon':ic,t.replace(/<[^>]+>/g,'')));h=h.replace(/^<h2 style="font-size:15px[^>]*>Gym bag<\/h2>/,wlab('bag','Gym bag'))}
 return h}
// v48: water, supplements, sleep and caffeine from newW
function wd_v48(l,next){if(l&&(l.id==='water'||l.id==='supp'||l.id==='sleep'||l.id==='caf')){try{return newW(l)||''}catch(_){return''}}return next(l)}
// v77: Cycle
function wd_v77(l,next){if(!l||l.id!=='cyc')return next(l);if(!cycOn())return'';cycTidy();const n=cycNow();
 if(l.w===1&&l.h===1)return`<div class="cyw">${wlab('drop2','Cycle')}<div><div class="big">${!n?'Start':n.ph==='period'?'Day '+n.day:n.toNext<0?Math.abs(n.toNext)+'d late':n.toNext+(n.toNext===1?' day':' days')}</div><span class="sm" style="margin:0">${!n?'Log your last period':n.ph==='period'?'of your period':n.toNext<0?'Period is late':'until your period'}</span></div></div>`;
 return`${wlab('drop2','Cycle')}<div class="cyw2">${cycRing(n)}<div><b style="font-size:17px">${esc(cycLine(n))}</b><p class="sm" style="margin:4px 0 0">${n?esc(CYPH[n.ph][0])+(n.ph!=='period'&&n.toNext>0?` · around ${cyFmt(n.next)}`:''):'Tap to set it up.'}</p></div></div>`}
// v78: Nutrients, the original
function wd_v78(l,next){if(!l||l.id!=='micro')return next(l);const t=today(),R=miRange([t]),rows=mnRows(R.per),low=rows.filter(([k,v])=>miPct(k,v)<67),cov=rows.length-low.length;
 if(!R.dn)return`${wlab('leaf','Nutrients')}<p class="sm" style="margin:8px 0 0">Scan or describe food to see your vitamins and minerals.</p>`;
 if(l.w===1&&l.h===1)return`<div class="cyw">${wlab('leaf','Nutrients')}<div><div class="big">${cov}<span style="font-size:15px;color:var(--dim);font-weight:600"> / ${rows.length}</span></div><span class="sm" style="margin:0">at a good level today</span></div></div>`;
 const n=l.h===2?6:3;return`<div class="mnwg">${wlab('leaf','Nutrients')}${l.h===2?`<div class="mnl" style="grid-template-columns:1fr">${rows.slice(0,n).map(([k,v])=>{const p=miPct(k,v),c=p>=100?'var(--G)':p>=67?'#ffd27a':'#ff8f8f';return`<div class="mnb"><span>${esc(MN[k][0])}</span><i><u style="width:${Math.min(100,p)}%;background:${c}"></u></i><b>${p}%</b></div>`}).join('')}</div>`:`<p class="sm" style="margin:0">${cov} of ${rows.length} at a good level. Lowest today:</p><div class="chips">${low.slice(0,3).map(([k])=>`<span class="chip">${esc(MN[k][0].replace(/ \(.*\)/,''))}</span>`).join('')}</div>`}</div>`}
// v79: Shopping
function wd_v79(l,next){if(!l||l.id!=='shop')return next(l);try{fpRoll()}catch(_){}const st=SHD().stores.length?fpCur():null,I=st?fpItems(st,l.h===2?6:3):{open:[],n:0},sd=shopDay(),ws=fpWs(0),when=sd==null?'':new Date(ws+'T12:00').toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'short'}),pl=fpDays(ws).some(d=>fpOf(d).length);
 if(l.w===1&&l.h===1)return`<div class="fpw">${wlab('cart','Shopping')}<div class="big">${I.n?`${I.n} to get`:pl?'All got':'Upcoming shop'}</div><span class="sm" style="margin:0">${when?(ws===realToday()?'Shop day today':when):I.n?esc(st.n):'Plan your week'}</span></div>`;
 let last='';const rows=I.open.map(o=>{const a=aisleOf(o.x),hd=l.h===2&&a!==last?(last=a,`<div class="ai">${esc(AISN[a])}</div>`):'';return hd+`<div class="wi" data-wi="${o.i}"><button class="ck" data-a="fpwck" data-i="${o.i}" aria-label="Tick ${esc(o.x.n)}">${TK}</button><span>${+o.x.q>1?o.x.q+' × ':''}${esc(o.x.n)}</span></div>`}).join('');
 return`<div class="fpw">${wlab('cart',when?`Shop · ${when}`:'Shopping list')}${rows||`<p class="sm" style="margin:6px 0 0">${pl?'Everything’s in the trolley.':'Nothing on the list. Plan your week and it fills itself.'}</p>`}${I.n>I.open.length?`<span class="sm" style="margin:auto 0 0">and ${I.n-I.open.length} more</span>`:''}</div>`}
// v85: liquid water and coffee
function wd_v85(l,next){if(!l||(l.id!=='water'&&l.id!=='caf')||S.liquid===false)return next(l);const K=LQK[l.id];
 const add=l.id==='water'?`data-a="wadd" data-i="${WAT().glass}" aria-label="Add a glass of water"`:(()=>{const r=CAFP().reg;return r?`data-a="careg" aria-label="Add your usual coffee"`:`data-a="dago" data-i="coffee" aria-label="Add a coffee"`})();
 return`<div class="lq" data-liquid="${l.id}"><canvas data-a="lqtap" data-i="${l.id}" aria-hidden="true"></canvas><button class="lqh" data-a="lqopen" data-i="${l.id}" aria-label="Open ${K.lab}">${wlab(K.ic,K.lab)}</button><button class="lqb" ${add}>+</button></div>`}
// v87a: Calories, small and wide
function wd_v87a(l,next){if(!l||l.id!=='macros'||!S.nat||!NAT[S.nat]||l.h===2)return next(l);
 const m=S.macros[today()]||{},g=S.setup||{},kc=Math.round(+m.k||0),gk=+g.k||0,left=Math.max(0,gk-kc),pc=(v,G)=>G>0?Math.min(100,v/G*100):0;
 if(l.w===1)return`<div class="wcal1">${wlab('plate','Calories')}<span class="big">${kc.toLocaleString('en-GB')}</span><small>${gk?(left?left.toLocaleString('en-GB')+' left':'Goal reached'):'kcal today'}</small><div class="tr"><i style="width:${pc(kc,gk).toFixed(0)}%"></i></div></div>`;
 const bar=(k,n,c)=>{const v=Math.round(+m[k]||0),G=+g[k]||0;return`<div><div><span>${n}</span><span>${v} / ${G||'-'} g</span></div><div class="tr"><i style="width:${pc(v,G).toFixed(0)}%;background:${c}"></i></div></div>`};
 return`<div class="wcal"><div class="l">${wlab('plate','Calories')}<span class="big">${kc.toLocaleString('en-GB')}</span><small>${gk?(left?`${left.toLocaleString('en-GB')} left of ${gk.toLocaleString('en-GB')}`:'Goal reached'):'kcal today'}</small></div><div class="r">${bar('p','Protein','#F3F1EC')}${bar('f','Fat','rgba(243,241,236,.5)')}${bar('c','Carbs','var(--ac)')}</div></div>`}
// v87b: Shopping: how many to get
function wd_v87b(l,next){let h=next(l);if(!l||l.id!=='shop'||!S.nat||!NAT[S.nat]||typeof h!=='string')return h;try{const vis=(h.match(/class="wi"/g)||[]).length,mm=h.match(/>and (\d+) more<\/span>/),n=vis+(mm?+mm[1]:0);
 h=h.replace(/<span class="sm" style="margin:auto 0 0">and \d+ more<\/span>/,'');if(n)h=h.replace(/(<div class="fpw"><div class="wl">[\s\S]*?<\/span>)/,`$1<em>${n} to get</em>`)}catch(_){}return h}
// v88a: Workout from the hero
function wd_v88a(l,next){if(!l||l.id!=='work'||!S.nat||!NAT[S.nat])return next(l);let h='';try{h=wHero()}catch(_){return next(l)}
 const sz=l.w===1?'xs':l.h===1?'sm':'';h=h.replace('<div class="whero ',`<div class="whero inw ${sz} `);
 if(l.w===1)h=h.replace(/<div class="ex">[\s\S]*?<\/div><\/div><\/div>$/,'</div></div>').replace(/<p>[^<]*<\/p>/,'');
 else if(l.h===1)h=h.replace(/<div class="ex">[\s\S]*?<\/div><\/div><\/div>$/,'</div></div>');
 return h}
// v88b: Food plan, the original
function wd_v88b(l,next){if(!l||l.id!=='food')return next(l);const I=fpWeekInfo(),r=realToday(),tn=I.names(r);
 const head=`<div class="wl">${WIS.cal7}<span>Food plan</span>${I.sc&&l.w===2?`<em>Balance ${I.sc.score}</em>`:''}</div>`;
 if(!I.pl){const has=(S.recipes||[]).length;return`<button class="fpwg" data-a="fpopen" data-i="plan">${head}<span class="bigx">${l.w===1?'Plan':'Plan your week'}</span><span class="sub">${has?'Drop recipes into days':'Add a recipe to start'}</span></button>`}
 if(l.w===1)return`<button class="fpwg" data-a="fpopen" data-i="plan">${head}<span class="bigx">${I.pl}<small> / 7</small></span><span class="sub">${tn.length?esc(tn[0]):'days planned'}</span></button>`;
 if(l.h===1)return`<button class="fpwg" data-a="fpopen" data-i="plan">${head}<span class="sub" style="font-size:14px;color:#F3F1EC;margin-top:8px">${tn.length?'Today: '+esc(tn.join(', ')):'Nothing planned today'}</span><div class="fpwk7">${I.days.map(d=>{const w=new Date(d+'T12:00').getDay();return`<span class="${fpOf(d).length?'on':''} ${d===r?'now':''}">${'SMTWTFS'[w]}<i></i></span>`}).join('')}</div></button>`;
 return`<button class="fpwg" data-a="fpopen" data-i="plan">${head}<div class="fpwl">${I.days.map(d=>{const n=I.names(d),w=new Date(d+'T12:00').toLocaleDateString('en-GB',{weekday:'short'});return`<div class="${n.length?'':'no'}"><b>${w}</b><span>${n.length?esc(n.join(', ')):'Nothing yet'}</span></div>`}).join('')}</div></button>`}
// v95: Food plan: what’s next
function wd_v95(l,next){if(!l||l.id!=='food')return next(l);let I;try{I=fpWeekInfo()}catch(_){return next(l)}const N=fpNext(),r=realToday();
 const head=`<div class="wl">${WIS.cal7}<span>Food plan</span>${I.sc&&l.w===2?`<em>Week balance ${I.sc.score}/100</em>`:''}</div>`;
 const mac=N?(()=>{const m=rcPer(N.r),f=(+N.e.sv||1);return`${Math.round(m.k*f)} kcal · ${Math.round(m.p*f)}g protein`})():'';
 const nx=N?`<div class="fpnx" data-fpnx="${N.d}|${N.i}"><div class="tx"><small>${esc(dayWord(N.d))} · ${esc(N.s.lbl)}</small><b>${esc(N.r.n)}</b>${l.w===2&&l.h===2?`<span class="m">${mac}</span>`:''}</div>${l.w===2?`<button class="lt" data-a="fplater" data-i="${N.d}|${N.i}" aria-label="Push back">${ico('<circle cx="12" cy="12" r="8"/><path d="M12 8v4l3 2"/>')}Later</button>`:''}</div>`
  :`<button class="fpnx none" data-a="fpopen" data-i="plan"><div class="tx"><small>Nothing planned</small><b>${(S.recipes||[]).length?'Plan your week':'Add a recipe'}</b></div></button>`;
 const strip=`<div class="fpw7">${I.days.map(d=>{const n=fpOf(d).length,w=new Date(d+'T12:00').getDay();return`<span class="${d===r?'now':''}" data-fpday="${d}">${'SMTWTFS'[w]}<i>${n?[...Array(Math.min(3,n))].map(()=>'<u></u>').join(''):'<u class="o"></u>'}</i></span>`}).join('')}</div>`;
 if(l.w===1)return`<div class="fpwg2" data-a="fpopen" data-i="plan">${head}${nx}</div>`;
 if(l.h===1)return`<div class="fpwg2">${head}${nx}${strip}</div>`;
 return`<div class="fpwg2">${head}${nx}<div class="fpwl2">${I.days.map(d=>{const L=fpOf(d),w=new Date(d+'T12:00').toLocaleDateString('en-GB',{weekday:'short'});return`<div class="${L.length?'':'no'}"><b>${w}</b><span>${L.length?L.map((e,i)=>{const x=rcById(e.r);return x?esc(x.n):''}).filter(Boolean).join(', '):'Nothing yet'}</span></div>`}).join('')}</div>${strip}</div>`}
// v106: the shared style: nutrients, cycle, sleep, supplements, shopping, gym bag, no goal
function wd_v106(l,next){if(!l||!S.nat||!NAT[S.nat])return next(l);const id=l.id;try{
 if(id==='micro'){const t=today(),R=miRange([t]),rows=mnRows(R.per),pc=rows.map(([k,v])=>Math.min(150,miPct(k,v))),ok=pc.filter(p=>p>=67).length,low=rows.filter(([k,v])=>miPct(k,v)<67).slice(0,3).map(([k])=>MN[k][0].replace(/ \(.*\)/,''));
  const art=barsSVG(pc,100,{cf:v=>v>=100?'#7FD8A0':v>=67?'#F2C14E':'rgba(243,241,236,.28)',px:70,goal:67});
  return W2(l,{lab:'Nutrients',ic:'leaf',icon:'leaf',big:`${ok}<small> / ${rows.length}</small>`,sub:l.w===1?'at a good level today':`Lowest: ${esc(low.join(', '))}`,art,artL:barsSVG(pc,100,{cf:v=>v>=100?'#7FD8A0':v>=67?'#F2C14E':'rgba(243,241,236,.28)',px:120,goal:67}),rows:`<div class="rows">${rows.slice(0,3).map(([k,v])=>`<div><span>${esc(MN[k][0])}</span><span>${Math.round(miPct(k,v))}%</span></div>`).join('')}</div>`})}
 if(id==='cyc'){if(typeof cycOn==='function'&&!cycOn())return next(l);const n=cycNow();if(!n)return next(l);const per=n.ph==='period',nx=n.next?new Date(n.next+'T12:00').toLocaleDateString('en-GB',{day:'numeric',month:'short'}):'';
  const sub=per?`Period · next one around ${nx}`:`Next period in ${n.toNext} days`;
  return W2(l,{lab:'Cycle',big:per?`Day ${n.day}`:`${n.toNext}<small> days</small>`,sub:l.w===1?(per?'of your period':'until your next period'):esc(sub),art:cycRing(n,96),artL:cycRing(n,180),rows:`<div class="rows"><div><span>Next period</span><span>${esc(nx)}</span></div><div><span>Average cycle</span><span>${cycStats().len} days</span></div></div>`})}
 if(id==='sleep'){const sl=SLP(),k=slpKey(),days=[...Array(7)].map((_,i)=>addDays(k,i-6)),v=days.map(d=>{const x=(S.sleep||{})[d];return x?Math.max(0,x.b-x.a):0}),L=v[6];
  if(sl.on)return next(l);
  const lab=days.map(d=>'SMTWTFS'[new Date(d+'T12:00').getDay()]),got=v.filter(x=>x>0),avg=got.length?got.reduce((a,b)=>a+b,0)/got.length:0;
  return W2(l,{lab:'Sleep',icon:'moon',big:L?durTxt(L).replace(' ',''):'—',sub:L?`Last night · goal ${sl.goal/60}h`:'Tap to log last night',art:barsSVG(v,sl.goal,{px:72,lab,hi:6,goal:sl.goal}),artL:barsSVG(v,sl.goal,{px:130,lab,hi:6,goal:sl.goal}),rows:`<div class="rows"><div><span>7-night average</span><span>${avg?durTxt(avg):'—'}</span></div><div><span>Bedtime</span><span>${(()=>{try{const b=bedEff();return b!=null?hm12f(Math.round(b/5)*5):'Not set'}catch(_){return'—'}})()}</span></div></div>`})}
 if(id==='supp'&&l.h===1){const d=today(),due=supDue(d),tk=supTaken(d);if(!SUP().list.length)return W2(l,{lab:'Supplements',icon:'pill',big:'None yet',sub:'Tap to add yours'});
  const n=due.filter(x=>tk.includes(x.id)).length,nx=due.find(x=>!tk.includes(x.id)),sub=!due.length?'Nothing due today':nx?`${esc(nx.n)} at ${hm12(toMin(supTime(nx)))}`:'All done for today';
  if(l.w===1)return`<div class="wv2">${wlab('pill','Supplements')}<span class="spd2" style="margin-top:auto">${due.slice(0,6).map(x=>`<i class="${tk.includes(x.id)?'on':''}"></i>`).join('')}</span><span class="big" style="margin-top:0">${n} of ${due.length}<small> taken</small></span><span class="sub">${sub}</span></div>`;
  return`<div class="wv2 m"><div class="l">${wlab('pill','Supplements')}<span class="big">${n}<small> of ${due.length}</small></span><span class="sub">${sub}</span></div><div class="r"><div class="spl">${due.slice(0,3).map(x=>`<div class="sprow"><button class="spck ${tk.includes(x.id)?'on':''}" data-a="sptk" data-i="${x.id}" role="checkbox" aria-checked="${tk.includes(x.id)}" aria-label="${esc(x.n)} taken"><i>${TICK}</i></button><span>${esc(x.n)}</span></div>`).join('')}</div></div></div>`}
 if(id==='shop'&&l.w===1){let n=0,st=null;try{fpRoll();st=SHD().stores.length?fpCur():null;n=st?fpItems(st).n:0}catch(_){}return W2(l,{lab:'Shopping',big:n?`${n}<small> to get</small>`:'All got',sub:st?esc(st.n):'Tap to start a list'})}
 if(id==='bring'){let d=null;try{d=dayWork(today())}catch(_){}const eq=d&&d.equip?String(d.equip).split(/,|\band\b/).map(s=>s.trim()).filter(Boolean):[];
  return W2(l,{lab:'Gym bag',icon:'bag',big:eq.length?`${eq.length}<small> to pack</small>`:'All set',sub:eq.length?esc(eq.join(', ')):d?'Nothing extra today':'Rest day',art:`<span class="bigico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round">${IC2.bag}</svg></span>`,artL:`<span class="bigico" style="width:120px;height:120px;color:var(--ac);opacity:.8"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round">${IC2.bag}</svg></span>`,rows:eq.length?`<div class="rows">${eq.map(x=>`<div><span>${esc(x)}</span><span></span></div>`).join('')}</div>`:''})}
 if(id==='goal'&&!S.goal2)return W2(l,{lab:'Goal',icon:'flag',big:'No goal',sub:'A goal with a date keeps you going',art:'<button class="wbtn" data-a="gnew" style="margin:0">Set a goal</button>',artL:'<button class="wbtn" data-a="gnew">Set a goal</button>'});
 if(id==='macros'&&l.w===2&&l.h===2){const m=S.macros[today()]||{},g=S.setup||{},kc=Math.round(+m.k||0),gk=+g.k||0,left=Math.max(0,gk-kc),pc=(v,G)=>G>0?Math.min(100,v/G*100):0;
  const bar=(k,n,c)=>{const v=Math.round(+m[k]||0),G=+g[k]||0;return`<div style="display:block;border:0;padding:6px 0"><div style="display:flex;justify-content:space-between;margin-bottom:5px"><span>${n}</span><span>${v} / ${G||'-'} g</span></div><div style="height:6px;border-radius:3px;background:rgba(255,255,255,.1);overflow:hidden"><i style="display:block;height:100%;width:${pc(v,G).toFixed(0)}%;background:${c}"></i></div></div>`};
  return`<div class="wv2 lg">${wlab('plate','Calories')}<div style="margin-top:8px"><span class="big" style="font-size:52px">${kc.toLocaleString('en-GB')}</span><span class="sub">${gk?`${left.toLocaleString('en-GB')} left of ${gk.toLocaleString('en-GB')}`:'kcal today'}</span></div><div class="rows" style="margin-top:auto">${bar('p','Protein','#F3F1EC')}${bar('f','Fat','rgba(243,241,236,.5)')}${bar('c','Carbs','var(--ac)')}</div><button class="wbtn" data-a="godiet">Log a meal</button></div>`}
 }catch(e){console.warn('widget',id,e)}return next(l)}
// v107a: water and coffee open their page
function wd_v107a(l,next){let h=next(l);if(l&&(l.id==='water'||l.id==='caf')&&typeof h==='string')h=h.replace('data-a="lqtap"','data-a="lqopen"');return h}
// v107b: Calories, large
function wd_v107b(l,next){if(!l||l.id!=='macros'||l.w!==2||l.h!==2||!S.nat)return next(l);const m=S.macros[today()]||{},g=S.setup||{},kc=Math.round(+m.k||0),gk=+g.k||0,left=Math.max(0,gk-kc),pc=(v,G)=>G>0?Math.min(100,v/G*100):0;
 const bar=(k,n,c)=>{const v=Math.round(+m[k]||0),G=+g[k]||0;return`<div><div class="t"><span>${n}</span><span>${v} / ${G||'-'} g</span></div><div class="b"><i style="width:${pc(v,G).toFixed(0)}%;background:${c}"></i></div></div>`};
 return`<div class="wv2 lg">${wlab('plate','Calories')}<div style="margin-top:6px"><span class="big" style="font-size:48px">${kc.toLocaleString('en-GB')}</span><span class="sub">${gk?`${left.toLocaleString('en-GB')} left of ${gk.toLocaleString('en-GB')}`:'kcal today'}</span></div><div class="mrows">${bar('p','Protein','#F3F1EC')}${bar('f','Fat','rgba(243,241,236,.5)')}${bar('c','Carbs','var(--ac)')}</div><button class="wbtn" data-a="godiet">Log a meal</button></div>`}
// v107c: Shopping, all got
function wd_v107c(l,next){if(!l||l.id!=='shop'||l.w!==2||!S.nat)return next(l);let st=null,I=null;try{fpRoll();st=SHD().stores.length?fpCur():null;I=st?fpItems(st,3):null}catch(_){}
 if(!st||!I||I.n>0)return next(l);const done=(st.items||[]).filter(x=>x.done),spent=done.reduce((a,x)=>a+(+x.p||0)*(+x.q||1),0),tip=SAVE[new Date().getDate()%SAVE.length];
 return`<div class="shdone">${wlab('cart','Shopping list')}<span class="big" style="font-family:'Archivo',system-ui;font-size:26px;font-weight:900;font-stretch:72%;margin-top:4px;line-height:1">All in the trolley</span><span class="tips">${spent?`About ${money(spent)} on ${done.length} items. `:''}${esc(tip)}</span><div class="acts"><button data-a="fpopen" data-i="plan">Plan next week</button><button data-a="fpopen" data-i="list">See the list</button></div></div>`}
// v109: Shopping, all got: shorter tip
function wd_v109(l,next){let h=next(l);if(!l||l.id!=='shop'||typeof h!=='string'||h.indexOf('shdone')<0)return h;
 return h.replace(/<span class="tips">([\s\S]*?)<\/span>/,(m,t)=>{const sp=(t.match(/^About [^.]+\./)||[''])[0];return`<span class="tips">${sp||'Everything’s ticked off.'}</span>`})}
// v115: Workout large without a photo, Food plan small, no goal large
function wd_v115(l,next){
 // workout, large, with no cover photo: no empty top, more of the session
 if(l&&l.id==='work'&&l.w===2&&l.h===2&&S.nat&&NAT[S.nat]){try{const t=today(),p=activePlan(),d=dayWork(t),img=d&&typeof cvImg==='function'?cvImg(d):null;
  if(p&&!img){if(d){const ex=d.ex||[],sets=ex.reduce((a,e)=>a+(+e.s||3),0),min=Math.max(10,Math.round(sets*2.6/5)*5),sh=ex.slice(0,5);
    return`<div class="wkL">${wlab('','Workout')}<span class="k">${ex.length} exercise${ex.length===1?'':'s'} · ${min} min</span><span class="nm">${esc(d.name)}</span><div class="ls">${sh.map(e=>`<div><span>${esc(e.n)}</span><span>${e.s?e.s+' × ':''}${esc(String(e.v||''))}</span></div>`).join('')}${ex.length>sh.length?`<div class="more">and ${ex.length-sh.length} more</div>`:''}</div><button class="go" data-a="wsel">START</button></div>`}
   const up=[];try{ensureSched();for(let k=1;k<=10&&up.length<4;k++){const dd=addDays(t,k),v=S.sch&&S.sch[dd];if(v!=null){const day=p.days[v%p.days.length];up.push([k===1?'Tomorrow':new Date(dd+'T12:00').toLocaleDateString('en-GB',{weekday:'long'}),day.name])}}}catch(_){}
   return`<div class="wkL">${wlab('','Workout')}<span class="k">Recovery</span><span class="nm">Rest day</span><span class="sb">Rest is when the muscle gets built.</span><div class="ls">${up.map(([a,b])=>`<div><span>${esc(a)}</span><span>${esc(b)}</span></div>`).join('')}</div><button class="go ghost" data-a="wsel">Train anyway</button></div>`}}catch(_){}}
 // food plan, small: no box in a box
 if(l&&l.id==='food'&&l.w===1){try{const N=fpNext(),head=`<div class="wl">${WIS.cal7||''}<span>Food plan</span></div>`;
  if(N){const m=rcPer(N.r),f=+N.e.sv||1;return`<div class="fp1" data-a="fpopen" data-i="plan">${head}<span class="when">${esc(dayWord(N.d))} · ${esc(N.s.lbl)}</span><b>${esc(N.r.n)}</b><span class="m">${Math.round(m.k*f)} kcal · ${Math.round(m.p*f)} g protein</span></div>`}
  return`<div class="fp1" data-a="fpopen" data-i="plan">${head}<span class="when">Nothing planned</span><b>${(S.recipes||[]).length?'Plan your week':'Add a recipe'}</b><span class="m">Tap to open</span></div>`}catch(_){}}
 // goal, large, none set: quick ways to start
 if(l&&l.id==='goal'&&!S.goal2&&l.w===2&&l.h===2){const Q=[['Lose weight','At a steady pace'],['Gain muscle','Lean, with strength'],['Maintain weight','Hold where you are'],['Develop','A skill or habit']];
  return W2(l,{lab:'Goal',icon:'flag',big:'No goal',sub:'A goal with a date keeps you going. Pick one to start.',artL:`<div class="gq">${Q.map(([t,s])=>`<button data-a="gq" data-i="${t}"><b>${t==='Develop'?'Something else':t}</b><small>${s}</small></button>`).join('')}</div>`})}
 return next(l)}
// v128: Meal prep
function wd_v128(l,next){if(!l||l.id!=='prep')return next(l);const t=today(),np=nextPrepFrom(t),Tk=mpTasks(t),left=Tk.filter(x=>!x.done),isT=np===t,P=np?prepList(np):null;
 const when=np?(isT?'Prep day':whenLbl(np)):'';
 const nxt=np&&!isT?(P.L.length?`${P.L.length} recipe${P.L.length===1?'':'s'}, ${P.portions} portions for ${shortDay(P.days[0])} to ${shortDay(P.end)}`:`Nothing to batch cook yet for ${shortDay(P.days[0])} to ${shortDay(P.end)}`):'';
 if(!np&&!Tk.length)return`<div class="mpw">${wHead('Meal prep')}<div class="hs">No prep day yet</div><div class="sb">Tap to pick one, or tap a free day on the calendar.</div></div>`;
 if(l.w===1&&l.h===1){if(left.length)return`<div class="mpw">${wHead('Meal prep')}<div class="hn" style="margin-top:auto"><b>${left.length}</b><span>to prep</span></div><div class="sb">${esc(left.slice(0,2).map((x,i)=>i?x.n[0].toLowerCase()+x.n.slice(1):x.n).join(', '))}</div></div>`;
  return`<div class="mpw">${wHead('Meal prep')}<div class="hs" style="margin-top:auto">${Tk.length?'All prepped':np?whenLbl(np):'Not set'}</div><div class="sb">${Tk.length?'Nothing left for today.':isT?'':'Next prep day'}</div></div>`}
 const big=left.length?`<div class="hn"><b>${left.length}</b><span>to prep${isT?' today':''}</span></div>`:Tk.length?'<div class="hs">All prepped</div>':'';
 const rows=Tk.length?`<div class="rws">${[...left,...Tk.filter(x=>x.done)].map(x=>tRow(t,x)).join('')}</div>`:'';
 if(l.h===1){if(!Tk.length)return`<div class="mpw w21">${wHead('Meal prep',when)}<div class="hs">${np?(isT?'Prep day':longDay(np)):'Meal prep'}</div><div class="sb">${esc(nxt||'Nothing planned yet')}</div></div>`;
  return`<div class="mpw w21">${wHead('Meal prep',left.length?`${left.length} to prep`:'All prepped')}${rows}</div>`}
 const pd=isT&&P&&P.L.length?`<div class="sb">${P.portions} portions for ${shortDay(P.days[0])} to ${shortDay(P.end)}</div>`:'';
 return`<div class="mpw w22">${wHead('Meal prep',when)}${big?big+pd:''}${big?'':`<div class="hs">${np?(isT?'Prep day':longDay(np)):'Meal prep'}</div><div class="sb">Nothing to prep today.</div>`}${rows}${nxt?`<div class="nx"><small>Next prep · ${esc(whenLbl(np))}</small><span>${esc(nxt)}</span></div>`:''}</div>`}
// v132: Nutrients hit today
function wd_v132(l,next){if(!l||l.id!=='micro')return next(l);try{const t=today(),R=miRange([t]),rows=mnRows(R.per),nm=k=>MN[k][0].replace(/ \(.*\)/,'');
 if(!R.dn)return`<div class="nuw">${wlab('leaf','Nutrients')}<div class="hn"><b>0</b><span>hit today</span></div><div class="sb">Log food or tick a supplement and watch vitamins and minerals fill up.</div></div>`;
 const pc=rows.map(([k,v])=>[k,miPct(k,v)]),hit=pc.filter(x=>x[1]>=100).sort((a,b)=>b[1]-a[1]),near=pc.filter(x=>x[1]<100&&x[1]>=1).sort((a,b)=>b[1]-a[1]),n=hit.length,tot=rows.length;
 const L=S.nuLast||{};const pop=L.d===t&&n>(+L.n||0);if(L.d!==t||L.n!==n){S.nuLast={d:t,n};try{save()}catch(_){}}
 const big=`<div class="hn"><b class="${pop?'pop':''}">${n}</b><span>${l.w===1?'hit today':`of ${tot} hit today`}</span></div>`;
 if(l.w===1&&l.h===1)return`<div class="nuw">${wlab('leaf','Nutrients')}${big}<div class="sb">${near.length?`Next: ${esc(nm(near[0][0]))}, ${Math.round(near[0][1])}%`:n===tot?'Every one hit. Brilliant.':'Log food to fill the rest.'}</div></div>`;
 const chips=n?`<div class="hit">${hit.slice(0,l.h===2?6:3).map(([k])=>`<span>${esc(nm(k))}</span>`).join('')}${n>(l.h===2?6:3)?`<span>+${n-(l.h===2?6:3)}</span>`:''}</div>`:'';
 if(l.h===1)return`<div class="nuw">${wlab('leaf','Nutrients')}${big}${chips||`<div class="sb">${near.length?`Closest: ${esc(near.slice(0,2).map(([k,p])=>`${nm(k)} ${Math.round(p)}%`).join(', '))}`:'Log food to fill these up.'}</div>`}</div>`;
 return`<div class="nuw">${wlab('leaf','Nutrients')}<div class="hn" style="margin-top:6px"><b class="${pop?'pop':''}">${n}</b><span>of ${tot} hit today</span></div>${chips}${near.length?`<div class="ai">Almost there</div>${near.slice(0,4).map(([k,p])=>`<div class="nr"><span>${esc(nm(k))}</span><i><u style="width:${Math.max(4,Math.min(100,p))}%"></u></i><em>${Math.round(p)}%</em></div>`).join('')}`:'<div class="sb" style="margin-top:10px">Log food to see the rest fill up.</div>'}</div>`}catch(_){return next(l)}}
// v134: Recovery
function wd_v134(l,next){if(!l||l.id!=='musc')return next(l);const M=muLoad(),rec=Object.entries(M.m).filter(([,o])=>o.lv>0.05).sort((a,b)=>b[1].lv-a[1].lv);
 const ready=MSEC.filter(s=>!Object.entries(MUS).some(([k,v])=>v[1]===s&&(M.m[k]||{}).lv>0.05));const top=rec[0];
 const tx=`<div class="tx"><b>${top?esc(MUS[top[0]][0])+' recovering':'All ready'}</b><small>${top?`Ready ${muReady(top[1].ready)}${ready.length?` · Fresh: ${esc(ready.slice(0,3).join(', '))}`:''}`:'Nothing’s still recovering.'}</small></div>`;
 if(l.w===1&&l.h===1)return`<div class="muw" style="grid-template-columns:1fr">${wlab('body','Recovery')}<div class="mubody mu1">${muFig(BODYF,M.m)}${muFig(BODYB,M.m)}</div></div>`;
 if(l.h===1)return`<div class="muw">${muBody(M.m,0)}<div>${wlab('body','Recovery')}${tx}</div></div>`;
 return`<div class="muw big">${wlab('body','Recovery')}${muBody(M.m,0)}${tx}<div class="musum" style="margin-top:6px">${muSum(M,4)}</div></div>`}
// v139a: Achievements
function wd_v139a(l,next){if(!l||l.id!=='ach')return next(l);try{const W=S.wlog||[],L=S.prl||[],P=S.pr||{},done=Math.max(W.filter(x=>!x.early).length,Object.keys(S.fd||{}).length),wins=Object.keys(S.wins||{}).length,pb=Object.values(P).filter(v=>v&&(v.w>0||v.r>0)).length;let st=0;try{st=stk2().n}catch(_){}
  const lab=wlab('cup','Achievements'),row=x=>`<div class="rw"><b>${esc(x.t)}</b><em>${achDate(x.d)}</em></div>`,none='Beat a weight or win a week and it shows here.';
  if(l.w===1&&l.h===1)return`<div class="acw">${lab}<div class="hn"><b>${pb}</b><span>personal best${pb===1?'':'s'}</span></div><div class="sb">${L.length?`Latest: ${esc(L[0].t)}`:none}</div></div>`;
  if(l.h===1)return`<div class="acw m"><div class="l">${lab}<div class="hn"><b>${pb}</b><span>best${pb===1?'':'s'}</span></div><div class="sb">${done} workout${done===1?'':'s'} done</div></div><div class="r">${L.length?L.slice(0,3).map(row).join(''):`<div class="sb">${none}</div>`}</div></div>`;
  return`<div class="acw">${lab}<div class="tl4"><div><b>${done}</b><span>workouts</span></div><div><b>${wins}</b><span>winning days</span></div><div><b>${pb}</b><span>personal bests</span></div><div><b>${st}</b><span>day streak</span></div></div>${L.length?L.slice(0,5).map(row).join(''):`<div class="sb" style="margin-top:8px">${none}</div>`}</div>`}catch(_){return next(l)}}
// v139b: Recovery, small
function wd_v139b(l,next){if(!l||l.id!=='musc'||!(l.w===1&&l.h===1))return next(l);try{const M=muLoad(),B=muxSideLv(BODYB,M.m)>muxSideLv(BODYF,M.m)?BODYB:BODYF,rec=Object.entries(M.m).filter(([,o])=>o.lv>.05).sort((a,b)=>b[1].lv-a[1].lv),top=rec[0];
  return`<div class="muw s1">${wlab('body','Recovery')}<div class="rw1">${muFig(B,M.m)}<div class="tx"><b>${top?esc(MUS[top[0]][0]):'All ready'}</b><small>${top?`Ready ${muReady(top[1].ready)}`:'Train anything'}</small></div></div></div>`}catch(_){return next(l)}}
// v139d: Nutrients closest to done
function wd_v139d(l,next){if(!l||l.id!=='micro'||(l.w===1&&l.h===1))return next(l);try{const t=today(),R=miRange([t]);if(!R.dn)return next(l);const rows=mnRows(R.per),nm=k=>MN[k][0].replace(/ \(.*\)/,''),pc=rows.map(([k,v])=>[k,miPct(k,v)]),n=pc.filter(x=>x[1]>=100).length,tot=rows.length,todo=pc.filter(x=>x[1]<100).sort((a,b)=>b[1]-a[1]);
  const bar=([k,p])=>`<div class="nr"><span>${esc(nm(k))}</span><i><u style="width:${Math.max(3,Math.min(100,p))}%"></u></i><em>${Math.round(p)}%</em></div>`,lab=wlab('leaf','Nutrients');
  if(!todo.length)return next(l);
  if(l.h===1)return`<div class="nuw m">${lab}<div class="lc"><div class="hn" style="margin-top:0"><b>${n}</b><span>of ${tot}</span></div><div class="sb">hit today</div></div><div class="rc">${todo.slice(0,3).map(bar).join('')}</div></div>`;
  return`<div class="nuw l2">${lab}<div class="hn" style="margin-top:6px"><b>${n}</b><span>of ${tot} hit today</span></div><div class="ai">Closest to done</div>${todo.slice(0,5).map(bar).join('')}</div>`}catch(_){return next(l)}}
// v141a: Meal prep, large
function wd_v141a(l,next){if(!l||l.id!=='prep'||!(l.w===2&&l.h===2))return next(l);try{const t=today(),np=nextPrepFrom(t),Tk=mpTasks(t),left=Tk.filter(x=>!x.done),isT=np===t,P=np?prepList(np):null;
  if(!np&&!Tk.length)return next(l);
  const head=isT?'Prep day':np?`Prep day ${whenLbl(np).toLowerCase()}`:'Nothing to batch cook',sub=P?(P.L.length?`${P.portions} portion${P.portions===1?'':'s'} to cover ${shortDay(P.days[0])} to ${shortDay(P.end)}`:`Nothing to batch cook yet for ${shortDay(P.days[0])} to ${shortDay(P.end)}`):'';
  const dn2=Tk.length-left.length,C=2*Math.PI*19,ring=Tk.length?`<div class="rg" aria-label="${dn2} of ${Tk.length} done"><svg viewBox="0 0 46 46"><circle cx="23" cy="23" r="19" fill="none" stroke="rgba(255,255,255,.1)" stroke-width="3"/><circle cx="23" cy="23" r="19" fill="none" stroke="#7FD6A0" stroke-width="3" stroke-linecap="round" stroke-dasharray="${(C*dn2/Tk.length).toFixed(1)} ${C.toFixed(1)}"/></svg><b>${dn2}/${Tk.length}</b></div>`:'';
  const cov=new Set(P?P.days:[]),wk=[...Array(7)].map((_,i)=>addDays(t,i)).map(d=>`<div class="${d===t?'td ':''}${isPrep(d)?'pp ':''}${cov.has(d)&&!isPrep(d)?'cv':''}">${new Date(d+'T12:00').toLocaleDateString('en-GB',{weekday:'short'}).slice(0,2)}<b>${+d.slice(8)}</b></div>`).join('');
  const room=Tk.length?(Tk.length>1?1:2):4,rec=P&&P.L.length?P.L.slice(0,room).map(x=>`<div class="rc1"><span>${esc(x.r.n||x.r.name||'Recipe')}</span><em>${x.n} portion${x.n===1?'':'s'}</em></div>`).join(''):'';
  return`<div class="mpw mpl">${wHead('Meal prep')}<div class="top"><div><div class="hd1">${esc(head)}</div><div class="sb1">${esc(sub)}</div></div>${ring}</div><div class="wk7">${wk}</div>
   ${Tk.length?`<div class="sec1">${left.length?`To do today${left.length>2?', '+left.length+' in all':''}`:'All done for today'}</div><div class="rws">${[...left,...Tk.filter(x=>x.done)].slice(0,2).map(x=>tRow(t,x)).join('')}</div>`:''}
   ${rec?`<div class="sec1">${isT?'Cooking today':'Cooking '+whenLbl(np).toLowerCase()}</div>${rec}`:''}</div>`}catch(_){return next(l)}}
// v141b: Calm
function wd_v141b(l,next){if(!l||l.id!=='mood')return next(l);const wkm=calmWeek(),sub=wkm?`${wkm} min this week`:'A minute is enough',lab=wlab('mood','Calm');
 if(l.w===1&&l.h===1)return`<div class="clw" data-a="bropen">${lab}<div class="orbw"><i class="corb"></i></div><div class="cs" style="text-align:center">Tap to breathe</div></div>`;
 if(l.h===1)return`<div class="clw m" data-a="bropen"><div class="orbw"><i class="corb"></i></div><div class="tx">${lab}<div class="ct" style="margin-top:6px">Take a minute</div><div class="cs">${sub}</div></div></div>`;
 return`<div class="clw l">${lab}<div class="orbw" data-a="bropen"><i class="corb"></i></div><div class="tx"><div class="ct">Take a minute</div><div class="cs">${sub}</div></div><div class="qk">${CALM.slice(0,3).map(([k,n])=>`<button data-a="brgo" data-i="${k}">${n}<small>${S.brDur||3} min</small></button>`).join('')}</div></div>`}
// the chain for each widget, outermost first
const WDCH={
 mood:[wd_v141b], prep:[wd_v141a,wd_v128], micro:[wd_v139d,wd_v132,wd_v106,wd_v78], musc:[wd_v139b,wd_v134], ach:[wd_v139a],
 work:[wd_v115,wd_v88a], food:[wd_v115,wd_v95,wd_v88b], goal:[wd_v115,wd_v106], shop:[wd_v109,wd_v107c,wd_v106,wd_v87b,wd_v79],
 macros:[wd_v107b,wd_v87a], water:[wd_v107a,wd_v85], caf:[wd_v107a,wd_v85], supp:[wd_v106], sleep:[wd_v106], bring:[wd_v106], cyc:[wd_v106,wd_v77]};
const WDCORE=[wd_v48,wd_v41,wd_v40];
const wdRun=(L,i,l,end)=>i>=L.length?end(l):L[i](l,x=>wdRun(L,i+1,x,end));
function wdCore(l){return wdRun(WDCORE,0,l,wdBase)}
function wd(l){return wdRun((l&&WDCH[l.id])||[],0,l,wdCore)}
