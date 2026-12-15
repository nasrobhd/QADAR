// Isolated synthetic browser verification and genuine local demo recording.
const {chromium}=require('playwright-core'),fs=require('node:fs'),assert=require('node:assert/strict'),http=require('node:http'),path=require('node:path')
const html=fs.readFileSync('public/index.html'),checks=[]
let browser,server,page
const frames=[]
async function check(name,fn){await fn();checks.push(name);console.log('PASS '+name);if(page&&!page.isClosed())frames.push((await page.screenshot()).toString('base64'))}
;(async()=>{
 server=http.createServer((req,res)=>{res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'});res.end(html)})
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+server.address().port
 browser=await chromium.launch({executablePath:process.env.CHROMIUM||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true})
 fs.mkdirSync('docs/product-evidence',{recursive:true})
 const context=await browser.newContext({viewport:{width:1440,height:1050},acceptDownloads:true})
 page=await context.newPage();const errors=[],requests=[];page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>requests.push(r.url()))
 await page.goto(url)
 await check('Platform launches on localhost with Workspace preserved',async()=>{assert.ok(await page.locator('#src mark').count()>0);assert.equal(await page.isVisible('#workspace'),true);assert.equal(await page.isVisible('#nexus'),false)})
 await page.screenshot({path:'docs/product-evidence/workspace-en.png',fullPage:true})
 await page.click('#nxTab');await page.click('#nxDemo')
 await check('Reconciliation required before Nexus calculation',async()=>{await page.click('#nxRun');assert.match(await page.innerText('#nxStatus'),/Confirm/);assert.equal(await page.isDisabled('#nxExport'),true)})
 async function run(){
  await page.check('#nxReconciled');await page.click('#nxRun');await page.waitForFunction(()=>!document.getElementById('nxRun').disabled)
  assert.equal(await page.isDisabled('#nxApprove'),true);assert.equal(await page.innerText('#nxOutput'),'')
  while(!await page.isDisabled('#nxReveal'))await page.click('#nxReveal')
  if(await page.isVisible('#nxMosaicConsent'))await page.check('#nxMosaicAck')
  assert.equal(await page.isDisabled('#nxApprove'),false)
 }
 await run()
 await check('Nexus computes, evaluates five strategies and retains required ratios only',async()=>{const out=JSON.parse(await page.innerText('#nxOutput'));assert.equal(out.debt_ratio_pct,'25.00');assert.equal(out.expense_ratio_pct,'33.33');assert.ok(!JSON.stringify(out).includes('120000'));assert.equal(await page.locator('#nxCandidates tr').count(),5);assert.match(await page.innerText('#nxIndicators'),/50000.00/);assert.equal(await page.isDisabled('#nxExport'),true)})
 await page.screenshot({path:'docs/product-evidence/nexus-en.png',fullPage:true})
 await check('Single-use approval exports reviewed JSON, not source or mappings',async()=>{await page.check('#nxApprove');const pending=page.waitForEvent('download');await page.click('#nxExport');const d=await pending;assert.equal(d.suggestedFilename(),'satr-nexus-protected.json');const payload=fs.readFileSync(await d.path(),'utf8');assert.equal(JSON.parse(payload).debt_ratio_pct,'25.00');assert.ok(!payload.includes('fictional@example.invalid'));assert.equal(await page.isDisabled('#nxExport'),true);assert.equal(await page.isChecked('#nxApprove'),false)})
 await check('Repeated export requires cumulative review and revoking it cancels approval',async()=>{
  assert.equal(await page.isDisabled('#nxApprove'),true);assert.equal(await page.isVisible('#nxMosaicConsent'),true)
  await page.check('#nxMosaicAck');await page.check('#nxApprove');assert.equal(await page.isDisabled('#nxExport'),false)
  await page.uncheck('#nxMosaicAck');assert.equal(await page.isDisabled('#nxExport'),true);assert.equal(await page.isChecked('#nxApprove'),false)
  await page.check('#nxMosaicAck')
 })
 await check('Worksheet change cancels approval and clears passport/output',async()=>{await page.check('#nxApprove');await page.fill('#nx_income','121000');assert.equal(await page.isChecked('#nxApprove'),false);assert.equal(await page.innerText('#nxOutput'),'');assert.equal(await page.innerText('#passportView'),'');assert.equal(await page.isDisabled('#nxPassport'),true)})
 await check('Expired approval cannot download even before the expiry timer runs',async()=>{await page.click('#nxDemo');await run();await page.check('#nxApprove');await page.evaluate(()=>{window.realNow=Date.now;Date.now=()=>window.realNow()+300001});await page.click('#nxExport');assert.equal(await page.isDisabled('#nxExport'),true);assert.equal(await page.innerText('#nxOutput'),'');await page.evaluate(()=>{Date.now=window.realNow;delete window.realNow})})
 await check('Mixed currencies and zero income block disclosure',async()=>{await page.selectOption('#nx_debtCurrency','EUR');await page.check('#nxReconciled');await page.click('#nxRun');await page.waitForFunction(()=>!document.getElementById('nxRun').disabled);assert.match(await page.innerText('#nxStatus'),/same currency/);assert.equal(await page.isDisabled('#nxApprove'),true);await page.selectOption('#nx_debtCurrency','DZD');await page.fill('#nx_income','0');await page.check('#nxReconciled');await page.click('#nxRun');await page.waitForFunction(()=>!document.getElementById('nxRun').disabled);assert.match(await page.innerText('#nxStatus'),/greater than zero/)})
 await page.click('#nxDemo');await run();await page.check('#nxApprove')
 await check('Passport is bound to output and excludes originals',async()=>{await page.click('#trustTab');await page.waitForFunction(()=>document.getElementById('passportView').textContent.includes('human-approved'));const p=JSON.parse(await page.innerText('#passportView'));assert.equal(p.policy,'nexus-policy/1');assert.equal(p.financialIntegrity,true);assert.ok(!JSON.stringify(p).includes('fictional@example.invalid'));assert.ok(p.entityCounts.EMAIL>0);const pending=page.waitForEvent('download');await page.click('#nxPassport');const d=await pending;assert.equal(d.suggestedFilename(),'satr-privacy-passport.json')})
 await page.screenshot({path:'docs/product-evidence/trust-en.png',fullPage:true})
 await check('Arabic RTL and French interfaces keep output values unchanged',async()=>{await page.selectOption('#language','ar');assert.equal(await page.getAttribute('html','dir'),'rtl');assert.equal(await page.innerText('#trustTitle'),'افهم كل إفصاح');await page.click('#nxTab');assert.equal(await page.innerText('#nexusTitle'),'أقصى ذكاء. أدنى إفصاح.');assert.equal(JSON.parse(await page.innerText('#nxOutput')).debt_ratio_pct,'25.00');await page.setViewportSize({width:390,height:844});assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);await page.screenshot({path:'docs/product-evidence/nexus-ar-mobile.png',fullPage:true});await page.selectOption('#language','fr');assert.match(await page.innerText('#nxRun'),/Calculer/);await page.click('#ws');assert.match(await page.innerText('#paste'),/Coller/);assert.equal(await page.getAttribute('html','dir'),'ltr');await page.selectOption('#language','en');await page.setViewportSize({width:1440,height:1050})})
 await check('Document change clears the financial worksheet and stale approval',async()=>{await page.click('#edit');await page.fill('#input','Fictional case. Email: second@example.invalid');await page.click('#form .primary');await page.click('#nxTab');assert.equal(await page.inputValue('#nx_income'),'');assert.equal(await page.innerText('#nxOutput'),'');assert.equal(await page.isDisabled('#nxExport'),true)})
 await check('Complaint export preserves authorized amount, currency and exact date',async()=>{await page.click('#nxComplaintDemo');await run();const out=JSON.parse(await page.innerText('#nxOutput'));assert.deepEqual(out,{operation:'transfer',amount:'48500.00',currency:'DZD',date:'2026-12-10'});await page.selectOption('#nxRole','reviewer');assert.equal(await page.innerText('#nxOutput'),'')})
 await check('Internal report blocks external disclosure then permits local generalization',async()=>{await page.click('#nxDemo');await page.selectOption('#nxPurpose','internal_report');await page.selectOption('#nxDocument','internal_report');await page.selectOption('#nxRole','reviewer');await page.check('#nxReconciled');await page.click('#nxRun');await page.waitForFunction(()=>!document.getElementById('nxRun').disabled);assert.match(await page.innerText('#nxStatus'),/local processing/);await page.selectOption('#nxDestination','local_model');await run();assert.equal(JSON.parse(await page.innerText('#nxOutput')).debt_ratio_band,'20–30%')})
 await check('SATR Lab shows measured candidate utility without invented AI scores',async()=>{await page.click('#ev');assert.equal(await page.locator('#productLab tbody tr').count(),5);assert.match(await page.innerText('#productLab'),/not AI accuracy/);await page.click('#run');/* legacy rerun refreshes; product tab recreation on entry */await page.click('#nxTab');await page.click('#ev');assert.equal(await page.locator('#productLab tbody tr').count(),5)})
 await check('No browser persistence, external requests or runtime errors',async()=>{assert.deepEqual(await page.evaluate(()=>({local:localStorage.length,session:sessionStorage.length})),{local:0,session:0});assert.ok(requests.every(u=>u.startsWith(url)));assert.deepEqual(errors,[])})
 await check('Session metadata survives document changes and Workspace clear erases it',async()=>{
  await page.click('#trustTab');assert.equal(JSON.parse(await page.innerText('#mosaicView')).exports,1)
  await page.click('#ws');await page.click('#clear');await page.click('#trustTab')
  const ledger=JSON.parse(await page.innerText('#mosaicView'));assert.equal(ledger.exports,0);assert.deepEqual(ledger.fields,[])
 })
 await page.click('#nxTab');await page.click('#nxDemo');await run();await page.selectOption('#language','ar')
 await page.close();await context.close()
 const offline=await browser.newPage();await offline.goto(require('node:url').pathToFileURL(path.resolve('public/Satr.html')).href);await offline.click('#nxTab');await offline.click('#nxDemo');await offline.check('#nxReconciled');await offline.click('#nxRun');await offline.waitForFunction(()=>!document.getElementById('nxRun').disabled);while(!await offline.isDisabled('#nxReveal'))await offline.click('#nxReveal')
 await check('Standalone offline HTML runs Nexus without a server',async()=>{assert.equal(JSON.parse(await offline.innerText('#nxOutput')).debt_ratio_pct,'25.00')})
 await check('Workspace detector exceptions clear prior output and block all export paths',async()=>{await offline.click('#ws');await offline.evaluate(()=>{scan=()=>{throw Error('Synthetic runtime failure')};loadDoc('Email: runtime@example.invalid')});assert.equal(await offline.isDisabled('#copy'),true);assert.equal(await offline.isDisabled('#save'),true);assert.equal(await offline.innerText('#privacyOutput'),'');assert.equal(await offline.innerText('#nxOutput'),'');await offline.click('#security');assert.equal(await offline.isDisabled('#seal'),true)})
 await offline.close()
 // A clearly described screenshot walkthrough of the actual checked app. No binary install.
 const recorder=await browser.newPage()
 const video=await recorder.evaluate(async frames=>{
  const canvas=document.createElement('canvas');canvas.width=1280;canvas.height=940;document.body.append(canvas)
  const ctx=canvas.getContext('2d'),stream=canvas.captureStream(10),chunks=[]
  const recording=new MediaRecorder(stream,{mimeType:'video/webm;codecs=vp8',videoBitsPerSecond:1800000})
  const done=new Promise(resolve=>{recording.onstop=async()=>{const blob=new Blob(chunks,{type:'video/webm'});resolve(Array.from(new Uint8Array(await blob.arrayBuffer())))}})
  recording.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};recording.start()
  for(const frame of frames){const img=new Image();img.src='data:image/png;base64,'+frame;await img.decode();ctx.fillStyle='#102f33';ctx.fillRect(0,0,1280,940);const scale=Math.min(1280/img.width,900/img.height);ctx.drawImage(img,(1280-img.width*scale)/2,0,img.width*scale,img.height*scale);ctx.fillStyle='white';ctx.font='18px Arial';ctx.fillText('SATR | Synthetic test walkthrough — actual application screenshots',24,927);await new Promise(r=>setTimeout(r,900))}
  recording.stop();const bytes=await done;stream.getTracks().forEach(t=>t.stop());return bytes
 },frames)
 fs.writeFileSync('docs/product-evidence/demo-nexus.webm',Buffer.from(video));await recorder.close()
 await browser.close();await new Promise(r=>server.close(r));console.log('Product browser checks: '+checks.length)
})().catch(async e=>{console.error(e);if(browser)await browser.close();if(server)server.close();process.exitCode=1})
