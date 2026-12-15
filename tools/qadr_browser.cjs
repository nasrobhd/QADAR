// QADR presentation regression: real builds, synthetic content, no installed integrations.
const {chromium}=require('playwright-core');
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const checks=[],errors=[],requests=[];
let browser;
(async()=>{
 browser=await chromium.launch({executablePath:process.env.CHROMIUM||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
 const page=await browser.newPage({viewport:{width:1440,height:1050}});
 page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>requests.push(r.url()));
 const folder='docs/qadr-evidence';fs.mkdirSync(folder,{recursive:true});
 const file=name=>pathToFileURL(path.resolve(name)).href;
 await page.goto(file('public/Satr.html'));await page.evaluate(()=>document.fonts.ready);
 assert.match(await page.title(),/^QADR/);assert.equal((await page.innerText('.brand')).replace(/\s+/g,' ').trim(),'QADR قَدْر');
 assert.equal(await page.evaluate(()=>getComputedStyle(document.body).backgroundColor),'rgb(243, 241, 235)');
 assert.equal(await page.locator('nav .qadr-mark').count(),1);
 assert.equal(await page.locator('nav svg path[fill="#FFD23F"]').count(),1);
 assert.ok(await page.locator('#src mark').count()>0);
 checks.push('QADR title, warm ivory reading surface and supplied Q mark; live detector still renders');
 assert.equal(await page.locator('#qadrAdvanced').getAttribute('open'),null);
 assert.equal(await page.locator('#qadrDetections').getAttribute('open'),null);
 assert.equal(await page.isVisible('#workspaceReviewed'),true);
 assert.equal(await page.isVisible('#inspectionFindings'),true);
 await page.locator('#src mark').first().click();
 assert.equal(await page.locator('#qadrDetections').evaluate(el=>el.open),true);
 assert.equal(await page.locator('#items').evaluate(el=>el.contains(document.activeElement)),true);
 await page.locator('#qadrDetections>summary').click();
 await page.locator('#qadrAdvanced>summary').click();assert.equal(await page.isVisible('#privacyPack'),true);
 await page.locator('#qadrAdvanced>summary').click();
 await page.locator('#qadrMore>summary').click();assert.equal(await page.isVisible('#security'),true);
 await page.keyboard.press('Escape');assert.equal(await page.locator('#qadrMore').evaluate(el=>el.open),false);
 checks.push('Optional controls start folded; findings and consent stay visible; mark inspection opens and focuses corrections; menu supports Escape');
 const source=await page.innerText('#src');
 for(const lang of ['ar','fr','en']){
  await page.selectOption('#language',lang);await page.evaluate(()=>document.fonts.ready);
  assert.equal(await page.getAttribute('html','dir'),lang==='ar'?'rtl':'ltr');
  assert.ok(await page.evaluate(()=>document.fonts.check('600 16px "Alexandria"')&&document.fonts.check('400 16px "IBM Plex Sans Arabic"')&&document.fonts.check('700 16px "Space Grotesk"')&&document.fonts.check('400 16px "Manrope"')&&document.fonts.check('400 13px "IBM Plex Mono"')));
  for(const [name,id]of [['workspace','ws'],['nexus','nxTab'],['trust','trustTab'],['lab','ev'],['settings','security']]){
   if(!await page.isVisible('#'+id))await page.locator('#qadrMore>summary').click();
   await page.click('#'+id);
   for(const width of [390,768,1440]){
    await page.setViewportSize({width,height:1050});
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true,`${name}/${lang}/${width} overflow`);
    if(lang==='ar'&&(width===1440||width===390))await page.screenshot({path:`${folder}/${name}-ar-${width}.png`});
   }
  }
  await page.click('#ws');assert.equal(await page.innerText('#src'),source);
 }
 checks.push('45 page/language/width combinations: no page overflow; RTL and source preservation');
 assert.deepEqual(await page.evaluate(()=>({local:localStorage.length,session:sessionStorage.length})),{local:0,session:0});
 await page.emulateMedia({reducedMotion:'reduce'});
 assert.equal(await page.evaluate(()=>getComputedStyle(document.documentElement).scrollBehavior),'auto');
 checks.push('Local fonts, no persistence, reduced-motion preference honored');
 await page.goto(file('public/welcome.html'));await page.evaluate(()=>document.fonts.ready);
 for(const lang of ['ar','fr','en']){
  await page.click('[data-lang='+lang+']');
  for(const width of [390,1440]){
   await page.setViewportSize({width,height:1050});
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
   if(lang==='ar')await page.screenshot({path:`${folder}/welcome-ar-${width}.png`,fullPage:true});
  }
  assert.ok((await page.locator('.app-link').evaluateAll(links=>links.map(a=>a.href))).every(h=>new URL(h).searchParams.get('lang')===lang));
 }
 await page.click('[data-lang=ar]');await page.locator('a[href*="view=nexus"]').click();
 assert.equal(await page.isVisible('#nexus'),true);assert.equal(await page.getAttribute('html','lang'),'ar');
 assert.match(await page.locator('nav a[href*="welcome.html"]').getAttribute('href'),/lang=ar/);
 checks.push('Six landing layouts and real Nexus deep link preserve selected language');
 await page.goto(file('guard/dist/extension/guard.html'));await page.selectOption('#guardLanguage','ar');await page.evaluate(()=>document.fonts.ready);await page.setViewportSize({width:390,height:1050});
 assert.equal(await page.locator('header .qadr-mark').count(),1);assert.match(await page.innerText('footer'),/قَدْر/);
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
 await page.screenshot({path:`folder/guard-ar-390.png`.replace('folder',folder)});
 checks.push('Built Guard has QADR mark, Arabic copy and responsive layout');
 assert.ok(requests.every(u=>u.startsWith('file:')||u.startsWith('data:')||u.startsWith('blob:')),requests.join('\n'));
 assert.deepEqual(errors,[]);checks.push('Zero external requests or JavaScript exceptions');
 fs.writeFileSync('evaluation/qadr-frontend.json',JSON.stringify({scope:'QADR visual identity, offline app and Guard UI; no native clipboard or live-site installation',checks,layouts:52,errors,externalRequests:requests.filter(u=>/^https?:/.test(u))},null,2)+'\n');
 for(const check of checks)console.log('PASS '+check);
 await browser.close();
})().catch(async e=>{console.error(e);if(browser)await browser.close();process.exitCode=1});
