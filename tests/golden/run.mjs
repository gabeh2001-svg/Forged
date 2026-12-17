// Before-and-after checks for 2.0 Phase 2. Each scenario seeds Swell, freezes the clock and records what the app's
// own functions answer. Record once from the code as it was, then every later build must give the same answers.
//   node tests/golden/run.mjs record [area] [--root DIR]   write tests/golden/fixtures/<area>.json (DIR: an older checkout)
//   node tests/golden/run.mjs check [area]                 compare this tree with the fixtures
import fs from 'fs';
import path from 'path';
import {open,seedUser,ROOT} from '../lib/app.mjs';
import {AREAS} from './scenarios.mjs';
const [mode,only]=process.argv.slice(2).filter(a=>!a.startsWith('--'));const ri=process.argv.indexOf('--root');const root=ri>0?path.resolve(process.argv[ri+1]):ROOT;
const FX=path.join(ROOT,'tests/golden/fixtures');let bad=0;
const diff=(a,b,p='')=>{if(JSON.stringify(a)===JSON.stringify(b))return[];if(typeof a!=='object'||typeof b!=='object'||!a||!b)return[`${p||'(top)'}: was ${JSON.stringify(a)?.slice(0,120)}, now ${JSON.stringify(b)?.slice(0,120)}`];
 const ks=new Set([...Object.keys(a),...Object.keys(b)]);return[...ks].flatMap(k=>diff(a[k],b[k],p?p+'.'+k:k))};
for(const [area,scen] of Object.entries(AREAS)){if(only&&only!==area)continue;const out={};
 for(const sc of scen){const a=await open({seed:seedUser(sc.seed||{}),clock:sc.clock,root});try{await a.p.waitForTimeout(200);
  out[sc.name]=await a.p.evaluate(new Function('return ('+sc.run+')()'));if(a.errs.length)throw new Error(a.errs.join(' | '))}finally{await a.close()}}
 const f=path.join(FX,area+'.json');
 if(mode==='record'){fs.writeFileSync(f,JSON.stringify(out,null,1));console.log(`recorded ${area}: ${Object.keys(out).length} scenarios`)}
 else{const want=JSON.parse(fs.readFileSync(f,'utf8'));const d=diff(want,out);if(d.length){bad++;console.log(`  FAIL  ${area}: ${d.length} differences`);d.slice(0,15).forEach(x=>console.log('        '+x))}else console.log(`  same  ${area} (${Object.keys(out).length} scenarios)`)}}
process.exit(bad?1:0);
