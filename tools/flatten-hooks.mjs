// One-off (2.0 Phase 7): turns chained wrappers of a function into an ordered list of steps.
//   {const _r=render;render=function(){A;_r.apply(this,arguments);B}}  becomes  RMW.push(function(next){A;next();B})
// Same code, same order: the list runs last-added first, exactly as the nesting did.
// node tools/flatten-hooks.mjs <fn> <LIST>   (e.g. render RMW, sheet SMW)
import fs from 'fs';import {createRequire} from 'module';const require=createRequire(import.meta.url);
let acorn;for(const p of ['acorn','/opt/node-tools/node_modules/acorn','/opt/npm-tools/node_modules/acorn']){try{acorn=require(p);break}catch(_){}}
const [FN,LIST]=process.argv.slice(2);let n=0;const skipped=[];
for(const d of ['src/app','src/views'])for(const f of fs.readdirSync(d).filter(x=>x.endsWith('.js')).sort()){const file=d+'/'+f;let src=fs.readFileSync(file,'utf8');
 const ast=acorn.parse(src,{ecmaVersion:'latest',sourceType:'script',allowReturnOutsideFunction:true});const edits=[];
 const scan=body=>{for(let i=0;i<body.length;i++){const v=body[i];if(v.type!=='VariableDeclaration'||v.declarations.length!==1)continue;const dc=v.declarations[0];
   if(!(dc.init&&dc.init.type==='Identifier'&&dc.init.name===FN))continue;const X=dc.id.name,a=body[i+1];
   if(!(a&&a.type==='ExpressionStatement'&&a.expression.type==='AssignmentExpression'&&a.expression.left.name===FN&&/Function/.test(a.expression.right.type))){skipped.push(file+':'+src.slice(0,v.start).split('\n').length);continue}
   const fnN=a.expression.right,fsrc=src.slice(fnN.body.start,fnN.body.end),params=fnN.params.map(p=>src.slice(p.start,p.end));
   // the old function's own arguments: pass them on unchanged
   const nb=fsrc.replace(new RegExp(`\\b${X}\\.apply\\(this,\\s*arguments\\)`,'g'),`next(${params.join(',')})`).replace(new RegExp(`\\b${X}\\.call\\(this,?`,'g'),'next(').replace(new RegExp(`\\b${X}\\(`,'g'),'next(');
   if(new RegExp(`\\b${X}\\b`).test(nb)){skipped.push(file+':'+src.slice(0,v.start).split('\n').length+' (other use)');continue}
   edits.push([v.start,a.end,`${LIST}.push(function(next${params.length?','+params.join(','):''})${nb});`]);n++}};
 const walk=node=>{if(!node||typeof node!=='object')return;if(Array.isArray(node))return node.forEach(walk);if(/Function/.test(node.type))return; /* only wrappers set up while the page loads, never temporary swaps inside a function */if(node.type==='BlockStatement'||node.type==='Program')scan(node.body);for(const k in node)if(k!=='type'&&node[k]&&typeof node[k]==='object')walk(node[k])};
 walk(ast);edits.sort((a,b)=>b[0]-a[0]).forEach(([s,e,r])=>{src=src.slice(0,s)+r+src.slice(e)});if(edits.length)fs.writeFileSync(file,src)}
console.log(`${FN}: ${n} wrappers became ${LIST} steps`);if(skipped.length)console.log('left alone:',skipped.join(', '));
