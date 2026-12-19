// 2.0 Phase 7: turns every remaining `{const _x=F;F=function(...){... _x.apply(this,arguments) ...}}` wrapper into a step
// on F's list (hk('F',function(next,...){...})), in place, so each wrapper keeps its own scope and its order.
// F's base declaration becomes F_0 and F runs the list around it (hrun). A step that never calls next makes the steps
// added before it, and the base, unreachable: they're removed. Functions something holds a copy of at load are skipped.
// node tools/hooks.mjs [--dry]
import fs from 'fs';import {createRequire} from 'module';const require=createRequire(import.meta.url);
let acorn;for(const p of ['acorn','/opt/node-tools/node_modules/acorn','/opt/npm-tools/node_modules/acorn']){try{acorn=require(p);break}catch(_){}}
const dry=process.argv.includes('--dry')||process.argv.includes('--check'),SKIPN=new Set(['render','sheet','wd']);
const files=[];for(const d of ['src/app','src/views'])for(const f of fs.readdirSync(d).filter(x=>x.endsWith('.js')).sort())files.push(d+'/'+f);
const P=s=>acorn.parse(s,{ecmaVersion:'latest',sourceType:'script',allowReturnOutsideFunction:true});
// pass 1: find wrappers, base declarations and stray captures (load time only)
const W=[],decl={},stray=new Set();
files.forEach((file,fi)=>{const src=fs.readFileSync(file,'utf8'),ast=P(src);
 const scan=(body)=>{for(let i=0;i<body.length;i++){const v=body[i];
   if(v.type==='VariableDeclaration'){v.declarations.forEach(dc=>{if(dc.init&&dc.init.type==='Identifier'){const F=dc.init.name,a=body[i+1];
    const ok=v.declarations.length===1&&a&&a.type==='ExpressionStatement'&&a.expression.type==='AssignmentExpression'&&a.expression.left.type==='Identifier'&&a.expression.left.name===F&&/Function/.test(a.expression.right.type);
    if(ok)W.push({file,fi,F,X:dc.id.name,vs:v.start,ae:a.end,fn:a.expression.right,src});else stray.add(F)}})}}};
 const walk=n=>{if(!n||typeof n!=='object')return;if(Array.isArray(n))return n.forEach(walk);if(/Function/.test(n.type))return;if(n.type==='BlockStatement'||n.type==='Program')scan(n.body);for(const k in n)if(k!=='type'&&n[k]&&typeof n[k]==='object')walk(n[k])};
 walk(ast);ast.body.forEach(n=>{if(n.type==='FunctionDeclaration')(decl[n.id.name]=decl[n.id.name]||[]).push({file,fi,start:n.start,end:n.end,node:n})})});
const byF={};W.forEach(w=>{if(SKIPN.has(w.F))return;(byF[w.F]=byF[w.F]||[]).push(w)});
const plan=[];
for(const [F,ws] of Object.entries(byF)){const d=decl[F];
 if(!d||d.length!==1){console.log('skip',F,'(no single base declaration)');continue}
 if(stray.has(F)){console.log('skip',F,'(a copy is held at load)');continue}
 if(ws.some(w=>w.fi<d[0].fi||(w.fi===d[0].fi&&w.vs<d[0].start))){console.log('skip',F,'(wrapped before its declaration)');continue}
 // steps in registration order; a step that never calls next hides everything before it
 const calls=ws.map(w=>new RegExp(`\\b${w.X}\\b`).test(w.src.slice(w.fn.body.start,w.fn.body.end)));
 let cut=-1;calls.forEach((c,i)=>{if(!c)cut=i});
 plan.push({F,ws,d:d[0],cut,baseDead:cut>=0})}
let nSteps=0,nDead=0,nBase=0;const edits={};const add=(file,e)=>(edits[file]=edits[file]||[]).push(e);
for(const p of plan){p.ws.forEach((w,i)=>{
  if(i<p.cut){add(w.file,[w.vs,w.ae,`/* a ${p.F}() step that could never run (a later one never hands on), removed in 2.0 Phase 7 */`]);nDead++;return}
  const body=w.src.slice(w.fn.body.start,w.fn.body.end),params=w.fn.params.map(x=>w.src.slice(x.start,x.end));
  const rest=`[...arguments].slice(1)`;
  let nb=body.replace(new RegExp(`\\b${w.X}\\.apply\\(this,\\s*arguments\\)`,'g'),`next.apply(this,${rest})`).replace(new RegExp(`\\b${w.X}\\.call\\(this,?`,'g'),'next.call(this,').replace(new RegExp(`\\b${w.X}\\.apply\\(this,`,'g'),'next.apply(this,').replace(new RegExp(`\\b${w.X}\\(`,'g'),'next(');
  if(new RegExp(`\\b${w.X}\\b`).test(nb)){console.log('  note: other use of',w.X,'in',w.file);}
  const isArrow=w.fn.type==='ArrowFunctionExpression';if(isArrow){console.log('  arrow wrapper kept as is:',p.F,w.file);return}
  add(w.file,[w.vs,w.ae,`hk('${p.F}',${w.fn.async?'async ':''}function(next${params.length?','+params.join(','):''})${nb});`]);nSteps++});
 const d=p.d,s=fs.readFileSync(d.file,'utf8'),dsrc=s.slice(d.start,d.end);
 if(p.baseDead){add(d.file,[d.start,d.end,`function ${p.F}(){return hrun('${p.F}',null,this,arguments)} /* the original ${p.F} could never run (a later step never hands on): removed in 2.0 Phase 7 */`]);nBase++}
 else add(d.file,[d.start,d.end,`function ${p.F}(){return hrun('${p.F}',${p.F}_0,this,arguments)}\n`+dsrc.replace(new RegExp(`^function ${p.F}\\(`),`function ${p.F}_0(`)])}
console.log(`${plan.length} functions: ${nSteps} wrappers became steps, ${nDead} unreachable steps and ${nBase} unreachable originals removed`);
if(!dry)for(const [file,es] of Object.entries(edits)){let s=fs.readFileSync(file,'utf8');es.sort((a,b)=>b[0]-a[0]).forEach(([a,b,r])=>{s=s.slice(0,a)+r+s.slice(b)});fs.writeFileSync(file,s)}
if(process.argv.includes('--check')&&(W.filter(w=>!SKIPN.has(w.F)).length)){console.error(`New wrappers found (${W.filter(w=>!SKIPN.has(w.F)).map(w=>w.F+' in '+w.file).join(', ')}): add them as steps with hk() instead, or run node tools/hooks.mjs`);process.exit(1)}
