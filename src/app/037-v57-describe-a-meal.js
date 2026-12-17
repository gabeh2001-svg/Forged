/* ===== v57: describe a meal ===== */

// ---- food estimate core (shared by the app and the test) ----
const FE={rows:null,tok:null,idx:null,idf:null};
const feSing=w=>w.length>4&&w.endsWith('ies')?w.slice(0,-3)+'y':w.length>4&&/(ches|shes|oes)$/.test(w)?w.slice(0,-2):w.length>3&&w.endsWith('s')&&!/ss$/.test(w)?w.slice(0,-1):w;
const feToks=s=>s.toLowerCase().replace(/&amp;/g,'and').replace(/[^a-zà-ÿ]+/g,' ').trim().split(' ').filter(Boolean).map(feSing);
// UK words people type, mapped to how the food tables name them (no numbers here: these only steer the search)
const FEALIAS=[[/\bchips\b(?! ?shop)/,'potato chips fried'],[/\bcrisps?\b/,'potato crisps'],[/\bporridge\b/,'porridge made'],[/\bjacket potato(es)?\b|\bbaked potato(es)?\b/,'potato baked flesh skin'],
 [/\bmince\b/,'beef mince stewed'],[/\baubergine/,'eggplant'],[/\bcourgette/,'zucchini'],[/\bprawns?\b/,'shrimp'],[/\brocket\b/,'arugula'],[/\bbaked beans\b|^beans$/,'baked beans canned tomato sauce'],[/^eggs?$/,'egg whole cooked boiled'],[/^(white )?rice$/,'rice white boiled unsalted'],[/^chicken breasts?$/,'chicken breast grilled without skin'],[/^(back )?bacon$|^rashers?$/,'bacon rashers back grilled'],[/^sausages?$/,'sausages pork grilled'],[/^milk$/,'milk semi skimmed pasteurised average'],[/^bread$/,'bread wheat white'],[/^butter$/,'butter salted'],[/^cheese sandwich$/,'sandwich cheese'],[/^ham sandwich$/,'sandwich ham butter'],[/\bcorn ?flakes\b/,'breakfast cereal cornflakes'],[/\blager\b/,'lager standard'],[/\bbattered fish\b|\bfish supper\b/,'fish battered fried'],[/\bmash(ed potato(es)?)?\b/,'potato mashed'],[/\bcheddar\b/,'cheese cheddar english'],
 [/\bspag bol\b|\bspag\b/,'spaghetti bolognese'],[/\bfry[- ]up\b|\bfull english\b/,'egg bacon sausage'],[/\bbiscuits?\b/,'cookie biscuit'],[/\bscones?\b/,'scone'],[/\bsweets\b/,'candies'],[/\bfizzy drink|\bcoke\b|\bcola\b/,'carbonated cola'],
 [/\bsquash\b(?! soup)/,'fruit drink concentrate diluted'],[/\btoast\b/,'bread white toasted'],[/\bomelette\b/,'omelette'],[/\bpasty\b/,'pasty'],[/\bkebab\b/,'kebab'],[/\bsarnie|\bbutty\b/,'sandwich'],[/\bcuppa\b|\bcup of tea\b/,'tea brewed'],[/^pint$/,'lager standard']];
function feLoad(rows){FE.rows=rows;FE.tok=rows.map(r=>{const parts=r[0].split(',');return{all:new Set(feToks(r[0])),head:new Set(feToks(parts[0])),n:feToks(r[0]).length}});
 const df={};FE.tok.forEach(t=>t.all.forEach(w=>df[w]=(df[w]||0)+1));const N=rows.length;FE.idf={};for(const w in df)FE.idf[w]=Math.log(1+N/df[w]);
 FE.idx={};FE.tok.forEach((t,i)=>t.all.forEach(w=>(FE.idx[w]=FE.idx[w]||[]).push(i)))}
