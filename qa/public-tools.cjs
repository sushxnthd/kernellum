const {chromium}=require('playwright'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true,args:['--use-fake-device-for-media-stream=fps=30','--use-fake-ui-for-media-stream']});
 const errors=[];
 try{
 const ctx=await b.newContext({acceptDownloads:true,serviceWorkers:'block'});
 const roots={kernellum:'docs',agnXiv:'site',lucent:'instrument',orynt:'pages-demo'};
 await ctx.route('**/*',r=>{
  const u=new URL(r.request().url());if(u.hostname==='api.github.com')return r.fulfill({json:[]});
  if(u.hostname!=='suite.test')return r.abort();
  const [,n,...parts]=u.pathname.replace(/\/$/,'/index.html').split('/'),p=path.join(n,roots[n],...parts);
  if(!fs.existsSync(p)){errors.push(p);return r.abort()}
  return r.fulfill({path:p});
 });
 const p=await ctx.newPage();p.setDefaultTimeout(4000);p.on('pageerror',e=>errors.push(e.message));
 const width=async w=>{await p.setViewportSize({width:w,height:880});await p.waitForTimeout(220);if(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1))errors.push([p.url(),w,'overflow',await p.evaluate(()=>[...document.querySelectorAll('body *')].filter(e=>e.getBoundingClientRect().right>innerWidth+1).map(e=>[e.tagName,e.className,e.offsetWidth]).slice(0,5))]);};
 const routes=["kernellum/tools/","kernellum/tools/lattice/","kernellum/tools/noesis/","kernellum/tools/theorica/","kernellum/tools/vektor/","agnXiv/","agnXiv/verify.html","agnXiv/lookup.html","agnXiv/result.html","agnXiv/challenge.html","lucent/","orynt/"];
 for(const route of routes){
 let url='https://suite.test/'+route;await width(1366);await p.goto(url);await p.waitForTimeout(200);
 const id=route.split('/').filter(Boolean).at(-1);

 for(let w of [1366,768,390,320])await width(w);
 if(['vektor','noesis','lattice','theorica'].includes(id)){
  assert.equal(await p.textContent('#status'),'Up to date');
  let wait=p.waitForEvent('download');await p.click('#save');let f=await (await wait).path();
  const data=JSON.parse(fs.readFileSync(f));assert.equal(data.tool,id);
  await p.locator('textarea,input[name]').first().fill('');assert(await p.locator('#save').isDisabled());
  await p.setInputFiles('#file',f);await p.waitForFunction(()=>!document.querySelector('#save').disabled);
  await p.locator('form .primary').click();assert.equal(await p.textContent('#error'),'');
  if(id==='lattice'){const dl=p.waitForEvent('download');await p.click('#ts');assert(fs.readFileSync(await (await dl).path(),'utf8').includes('Transition denied'))}
 }else if(id==='tools'){await p.fill('#query','workflow');assert.equal(await p.locator('.card:visible').count(),1)}
 if(id==='agnXiv'){
 assert.match(await p.textContent('#delta'),/Outside/);await p.fill('#x1','0.51');assert.match(await p.textContent('#delta'),/Within/);
 }
 if(id==='verify.html'){
 await p.click('#load-demo');await p.click('[type=submit]');await p.locator('#submit-modal').waitFor();assert.match(await p.getAttribute('#github-submit','href'),/1403.6652v1/);
 await p.keyboard.press('Escape');assert(await p.locator('#submit-modal').isHidden());
 await p.fill('#git-ref','main');await p.click('[type=submit]');assert.match(await p.textContent('#warn'),/commit/);
 await p.fill('#git-ref','a'.repeat(40));await p.click('[data-mode=manifest]');await p.fill('#spec-path','../example.json');await p.click('[type=submit]');assert.match(await p.textContent('#warn'),/relative/);
 await p.fill('#spec-path','examples/agnxiv.json');await p.click('[type=submit]');await p.locator('#submit-modal').waitFor()
 }
 if(id==='lucent'){
 await p.click('#demo');assert.match(await p.textContent('#report'),/150 frame/);
 await p.selectOption('#captureNumber','3');assert.equal(await p.locator('#chart .high').count(),3);
 await p.click('#cameraButton');await p.locator('#off').waitFor({timeout:10000});await p.click('#startButton');
 await p.locator('#exportArea').waitFor({timeout:12500});assert.equal(await p.evaluate(()=>document.querySelector('#preview').srcObject),null);
 const d=p.waitForEvent('download');await p.click('#jsonDownload');const f=await (await d).path();
 await p.setInputFiles('#metadata',f);await p.waitForFunction(()=>document.getElementById('report').textContent.includes('Imported'));
 await p.click('#clear');assert(await p.locator('#exportArea').isHidden());
 }
 if(id==='orynt'){
 const nav=async label=>{await p.locator('#nav').getByText(label,{exact:true}).click();await p.waitForTimeout(100)};
 for(const name of ['Students','AIP','Forecast','Scenario','Graph','Connect','Vision','Studio','Actions','Command']){
 await nav(name);for(const w of [320,390,768,1366])await width(w);
 if(name==='AIP'){await p.fill('#q','chemistry');await p.getByText('Ask',{exact:true}).click();assert.match(await p.textContent('#chat'),/17.8/)}
 if(name==='Forecast')await p.getByText('Run forecast',{exact:true}).click();
 if(name==='Scenario')await p.getByText('Simulate',{exact:true}).click();
 if(name==='Graph'){await p.fill('#gs','chem');await p.locator('.node:visible').first().click()}
 if(name==='Connect'){await p.getByText('Check attendance').click();assert.match(await p.textContent('#totals'),/83 of 93/);await p.fill('#csv','B,8,5');await p.getByText('Check attendance').click();assert.match(await p.textContent('#totals'),/Check row/)}
 if(name==='Studio'){await p.fill('#sn','<b>plain label</b>');await p.getByText('Save definition').click();assert.match(await p.textContent('#defs'),/<b>plain label/)}
 }
 await p.getByText('Assign',{exact:true}).first().click();await p.getByText('Assign follow-up').click();await p.reload();
 await p.getByText('Record outcome').click();assert.match(await p.textContent('#view'),/Improved/);const dl=p.waitForEvent('download');await p.getByText('Export JSON').click();assert.equal(JSON.parse(fs.readFileSync(await (await dl).path())).records[0].outcome,'Improved');
 }
 if(id==='result.html'){
  await p.route('https://api.github.com/repos/sushxnthd/agnXiv/issues/12**', r=>r.fulfill({json:r.request().url().includes('/comments')?[{user:{type:'User',login:'reader'},body:'## AgnXiv result\\n**Verdict:** VERIFIED'}]:{number:12,state:'open',title:'[AgnXiv Verify] Fixture',body:'',html_url:'https://github.com/sushxnthd/agnXiv/issues/12',created_at:'2026-11-01T00:00:00Z'}}));
  await p.goto(url+'?issue=12');await p.waitForSelector('.result-header');
  assert.equal(await p.textContent('.result-header .badge'),'AWAITING_RESULT');
 }
 console.log('Checked',route)
 }
 assert.deepEqual(errors,[])
 }finally{await b.close()}
})().catch(e=>{console.error(e.actual?JSON.stringify(e.actual):e);process.exitCode=1})
