/* ===== v137: a design pass over the shared pieces (floating tab bar, section rules, pills, focus rings)
   plus fixes found in a full check: the workout card no longer clips when it carries a recovery note, the week strip
   only keeps room it uses, empty section headings hide, the tab bar no longer shows text through it ===== */
// Research notes for this block:
// - People judge an interface's credibility and quality within about 50 ms, mostly from visual consistency and
//   clutter (Lindgaard et al. 2006, Behaviour & Information Technology), and things that look well made are also
//   judged easier to use (Tractinsky, Katz and Ikar 2000, Interacting with Computers). So this pass removes
//   one-off shapes (square buttons among pills, a boxed red warning) rather than adding decoration.
// - A floating bar with a solid fade under it keeps content from showing through the controls: text behind
//   translucent chrome lowers legibility (Apple HIG, Materials; WCAG 2.2, 1.4.3 contrast).
// - Visible keyboard focus is WCAG 2.2, 2.4.7.
(function(){const st=document.createElement('style');st.textContent=`
:focus-visible{outline:2px solid var(--ac,#F07A4E);outline-offset:2px}
html[data-look] .nav{left:12px;right:12px;bottom:calc(8px + env(safe-area-inset-bottom,0px));padding:7px 8px;border-radius:28px;border:1px solid rgba(255,255,255,.10);border-top-color:rgba(255,255,255,.2);box-shadow:0 14px 34px -10px rgba(0,0,0,.7),0 2px 8px rgba(0,0,0,.35);max-width:520px;margin:0 auto;background:linear-gradient(180deg,rgba(255,255,255,.07),rgba(255,255,255,0)),color-mix(in srgb,var(--tone0,#121212) 78%,#000)!important;backdrop-filter:blur(30px) saturate(1.3);-webkit-backdrop-filter:blur(30px) saturate(1.3)}
html[data-look] .nav button{border-radius:21px}html[data-look] .nav .navhl{border-radius:21px!important}
.navfade{position:fixed;left:0;right:0;bottom:0;height:calc(118px + env(safe-area-inset-bottom,0px));pointer-events:none;z-index:39;background:linear-gradient(180deg,transparent,color-mix(in srgb,var(--tone0,#121212) 88%,transparent) 62%,var(--tone0,#121212))}
html[data-look] #app{padding-bottom:128px}
h3.dsec{display:flex;align-items:center;gap:12px}h3.dsec::after{content:'';flex:1;height:1px;background:linear-gradient(90deg,currentColor,transparent);opacity:.22}
h3.dsec.emp{display:none}
html[data-look] .whp .go,.whp .go{border-radius:999px!important}
.brl .dur{display:grid!important;grid-template-columns:repeat(4,1fr);gap:6px}.brl .dur .chip{margin:0;padding-left:0;padding-right:0;text-align:center;justify-content:center;white-space:nowrap}.brl .dur .chip.on{color:#141412}.brl .brs em{color:rgba(243,241,236,.6)}
.whero.fit:not(.inw){height:auto!important}.whero.fit:not(.inw) .whp{position:relative;left:auto;right:auto;bottom:auto;margin:40px 10px 10px}
.whero.inw .wfit{display:none}
.mwfit{margin:8px 2px 12px!important}
.wfit{background:none;border:0;border-top:1px solid rgba(255,255,255,.1);border-radius:0;padding:11px 0 0 16px;margin-top:10px;position:relative;color:rgba(243,241,236,.82)}
.wfit::before{content:'';position:absolute;left:1px;top:17px;width:7px;height:7px;border-radius:50%;background:#EF7D3C;box-shadow:0 0 0 4px rgba(239,125,60,.16)}
.wfit.ok{background:none;border-color:rgba(255,255,255,.1)}.wfit.ok::before{background:#7FD6A0;box-shadow:0 0 0 4px rgba(127,214,160,.14)}
.wfit b{color:#F3F1EC;font-weight:700}.wfit .row5{margin-left:-16px}.wfit .row5 button{border-radius:999px;padding:8px 14px}
html[data-look] .cal .cday{min-height:104px}html[data-look] .cal.c1 .cday{min-height:84px}
.brcard .on,.brcard [aria-pressed=true]{color:#141412}
`;document.head.appendChild(st)})();
{const _w=wHero;wHero=function(){let h=_w.apply(this,arguments);try{if(/class="wfit/.test(h))h=h.replace(/class="whero/,'class="whero fit')}catch(_){}return h}}
{const _r=render;render=function(){const r=_r.apply(this,arguments);try{const A=$('#app');if(A){
  const c=A.querySelector('.cal');if(c)c.classList.toggle('c1',!c.querySelector('.cw7 .mpc'));
  const hs=[...A.querySelectorAll(':scope>h3.dsec')];hs.forEach(h=>{let n=h.nextElementSibling;while(n&&(n.offsetParent===null&&!n.matches('.nav,.navfade')))n=n.nextElementSibling;h.classList.toggle('emp',!n||n.matches('h3.dsec,.nav,.navfade'))});
  if(!document.querySelector('.navfade')){const f=document.createElement('div');f.className='navfade';document.body.appendChild(f)}
  const nf=document.querySelector('.navfade'),nv=A.querySelector(':scope>.nav');if(nf)nf.style.display=nv&&getComputedStyle(nv).display!=='none'?'':'none'}}catch(_){}return r}}