const FESTOP=new Set(['of','a','an','the','some','my','with','and','on','in','bit','lot','little','homemade','home','made','plain','fresh','x']);
const FEBAD=['raw','dry','dehydrated','powder','uncooked','frozen','concentrate','condensed','canned','intended','prepacked','sugar','unprepared','mix','babyfood','deli','roll','breaded','tender','nugget','stuffing','glazed','batter','compote','turnover','juice','flour','starch','souffle','tart','cake','drink','dip','snack','alcohol','free'];
const FEFRESH=/apple|banana|orange|pear|grape|berry|berries|melon|mango|pineapple|kiwi|peach|plum|cherr|tomato|carrot|cucumber|lettuce|pepper|celery|avocado|satsuma|clementine|nectarine|apricot|fig|lime|lemon|radish|spinach|rocket|arugula|watercress/;
const FEMEAT=/beef|pork|chicken|lamb|turkey|duck|fish|salmon|cod|tuna|haddock|egg|rice|pasta|spaghetti|potato|bean|lentil|oat|flour|bacon|sausage|mince|noodle|prawn|shrimp|veal|ham/;
const FEDROP=/\b(\d+(\.\d+)?\s*(kg|g|grams?|ml|l|litres?|oz)|\d+(\.\d+)?|of|some|a|an|one|two|three|four|five|six|half|couple|few|double|tiny|small|smaller|little|petite|mini|light|medium|regular|normal|average|standard|moderate|usual|large|big|bigger|huge|massive|gigantic|giant|enormous|jumbo|generous|heaped|hearty|xl|supersize|mega|monster|bowls?|plates?|portions?|servings?|slices?|pieces?|cups?|mugs?|glass(es)?|handfuls?|tbsps?|tablespoons?|spoonfuls?|tsps?|teaspoons?|cans?|tins?|packs?|packets?|bags?|bars?|scoops?|rashers?|pints?|shots?|squares?|wedges?|fillets?|cubes?)\b/g;
function feMatch(q){q=q.toLowerCase().replace(FEDROP,' ').replace(/\s+/g,' ').trim();if(!q)return[];let qq=q;FEALIAS.forEach(([re,to])=>{if(re.test(qq))qq=qq.replace(re,' '+to+' ')});
 const raw=feToks(q),qt=[...new Set(feToks(qq).filter(w=>!FESTOP.has(w)))];if(!qt.length)return[];
 const known=qt.filter(w=>FE.idf[w]||Object.keys(FE.idx).some(k=>k.startsWith(w)&&w.length>=4));
 const has=(t,w)=>t.all.has(w)||(w.length>=4&&[...t.all].some(x=>x.startsWith(w)));
 const cand=new Set();qt.forEach(w=>{(FE.idx[w]||[]).forEach(i=>cand.add(i));if(w.length>=5&&!FE.idx[w])for(const k in FE.idx)if(k.startsWith(w))FE.idx[k].forEach(i=>cand.add(i))});
 const tot=qt.reduce((a,w)=>a+(FE.idf[w]||3),0),res=[];
 cand.forEach(i=>{const t=FE.tok[i];let s=0,hd=0;qt.forEach(w=>{if(has(t,w)){s+=FE.idf[w]||3;if(t.head.has(w))hd+=1}});const cov=s/tot;if(cov<.45)return;
  let ex=0;t.all.forEach(w=>{if(!qt.includes(w)&&!qt.some(q=>w.startsWith(q)))ex+=Math.min(FE.idf[w]||0,6)});let sc=cov*10+hd*.4-ex*.06;
  const nl=FE.rows[i][0].toLowerCase(),fresh=FEFRESH.test(nl)&&!FEMEAT.test(nl);FEBAD.forEach(b=>{if(b==='raw'&&fresh)return;if(t.all.has(b)&&!raw.includes(b))sc-=b==='raw'||b==='dry'||b==='powder'||b==='dehydrated'?2.2:.9});
  if(/cooked|prepared|boiled|roasted|grilled|baked|fried|brewed|toasted/.test(FE.rows[i][0])&&!raw.includes('raw'))sc+=.35;
  const nm=FE.rows[i][0],first=feToks(nm)[0];if(qt.includes(first))sc+=1;if(/\(average\)/.test(nm))sc+=.5;
  if(/, raw\b/.test(nl)&&fresh)sc+=.8;
  if(FE.rows[i][5]==='K')sc+=.7;else if(FE.rows[i][5]==='C')sc+=.25;if(/^Fast foods|^[A-Z]{3,}/.test(FE.rows[i][0]))sc-=.6;
  res.push([i,sc])});
 return res.sort((a,b)=>b[1]-a[1]).slice(0,6).map(x=>x[0])}
