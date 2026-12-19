// Drinks (2.0 Phase 4): one way to log a drink, counted once for water, caffeine and food.
// Pure: a drink and an amount in, what it adds to each out. The view (src/views/drinks.js) applies it.
// Research:
// - Most everyday drinks hydrate about as well as water: in the Beverage Hydration Index, still and sparkling water,
//   tea, coffee, cola, diet cola, sports drinks and lager were not different from water over 4 hours; milk and oral
//   rehydration solution did better (Maughan et al. 2016, Am J Clin Nutr). So non-alcoholic drinks count their full
//   volume towards water. Wine and spirits are left out of water (the NHS advises alternating alcohol with water).
// - Values per 100 ml are rounded from UK CoFID 2021 and typical UK pack labels (from memory, rounded): sugary drinks
//   are where hidden calories come from, so they always count as food too (SACN 2015, Carbohydrates and Health).
// - Sweetened "diet" drinks are marked, so the nutrients view can count them without alarm (WHO 2023 guideline).
export const DRINKS={
 water:{n:'Water',g:'water',kcal:0,c:0,p:0,f:0,sizes:[250,500,750]},
 sparkling:{n:'Sparkling water',g:'water',kcal:0,c:0,p:0,f:0,sizes:[250,330,500]},
 squash:{n:'Squash, no added sugar',g:'soft',kcal:2,c:.2,p:0,f:0,sw:1,sizes:[250,500,750]},
 juice:{n:'Orange juice',g:'soft',kcal:43,c:9,p:.6,f:0,sizes:[150,250,330]},
 smoothie:{n:'Fruit smoothie',g:'soft',kcal:55,c:12,p:.6,f:.2,sizes:[150,250,330]},
 cola:{n:'Cola',g:'soft',kcal:42,c:10.6,p:0,f:0,mg100:10,sizes:[330,500]},
 diet:{n:'Diet or zero cola',g:'soft',kcal:0.4,c:0,p:0,f:0,mg100:11,sw:1,sizes:[330,500]},
 lemonade:{n:'Lemonade',g:'soft',kcal:20,c:5,p:0,f:0,sizes:[330,500]},
 milk:{n:'Semi-skimmed milk',g:'milk',kcal:46,c:4.8,p:3.5,f:1.7,sizes:[200,300,500]},
 oatm:{n:'Oat drink',g:'milk',kcal:59,c:6.6,p:1,f:3,sizes:[200,300,500]},
 hotchoc:{n:'Hot chocolate',g:'milk',kcal:75,c:10.5,p:3,f:2.3,sizes:[250,350]},
 sports:{n:'Sports drink',g:'soft',kcal:26,c:6.4,p:0,f:0,sizes:[500,750]},
 lager:{n:'Lager',g:'alcohol',kcal:43,c:3.1,p:.3,f:0,units:4,sizes:[330,568]},
 wine:{n:'Wine',g:'alcohol',kcal:83,c:2.6,p:.1,f:0,units:12.5,sizes:[125,175,250]},
 spirit:{n:'Spirit and mixer',g:'alcohol',kcal:60,c:8,p:0,f:0,units:5,sizes:[200,250]}};
// what a drink adds: water ml, caffeine mg, food (kcal and macros, or null when it has next to none), alcohol units
export function split(key,ml){const d=DRINKS[key];if(!d||!(ml>0))return null;const f=ml/100,r1=x=>Math.round(x*10)/10;
 const k=Math.round(d.kcal*f),food=k>=5?{n:`${d.n}, ${ml} ml`,k,p:r1(d.p*f),f:r1(d.f*f),c:r1(d.c*f),drink:1,ml,...(d.sw?{sw:1}:{})}:null;
 return{water:d.g==='alcohol'?0:ml,mg:Math.round((d.mg100||0)*f),food,units:d.units?r1(d.units*ml/1000):0,sw:!!d.sw}}
// a size's label: "a can" reads better than "330 ml" where the size is a familiar container (UK packs)
export const sizeName=(key,ml)=>({330:'Can',568:'Pint',125:'Small glass',175:'Medium glass',250:key==='wine'?'Large glass':'Glass',500:'Bottle',750:'Big bottle'})[ml]||`${ml} ml`;
