// The one Log box (2.0 Phase 4): what to offer for what's typed. Pure: the person's own foods and the chain list in,
// ranked sections out. The view (src/views/log.js) draws them and logs the choice.
// Research:
// - Searching for things you eat all the time is the main reason people give up food logging (Cordeiro et al. 2015,
//   CHI), so your own meals come first, then recipes and products you've scanned, then restaurants.
// - One box that understands both a name and a sentence ("two eggs on toast") removes a decision before every log;
//   fewer entry points make logging faster (Hick's law; MacroFactor and Cal AI both lead with one box, from memory).
// - Matching on the start of any word (with small typos forgiven by trying prefixes) is how people expect search on a
//   phone to behave (NN/g, "Search: visible and simple"; "Typo tolerance", from memory).
export const norm=s=>String(s||'').toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/[’']/g,'').replace(/[^a-z0-9]+/g,' ').trim();
// a sentence describing a meal rather than the name of something saved: a number, an amount word or a joining word,
// or four words or more
const AMT=/\b(\d+(\.\d+)?|a|an|one|two|three|four|five|half|some|couple|few|bowl|plate|slice|slices|cup|cups|glass|tin|can|handful|portion|piece|pieces|g|grams?|ml|kg|oz)\b/;
const JOIN=/\b(and|with|on|plus|of)\b|[,&+]/;
export function looksLikeMeal(q){const n=norm(q);if(!n)return false;const w=n.split(' ');return w.length>=4||(w.length>=2&&(AMT.test(n)||JOIN.test(String(q).toLowerCase())))}
// how well a name matches: 3 = starts with it, 2 = a word starts with it, 1 = every typed word is the start of some word
// in the name (any order), 0 = no match
export function score(name,q){const n=norm(name),t=norm(q);if(!t)return 0;if(n.startsWith(t))return 3;if((' '+n).includes(' '+t))return 2;
 const W=n.split(' '),T=t.split(' ');return T.every(x=>W.some(w=>w.startsWith(x)||(x.length>=4&&w.startsWith(x.slice(0,-1)))))?1:0}
// sections for a query: meals (your own, starred first), recipes, products, places to eat; each item keeps its source
// data. With nothing typed: the usuals for this time of day, then recent meals not already in the usuals.
export function search(q,{meals=[],recipes=[],products=[],chains=[],usuals=[]}={},lim=6){const t=norm(q);
 if(!t){const seen=new Set(usuals.map(u=>norm(u.n)));return{usual:usuals.slice(0,6),recent:meals.filter(m=>!seen.has(norm(m.n))).slice(0,8),meal:false}}
 const rank=(L,key)=>L.map((x,i)=>({x,i,s:score(key(x),t)})).filter(o=>o.s>0).sort((a,b)=>b.s-a.s||a.i-b.i).slice(0,lim).map(o=>o.x);
 return{meals:rank(meals,m=>m.n),recipes:rank(recipes,r=>r.n),products:rank(products,p=>(p.p&&p.p.n)||p.n||''),places:rank(chains,c=>c.n),meal:looksLikeMeal(q)}}