// portions: typical weights in grams (medium), from common UK serving sizes; always shown so they can be corrected
const FEUNIT={bowl:350,plate:400,portion:300,serving:300,slice:36,piece:50,cup:240,mug:250,glass:200,handful:30,tbsp:15,tablespoon:15,spoonful:15,tsp:5,teaspoon:5,can:330,tin:400,pack:45,packet:45,bag:40,bar:45,scoop:30,rasher:25,pint:568,shot:30,square:8,wedge:40,fillet:140,breast:160,thigh:90,leg:180,cube:10};
const FECOUNT=[[/\begg/,50],[/\bbanana/,120],[/\bapple/,180],[/\borange\b/,150],[/\bsausage/,45],[/\bbacon/,25],[/\bpotato/,175],[/\bchicken breast/,160],[/\bburger/,110],[/\bcroissant/,60],[/\bbagel/,90],[/\bmuffin/,70],[/\bcookie|biscuit/,12],[/\bcrumpet/,55],[/\bwrap\b|tortilla/,60],[/\bpitta|pita/,60],[/\bnaan/,160],[/\bavocado/,140],[/\btomato\b/,85],[/\bcarrot/,60],[/\bsteak/,225],[/\bpie\b/,200],[/\bpasty/,230],[/\bpizza\b/,450],[/\bsandwich|sarnie|butty/,200],[/\bsamosa/,50],[/\bdoughnut|donut/,60],[/\bscone/,70],[/\byogh?urt/,125],[/\bkiwi/,70],[/\bpeach|pear|nectarine/,150],[/\bsatsuma|clementine|mandarin|tangerine/,70],[/\bplum\b/,60],[/\btoast\b/,36],[/\bbeer|lager|cider/,568],[/\bwine/,175],[/\bcoffee|tea\b|latte/,250],[/\bjuice|smoothie|cola|drink/,250]];
const FEWORDN={a:1,an:1,one:1,two:2,three:3,four:4,five:5,six:6,half:.5,couple:2,few:3,double:2};
// size words people type, folded into three sizes; weights for small and large follow typical UK portion ranges
const FESZW={s:['tiny','little','petite','mini','small','smaller','light','dainty','kids','child'],m:['medium','regular','normal','average','standard','moderate','usual','ordinary'],l:['large','big','bigger','massive','gigantic','huge','giant','enormous','jumbo','generous','heaped','hearty','xl','supersize','mega','monster','biggest','largest','king']};
const FESZM={s:.7,m:1,l:1.4},FESZN={s:'Small',m:'Medium',l:'Large'};
const FESIZE={};for(const k in FESZW)FESZW[k].forEach(w=>FESIZE[w]=FESZM[k]);
const feSizeOf=s=>{for(const k in FESZW)for(const w of FESZW[k])if(new RegExp('\\b'+w+'\\b').test(s))return k;if(/\bextra[- ]large\b|\bx-?large\b/.test(s))return'l';return null};
const FEMEAL=[[/\bfish and chips\b/,'battered fish, chips'],[/\bbeans on toast\b/,'half tin of baked beans, 2 slices of toast'],[/\b(full english|fry[- ]up)( breakfast)?\b/,'2 sausages, 2 rashers of bacon, fried egg, half tin of baked beans, slice of toast'],[/\bbangers and mash\b/,'2 sausages, mashed potato'],[/\bcheese on toast\b/,'2 slices of toast, 40g cheddar']];
function feSplit(s){s=s.trim().toLowerCase();FEMEAL.forEach(([re,to])=>{s=s.replace(re,to)});// keep known pairs together
 const keep=/fish and chips|mac(aroni)? and cheese|salt and vinegar|sweet and sour|bangers and mash|beans on toast|cheese and onion|ham and cheese|bread and butter|chilli con carne|chili con carne|peanut butter and jam|cheese and tomato/g,ph=[];s=s.replace(keep,m=>{ph.push(m);return'\u0001'+(ph.length-1)+'\u0001'});
 return s.split(/\s*(?:,|\+|&|\band\b|\bwith\b|\bplus\b|\bon\b)\s*/).map(x=>x.replace(/\u0001(\d+)\u0001/g,(m,i)=>ph[+i])).filter(x=>x.trim())}
