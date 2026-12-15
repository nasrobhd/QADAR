const {chromium}=require('playwright-core'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true})
 try{
  const page=await browser.newPage({viewport:{width:1280,height:800}}),errors=[];page.on('pageerror',e=>errors.push(e.message))
  await page.goto(require('node:url').pathToFileURL(path.resolve('public/nexus-pitch.html')).href)
  fs.mkdirSync('docs/product-evidence/pitch',{recursive:true})
  assert.equal(await page.locator('section').count(),10)
  for(let i=0;i<10;i++){
   assert.equal(await page.locator('section.active').count(),1)
   const violations=await page.locator('section.active').evaluate(el=>{
    const bounds=el.getBoundingClientRect();return [...el.querySelectorAll('h1,h2,p,table,.source')].filter(n=>{const r=n.getBoundingClientRect();return r.bottom>bounds.bottom+1||r.right>bounds.right+1||r.left<bounds.left-1}).map(n=>n.tagName)
   });assert.deepEqual(violations,[],'Slide '+(i+1)+' overflow')
   await page.locator('main').screenshot({path:'docs/product-evidence/pitch/slide-'+String(i+1).padStart(2,'0')+'.png'})
   if(i<9)await page.click('#next')
  }
  await page.click('#toggleNotes');assert.match(await page.innerText('#notes'),/synthetic workflow evaluation/)
  await page.pdf({path:'public/Satr-Nexus-Pitch.pdf',printBackground:true,preferCSSPageSize:true})
  assert.deepEqual(errors,[])
  console.log('PASS 10 local slides, navigation, notes, geometry and PDF export')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
