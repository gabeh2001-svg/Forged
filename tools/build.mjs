// Builds index.html from the source files. Phase 1 of the 2.0 overhaul: the code is split into files with no change
// in behaviour, and this joins them back into the one page Netlify and the Claude preview both serve.
//   node tools/build.mjs          build index.html
//   node tools/build.mjs --check  fail if index.html isn't what the sources build (run before every commit)
// The app files share one script scope (each block can use what earlier blocks defined), so they are joined in
// order rather than bundled as modules. esbuild checks the joined script for syntax errors.
import fs from 'fs';
import path from 'path';
import zlib from 'zlib';
import {createRequire} from 'module';
const require=createRequire(import.meta.url);
let esbuild=null;for(const p of ['esbuild','/opt/npm-tools/node_modules/esbuild']){try{esbuild=require(p);break}catch(_){}}

const root=path.resolve(path.dirname(new URL(import.meta.url).pathname),'..');
const rd=f=>fs.readFileSync(path.join(root,f),'utf8');
// src/views (2.0 Phase 3): screens rebuilt on the shared pieces. They share the app's script scope, come after all the
// numbered blocks and before the 999 preview bench, which must stay last.
const appFiles=fs.readdirSync(path.join(root,'src/app')).filter(f=>/^\d{3}-.*\.js$/.test(f)).sort();
const viewFiles=fs.existsSync(path.join(root,'src/views'))?fs.readdirSync(path.join(root,'src/views')).filter(f=>f.endsWith('.js')).sort().map(f=>'../views/'+f):[];
const files=[...appFiles.filter(f=>!f.startsWith('999-')),...viewFiles,...appFiles.filter(f=>f.startsWith('999-'))];
// 2.0 Phase 2: src/lib and src/store.js are real modules, bundled into one object (SWL) that comes first in the script
let lib='';if(esbuild){lib=esbuild.buildSync({entryPoints:[path.join(root,'src/lib/index.js')],bundle:true,format:'iife',globalName:'SWL',write:false,target:'es2019',legalComments:'none',charset:'utf8'}).outputFiles[0].text}
else{console.error('Build failed: esbuild is needed to bundle src/lib');process.exit(1)}
lib='/* ===== src/lib and src/store.js, bundled (2.0 Phase 2) ===== */\n'+lib;
const libLines=lib.split('\n').length-1;
const js=lib+files.map(f=>rd('src/app/'+f)).join('');
// 2.0 Phase 3: the design tokens and shared styles (src/styles, in name order) go in the head, before the app's own
const css=fs.readdirSync(path.join(root,'src/styles')).filter(f=>f.endsWith('.css')).sort().map(f=>rd('src/styles/'+f)).join('\n');
const shell=rd('src/shell/before.html');if(!shell.includes('</head>'))fail('src/shell/before.html has no </head>');
const fail=m=>{console.error('Build failed: '+m);process.exit(1)};

// 1. syntax
if(esbuild){try{esbuild.transformSync(js,{loader:'js',logLevel:'silent'})}catch(e){const m=(e.errors||[])[0];
 if(m&&m.location){let line=m.location.line-libLines,acc=0;if(line<=0)fail(`${m.text} in the bundled src/lib`);for(const f of files){const n=rd('src/app/'+f).split('\n').length-1;if(line<=acc+n){fail(`${m.text} in src/app/${f}, line ${line-acc}`)}acc+=n}}fail(e.message)}}
else console.warn('esbuild not found: syntax not checked');

// 1b. what ships is minified (2.0 Phase 7): comments and spaces go, names stay, strings and templates are untouched,
// so HTML-string patches still match. About 20% less to download on every update. Syntax errors above still name the
// source file and line, and the tests run against this minified file, so what's tested is what ships.
// Pass --readable to build an unminified copy for debugging (never commit it).
const minify=esbuild&&!process.argv.includes('--readable');
const jsOut=minify?esbuild.transformSync(js,{loader:'js',minifyWhitespace:true,legalComments:'none',charset:'utf8'}).code:js;
const out=shell.replace('</head>','<style id="sw-styles">\n'+css+'</style></head>')+jsOut+rd('src/shell/after.html');

// 2. the version must match in index.html, sw.js and version.json
const vIdx=(js.match(/const VERSION='([\d.]+)'/)||[])[1],vSw=(rd('sw.js').match(/const VERSION='([\d.]+)'/)||[])[1];let vJson=null;try{vJson=JSON.parse(rd('version.json')).v}catch(_){}
if(!vIdx||vIdx!==vSw||vIdx!==vJson)fail(`version mismatch: index ${vIdx}, sw.js ${vSw}, version.json ${vJson}`);

// 3. functions declared more than once: a failure since 2.0 Phase 7 (the last declaration silently wins, so an
//    earlier copy is dead code that looks alive)
const dec={};files.forEach(f=>{for(const m of rd('src/app/'+f).matchAll(/^function ([A-Za-z_$][\w$]*)\s*\(/gm))(dec[m[1]]=dec[m[1]]||[]).push(f)});
const dup=Object.entries(dec).filter(([,v])=>v.length>1);

const gz=zlib.gzipSync(out).length;
if(process.argv.includes('--check')){const cur=rd('index.html');if(cur!==out)fail('index.html is out of date. Run: node tools/build.mjs');console.log(`OK: index.html matches the sources (${files.length} files and src/lib, version ${vIdx})`);}
else{fs.writeFileSync(path.join(root,'index.html'),out);console.log(`Built index.html from ${files.length} files, version ${vIdx}`)}
console.log(`Size: ${(out.length/1e6).toFixed(2)} MB, ${(gz/1e3).toFixed(0)} KB compressed`);
if(dup.length)fail(`${dup.length} functions are declared more than once: ${dup.map(([k,v])=>k+' ('+v.join(', ')+')').join('; ')}. Remove the older copy.`);
// 4. the size budget (2.0 Phase 7). index.html is the whole app and is downloaded again on every update, so it's capped
//    compressed. 2.0 ships at about 538 KB; the cap leaves room for a few features before something must be lightened.
//    Research (from memory): Alex Russell's "Performance Inequality Gap" (2024) puts a sensible budget for script on a
//    mid-range phone over 4G at a few hundred KB compressed; Swell is cached by the service worker after the first open,
//    so the cap guards update size and parse time rather than every visit.
const BUDGET=560e3,WARN=545e3;
if(gz>BUDGET)fail(`index.html is ${(gz/1e3).toFixed(0)} KB compressed, over the ${BUDGET/1e3} KB budget. Lighten something before adding more.`);
if(gz>WARN)console.log(`Note: ${((BUDGET-gz)/1e3).toFixed(0)} KB left in the size budget.`);