function fePortion(q,row){const s=q.toLowerCase();let g=null,lbl='',n=1,mult=1;
 const m=s.match(/(\d+(?:\.\d+)?)\s*(kg|g|grams?|ml|l|litres?|oz)\b/);if(m){const v=+m[1],u=m[2];g=u==='kg'||u==='l'||/^litre/.test(u)?v*1000:u==='oz'?v*SWL.units.G_PER_OZ:v;return{g:Math.round(g),base:Math.round(g),lbl:`${m[1]} ${u}`,fixed:1}}
 const nm=s.match(/^(\d+(?:\.\d+)?|a|an|one|two|three|four|five|six|half|couple|few|double)\b/);if(nm){n=FEWORDN[nm[1]]??+nm[1]}if(/\bhalf\b/.test(s)&&!nm)n=.5;
 const sz=feSizeOf(s);if(sz){mult=FESZM[sz];lbl=''}
 let unit=null;for(const k in FEUNIT)if(new RegExp('\\b'+k+'s?\\b').test(s)){unit=k;break}
 const name=row?row[0].toLowerCase():s;
 if(unit){let base=FEUNIT[unit];if(unit==='bowl'&&/cereal|flakes|muesli|granola|cornflake|bran/.test(s))base=45;if(unit==='bowl'&&/soup/.test(s))base=300;if(unit==='bowl'&&/porridge|oat/.test(s))base=250;if(unit==='slice'&&/pizza/.test(s))base=110;if(unit==='slice'&&/cake|pie|quiche|tart/.test(s))base=90;if(unit==='slice'&&/ham|turkey|cheese/.test(s))base=20;if(unit==='glass'&&/wine/.test(s))base=175;
  return{base:Math.round(base*n),g:Math.round(base*n*mult),sz,lbl:[n!==1?n:'',unit+(n>1?'s':'')].filter(Boolean).join(' ')}}
 let cw=null;for(const [re,w] of FECOUNT)if(re.test(s)){cw=w;break}
 const DEFP=[[/porridge|oat flakes.*cooked|oats.*cooked/,250],[/cereal|corn flakes|muesli|granola|bran flakes/,45],[/\brice\b/,180],[/pasta|spaghetti|penne|noodle/,230],[/french fries|chips/,165],[/beans, baked|baked beans/,200],[/milk/,s.match(/cereal|flakes|porridge|tea|coffee/)?125:250],[/cheese/,30],[/butter|margarine/,10],[/salad|lettuce/,80],[/broccoli|carrot|peas|sweetcorn|cabbage|spinach|cauliflower|green bean|french bean|vegetable/,80],[/soup/,300],[/nut|almond|cashew|peanut/,30],[/chocolate/,45],[/snacks, potato chips|crisps/,30],[/cake|brownie|cheesecake/,80],[/ham|turkey slices|salami/,30],[/chicken|turkey|pork|lamb|beef|salmon|cod|fish/,150],[/^(hummus|houmous|dip|sauce|ketchup|mayonnaise|dressing)/,30],[/\bjam\b|honey|syrup|spread/,15],[/avocado/,70]];
 const dish=/-style pasta|pasta with|bolognese|carbonara|lasagn|curry|risotto|pie|stew|casserole|chilli|chili|soup|salad|stir|noodle|paella|tagine|hotpot|shepherd|cottage|moussaka|gratin|ravioli|moussaka/.test(name+' '+s);
 let base;if(cw){base=cw*n;lbl=nm?(n===.5?'half':String(nm[1]==='a'||nm[1]==='an'?'one':nm[1])):'one'}else if(dish){base=350*n;lbl='portion'}else{for(const [re,w] of DEFP)if(re.test(name)){base=w*n;break}base=base||100*n;lbl='portion'}
 return{base:Math.round(base),g:Math.round(base*mult),sz,lbl}}
