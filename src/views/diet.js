/* ===== src/views/diet.js: Diet, being drawn in one place (2.0 Phase 4). Step 1: one arranging step after drawing,
   replacing three patches that each moved or inserted a card (v98 marks Saved meals, v127 keeps Meal prep under the
   Food plan, v135 adds the Fasting card). The page's order is pinned by tests/golden (area diet); later steps move the
   cards' own drawing here, one at a time. ===== */
function dietArrange(){const A=$('#app');if(!A||tab!=='diet'||!S.user||!S.setup||!S.setup.done)return;
 [...A.querySelectorAll(':scope>.card')].forEach(c=>{const h=c.querySelector(':scope>h2');if(h&&h.textContent.trim()==='Saved meals')c.classList.add('svd')});
 {const fp=A.querySelector(':scope>.fpc'),mn=A.querySelector(':scope>.mnc'),hs=[...A.querySelectorAll(':scope>.dsec')],ttl=h=>h.dataset.t||h.textContent.trim(),hN=hs.find(h=>ttl(h)==='Nutrition'),hP=hs.find(h=>ttl(h)==='Plan ahead');if(fp&&hP&&mn&&hN){A.insertBefore(hP,hN);A.insertBefore(fp,hN)}}
 const m=A.querySelector(':scope>.mpdc'),f=A.querySelector(':scope>.fpc:not(.mpdc)');if(m&&f&&f.nextElementSibling!==m)f.after(m);
 if(!A.querySelector('.fstc')){const at=A.querySelector(':scope>.mpdc')||A.querySelector(':scope>.fpc');if(at)try{at.insertAdjacentHTML('afterend',fstCard())}catch(_){}}
 // a heading with nothing visible under it is hidden (as v137 does on every page; here after the moves above, before folding)
 A.querySelectorAll(':scope>h3.dsec').forEach(h=>{let n=h.nextElementSibling;while(n&&(n.offsetParent===null&&!n.classList.contains('fhid')&&!n.matches('.nav,.navfade')))n=n.nextElementSibling; /* folded cards still count as content */h.classList.toggle('emp',!n||n.matches('h3.dsec,.nav,.navfade'))})
 try{foldApply()}catch(_){}} // folding last, so cards added here fold with their section
{const _r=render;render=function(){const r=_r.apply(this,arguments);try{dietArrange()}catch(_){}return r}}
