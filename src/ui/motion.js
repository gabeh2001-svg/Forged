// Reduce Motion for animations started from code (2.0 Phase 3). CSS animations follow the rule in tokens.css; this
// makes element.animate() honour it too, so every animation in Swell respects the setting (WCAG 2.2, 2.3.3).
export const reduced=()=>typeof matchMedia!=='undefined'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
export function install(){if(typeof Element==='undefined'||Element.prototype.animate.__sw)return;const a=Element.prototype.animate;
 const f=function(k,o){if(reduced()){o=typeof o==='number'?1:Object.assign({},o||{},{duration:1,delay:0,iterations:1})}return a.call(this,k,o)};f.__sw=1;Element.prototype.animate=f}
