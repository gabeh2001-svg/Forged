// Finds override layers that can never run (2.0 Phase 7). In one shared script, `name=function(){...}` replaces the
// function for everyone after it. If a later statement replaces it again without first keeping the old one
// (`const _x=name`), and nothing in between calls it while the page loads, the earlier one is dead.
// node tools/dead-overrides.mjs [--remove]
import fs from 'fs';import {createRequire} from 'module';const require=createRequire(import.meta.url);
let acorn;for(const p of ['acorn','/opt/node-tools/node_modules/acorn','/opt/npm-tools/node_modules/acorn']){try{acorn=require(p);break}catch(_){}}
const walk=(n,f)=>{if(!n||typeof n!=='object')return;if(Array.isArray(n))return n.forEach(x=>walk(x,f));if(n.type){f(n)}for(const k in n)if(k!=='parent'&&n[k]&&typeof n[k]==='object')walk(n[k],f)};
const dirs=[['src/app',fs.readdirSync('src/app').filter(f=>f.endsWith('.js')).sort()],['src/views',fs.readdirSync('src/views').filter(f=>f.endsWith('.js')).sort()]];
const stm=[];// every top-level statement in join order: {file,start,end,assigns:Set,captures:Set,calls:Set,wraps:bool}
for(const [d,fl] of dirs)for(const f of fl){const src=fs.readFileSync(d+'/'+f,'utf8');const ast=acorn.parse(src,{ecmaVersion:'latest',sourceType:'script',allowReturnOutsideFunction:true});
 for(const n of ast.body){const as=new Set(),cap=new Set(),calls=new Set();
  // only look at what runs at load time: skip function bodies
  const cond=new Set();let depth=0;
  const visit=x=>{if(!x||typeof x!=='object')return;if(Array.isArray(x))return x.forEach(visit);if(!x.type)return;
   const isC=/^(IfStatement|ConditionalExpression|LogicalExpression|SwitchStatement|WhileStatement|ForStatement|ForOfStatement|ForInStatement|CatchClause)$/.test(x.type);if(isC)depth++;
   if(/Function/.test(x.type)&&x!==n)return; // function bodies run later
   if(x.type==='AssignmentExpression'&&x.left.type==='Identifier'&&/Function/.test(x.right.type)){if(depth)cond.add(x.left.name);else as.add(x.left.name)}
   if(x.type==='VariableDeclarator'&&x.init&&x.init.type==='Identifier')cap.add(x.init.name);
   if(x.type==='CallExpression'&&x.callee.type==='Identifier')calls.add(x.callee.name);
   for(const k in x)if(k!=='type'&&x[k]&&typeof x[k]==='object')visit(x[k]);if(isC)depth--};
  // pure: the statement only (keeps and) replaces functions, nothing else happens while loading
  const isAsg=x=>x.type==='ExpressionStatement'&&x.expression.type==='AssignmentExpression'&&x.expression.left.type==='Identifier'&&/Function/.test(x.expression.right.type);
  const isCap=x=>x.type==='VariableDeclaration'&&x.declarations.every(d=>!d.init||d.init.type==='Identifier'||/Function/.test(d.init.type));
  const pure=isAsg(n)||(n.type==='BlockStatement'&&n.body.every(x=>isAsg(x)||isCap(x)));
  if(n.type==='FunctionDeclaration'){stm.push({file:d+'/'+f,start:n.start,end:n.end,as,cap,calls,decl:n.id.name});continue}
  visit(n);cond.forEach(c=>cap.add(c)); /* a conditional replacement may leave the old one running: treat it as keeping it */
  stm.push({file:d+'/'+f,start:n.start,end:n.end,as,cap,calls,pure,src:src.slice(n.start,n.end)})}}
const dead=[];
stm.forEach((s,i)=>{for(const name of s.as){if(s.cap.has(name))continue; /* a wrapper keeps the old one, fine */
  // this statement replaces `name` outright. Look back for the previous replacement and see if anything kept it.
  // (here: s is the later one; find the earlier plain replacement A with nothing capturing/calling in between)
 }});
// forward pass: for each plain replacement A of name, find the next statement B that assigns name; A is dead if B
// doesn't capture name, and no statement strictly between captures or calls name
stm.forEach((A,i)=>{for(const name of A.as){for(let j=i+1;j<stm.length;j++){const B=stm[j];
  if(B.cap.has(name)||B.calls.has(name))break; // someone keeps or uses A (B itself may be a wrapper of A)
  if(B.as.has(name)){ // B replaces name without keeping it: A never runs after load
   // A is only removable as a whole if the whole statement is just this replacement
   const only=A.pure&&A.as.size===1;
   dead.push({name,file:A.file,start:A.start,end:A.end,by:B.file.split('/').pop().slice(0,14),only,len:A.end-A.start});break}}}});
const byName={};dead.forEach(d=>(byName[d.name]=byName[d.name]||[]).push(d));
for(const [k,v] of Object.entries(byName))console.log(k.padEnd(14),v.map(d=>`${d.file.split('/').pop().slice(0,12)}(${d.len}b${d.only?'':', mixed'}) → replaced by ${d.by}`).join('; '));
console.log(`${dead.length} dead replacements, ${dead.filter(d=>d.only).length} removable whole, ${dead.reduce((a,d)=>a+(d.only?d.len:0),0)} bytes`);
if(process.argv.includes('--remove')){const byF={};dead.filter(d=>d.only).forEach(d=>(byF[d.file]=byF[d.file]||[]).push(d));
 for(const [f,ds] of Object.entries(byF)){let src=fs.readFileSync(f,'utf8');ds.sort((a,b)=>b.start-a.start).forEach(d=>{src=src.slice(0,d.start)+`/* ${d.name}: an older version, replaced outright later (removed in 2.0 Phase 7) */`+src.slice(d.end)});fs.writeFileSync(f,src)}}
if(process.argv.includes('--check')&&dead.length){console.error('Dead override layers found: remove them with node tools/dead-overrides.mjs --remove');process.exit(1)}
