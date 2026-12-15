// Synthetic file: browser checks; no external sites or host clipboard access.
const {chromium}=require('playwright-core'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
let browser;const checks=[],errors=[],network=[],consoleLines=[];
const fileURL=require('node:url').pathToFileURL(path.resolve('public/Satr.html')).href;
(async()=>{
 browser=await chromium.launch({executablePath:process.env.CHROMIUM||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
 const context=await browser.newContext({acceptDownloads:true,viewport:{width:1400,height:950}}),page=await context.newPage();page.setDefaultTimeout(12000);
 context.on('request',r=>{if(/^https?:/.test(r.url()))network.push(r.url())});
 await context.route(/^https?:/,r=>r.abort());
 page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>consoleLines.push(m.text()));
 await page.goto(fileURL);
 async function test(name,fn){await fn();checks.push(name);console.log('PASS '+name)}
 async function read(name){const bytes=fs.readFileSync('.tools/final-fixtures/'+name);return page.evaluate(async({name,bytes})=>{try{return {text:await readLocalDocument(new File([new Uint8Array(bytes)],name))}}catch(e){return {error:e.message}}},{name,bytes:[...bytes]})}
 await test('Offline startup, library integrity boundary and no page exceptions',()=>assert.deepEqual(errors,[]));
 await test('DOCX auxiliary parts, Unicode and combining marks',async()=>{const r=await read('all-parts.docx');assert.ok(!r.error,r.error);for(const text of ['متن اصطناعي','😀','é','header@example.invalid','تذييل','حاشية','note finale','commentaire'])assert.ok(r.text.includes(text),text)});
 await test('Malformed, active, traversal, expansion, DTD and tracked revisions fail closed',async()=>{for(const name of ['revisions.docx','dtd.docx','macro.docx','traversal.docx','bomb.docx','broken-xml.docx','altchunk.docx','corrupt.docx'])assert.ok((await read(name)).error,name)});
 await test('PDF extraction of French and Arabic synthetic text offline',async()=>{
  const maker=await context.newPage();await maker.setContent('<html lang="fr"><meta charset="utf-8"><body><p>Réclamation de virement. Montant: 104000 DZD.</p><p dir="rtl">شكوى تحويل. المبلغ: ١٠٤٠٠٠ دج.</p></body></html>');const bytes=await maker.pdf();await maker.close();
  const result=await page.evaluate(async bytes=>readLocalDocument(new File([new Uint8Array(bytes)],'synthetic.pdf',{type:'application/pdf'})),[...bytes]);assert.ok(result.includes('Réclamation de virement'));assert.ok(result.includes('شكوى'));assert.ok(result.includes('المبلغ'));assert.ok(result.includes('١٠٤٠٠٠'));assert.ok(!/[\ufb50-\ufdff\ufe70-\ufeff]/u.test(result));
 });
 await test('PDF encrypted, blank and page limits have explicit failures',async()=>{assert.equal((await read('encrypted.pdf')).error,'PDF_PASSWORD');assert.equal((await read('blank.pdf')).error,'PDF_NO_TEXT');assert.equal((await read('pages.pdf')).error,'PDF_PAGES')});
 await test('Intake extension, MIME, size, UTF-8, JSON ambiguity and cancellation',async()=>{
  const results=await page.evaluate(async()=>{const attempts=[new File(['hello'],'x.exe'),new File(['hello'],'x.txt',{type:'application/pdf'}),new File(['x'.repeat(48001)],'x.txt'),new File([new Uint8Array([255])],'x.txt'),new File(['{"text":"a","text":"b"}'],'x.json'),new File(['%PDF-bad'],'x.pdf')];const errors=[];for(const f of attempts){try{await readLocalDocument(f);errors.push(null)}catch(e){errors.push(e.message)}}const c=new AbortController();c.abort();try{await readLocalDocument(new File(['hello'],'x.txt'),{signal:c.signal})}catch(e){errors.push(e.message)}return errors});assert.equal(results.length,7);assert.ok(results.every(Boolean));assert.equal(results.at(-1),'IMPORT_CANCELLED');
  // Confirm termination on cancellation with a controlled delayed read; no native parser race assumed.
  assert.equal(await page.evaluate(async()=>{const c=new AbortController(),file=new File(['%PDF-1.7'],'x.pdf');file.arrayBuffer=()=>new Promise(r=>setTimeout(()=>r(new ArrayBuffer(8)),50));const p=readPdf(file,{signal:c.signal});c.abort();try{await p;return false}catch(e){return e.message==='IMPORT_CANCELLED'}}),true);
 });
 await test('Hard worker deadline terminates a simulated hung parser',async()=>{
  const result=await page.evaluate(async()=>{
   const NativeWorker=Worker,nativeTimeout=setTimeout;let terminated=false;
   const url=URL.createObjectURL(new Blob(['while(true){}'],{type:'text/javascript'}));
   globalThis.Worker=class extends NativeWorker{constructor(){super(url)}terminate(){terminated=true;super.terminate()}};
   globalThis.setTimeout=(fn,ms,...args)=>nativeTimeout(fn,ms===8000?80:ms,...args);
   try{await readPdf(new File(['%PDF-1.7'],'hang.pdf'));return false}catch(e){return e.message==='IMPORT_TIMEOUT'&&terminated}
   finally{globalThis.Worker=NativeWorker;globalThis.setTimeout=nativeTimeout;URL.revokeObjectURL(url)}
  });assert.equal(result,true);
 });
 const canary='final-canary@example.invalid';
 await page.click('#paste');await page.fill('#input','😀 شكوى / Réclamation. Email: '+canary+'. Email: '+canary+'. Montant: 104000 DZD; virement.');await page.click('#form .primary');
 await test('Consistent repeated pseudonyms and protected text alignment',async()=>{assert.equal(await page.evaluate(()=>src.textContent===raw&&dest.textContent===result.out),true);assert.equal(await page.evaluate(()=>new Set(result.hits.filter(h=>h.t==='EMAIL').map(h=>h.token)).size),1);assert.ok(!(await page.innerText('#dest')).includes(canary))});
 await test('Export format mutation revokes approval; TXT/JSON/DOCX contain only protected text',async()=>{
  for(const format of ['txt','json','docx']){
   await page.check('#workspaceReviewed');await page.selectOption('#exportFormat',format);assert.equal(await page.isChecked('#workspaceReviewed'),false);assert.equal(await page.isDisabled('#save'),true);await page.check('#workspaceReviewed');const download=page.waitForEvent('download');await page.click('#save');const d=await download,bytes=fs.readFileSync(await d.path());assert.equal(d.suggestedFilename(),'satr-protected.'+format);assert.ok(!bytes.includes(Buffer.from(canary)));assert.equal(await page.isDisabled('#save'),true);
   const protectedText=await page.evaluate(()=>result.out);
   if(format==='txt')assert.equal(bytes.toString('utf8'),protectedText);
   if(format==='json'){const parsed=JSON.parse(bytes);assert.deepEqual(Object.keys(parsed),['text']);assert.equal(parsed.text,protectedText)}
   if(format==='docx'){fs.writeFileSync('.tools/final-fixtures/protected.docx',bytes);const r=await page.evaluate(async bytes=>readLocalDocument(new File([new Uint8Array(bytes)],'result.docx')),[...bytes]);assert.equal(r,protectedText)}
  }
 });
 await test('Bulk re-mask is reversible and both changes revoke consent',async()=>{await page.locator('#log summary').click();await page.locator('#items button').first().click();assert.equal(await page.isDisabled('#save'),true);assert.ok((await page.innerText('#dest')).includes(canary));await page.click('#bulkMask');assert.ok(!(await page.innerText('#dest')).includes(canary));await page.click('#undo');assert.ok((await page.innerText('#dest')).includes(canary));await page.click('#bulkMask')});
 await test('Aggregate report contains no source values or mappings',async()=>{const wait=page.waitForEvent('download');await page.click('#report');const value=fs.readFileSync(await(await wait).path(),'utf8');assert.ok(!value.includes(canary));const report=JSON.parse(value);assert.equal(report.mappingIncluded,false);assert.equal(report.utility.length,3)});
 await test('Final Lab import by type and language; consistent partitions required',async()=>{
  const result=await page.evaluate(()=>{const m={tp:2,fp:1,fn:3},r={schema_version:2,model_version:'fixture/1',dataset_version:'fixture/1',methodology:'exact-utf16',runs:[{split:'test',mode:'fixture',documents:2,metrics:m,per_type:{EMAIL:m},per_language:{ar:m},per_type_language:{ar:{EMAIL:m}},groups_complete:true}]};const good=SatrLab.parse(JSON.stringify(r));r.runs[0].per_type_language.ar.EMAIL={tp:1,fp:1,fn:3};try{SatrLab.parse(JSON.stringify(r));return false}catch(e){return good.runs[0].per_type_language.ar.EMAIL.tp===2&&e.message==='LAB_INCONSISTENT'}});assert.equal(result,true);
 });
 await test('AR/FR/EN import and utility controls, keyboard regions, mobile layout',async()=>{
  const source=await page.innerText('#src');for(const lang of ['ar','fr','en']){await page.selectOption('#language',lang);await page.setViewportSize({width:390,height:844});assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);assert.equal(await page.innerText('#src'),source);await page.selectOption('#utilityTask','financing');assert.ok(!(await page.innerText('#compare')).includes('taskField'));await page.click('#paste');const note=await page.innerText('#form');assert.ok(!note.includes('importNote'));if(lang==='ar')assert.match(note,/مستندات اصطناعية/);if(lang==='fr')assert.match(note,/Documents fictifs/);await page.click('#cancel')}
  await page.screenshot({path:'docs/product-evidence/final-mobile.png',fullPage:true});await page.setViewportSize({width:1400,height:950});
 });
 await test('Session isolation, no canary logs/storage/network and clear',async()=>{
  const second=await context.newPage();await second.goto(fileURL);assert.ok(!(await second.innerText('body')).includes(canary));await second.close();assert.equal(await page.evaluate(()=>localStorage.length+sessionStorage.length),0);assert.ok(!consoleLines.join('\n').includes(canary));assert.deepEqual(network,[]);await page.click('#clear');assert.equal(await page.evaluate(()=>raw), '');assert.equal(await page.locator('#dest mark').count(),0);assert.deepEqual(errors,[]);
 });
 fs.writeFileSync('evaluation/final-browser.json',JSON.stringify({date:'2026-12-14',browser:browser.version(),scope:'Synthetic offline Workspace; Guard separately tested in isolated injected-page harness, not installed MV3 or native clipboard',checks,network_requests:network.length,canary_logs:consoleLines.some(s=>s.includes(canary)),page_errors:errors},null,2)+'\n');
 await browser.close();
})().catch(async e=>{console.error(e);if(browser)await browser.close();process.exitCode=1});
