// The store: the only code that reads or writes Swell's LocalStorage (2.0 Phase 2).
// Everything else asks the store. The data's shape is unchanged in this phase: one JSON record under 'forge.v1'
// plus a few small keys (the splash day, the resume snapshot). Migrations live with the update code (MIGR, v145)
// and use these calls too.
// One exception, on purpose: the very first lines of the page (src/shell/before.html) copy all of storage before any
// code runs, so a copy exists even if the app itself fails to start.
export const KEY='forge.v1';

// a stand-in when the phone gives no storage (private browsing): the app still runs, nothing is kept
export function memoryStorage(){const m=new Map();return{get length(){return m.size},key:i=>[...m.keys()][i]??null,getItem:k=>m.has(k)?m.get(k):null,setItem:(k,v)=>{m.set(k,String(v))},removeItem:k=>{m.delete(k)},clear:()=>m.clear()}}
export function createStore(ls){if(!ls)ls=memoryStorage();
 const st={hold:false,lastError:null};
 // the main record
 st.load=()=>{try{return JSON.parse(ls.getItem(KEY))||{}}catch(_){return{}}};
 // save the main record; returns true when written. While held (a restore is underway), nothing is written, so a
 // stray save can't overwrite the data being put back.
 st.save=S=>{if(st.hold)return false;try{ls.setItem(KEY,JSON.stringify(S));st.lastError=null;return true}catch(e){st.lastError=e;return false}};
 // save only if different; returns 'same', 'saved', 'full' or 'held', and the size in characters
 st.sync=S=>{if(st.hold)return{r:'held',n:0};let j;try{j=JSON.stringify(S)}catch(_){return{r:'same',n:0}}let cur=null;try{cur=ls.getItem(KEY)}catch(_){}
  if(cur===j)return{r:'same',n:j.length};try{ls.setItem(KEY,j);return{r:'saved',n:j.length}}catch(e){st.lastError=e;return{r:'full',n:j.length}}};
 // small keys of their own
 st.get=k=>{try{return ls.getItem(k)}catch(_){return null}};
 st.set=(k,v)=>{try{ls.setItem(k,String(v));return true}catch(_){return false}};
 st.getJSON=(k,d=null)=>{try{const v=ls.getItem(k);return v==null?d:JSON.parse(v)}catch(_){return d}};
 st.setJSON=(k,v)=>{try{ls.setItem(k,JSON.stringify(v));return true}catch(_){return false}};
 // everything, for snapshots before an update and for putting one back
 st.all=()=>{const o={};try{for(let i=0;i<ls.length;i++){const k=ls.key(i);o[k]=ls.getItem(k)}}catch(_){}return o};
 // throws if the phone is full, so the caller can say so; then what was there before is put back, never a mix of both
 st.replaceAll=o=>{const before=st.all();try{ls.clear();for(const k in o)ls.setItem(k,o[k])}catch(e){try{ls.clear();for(const k in before)ls.setItem(k,before[k])}catch(_){}throw e}};
 // the main record from a backup file: written straight away, ignoring hold (the restore itself holds other saves)
 st.putRecord=S=>{ls.setItem(KEY,JSON.stringify(S))}; // throws if full
 return st}
