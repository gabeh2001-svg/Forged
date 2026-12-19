// Vitamins and minerals (2.0 Phase 2, from v75 and v78). Pure: meals, supplements and sex in, answers out.
// From the v78 notes:
// - Targets are the UK Reference Nutrient Intakes for adults 19 to 64 (COMA 1991, Dietary Reference Values), vitamin D
//   10 µg (SACN 2016), and EFSA adequate intakes where the UK has no RNI (vitamins E and K). An RNI covers 97.5% of people,
//   so being a little under on one day isn't a deficiency. That's why Swell looks at the week, and calls a gap "low" under
//   two thirds of the RNI on average (around the Estimated Average Requirement, which is about 77% of the RNI).
// - Upper limits: sodium 2.4 g (6 g salt, SACN 2003), saturated fat 20 g (women) or 30 g (men) and total sugars 90 g
//   (UK label reference intakes). Safe upper levels for vitamins and minerals come from the Expert Group on Vitamins and
//   Minerals (EVM 2003). Most high readings come from supplements, so Swell says so.
// - Sweeteners: WHO's 2023 guideline advises against relying on non-sugar sweeteners to control weight. JECFA (2023) kept
//   aspartame's acceptable daily intake at 40 mg per kg; at 200 to 300 mg a can, a 70 kg adult would need 9 to 14 cans a
//   day to pass it. Swell counts sweetened drinks and gives the number for your weight, without alarm.
// - Coverage: many foods have no nutrient figures, so Swell says how many meals the view is based on.
// - Supplements count when ticked, read from their name and dose (for example "Vitamin D 25 µg"); a multivitamin is
//   counted at 100% of the label reference values for vitamins (EU 1169/2011 Annex XIII), which is typical.

// key: [name, unit, UK reference intake (a number, or [men, women]), safe upper level or null, what it does, low, foods]
export const MN={
 kp:['Potassium','mg',3500,null,'Keeps your heart rhythm, muscles and nerves working, and helps control blood pressure.','Low levels can bring tiredness, weakness and cramps.','Potatoes, bananas, beans and lentils, spinach, yoghurt.'],
 ca:['Calcium','mg',700,1500,'Builds and keeps bones and teeth strong, and helps muscles contract.','Low intake over years weakens bones.','Milk, yoghurt, cheese, fortified plant milks, tofu set with calcium, sardines.'],
 mg:['Magnesium','mg',[300,270],400,'Turns food into energy and helps muscles and nerves work.','Low levels can bring cramps, tiredness and poor sleep.','Nuts, seeds, wholegrains, beans, dark leafy greens, dark chocolate.'],
 fe:['Iron','mg',[8.7,14.8],17,'Makes the haemoglobin that carries oxygen in your blood.','Low iron brings tiredness, breathlessness and pale skin. Heavy periods raise needs.','Red meat, beans and lentils, fortified cereals, tofu, dark leafy greens (with vitamin C to absorb it).'],
 zn:['Zinc','mg',[9.5,7],25,'Supports the immune system, wound healing and how you taste and smell.','Low zinc can slow healing and dull appetite.','Meat, shellfish, cheese, beans, nuts and seeds, wholegrains.'],
 se:['Selenium','µg',[75,60],450,'Protects cells from damage and helps the thyroid and immune system.','Low intake is common in the UK because of soil levels.','Brazil nuts (one or two is plenty), fish, eggs, meat.'],
 io:['Iodine','µg',140,940,'Makes thyroid hormones, which control how fast your body uses energy.','Low iodine can affect the thyroid. Plant milks often have none.','Milk, yoghurt, fish, eggs, iodine-fortified plant milks.'],
 va:['Vitamin A','µg',[700,600],1500,'Keeps your eyes, skin and immune system healthy.','Low intake affects night vision and immunity.','Carrots, sweet potato, spinach, eggs, cheese.'],
 vd:['Vitamin D','µg',10,100,'Helps you absorb calcium for bones, teeth and muscles.','Hard to get from food. The NHS advises 10 µg a day from October to March in the UK.','Oily fish, eggs, fortified cereals and spreads, or a supplement.'],
 ve:['Vitamin E','mg',[13,11],540,'Protects cells from damage and supports skin and eyes.','Rarely low.','Nuts, seeds, plant oils, avocado.'],
 vk:['Vitamin K','µg',70,null,'Helps blood clot and keeps bones healthy.','Rarely low in adults.','Leafy greens, broccoli, cabbage, vegetable oils.'],
 b1:['Thiamin (B1)','mg',[1,.8],null,'Helps release energy from food and keeps nerves healthy.','Low intake brings tiredness and irritability.','Wholegrains, pork, peas, beans, fortified cereals.'],
 b2:['Riboflavin (B2)','mg',[1.3,1.1],null,'Releases energy from food and keeps skin and eyes healthy.','Low intake can cause sore lips and mouth.','Milk, eggs, mushrooms, fortified cereals.'],
 b3:['Niacin (B3)','mg',[17,13],null,'Releases energy from food and keeps skin and nerves healthy.','Rarely low.','Meat, fish, wheat flour, eggs, peanuts.'],
 b6:['Vitamin B6','mg',[1.4,1.2],10,'Helps the body use protein and make red blood cells.','Low intake can cause tiredness and a sore tongue.','Poultry, fish, potatoes, bananas, chickpeas.'],
 b9:['Folate','µg',200,1000,'Helps make healthy red blood cells. Vital before and in early pregnancy (400 µg folic acid advised).','Low folate can cause a type of anaemia and tiredness.','Leafy greens, broccoli, chickpeas, peas, fortified cereals.'],
 b12:['Vitamin B12','µg',1.5,2000,'Keeps nerves healthy and helps make red blood cells.','Low B12 brings tiredness and tingling. Vegans need fortified foods or a supplement.','Meat, fish, milk, cheese, eggs, fortified plant milks and yeast extract.'],
 vc:['Vitamin C','mg',40,1000,'Protects cells, helps wounds heal and helps you absorb iron.','Low intake slows healing and can bring bleeding gums.','Kiwis, peppers, oranges, strawberries, broccoli, potatoes.']};
