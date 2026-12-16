const {chromium}=require('playwright'),fs=require('fs'),assert=require('node:assert/strict'),path=require('path');
const base='https://sushxnthd.github.io/kernellum/';
(async()=>{
fs.mkdirSync('work',{recursive:true});
const b=await chromium.launch({channel:'chrome',headless:true,args:["--enable-unsafe-swiftshader"],downloadsPath:path.resolve('work/downloads')});
try{
const p=await b.newPage({acceptDownloads:true,serviceWorkers:"block",viewport:{width:1440,height:900},reducedMotion:'reduce'}),errors=[],external=new Set(),links=new Set();
p.on('pageerror',e=>errors.push(e.message));p.on('console',msg=>{if(msg.type()==='error')errors.push(msg.text())});
await p.route('**/*',async r=>{
const u=r.request().url().split('?')[0];
if(!u.startsWith(base)){errors.push(u);return r.abort()}
const file='docs/'+u.slice(base.length).replace(/\/$/,'/index.html')+(u===base?'index.html':'');
if(!fs.existsSync(file)){errors.push(file);return r.abort()}
return r.fulfill({path:file})});
const all=['',...fs.readdirSync('docs',{recursive:true}).filter(q=>q.endsWith('index.html')&&q!=='index.html').map(q=>q.replaceAll('\\','/').replace('index.html','')),'404.html'];
const seen={};p.setDefaultTimeout(22000);
for (let page of all) {
await p.goto(base+page);if(['contact/','careers/','what-we-do/','who-we-are/','insights/'].includes(page))await p.waitForURL(u=>u.href!==base+page);await p.evaluate(()=>document.fonts.ready);
if(await p.locator('#__app').count()){await p.waitForSelector('#loader',{state:'hidden'});await p.waitForSelector('header button',{state:'attached'});await p.waitForTimeout(800)} 
if(p.url()!==base+page){console.log('redirect',page,p.url());continue}
seen[page]=await p.locator('[id]').evaluateAll(ns=>ns.map(n=>n.id));
for(let u of await p.locator('a[href]').evaluateAll(ns=>ns.map(n=>n.href))) (u.startsWith(base)?links:external).add(u);
for(let width of [1440,390,320,768,1024,1920]){
const height=width>=1000?Math.round(width*.625):844;
await p.setViewportSize({width,height});
if(await p.locator('#__app').count())await p.waitForTimeout(550);
const trouble=await p.evaluate(()=>{
if(document.querySelector('#__app')){
 const bad=[];
 if(document.documentElement.scrollWidth>innerWidth+1)bad.push('page overflow');
 for(const el of document.querySelectorAll('header .nav-bar,section.page-header.home h1 [data-word]')){
 const box=el.getBoundingClientRect();
 if(box.left< -1||box.right>innerWidth+1)bad.push(el.textContent.trim());
 }
 return bad;
}
let bad=Array.from(document.querySelectorAll('h1,h2,h3,.word,.base p,.hero h1 span,.row,.cta,select')).filter(el=>{const r=el.getBoundingClientRect();return r.left< -1||r.right>innerWidth+1||(el.clientWidth&&el.scrollWidth>el.clientWidth+4)}).map(el=>[el.outerHTML.slice(0,48),el.clientWidth,el.scrollWidth]);
if(document.documentElement.scrollWidth>innerWidth)bad.push('page overflow');
return bad
});if(trouble.length)errors.push([page,width,trouble]);
if((width===1440||width===390)&&['','research/','architecture/','tools/','research/tr-002/','research/archive/','tools/noesis/'].includes(page))await p.screenshot({path:'work/'+(page.replaceAll('/','-')||'home')+width+'.png'});
}
if(page===''){
await p.locator('header button').first().click();await p.waitForTimeout(650);
assert(await p.locator('header nav a[href="/kernellum/research/"]').isVisible());
assert.equal(await p.locator('header nav a[href="/kernellum/research/archive/"]').count(),1);
await p.locator('header button').first().click();
await p.evaluate(()=>document.querySelectorAll('img').forEach(i=>i.loading='eager'));await p.waitForTimeout(240);
console.log('home fonts',await p.evaluate(()=>[...document.fonts].map(f=>[f.family,f.status])));
}
if(page==='research/archive/'){
await p.fill('#query','B-local');console.log(await p.innerText('#count'));assert(await p.locator('[data-record]:visible').count()>0);
await p.fill('#query','qzzqq');assert((await p.innerText('#count')).includes('No matches'));await p.click('#reset');await p.selectOption('#type','Protocol');assert(await p.locator('[data-record]:visible').count()>0);await p.click('#reset');console.log('total',await p.innerText('#count'))
}
if(page==='architecture/comparison/'){for(let i=0;i<13;i++){await p.selectOption('select',{index:i});assert(!/NaN/.test(await p.innerText('#gain')))}}
if(/^tools\/.+\/$/.test(page)){
const id=page.split('/')[1];
assert.equal(await p.textContent('#status'),'Up to date');
console.log('Checking',id);const wait=p.waitForEvent('download');await p.click('#save');const dlJSON=await wait;console.log(dlJSON.suggestedFilename(),await dlJSON.failure());const f=await dlJSON.path();
assert.equal(JSON.parse(fs.readFileSync(f)).tool,id);
await p.locator('textarea,input[name]').first().fill('');assert(await p.locator('#save').isDisabled());
await p.setInputFiles('#file',f);await p.waitForFunction(()=>!document.querySelector('#save').disabled);
await p.locator('form .primary').click();assert.equal(await p.textContent('#error'),'');
if(id==='lattice'){const dl=p.waitForEvent('download');await p.click('#ts');assert(fs.readFileSync(await (await dl).path(),'utf8').includes('Transition denied'))}
}
if(page==='tools/'){await p.fill('#query','noesis');assert.equal(await p.locator('.tool:visible').count(),1);await p.click('#reset');assert.equal(await p.locator('.tool:visible').count(),4)}
}
for (const link of links){let [key,id]=link.slice(base.length).split('#');if(key.endsWith('.pdf')){const f='docs/'+key;if(!fs.existsSync(f)||fs.readFileSync(f).subarray(0,5).toString()!=='%PDF-')errors.push(key);continue}if(key==='research/'&&['papers','reports','findings','programs'].includes(id))key='research/publications/';
if(key==='architecture/'&&id==='compare')key='architecture/comparison/';
if(!seen[key]||id&&!seen[key]?.includes(id))errors.push(link)}
fs.writeFileSync('work/external.json',JSON.stringify([...external]));
console.log('pages',all.length,'internal links',links.size,'external',external.size,'errors',errors.length);console.log(JSON.stringify(errors).slice(0,3400));if(errors.length)process.exitCode=1;
}finally{await b.close()}
})()