function feEstimate(text){return feSplit(text).map(part=>{const c=feMatch(part);const row=c.length?FE.rows[c[0]]:null;const p=fePortion(part,row);return{q:part,c,pick:0,g:p.g,base:p.base,sz:p.sz||null,asked:!!p.sz,lbl:p.lbl,fixed:p.fixed}})}
function feMac(it){const r=FE.rows[it.c[it.pick]];if(!r)return{k:0,p:0,f:0,c:0};const x=it.g/100;return{k:Math.round(r[1]*x),p:Math.round(r[2]*x*10)/10,f:Math.round(r[3]*x*10)/10,c:Math.round(r[4]*x*10)/10}}
/* ---------- describe a meal: offline estimates from food tables, plus shop-bought products from Open Food Facts ---------- */
// Data: UK CoFID 2021 (McCance and Widdowson's, PHE/Quadram, Open Government Licence) first, then CIQUAL 2020 (ANSES, Etalab Open Licence),
// USDA SR Legacy (public domain) and the Canadian Nutrient File (Health Canada, OGL), the last three via the NutrienTrackeR package. Per 100 g; 17,700 foods; loaded the first time someone describes a meal, then kept on the phone.
// Portion size is the biggest source of error in food logging, and errors grow with meal size: diners were within about 3% on small meals but
// underestimated large ones by about 38% (Wansink & Chandon 2006, Annals of Internal Medicine). So when no size is given, Swell asks for one,
// any size word maps to Small, Medium or Large, and the assumed weight is always shown and easy to change.
let DSC=null,FELOAD=null;
(function(){const st=document.createElement('style');st.textContent=`
.dsc{display:flex;gap:8px;margin:0 0 6px}.dsc input{flex:1;margin:0}.dsc .btn{margin:0;flex:none}
.dsr{margin:6px 0 14px;display:flex;flex-direction:column;gap:8px}
.dsi{background:rgba(255,255,255,.06);border-radius:16px;padding:10px 12px;display:flex;flex-direction:column;gap:6px}
.dsi select{margin:0;padding:8px 10px;font-size:14px}
.dsi .dsg{display:flex;align-items:center;gap:8px;font-size:13px;color:var(--dim)}
.dsi .dsg{flex-wrap:nowrap}.dsi .dsg input{width:76px;margin:0;padding:6px 8px;text-align:center}
.dssz{width:auto;margin:0;padding:6px 28px 6px 10px;font-size:14px}.dssz.ask{outline:2px solid rgba(143,227,255,.85);outline-offset:1px;animation:dsask 1.8s ease-in-out 3}@keyframes dsask{50%{outline-color:rgba(143,227,255,.25)}}
@media (prefers-reduced-motion:reduce){.dssz.ask{animation:none}}
.dsi .dsm{font-size:13px;color:var(--dim)}.dsi .dsm b{color:#fff}
.dst{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:4px 2px 0}.dst b{font-size:16px}
.dsoff{display:flex;flex-direction:column;gap:6px}.dsoff button{text-align:left;padding:10px 12px;border-radius:14px;background:rgba(255,255,255,.06);border:0;color:inherit;font:inherit}.dsoff small{display:block;color:var(--dim);font-size:12.5px}
.dscr{font-size:11.5px;color:var(--dim);opacity:.75;margin:2px 2px 0}`;document.head.appendChild(st)})();
function feReady(){if(FE.rows)return Promise.resolve();if(!FELOAD)FELOAD=fetch('food/foods-4.json').then(r=>{if(!r.ok)throw 0;return r.json()}).then(feLoad).catch(e=>{FELOAD=null;throw e});return FELOAD}
const feMacApp=it=>{if(it.off){const x=it.g/100,o=it.off;return{k:Math.round(o.k*x),p:Math.round(o.p*x*10)/10,f:Math.round(o.f*x*10)/10,c:Math.round(o.c*x*10)/10,fb:o.fb!=null?Math.round(o.fb*x*10)/10:null}}return feMac(it)};
function dscHTML(){let h=`<div class="dsc"><input data-dsc placeholder="Describe it: large bowl of spaghetti bolognese" value="${esc(DSC?DSC.text:'')}" enterkeyhint="go" autocomplete="off"><button class="btn on" data-a="dscgo">Estimate</button></div>`;
 if(!DSC)return h+'<p class="dscr" style="margin-bottom:12px">Swell estimates the macros from food tables, and shows the portion it assumed so you can adjust it.</p>';
 if(DSC.st==='load')return h+'<p class="sm">Getting the food list ready. This happens once.</p>';
 if(DSC.st==='err')return h+'<p class="sm">Couldn’t load the food list. Check your signal and try again.</p>';
 const it=DSC.items||[],tot={k:0,p:0,f:0,c:0};
 h+=`<div class="dsr">${it.map((x,i)=>{const m=feMacApp(x);for(const k in tot)tot[k]+=m[k];
  const opts=x.off?`<option>${esc(x.off.n)}</option>`:x.c.length?x.c.map((ri,j)=>`<option value="${j}" ${j===x.pick?'selected':''}>${esc(FE.rows[ri][0])}</option>`).join(''):'<option>No match. Try other words, or search products</option>';
  return`<div class="dsi"><select data-dsp="${i}" aria-label="Which food">${opts}</select><div class="dsg">${x.fixed?'':`<select data-dssz="${i}" class="dssz ${x.asked?'':'ask'}" aria-label="Portion size">${x.asked?'':'<option value="" selected disabled>How big?</option>'}${['s','m','l'].map(k=>`<option value="${k}" ${x.asked&&x.sz===k?'selected':''}>${FESZN[k]}</option>`).join('')}</select>`}<input type="number" inputmode="numeric" data-dsg="${i}" value="${x.g}" aria-label="Grams"><span>g</span><button class="glink" data-a="dsrm" data-i="${i}" style="margin-left:auto">Remove</button></div><div class="dsm">${esc((x.lbl||'portion').replace(/^./,c=>c.toUpperCase()))}${x.fixed||x.asked?'':', medium for now'} · <b>${m.k} kcal</b> · ${m.p}g protein · ${m.f}g fat · ${m.c}g carbs</div></div>`}).join('')}
 ${DSC.off?`<div class="dsoff">${DSC.off.st==='load'?'<p class="sm">Searching products…</p>':DSC.off.st==='wait'?`<p class="sm">That’s a lot of searches. Try again in ${DSC.off.wait} seconds.</p>`:DSC.off.st==='err'?'<p class="sm">Product search needs a signal. Try again in a moment.</p>':DSC.off.list.length?DSC.off.list.map((o,j)=>`<button data-a="dsoffp" data-i="${j}">${esc(o.n)}<small>${o.b?esc(o.b)+' · ':''}${o.k} kcal per 100 g${o.sq?` · serving ${o.sq} g`:''}</small></button>`).join(''):'<p class="sm">No products found. Try the brand and product name.</p>'}</div>`:''}
 <div class="dst"><span><b>${Math.round(tot.k)} kcal</b><br><small class="sm" style="margin:0">${Math.round(tot.p)}g protein · ${Math.round(tot.f)}g fat · ${Math.round(tot.c)}g carbs</small></span><button class="btn on" data-a="dsuse" ${it.length?'':'disabled'}>Use this</button></div>
 <button class="glink" data-a="dsoff">Shop-bought? Search products</button></div>
 <p class="dscr">Food data: McCance and Widdowson’s (UK CoFID), CIQUAL (ANSES), USDA, Health Canada${DSC.off?', Open Food Facts':''}. Estimates, so adjust if you know better.</p>`;
 return h}
