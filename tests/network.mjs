// Slow network: every request takes 8 seconds. Swell must still open to a usable Home (not blank or broken) and
// describe a meal must show it's working rather than freeze. Offline opening with the service worker is covered by
// tests/update/run.sh.
import {open} from './lib/app.mjs';
const ok=(c,m)=>{if(!c)throw new Error(m)};let fail=0;
const t0=Date.now();const a=await open({latency:8000});const {p}=a;
try{await p.waitForFunction(()=>document.querySelectorAll('#app .wd,#app .card').length>0,null,{timeout:30000});console.log(`  pass  opens on a slow connection (${((Date.now()-t0)/1000).toFixed(0)} s)`);
 await p.evaluate(()=>{tab='diet';render()});await p.evaluate(()=>logOpen(''));await p.fill('#sheet [data-lgq]','beans on toast');await p.press('#sheet [data-lgq]','Enter');await p.waitForTimeout(1500);
 const busy=await p.evaluate(()=>{const d=document.querySelector('.dscw,.dsc');return d?d.textContent:''});ok(/finding|working|loading|looking|estimat/i.test(busy)||await p.evaluate(()=>!!document.querySelector('.dsc .spin,.dsload,[aria-busy=true]')),'describe a meal shows nothing while the food table loads');console.log('  pass  describe a meal shows it’s working');
 ok(!a.errs.length,'errors: '+a.errs.join(' | '));console.log('  pass  no errors')}catch(e){fail++;console.log('  FAIL  '+e.message)}
await a.close();process.exit(fail?1:0);
