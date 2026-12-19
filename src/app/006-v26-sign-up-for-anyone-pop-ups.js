/* ===== v26: sign up for anyone, pop-ups stay above the keyboard ===== */
(function(){const st=document.createElement('style');st.textContent=`
#sheet .mwc,#req .mwc,#mw .mwc,#imp .mwc,#wn .mwc{max-height:calc(var(--vvh,100vh) - 32px)}
.kbon #sheet,.kbon #req,.kbon #mw,.kbon #imp,.kbon #wn{bottom:auto}
.sgn .row{gap:10px}.sgn .sm{margin:4px 0 0}`;document.head.appendChild(st)})();
// keep bottom pop-ups in the part of the screen the keyboard leaves visible
function vvFix(){const v=window.visualViewport;if(!v)return;const kb=innerHeight-v.height>120;document.documentElement.style.setProperty('--vvh',v.height+'px');document.documentElement.classList.toggle('kbon',kb);
 document.querySelectorAll('#sheet,#req,#mw,#imp,#wn').forEach(o=>{if(kb){o.style.top=v.offsetTop+'px';o.style.height=v.height+'px'}else{o.style.top='';o.style.height=''}})}
if(window.visualViewport){visualViewport.addEventListener('resize',vvFix);visualViewport.addEventListener('scroll',vvFix)}
new MutationObserver(()=>{if(document.documentElement.classList.contains('kbon'))vvFix()}).observe(document.body,{childList:true});
document.addEventListener('focusin',e=>{const el=e.target;if(!el.matches||!el.matches('input,select,textarea'))return;const box=el.closest('.mwc');if(!box)return;setTimeout(()=>{vvFix();el.scrollIntoView({block:'center',behavior:'smooth'})},350)});
// sign up: anyone can create an account on their own phone, once
const tcase=v=>v.trim().replace(/\s+/g,' ').toLowerCase().replace(/(^|[\s'-])\p{L}/gu,m=>m.toUpperCase());
{hk('onb',function(next){if(S.user||(!S.seenA2HS&&!isStandalone()))return next.apply(this,[...arguments].slice(1));
 return`<div class="card sgn" style="margin-top:12vh"><h1>Welcome to Swell</h1><p>Create your account. You only do this once, and everything stays saved on this phone.</p>
 <div class="row"><label>First name<input id="nmf" autocomplete="given-name" autocapitalize="words" autocorrect="off" spellcheck="false" value="${esc(NS.f||'')}"></label><label>Last name<input id="nml" autocomplete="family-name" autocapitalize="words" autocorrect="off" spellcheck="false" value="${esc(NS.l||'')}"></label></div>
 ${NS.sug?`<p class="hero" style="font-size:19px;margin:14px 0 4px">Are you ${esc(NS.sug)}?</p><div class="row"><button class="btn on" data-a="nyes">Yes, that’s me</button><button class="btn" data-a="snew">No, I’m new</button></div>`:`${NS.err?`<p class="err">${NS.err}</p>`:''}<button class="btn big on" data-a="sgo">Create my account</button>`}</div>`});}
document.addEventListener('input',e=>{if(e.target.id==='nmf')NS.f=e.target.value;if(e.target.id==='nml')NS.l=e.target.value},true);
document.addEventListener('click',e=>{const el=e.target.closest('[data-a]');if(!el||S.user)return;const a=el.dataset.a;if(a!=='sgo'&&a!=='snew')return;e.stopImmediatePropagation();
 const f=tcase(NS.f||''),l=tcase(NS.l||''),full=(f+' '+l).trim();
 if(a==='sgo'){if(!f){NS.err='Enter your first name to carry on.';return render()}const m=l?matchName(full):null;if(m&&m.exact){login(m.u);return render()}if(m&&!m.exact){NS.sug=m.u;NS.err='';return render()}}
 NS.sug=null;login(full);S.full=full;save();render()},true);