function dscPaint(){const c=$('#app .dscw');if(c){c.innerHTML=dscHTML();return true}return false}
{const _d=diet;diet=function(){const h=_d.apply(this,arguments);return h.replace(/(<div class="card"><h2>Log a meal<\/h2>(?:<p class="sm"[^>]*>Your usuals[\s\S]*?<\/div>)?)/,`$1<div class="dscw">${dscHTML()}</div>`)}}
async function dscRun(text){text=(text||'').trim();if(!text)return;DSC={text,st:'load'};dscPaint();
 try{await feReady()}catch(_){DSC.st='err';return dscPaint()}DSC={text,items:feEstimate(text)};dscPaint()}
async function dscOff(){if(!DSC)return;const q=DSC.text.trim();if(!q)return;const now=Date.now(),qq=(S.offq||[]).filter(t=>now-t<60e3);
 if(qq.length>=10){DSC.off={st:'wait',wait:Math.ceil((qq[0]+60e3-now)/1000),list:[]};return dscPaint()}qq.push(now);S.offq=qq;save();DSC.off={st:'load',list:[]};dscPaint();
 try{const u=`https://world.openfoodfacts.org/cgi/search.pl?search_terms=${encodeURIComponent(q.replace(FEDROP,' '))}&search_simple=1&action=process&json=1&page_size=8&fields=product_name,product_name_en,brands,nutriments,serving_quantity&app_name=Swell`;
  const ctl=new AbortController(),to=setTimeout(()=>ctl.abort(),9000),r=await fetch(u,{signal:ctl.signal});clearTimeout(to);if(r.status===429){DSC.off={st:'wait',wait:60,list:[]};return dscPaint()}const j=await r.json();
  const list=(j.products||[]).map(p=>{const n=p.nutriments||{},k=+n['energy-kcal_100g']||(+n.energy_100g?Math.round(SWL.units.kjToKcal(n.energy_100g)):0);return{n:(p.product_name_en||p.product_name||'').trim(),b:(p.brands||'').split(',')[0].trim(),k:Math.round(k),p:+n.proteins_100g||0,f:+n.fat_100g||0,c:+n.carbohydrates_100g||0,fb:n.fiber_100g!=null&&n.fiber_100g!==''&&!isNaN(+n.fiber_100g)?+n.fiber_100g:null,sq:Math.round(+p.serving_quantity||0)}}).filter(o=>o.n&&o.k);
  if(DSC)DSC.off={st:'ok',list}}catch(_){if(DSC)DSC.off={st:'err',list:[]}}dscPaint()}
