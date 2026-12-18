// The full guided tour (2.0 Phase 7): walks every step and fails if a step points at something you can't see,
// because a "Your turn" step on an invisible button waits forever. Run: node tests/tour.mjs
import {open,seedUser} from './lib/app.mjs';
const a=await open({seed:seedUser({nat:'basalt'})});const {p}=a;
const res=await p.evaluate(async()=>{const out=[];const w=ms=>new Promise(r=>setTimeout(r,ms));tourSet(FULLTOUR);TU=0;tab="home";render();await w(300);TU=0;tab="home";render();
 for(let guard=0;guard<200&&TU!=null&&TU<TOUR.length;guard++){const i=TU,s=TOUR[i];tourShow();await w(600);
  if(TU!==i){out.push({i,t:s.t,h:s.h,q:s.q,vis:true,skip:true});continue}
  const el=TEL,r=el&&el.getBoundingClientRect(),vis=!!el&&r.width>2&&r.height>2&&getComputedStyle(el).visibility!=='hidden'&&el.checkVisibility?.({checkOpacity:true,checkVisibilityCSS:true})!==false;
  out.push({i,t:s.t,h:s.h,q:s.q,vis,turn:!!s.ok});TU=i+1;TB=null;if(s.after)try{s.after()}catch(_){}sheet(null);document.querySelectorAll('#fs,#mw,#aw').forEach(x=>x.remove())}
 TU=null;tourShow();return out});
const bad=res.filter(x=>!x.vis);console.log(`tour: ${res.filter(x=>!x.skip).length} steps shown, ${res.filter(x=>x.skip).length} skipped (${res.filter(x=>x.skip).map(x=>x.h).join(', ')||'none'})`);bad.forEach(x=>console.log(`  FAIL  step ${x.i} (${x.t}) “${x.h}” points at ${x.q}, which can’t be seen${x.turn?' and waits for a tap':''}`));
if(!bad.length)console.log('  pass  every step points at something visible');await a.close();process.exit(bad.length?1:0);
