/* ===== v45: a short first-run tour of the essentials; everything else appears as a one-off tip when it becomes useful ===== */
(function(){const st=document.createElement('style');st.textContent=`
.ftip{position:fixed;left:16px;right:16px;bottom:calc(92px + env(safe-area-inset-bottom,0px));max-width:520px;margin:0 auto;z-index:55;padding:14px 16px;border-radius:20px;background:rgba(22,26,40,.94);border:1px solid var(--edge);box-shadow:0 14px 40px rgba(0,0,0,.4);backdrop-filter:blur(20px);-webkit-backdrop-filter:blur(20px);animation:fxtoast .42s var(--e-spring) both}
.ftip b{display:block;font-size:15px;margin-bottom:3px}.ftip p{margin:0;font-size:14px;line-height:1.45;color:var(--dim)}
.ftip .row{justify-content:flex-end;margin-top:8px}.ftip .btn{min-height:38px;padding:7px 16px}`;document.head.appendChild(st)})();
const FULLTOUR=TOUR.slice();
const ESSW=[s=>s.h==='Welcome to Swell',s=>s.h==='Your week',s=>s.h==='Start workout'&&s.t==='home',s=>s.h==='Macros'&&s.t==='home',s=>s.h==='Your turn'&&/^Hold any widget/.test(s.p||''),s=>s.h==='Today so far',s=>/^Scan (a )?label$/.test(s.h),s=>s.h==='Your plans',s=>s.h==='Your turn'&&/^Tap Settings/.test(s.p||'')];
const ESS=ESSW.map(f=>FULLTOUR.find(f)).filter(Boolean).map(x=>({...x}));
if(ESS[0])ESS[0].p='A quick look at the essentials. Anything else, Swell will point out when you need it, and the full tour is in Settings. Tip: pull down from the top of any screen to refresh.';
const tourSet=list=>{TOUR.length=0;list.forEach(x=>TOUR.push(x))};
let TOURESS=false;if(!S.tourDone&&ESS.length>=6){tourSet(ESS);TOURESS=true}
// once the short tour is done, or when someone asks to replay it, the full tour is back in place
window.addEventListener('click',e=>{if(e.target.closest('[data-a=tour]')&&TOURESS){tourSet(FULLTOUR);TOURESS=false}},true);
{RMW.push(function(next){if(TOURESS&&S.tourDone&&TU==null){tourSet(FULLTOUR);TOURESS=false;S.tourAt=Date.now();save()}next();try{tipCheck()}catch(_){}});}
/* one-off tips: shown once, only when the thing they describe is on screen and nothing else is open */
const TIPS=[
 {id:'move',t:'home',q:'.hdr,.cal2,.calw',ok:()=>!!activePlan(),h:'Move a workout',p:'Hold a workout in your week and drag it onto another day to move it.'},
 {id:'goal',t:'home',q:'.wd[data-id=goal]',ok:()=>!S.goal2,h:'Set a goal',p:'Tap Set a goal to pick a target, like losing weight or building a body part. Swell tracks it for you.'},
 {id:'saved',t:'diet',q:'[data-a=smask]',ok:()=>(S.saved||[]).length>0,h:'Saved meals',p:'Tap a saved meal to add it again in one go. You can add a photo to spot it quickly.'},
 {id:'body',t:'diet',q:'[data-bm]',ok:()=>Object.keys(S.meals||{}).length>=2,h:'Body metrics',p:'Log your weight here now and then. Swell estimates the rest and keeps a record for your monthly report.'},
 {id:'eat',t:'diet',q:'[data-a=adde]',ok:()=>Object.keys(S.meals||{}).length>=3&&!(S.eat||[]).length,h:'Eating schedule',p:'Add your usual meal times and Swell can remind you when it’s time to eat.'},
 {id:'paste',t:'plan',q:'[data-a=imp]',ok:()=>!(S.plans||[]).length,h:'Already have a plan?',p:'Tap Paste a plan and Swell builds it from your text, so you don’t have to type it all in.'},
 {id:'timer',t:'timer',q:'[data-a=tal]',ok:()=>true,h:'Counting sets',p:'Tap +1 set after each set. Turn on Auto-start rest and your rest timer begins on its own.'},
 {id:'stimer',t:'timer',q:'[data-a=tnew]',ok:()=>(S.timers||[]).length===0&&(S.tal&&Object.keys(S.tal).length>0),h:'Saved timers',p:'Save your sets and rest as a timer, like an alarm, and run it in one tap next time.'}];
let TIPT=0,TIPGAP=180000;
function tipCheck(){return hrun('tipCheck',tipCheck_0,this,arguments)}
function tipCheck_0(){if(!S.user||!S.setup||!S.setup.done||!S.tourDone||TU!=null||ED||AW||$('.ftip')||$('#sheet,#wn,#req,#lx2,#wr,#aw,#sc,#splash,#imp,#tour'))return;if(Date.now()-TIPT<20000||Date.now()-(S.tourAt||0)<TIPGAP)return;
 S.tips=S.tips||{};const tp=TIPS.find(x=>!S.tips[x.id]&&x.t===tab&&(()=>{try{return x.ok()&&document.querySelector(x.q)}catch(_){return false}})());if(!tp)return;
 setTimeout(()=>{if(tab!==tp.t||$('.ftip')||$('#sheet,#wn,#req,#lx2,#wr,#aw,#sc,#tour')||TU!=null||ED)return;TIPT=Date.now();S.tips[tp.id]=1;save();
  const d=document.createElement('div');d.className='ftip';d.setAttribute('role','status');d.innerHTML=`<b>${esc(tp.h)}</b><p>${esc(tp.p)}</p><div class="row"><button class="btn on" type="button">Got it</button></div>`;
  const off=()=>{if(!d.isConnected)return;d.animate([{opacity:1,transform:'none'},{opacity:0,transform:'translateY(10px)'}],{duration:220,easing:'cubic-bezier(.55,0,.9,.45)',fill:'forwards'}).onfinish=()=>d.remove()};
  d.querySelector('button').onclick=off;document.body.appendChild(d);setTimeout(off,14000)},1200)}
// people who already use Swell have seen these screens, so don't tip them about things they already know
if(S.tourDone&&!S.tipsInit){S.tipsInit=1;S.tips=S.tips||{};TIPS.forEach(x=>S.tips[x.id]=1);save()}
