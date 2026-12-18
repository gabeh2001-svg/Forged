// One-off tidy (2.0 Phase 7): in one shared script the last declaration of a function wins, so earlier top-level
// declarations of the same name are unreachable. This removes them. Run: node tools/dedupe-functions.mjs [--dry]
import fs from 'fs';import {createRequire} from 'module';
const require=createRequire(import.meta.url);let acorn;
for(const p of ['acorn','/opt/node-tools/node_modules/acorn','/opt/npm-tools/node_modules/acorn']){try{acorn=require(p);break}catch(_){}}
if(!acorn){console.error('acorn not found');process.exit(1)}
const dry=process.argv.includes('--dry');
const files=fs.readdirSync('src/app').filter(f=>f.endsWith('.js')).sort();
const all=[];
for(const f of files){const src=fs.readFileSync('src/app/'+f,'utf8');let ast;try{ast=acorn.parse(src,{ecmaVersion:'latest',sourceType:'script',allowReturnOutsideFunction:true,allowAwaitOutsideFunction:true})}catch(e){console.error('cannot parse',f,e.message);process.exit(1)}
 ast.body.forEach(n=>{if(n.type==='FunctionDeclaration')all.push({f,name:n.id.name,start:n.start,end:n.end})})}
const last={};all.forEach((d,i)=>last[d.name]=i);
const drop=all.filter((d,i)=>last[d.name]!==i);
const by={};drop.forEach(d=>(by[d.f]=by[d.f]||[]).push(d));
let n=0;
for(const [f,ds] of Object.entries(by)){let src=fs.readFileSync('src/app/'+f,'utf8');
 ds.sort((a,b)=>b.start-a.start).forEach(d=>{src=src.slice(0,d.start)+`/* ${d.name}(): an older copy, replaced later (removed in 2.0 Phase 7) */`+src.slice(d.end);n++});
 if(!dry)fs.writeFileSync('src/app/'+f,src)}
console.log(`${dry?'would remove':'removed'} ${n} older declarations:`,[...new Set(drop.map(d=>d.name))].join(', '));