document.addEventListener('focusin',e=>{if(e.target.matches&&e.target.matches('[data-dsc]'))feReady().catch(()=>{})});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.matches&&e.target.matches('[data-dsc]')){e.preventDefault();e.target.blur();dscRun(e.target.value)}});
document.addEventListener('input',e=>{const t=e.target;if(!t.matches)return;if(t.matches('[data-dsc]')){if(DSC)DSC.text=t.value;else DSC=null;return}
 if(t.matches('[data-dsg]')&&DSC){const it=DSC.items[+t.dataset.dsg];if(!it)return;it.g=Math.max(0,+t.value||0);const m=feMacApp(it),box=t.closest('.dsi').querySelector('.dsm');box.innerHTML=`${esc((it.lbl||'portion').replace(/^./,c=>c.toUpperCase()))} · <b>${m.k} kcal</b> · ${m.p}g protein · ${m.f}g fat · ${m.c}g carbs`;
  const tot={k:0,p:0,f:0,c:0};DSC.items.forEach(x=>{const y=feMacApp(x);for(const k in tot)tot[k]+=y[k]});const tb=$('#app .dst span');if(tb)tb.innerHTML=`<b>${Math.round(tot.k)} kcal</b><br><small class="sm" style="margin:0">${Math.round(tot.p)}g protein · ${Math.round(tot.f)}g fat · ${Math.round(tot.c)}g carbs</small>`}},true);
