const {chromium}=require('playwright-core'),fs=require('node:fs'),assert=require('node:assert/strict');
let browser;
(async()=>{
 browser=await chromium.launch({executablePath:process.env.CHROMIUM||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
 const p=await browser.newPage();await p.goto(require('node:url').pathToFileURL(require('node:path').resolve('public/Satr.html')).href);
 const checks=await p.evaluate(async()=>{
  const checks=[],ensure=(ok,name)=>{if(!ok)throw Error(name);checks.push(name)};
  try{await readLocalDocument(new File(['{"text":"\\ud800"}'],'bad.json'));ensure(false,'reject malformed Unicode')}catch(e){ensure(e.message==='IMPORT_INVALID','Reject lone-surrogate JSON')}
  try{SatrExport.create('\ud800','docx');ensure(false,'reject malformed export')}catch(e){ensure(e.message==='EXPORT_FAILED','Reject lone-surrogate export')}
  const realNow=Date.now,originalDownload=download;let attempts=0,advance=0;
  Date.now=()=>realNow()+advance;download=()=>{attempts++};
  try{
   loadDoc('Email: expiry@example.invalid. Opération: virement; montant: 104000 DZD; durée: 36 mois.');
   for(const [consent,button]of [['workspaceReviewed','save'],['policyReviewed','policyExport'],['privacyApproved','policyDownload']]){
    const c=$(consent);ensure(!c.disabled,consent+' available for synthetic review');c.checked=true;c.onchange();advance+=300001;await $(button).onclick();ensure(attempts===0&&!c.checked,consent+' expiry blocks download');
   }
   const c=$('privacyApproved');c.checked=true;c.onchange();$('privacyRole').value='administrator';$('policyDownload').onclick();ensure(attempts===0,'Unsignalled role mutation invalidates policy approval');
  }finally{Date.now=realNow;download=originalDownload}
  const example={schema_version:2,model_version:'fixture',dataset_version:'fixture',methodology:'exact-utf16',runs:[{split:'test',mode:'fixture',documents:1,metrics:{tp:0,fp:0,fn:0},groups_complete:'yes'}]};
  try{SatrLab.parse(JSON.stringify(example));ensure(false,'invalid partition flag')}catch(e){ensure(e.message==='LAB_INVALID','Lab rejects non-boolean completeness flag')}
  return checks;
 });
 fs.writeFileSync('evaluation/final-security.json',JSON.stringify({date:'2026-12-14',scope:'Synthetic browser assertions; clock advancement and download sink are controlled test doubles',checks},null,2)+'\n');
 console.log(checks.map(n=>'PASS '+n).join('\n'));await browser.close();
})().catch(async e=>{console.error(e);if(browser)await browser.close();process.exitCode=1});
