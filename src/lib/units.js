// Units (2.0 Phase 2): every conversion in one place. Swell stores body weight in the person's own unit (kg or lb)
// and height in cm; food energy in kcal, with kJ read from labels and Open Food Facts.
export const KG_PER_LB=0.4536;      // 1 lb = 0.45359237 kg (UK Weights and Measures Act 1985), as Swell has always rounded it
export const KJ_PER_KCAL=4.184;     // the thermochemical calorie (EU Regulation 1169/2011, Annex XIV)
export const CM_PER_INCH=2.54;
export const G_PER_OZ=28.35;
export const lbToKg=lb=>lb*KG_PER_LB;
export const kgToLb=kg=>kg/KG_PER_LB;
// body weight in kg whatever the person uses
export const toKg=(w,unit)=>unit==='lb'?w*KG_PER_LB:+w;
export const kjToKcal=kj=>kj/KJ_PER_KCAL;
export const kcalToKj=kcal=>kcal*KJ_PER_KCAL;
// height: whole inches, then feet and inches
export const cmToFtIn=cm=>{const t=cm?Math.round(cm/CM_PER_INCH):0;return{total:t,ft:Math.floor(t/12),inch:t%12}};
export const inchesToCm=inches=>inches*CM_PER_INCH;
export const heightText=(cm,hu)=>{if(!cm)return'not set';if((hu||'cm')==='cm')return Math.round(cm)+' cm';const h=cmToFtIn(cm);return`${h.ft} ft ${h.inch} in`};