document.addEventListener('change',e=>{const t=e.target;if(t.matches&&t.matches('[data-dsp]')&&DSC){const it=DSC.items[+t.dataset.dsp];if(it&&!it.off){it.pick=+t.value;const p=fePortion(it.q,FE.rows[it.c[it.pick]]);if(!it.fixed&&!it.touched){it.base=p.base;it.g=Math.round(p.base*FESZM[it.sz||'m']);it.lbl=p.lbl}}dscPaint()}
 if(t.matches&&t.matches('[data-dssz]')&&DSC){const it=DSC.items[+t.dataset.dssz];if(it){it.sz=t.value;it.asked=true;it.touched=0;it.g=Math.round((it.base||it.g)*FESZM[it.sz])}dscPaint()}
 if(t.matches&&t.matches('[data-dsg]')&&DSC){const it=DSC.items[+t.dataset.dsg];if(it)it.touched=1;dscPaint()}},true);
window.addEventListener('click',e=>{const el=e.target.closest('[data-a=dscgo],[data-a=dsuse],[data-a=dsrm],[data-a=dsoff],[data-a=dsoffp]');if(!el)return;e.stopImmediatePropagation();e.preventDefault();const a=el.dataset.a;
 if(a==='dscgo'){const i=$('#app [data-dsc]');return dscRun(i?i.value:'')}
 if(a==='dsrm'){DSC.items.splice(+el.dataset.i,1);return dscPaint()}
 if(a==='dsoff')return dscOff();
 if(a==='dsoffp'){const o=DSC.off.list[+el.dataset.i];if(!o)return;const g=o.sq||100,it={q:o.n,c:[],pick:0,g,lbl:o.sq?'one serving':'100 g',off:o};
  // a product usually replaces a description that found nothing, or a single item
  if(DSC.items.length<=1)DSC.items=[it];else DSC.items.push(it);DSC.off=null;return dscPaint()}
 if(a==='dsuse'){const tot={k:0,p:0,f:0,c:0};DSC.items.forEach(x=>{const y=feMacApp(x);for(const k in tot)tot[k]+=y[k]});const t=DSC.text.trim();
  M={...M,n:t.charAt(0).toUpperCase()+t.slice(1),k:Math.round(tot.k),p:Math.round(tot.p),f:Math.round(tot.f),c:Math.round(tot.c)};DSC=null;render();
  setTimeout(()=>{const b=$('#app [data-a=addm]');if(b){b.scrollIntoView({block:'center',behavior:MRM()?'auto':'smooth'});b.animate&&b.animate([{transform:'scale(1)'},{transform:'scale(1.06)'},{transform:'scale(1)'}],{duration:500,delay:250})}toast('Filled in. Check it over, then tap Add meal.')},60)}},true);
{const R=RELEASES.find(r=>r.v==='2026.11.23');if(R)R.items.push({i:'<path d="M4 6h16M4 12h10M4 18h13"/>',h:'Describe a meal',p:'Type something like “large bowl of spaghetti bolognese” in Log a meal. Swell estimates the macros from UK food tables, asks how big it was if you don’t say, and can search shop-bought products too.'})}