export const MNK=Object.keys(MN);
// supplements, read from the name and dose: [key, pattern, a usual dose if none is written]; a multivitamin counts at
// 100% of the EU label reference values
export const SUPRX=[['vd',/vitamin\s*d|\bd3\b|cholecalciferol/,10],['vc',/vitamin\s*c|ascorb/,null],['b12',/b\s*-?12|cobalamin/,null],['b9',/folic|folate/,400],['fe',/\biron\b|ferrous/,14],['zn',/\bzinc\b/,null],['mg',/magnesium/,null],['ca',/calcium/,null],['io',/iodine|kelp/,null],['se',/selenium/,null],['kp',/potassium/,null],['b6',/\bb\s*-?6\b|pyridoxine/,null],['ve',/vitamin\s*e\b/,null],['va',/vitamin\s*a\b/,null],['vk',/vitamin\s*k/,null]];
export const MULTI={va:800,vd:5,ve:12,vk:75,vc:80,b1:1.1,b2:1.4,b3:16,b6:1.4,b9:200,b12:2.5,fe:14,zn:10,se:55,io:150};
// add one set of nutrients into another (times f)
export const add=(a,b,f=1)=>{if(!b)return a;for(const k in b)a[k]=(a[k]||0)+b[k]*f;return a};
export const rni=(k,male)=>{const v=MN[k][2];return Array.isArray(v)?v[male?0:1]:v};
export const pct=(k,v,male)=>Math.round(v/rni(k,male)*100);
// what a supplement adds, from its name and dose ("Vitamin D 25 µg", "2 capsules", IU converted)
export function supplement(x){const s=`${x.n||''} ${x.dose||''}`.toLowerCase(),o={};if(/multi ?vit|a-?z|centrum|wellman|wellwoman|perfectil/.test(s)){Object.assign(o,MULTI)}
 SUPRX.forEach(([k,re,def])=>{if(!re.test(s))return;const unit=MN[k][1];let v=null;const m=s.match(/(\d+(?:\.\d+)?)\s*(mg|µg|ug|mcg|iu)\b/);
  if(m){let n=+m[1],u=m[2];if(u==='iu')n=k==='vd'?n/40:k==='ve'?n*.67:k==='va'?n*.3:n;else if((u==='mg')!==(unit==='mg'))n=u==='mg'?n*1000:n/1000;v=n}else v=def;if(v!=null)o[k]=v});
 const n=s.match(/(\d+)\s*(tablets?|capsules?|softgels?|gummies)/);const f=n?Math.min(4,+n[1]):1;for(const k in o)o[k]*=f;return o}
