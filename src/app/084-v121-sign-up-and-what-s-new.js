/* ===== v121: sign-up and What's new in the current style ===== */
// Research notes: same as v119. One typographic system across screens (one heading style, one label style, one input
// height) so nothing reads as "old" (Nielsen's heuristic 4); short, single-line headings with a small eyebrow above
// scan faster than two-line headings (NN/g, "Headings are pick-up lines"). Units sit as a small switch beside the
// field they change, rather than as a separate question.
(function(){const st=document.createElement('style');st.textContent=`
.obw .obey{display:block;margin:0 2px 4px;font-size:12px;font-weight:800;letter-spacing:.12em;text-transform:uppercase;color:var(--ac,#E0643A)}
.obw .obr{display:flex;align-items:center;justify-content:space-between;margin:16px 2px 8px}.obw .obr:first-child{margin-top:0}.obw .obr .lab3{margin:0}
.obw .card input{height:52px;border-radius:14px;font-size:17px;margin:0}
.obw .obseg{display:inline-flex;gap:2px;padding:3px;border-radius:999px;background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.1)}
.obw .obseg button{all:unset;cursor:pointer;padding:5px 11px;border-radius:999px;font-size:12.5px;font-weight:700;color:rgba(243,241,236,.7)}.obw .obseg button.on{background:#F3F1EC;color:#141412}
.obw .chips.g2>*{min-height:48px}
.obw .lab3{display:block;font-size:12px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:rgba(243,241,236,.6)}
.obw .why{font-size:14.5px}
.obw .sgf{display:flex;flex-direction:column;gap:10px}
.obw .rst{all:unset;cursor:pointer;display:block;text-align:center;margin:22px auto 0;color:rgba(243,241,236,.62);font-size:14.5px}.obw .rst b{color:#F3F1EC}
#wn .mwc{padding:22px 20px 18px;border-radius:26px}
#wn .wnbadge{display:inline-block;background:none!important;padding:0!important;color:var(--ac,#E0643A)!important;font-size:12px;font-weight:800;letter-spacing:.12em;text-transform:uppercase;margin:0 0 4px}
#wn h2{font-family:'Archivo',system-ui,sans-serif;font-size:38px!important;font-weight:900;font-stretch:72%;line-height:1;margin:0 0 14px!important;letter-spacing:-.01em}
#wn .wni{display:flex;gap:14px;align-items:flex-start;padding:12px 0;border-top:1px solid rgba(255,255,255,.08)}#wn .wni:first-of-type{border-top:0}
#wn .wni>span{flex:none;width:38px;height:38px;border-radius:12px;display:grid;place-items:center;background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.1);color:var(--ac,#E0643A)}
#wn .wni>span svg{width:19px;height:19px}
#wn .wni>div{font-size:14.5px;line-height:1.4;color:rgba(243,241,236,.72)}#wn .wni>div b{display:block;font-size:16px;color:#F3F1EC;margin-bottom:2px}
#wn [data-a=wnx].btn{background:var(--ac,#E0643A)!important;color:var(--on-ac,#141412)!important;border:0!important}
#wn [data-a=wntour].btn{background:rgba(255,255,255,.08)!important;color:#F3F1EC!important}`;document.head.appendChild(st)})();
// page 1: the welcome, in the same style as the steps after it
{hk('onb',function(next){const h=next.apply(this,[...arguments].slice(1));if(S.user||!/class="card sgn"/.test(h))return h;
 if(!S.nat){try{natSet(Object.keys(NAT)[0])}catch(_){}}
 const sug=NS.sug?`<p class="why" style="margin-top:12px"><span>Are you <b style="color:#F3F1EC">${esc(NS.sug)}</b>?</span></p><div class="act"><button class="btn big on" data-a="nyes">Yes, that’s me</button><button class="btn big" data-a="snew">No, I’m new</button></div>`:`${NS.err?`<p class="err">${NS.err}</p>`:''}<div class="act"><button class="btn big on" data-a="sgo">Let’s go</button></div>`;
 return`<div class="obw"><span class="obey">Welcome to Swell</span><h1>Your name</h1><p class="why">${LOCK}<span>No email, no password. Everything stays on this phone.</span></p>
 <div class="card"><div class="obr"><span class="lab3">First name</span></div><input id="nmf" autocomplete="given-name" autocapitalize="words" autocorrect="off" spellcheck="false" value="${esc(NS.f||'')}" placeholder="First name">
 <div class="obr"><span class="lab3">Last name (optional)</span></div><input id="nml" autocomplete="family-name" autocapitalize="words" autocorrect="off" spellcheck="false" value="${esc(NS.l||'')}" placeholder="Last name"></div>
 ${sug}<button class="rst" data-a="rspick">Already use Swell? <b>Restore a backup</b></button></div>`});}

