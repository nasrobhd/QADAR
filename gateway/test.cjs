'use strict'
const assert=require('node:assert/strict')
const crypto=require('node:crypto')
const {createGateway}=require('./server.cjs')
const vault=require('../src/restoration.js')

async function main() {
  const original='Fictional'
  const hit={a:0,b:9,t:'PERSON',token:'[PERSON_1]',action:'PSEUDONYMIZE'}
  const s=vault.create(original,[hit],{expectedText:hit.token})
  const other=vault.create(original,[hit])
  assert.notEqual(s.text,other.text)
  assert.throws(()=>s.restore(other.text,{approved:true}),/UNKNOWN_TOKEN/)
  assert.throws(()=>s.restore(s.text,{}),/APPROVAL_REQUIRED/)
  assert.equal(s.restore(s.text,{approved:true}),original)
  s.clear();other.clear()
  assert.throws(()=>s.restore(s.text,{approved:true}),/EXPIRED/)
  assert.throws(()=>vault.create(original,[hit],{expectedText:'different'}),/MISMATCH/)
  const apiKey=crypto.randomBytes(32).toString('hex'),restoreKey=crypto.randomBytes(32).toString('hex')
  assert.throws(()=>createGateway({apiKey,policyList:'INVALID_PACK'}),/ALLOWED_POLICIES/)
  const srv=createGateway({apiKey,restoreKey,policyList:'BANKING_DEFAULT'})
  await new Promise(resolve=>srv.listen(0,'127.0.0.1',resolve))
  const url='http://127.0.0.1:'+srv.address().port
  async function call(route,body,extra={}) {
    const res=await fetch(url+route,{method:body===undefined?'GET':'POST',headers:{
      Authorization:'Bearer '+apiKey,'Content-Type':'application/json',...extra},body:JSON.stringify(body)})
    return {status:res.status,data:await res.json()}
  }
  try {
    assert.equal((await call('/health')).status,200)
    assert.equal((await call('/health',undefined,{Authorization:'Bearer invalid'})).status,401)
    assert.equal((await call('/health',undefined,{Origin:'https://example.invalid'})).status,403)
    assert.equal((await call('/v1/detect',{text:'synthetic',role:'admin'})).status,400)
    const context={role:'analyst',pack:'BANKING_DEFAULT',destination:'local_review'}
    assert.equal((await call('/v1/protect',{text:'demo',context:{...context,role:'reviewer'}})).status,403)
    console.log('PASS local token vault, API auth, role, origin and schema')
    const text='Email: fictional@example.invalid'
    const ent=await call('/v1/entity-types')
    assert.ok(ent.data.entityTypes?.includes('EMAIL'),JSON.stringify(ent))
    assert.deepEqual((await call('/v1/policies')).data.policies,[context.pack])
    assert.equal((await call('/v1/protect',{text,context:{...context,pack:'CUSTOMER_SUPPORT'}})).status,403)
    const found=await call('/v1/detect',{text});assert.ok(found.data.entities.some(e=>e.type==='EMAIL'))
    assert.equal(JSON.stringify(found.data).includes('fictional@'),false)
    assert.equal((await call('/v1/assess-risk',{text})).status,200)
    assert.equal((await call('/v1/protect',{text,context,restoreSession:true})).status,403)
    if(process.env.SATR_NER_PYTHON){
      const mixed=await call('/v1/detect',{text:'Mme Inès Demo arrive à Alger. وصل السيد رامي المثال إلى وهران.'})
      assert.ok(mixed.data.entities.some(e=>e.sources.includes('davlan_distilbert')))
      console.log('PASS pinned multilingual transformer through gateway')
    }
    const privileged={'X-SATR-Restore-Key':restoreKey}
    const result=await call('/v1/protect',{text,context,restoreSession:true},privileged)
    assert.equal(result.status,200,JSON.stringify(result))
    assert.ok(result.data.session && !result.data.text.includes('fictional@'))
    const req={session:result.data.session,text:result.data.text,approved:true}
    assert.equal((await call('/v1/restore',req)).status,403)
    assert.equal((await call('/v1/restore',{...req,approved:false},privileged)).status,403)
    assert.equal((await call('/v1/restore',{...req,text:'[EMAIL_999]'},privileged)).status,422)
    assert.equal((await call('/v1/restore',req,privileged)).data.text,text)
    assert.equal((await call('/v1/clear',{session:req.session},privileged)).status,200)
    assert.equal((await call('/v1/restore',req,privileged)).status,404)
    const denied=await call('/v1/protect',{text:'PIN: TEST_ONLY',context})
    assert.equal(denied.data.status,'BLOCK');assert.ok(!Object.hasOwn(denied.data,'text'))
    console.log('PASS shared engine, policy, authenticated restore, deny and clear')
  } finally {await new Promise(resolve=>srv.close(resolve))}
}
main().catch(err=>{console.error(err);process.exitCode=1})
