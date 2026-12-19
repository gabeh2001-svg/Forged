/* ===== v148: Home tidied (2.0 Phase 3). The work lives in src/views/home.js, src/ui and src/styles; this adds the
   note to What's new. Research is in those files. ===== */
{const r=RELEASES.find(x=>x.v===APP_VER);if(r)r.items.splice(1,0,{i:'<path d="M4 6h16M4 12h10M4 18h7"/>',h:'A calmer Home',p:'One suggestion at a time, steadier taps with no flicker, and Undo when you take a widget off Home.'})}
// the classic look is retired (data version 2): anyone still on it is told once, in What's new
{const r=RELEASES.find(x=>x.v===APP_VER);if(r)r.items.splice(2,0,{i:'<circle cx="12" cy="12" r="9"/><path d="M12 3a9 9 0 0 0 0 18"/>',h:'Classic Swell retired',p:'If you were on the classic look, you’re now on Basalt. Pick any look, or your own colours, in Customise look.'})}
