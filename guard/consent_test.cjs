// Executes the real main module against fake APIs. Never accesses the host clipboard.
const assert=require('node:assert/strict')
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path')
const tests=[]
const test=(name,fn)=>tests.push([name,fn])
async function fixture(enable=true){
 let clip='test@example.invalid',reads=0,writes=[],alerts=[],afterRead=null
 const handlers={},events={},frame={}
 const win={isDestroyed:()=>false,isMinimized:()=>false,showInactive(){},flashFrame(){},
  webContents:{mainFrame:frame,send:(_,d)=>alerts.push(d),setWindowOpenHandler(){},on(){},once:(_,fn)=>{events.loaded=fn}},
  on(){},loadFile(){},show(){}}
 const electron={app:{requestSingleInstanceLock:()=>true,quit(){},on(){},whenReady:()=>Promise.resolve()},
  BrowserWindow:function(){return win},
  clipboard:{readText(){reads++;const s=clip;if(afterRead){const f=afterRead;afterRead=null;queueMicrotask(f)}return s},writeText(s){clip=s;writes.push(s)}},
  ipcMain:{handle:(n,f)=>handlers[n]=f,on:(n,f)=>handlers[n]=f},
  session:{defaultSession:{setPermissionRequestHandler(){},webRequest:{onBeforeRequest(){}}}}}
 const context={require:n=>n==='electron'?electron:n==='./local.cjs'?require('./dist/desktop/local.cjs'):require(n),
  __dirname:path.join(__dirname,'desktop'),setInterval:()=>1,clearInterval(){}}
 vm.runInNewContext(fs.readFileSync(path.join(__dirname,'desktop/main.cjs'),'utf8'),context)
 await Promise.resolve();events.loaded();await Promise.resolve()
 const e={senderFrame:frame}
 if(enable)await handlers.monitor(e,true)
 return {call:(n,...args)=>handlers[n](e,...args),foreign:(n,...args)=>handlers[n]({senderFrame:{}},...args),
  get id(){return alerts.findLast(Boolean)?.id},get reads(){return reads},get clip(){return clip},get writes(){return writes},
  change:s=>{clip=s},race:s=>{afterRead=()=>{clip=s}}}
}
test('clipboard monitoring requires consent and revocation invalidates review',async()=>{const f=await fixture(false);assert.equal(f.reads,0);assert.equal(await f.foreign('monitor',true),false);assert.equal(f.reads,0);await f.call('monitor',true);const id=f.id;await f.call('review',id);await f.call('monitor',false);assert.equal(await f.call('copy','[EMAIL_1]',id),false)})
test('approval requires review in main process',async()=>{const f=await fixture();assert.equal(await f.call('copy','[EMAIL_1]',f.id),false);assert.equal(f.writes.length,0)})
test('review then approve writes exactly the approved text once',async()=>{const f=await fixture(),id=f.id;assert.ok(await f.call('review',id));assert.equal(await f.call('copy','reviewed text',id),true);assert.equal(f.clip,'reviewed text');assert.equal(await f.call('copy','replay',id),false)})
test('changed clipboard rejects stale approval',async()=>{const f=await fixture(),id=f.id;await f.call('review',id);f.change('new fictional clip');assert.equal(await f.call('copy','old',id),false);assert.equal(f.clip,'new fictional clip')})
test('no asynchronous gap in clipboard compare and write',async()=>{const f=await fixture(),id=f.id;await f.call('review',id);f.race('newer fictional clip');await f.call('copy','old reviewed clip',id);await Promise.resolve();assert.equal(f.clip,'newer fictional clip')})
test('dismiss invalidates reviewed approval',async()=>{const f=await fixture(),id=f.id;await f.call('review',id);f.call('dismiss',id);assert.equal(await f.call('copy','old',id),false);assert.equal(f.writes.length,0)})
test('reject foreign frames and malformed IPC IDs',async()=>{const f=await fixture();assert.equal(await f.foreign('copy','x',0),false);for(const id of [undefined,null,-1,'0',{},NaN,Infinity])assert.equal(await f.call('copy','x',id),false);assert.equal(f.writes.length,0)})
test('reject residual content in clipboard IPC',async()=>{const f=await fixture(),id=f.id;await f.call('review',id);for(const i of [id,0])assert.equal(await f.call('copy','test@example.invalid',i),false);assert.equal(f.writes.length,0)})
test('explicit manual copy remains available',async()=>{const f=await fixture();assert.equal(await f.call('copy','reviewed manual text',0),true)})
;(async()=>{let failed=0;for(const [name,fn]of tests){try{await fn();console.log('PASS '+name)}catch(e){failed++;console.error('FAIL '+name+': '+e.message)}}process.exitCode=failed?1:0})()