// one day: meals (each may carry mi), the supplements list and the ids ticked off that day
export function day({meals=[],sups=[],taken=[]}){const o={},sup={};let have=0,n=0;meals.forEach(x=>{n++;if(x.mi&&Object.keys(x.mi).length){have++;add(o,x.mi)}});
 sups.forEach(x=>{if(taken.includes(x.id))add(sup,supplement(x))});add(o,sup);return{o,sup,have,n}}
// several days (results of day()): the average per day over days with any data
export function range(days){const R={},S2={};let have=0,n=0,dn=0;days.forEach(r=>{if(r.have||Object.keys(r.sup).length){dn++;add(R,r.o);add(S2,r.sup)}have+=r.have;n+=r.n});
 const per={};MNK.forEach(k=>per[k]=dn?(R[k]||0)/dn:0);return{per,sup:S2,dn,have,n,na:dn?(R.na||0)/dn:0}}
// sweetened drinks in a day: from scanned additives (E950 to E969, steviol glycosides) or the name
export const SWRE=/\b(diet|zero|sugar[- ]?free|no added sugar|max)\b|sucralose|aspartame|acesulfame|stevia/i;
export function sweetCount({meals=[],drk=[],cafl=[]}){let n=0;meals.forEach(x=>{if(x.sw||x.drink&&SWRE.test(x.n||''))n++});drk.forEach(x=>{if(x.sw)n++});cafl.forEach(x=>{if(x.scan&&x.sw&&!x.inMeal)n++});return n}
// what to watch in a day: salt, sugar, saturated fat, anything over its safe upper level, sweeteners (kg: body weight)
export function watch({meals=[],day:r,male,sweet=0,kg}){const out=[];let sug=0,sf=0,anyS=false,anyF=false;meals.forEach(x=>{if(x.sug!=null){sug+=+x.sug;anyS=true}if(x.sf!=null){sf+=+x.sf;anyF=true}});
 const na=r.o.na||0;if(na>2400)out.push(['Salt',`About ${(na*2.5/1000).toFixed(1)} g of salt today, over the 6 g a day guide. Ready meals, bread, cheese and sauces are the usual sources.`]);
 if(anyS&&sug>90)out.push(['Sugar',`${Math.round(sug)} g of sugars today, over the 90 g label reference.`]);
 const sfl=male?30:20;if(anyF&&sf>sfl)out.push(['Saturated fat',`${Math.round(sf)} g today, over the ${sfl} g guide. Butter, cheese, fatty meat and pastry are common sources.`]);
 MNK.forEach(k=>{const ul=MN[k][3];if(ul&&(r.o[k]||0)>ul)out.push([MN[k][0],`${Math.round(r.o[k])} ${MN[k][1]} today, above the ${ul} ${MN[k][1]} safe upper level${(r.sup[k]||0)>ul*.5?', mostly from supplements. Check the doses':''}.`])});
 if(sweet){const cans=Math.round(40*(kg||70)/250);out.push(['Sweeteners',`${sweet} sweetened drink${sweet===1?'':'s'} today. They’re considered safe in normal amounts: for your weight, the aspartame limit is about ${cans} cans a day. The WHO suggests not relying on sweeteners to manage weight.`])}
 return out}
// nutrients sorted lowest first, as a share of the reference intake
export const rows=(per,male)=>MNK.map(k=>[k,per[k]||0]).sort((a,b)=>pct(a[0],a[1],male)-pct(b[0],b[1],male));
// what stands out (2.0 Phase 4, overview first): low means under two thirds of the reference intake on average (about
// the Estimated Average Requirement, v78 notes); high means over the safe upper level (EVM 2003). Everything else is
// "at a good level" and folds away.
export function standout(per,male){const low=[],high=[];let good=0;MNK.forEach(k=>{const v=per[k]||0,p=pct(k,v,male),ul=MN[k][3];
 if(ul&&v>ul)high.push([k,v,p]);else if(p<67)low.push([k,v,p]);else good++});low.sort((a,b)=>a[2]-b[2]);high.sort((a,b)=>b[1]/MN[b[0]][3]-a[1]/MN[a[0]][3]);return{low,high,good}}
