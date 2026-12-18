// The migration test (2.0 Phase 2, step 6): every tester's backup, opened in this build, must keep every piece of data
// and every area must still give answers without errors.
//   Put backups (Settings > Your data > Back up my data, "Swell backup YYYY-MM-DD.json") in tests/migrate/data/.
//   That folder is never committed: the files are personal. Then: node tests/migrate/run.mjs
import fs from 'fs';
import path from 'path';
import {open,ROOT} from '../lib/app.mjs';
const dir=path.join(ROOT,'tests/migrate/data');const files=fs.existsSync(dir)?fs.readdirSync(dir).filter(f=>f.endsWith('.json')):[];
if(!files.length){console.log('  skip  no backups in tests/migrate/data yet');process.exit(0)}
// every value in the old record must still be there, unchanged (new keys may be added, never removed or changed)
const lost=(a,b,p='')=>{if(a===null||typeof a!=='object')return JSON.stringify(a)===JSON.stringify(b)?[]:[p];if(!b||typeof b!=='object')return[p];return Object.keys(a).flatMap(k=>lost(a[k],b[k],p?p+'.'+k:k))};
// the record as the app tidies it on opening (empty lists filled in) is not a loss
const TIDY=new Set(['plans','checks','macros','wins','bg','setup']);
let bad=0;
for(const f of files){const d=JSON.parse(fs.readFileSync(path.join(dir,f),'utf8'));if(d.app!=='swell'||!d.S){console.log(`  FAIL  ${f}: not a Swell backup`);bad++;continue}
 const a=await open({seed:d.S});try{await a.p.waitForTimeout(800);
  const r=await a.p.evaluate(()=>{const out={},t=realToday(),days=Array.from({length:7},(_,i)=>addDays(t,-i)),run=(k,fn)=>{try{out[k]=fn()}catch(e){out[k]='ERROR '+e.message}};
   run('streak',()=>stk2().n);run('recovery',()=>Object.keys(muLoad().m).length);run('targets',()=>calcEst({...(typeof EST!=='undefined'&&EST||{})})&&1);run('learned',()=>adaptKcal().days);
   run('cycle',()=>cycOn()?cycNow()&&cycNow().ph:'off');run('nutrients',()=>miRange(days).dn);run('reminders',()=>remPlan().length);run('rag',()=>days.map(dayRag).join(','));
   save();return{out,S:JSON.parse(localStorage.getItem('forge.v1'))}});
  const L=lost(d.S,r.S).filter(p=>!TIDY.has(p.split('.')[0])||JSON.stringify(d.S[p.split('.')[0]])!=='{}');
  const errs=Object.entries(r.out).filter(([,v])=>String(v).startsWith('ERROR'));
  if(L.length||errs.length||a.errs.length){bad++;console.log(`  FAIL  ${f}: ${L.length} values lost or changed${L.length?' ('+L.slice(0,5).join(', ')+')':''}; ${errs.map(e=>e.join(': ')).join('; ')} ${a.errs.slice(0,2).join(' | ')}`)}
  else console.log(`  pass  ${f}: nothing lost; ${Object.entries(r.out).map(([k,v])=>k+' '+v).join(', ')}`)}finally{await a.close()}}
process.exit(bad?1:0);
