'use strict'
const http = require('node:http')
const crypto = require('node:crypto')
const path = require('node:path')
const {Worker} = require('node:worker_threads')
const {TextDecoder} = require('node:util')
const vault = require('../src/restoration.js')

const operations = new Map([
  ['/health','GET'], ['/v1/capabilities','GET'], ['/v1/entity-types','GET'], ['/v1/policies','GET'],
  ['/v1/detect','POST'], ['/v1/assess-risk','POST'], ['/v1/protect','POST'], ['/v1/restore','POST'],
  ['/v1/clear','POST']
])
const fail = (status, code) => Object.assign(Error(code), {status, code})
const plain = v => v !== null && typeof v === 'object' && !Array.isArray(v)
function fields(obj, required, optional=[]) {
  if (!plain(obj) || required.some(k => !Object.hasOwn(obj,k)) ||
      Object.keys(obj).some(k => !required.includes(k) && !optional.includes(k))) throw fail(400,'INVALID_SCHEMA')
}
function checkBody(route, value) {
  if (route === '/v1/restore' || route === '/v1/clear') {
    fields(value, route.endsWith('restore') ? ['session','text','approved'] : ['session'])
    if (typeof value.session !== 'string' || !/^[a-f0-9]{48}$/.test(value.session)) throw fail(400,'INVALID_SESSION')
    if (route.endsWith('clear')) return
    if (value.approved !== true) throw fail(403,'APPROVAL_REQUIRED')
  } else if (route === '/v1/protect') {
    fields(value,['text','context'],['restoreSession'])
    fields(value.context,['pack','role','destination'])
    if (Object.values(value.context).some(s => typeof s !== 'string' || !s || s.length>64)) throw fail(400,'INVALID_CONTEXT')
    if (Object.hasOwn(value,'restoreSession') && typeof value.restoreSession !== 'boolean') throw fail(400,'INVALID_SCHEMA')
  } else fields(value,['text'])
  if (typeof value.text !== 'string' || !value.text.trim() || value.text.length > (route.endsWith('restore')?64000:12000)) throw fail(400,'TEXT_LIMIT')
}
async function readBody(req) {
  if (!/^application\/json(?:\s*;\s*charset=utf-8)?$/i.test(req.headers['content-type'] || '') ||
      req.headers['content-encoding']) throw fail(415,'JSON_REQUIRED')
  const limit=256*1024
  if (Number(req.headers['content-length'])>limit) throw fail(413,'BODY_LIMIT')
  let size=0
  const chunks=[]
  for await (const chunk of req) {
    size+=chunk.length
    if (size>limit) throw fail(413,'BODY_LIMIT')
    chunks.push(chunk)
  }
  try {return JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(Buffer.concat(chunks)))}
  catch {throw fail(400,'INVALID_JSON')}
}
function equalKey(actual,expected) {
  if (!actual || !expected) return false
  const hash = s => crypto.createHash('sha256').update(s).digest()
  return crypto.timingSafeEqual(hash(actual),hash(expected))
}
const {inventory}=require('./bundle.cjs')
function createGateway({apiKey,restoreKey,audit=process.env.SATR_AUDIT==='1',policyList=process.env.SATR_ALLOWED_POLICIES,apiRole='analyst',python=process.env.SATR_NER_PYTHON,workerPath=path.join(__dirname,'engine.cjs')}) {
  if (!['analyst','reviewer'].includes(apiRole)) throw Error('Invalid SATR_API_ROLE.')
  if (typeof apiKey!=='string'|| !/^[A-Za-z0-9_-]{43,128}$/.test(apiKey)) throw Error('SATR_API_KEY needs at least 32 random bytes encoded as hex or base64url.')
  if (restoreKey && (!/^[A-Za-z0-9_-]{43,128}$/.test(restoreKey)||equalKey(restoreKey,apiKey))) throw Error('Use a separate random SATR_RESTORE_KEY.')
  if(python && !path.isAbsolute(python)) throw Error('SATR_NER_PYTHON must be an absolute path')
  const allowed=policyList===undefined ? inventory.policies : policyList.split(',').map(x=>x.trim())
  if(!allowed.length || allowed.some(pack=>!inventory.policies.includes(pack)))throw Error('Invalid SATR_ALLOWED_POLICIES.')
  const runtimeEnv = Object.fromEntries(['SystemRoot','WINDIR','TEMP','TMP','PATH','USERPROFILE','LOCALAPPDATA'].filter(k=>process.env[k]).map(k=>[k,process.env[k]]))
  const sessions=new Map()
  const engines=new Set()
  function terminateSessions() {
    for(const s of sessions.values()) s.clear()
    sessions.clear()
  }
  async function execute(route,body) {
    if (engines.size>=2) throw fail(429,'BUSY')
    const w=new Worker(workerPath,{env:{},workerData:{python,runtimeEnv},resourceLimits:{maxOldGenerationSizeMb:96,stackSizeMb:4}})
    engines.add(w)
    let timer
    try {
      return await new Promise((resolve,reject)=>{
        timer=setTimeout(()=>reject(fail(503,'PROCESSING_TIMEOUT')),python ? 24000 : 6000)
        w.once('error',()=>reject(fail(503,'ENGINE_UNAVAILABLE')))
        w.once('exit',()=>reject(fail(503,'ENGINE_STOPPED')))
        w.once('message',msg=>msg.ok?resolve(msg.result):reject(fail(422,'PROCESSING_REJECTED')))
        w.postMessage({route,body})
      })
    } finally {clearTimeout(timer); await w.terminate(); engines.delete(w)}
  }
  let windowStart=0,count=0
  const server=http.createServer({maxHeaderSize:8192,requestTimeout:10000,headersTimeout:5000,connectionsCheckingInterval:1000},async(req,res)=>{
    const id=crypto.randomUUID()
    const write=(status,data)=>{
      res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store',
        'X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','X-Request-ID':id,Connection:'close'})
      res.end(JSON.stringify(data))
      if(audit) {
        const operation=operations.has(req.url)?req.url:'unknown'
        const decision=['ALLOW','REQUIRE_REVIEW','BLOCK','ROUTE_LOCAL'].includes(data.status)?data.status:undefined
        console.log(JSON.stringify({at:new Date().toISOString(),requestId:id,operation,status,decision}))
      }
    }
    try {
      const route=req.url
      if (req.headers.host!=='127.0.0.1:'+server.address().port || req.headers.origin!==undefined ||
          req.headers['sec-fetch-site']!==undefined) throw fail(403,'LOCAL_CLIENT_ONLY')
      if (!equalKey(req.headers.authorization,'Bearer '+apiKey)) throw fail(401,'UNAUTHORIZED')
      if (!operations.has(route)) throw fail(404,'NOT_FOUND')
      if (operations.get(route)!==req.method) throw fail(405,'METHOD_NOT_ALLOWED')
      if (Date.now()-windowStart>=60000){windowStart=Date.now();count=0}
      if (++count>120) throw fail(429,'RATE_LIMIT')
      if (route==='/health') return write(200,{status:'up'})
      if (route==='/v1/capabilities') return write(200,{version:1,offsetUnit:'utf16',textLimit:12000,pretrainedConfigured:Boolean(python),restoration:Boolean(restoreKey),forwarding:false})
      const body=req.method==='POST'?await readBody(req):{}
      if(req.method==='POST') checkBody(route,body)
      if(body.context?.role==='reviewer' && apiRole!=='reviewer') throw fail(403,'ROLE_DENIED')
      if(route==='/v1/policies')return write(200,{policies:[...new Set(allowed)]})
      if(body.context && !allowed.includes(body.context.pack))throw fail(403,'POLICY_DENIED')
      const privileged=body.restoreSession===true||route==='/v1/restore'||route==='/v1/clear'
      if(privileged&&!equalKey(req.headers['x-satr-restore-key'],restoreKey)) throw fail(403,'RESTORATION_DENIED')
      for(const [key,s] of sessions) if(Date.now()>=s.expiresAt){s.clear();sessions.delete(key)}
      if(route==='/v1/restore'||route==='/v1/clear'){
        const s=sessions.get(body.session)
        if(!s) throw fail(404,'UNKNOWN_SESSION')
        if(route==='/v1/clear'){s.clear();sessions.delete(body.session);return write(200,{cleared:true})}
        let text
        try{text=s.restore(body.text,{approved:true})}catch{throw fail(422,'RESTORATION_REJECTED')}
        return write(200,{text,sensitive:true})
      }
      const result=await execute(route,body)
      if(route!=='/v1/protect') return write(200,result)
      const {spans,...output}=result
      if(body.restoreSession){
        if(body.context.destination!=='local_review'||!spans?.length||spans.some(s=>s.action!=='PSEUDONYMIZE')) throw fail(422,'POLICY_FORBIDS_RESTORATION')
        if(sessions.size>=32) throw fail(429,'SESSION_LIMIT')
        let s
        try{s=vault.create(body.text,spans,{expectedText:output.text})}catch{throw fail(422,'RESTORATION_UNAVAILABLE')}
        const key=crypto.randomBytes(24).toString('hex')
        sessions.set(key,s);output.session=key;output.expiresAt=s.expiresAt;output.text=s.text
      }
      write(200,output)
    } catch(e){write(e.status || 500,{error:e.status?e.code:'INTERNAL_ERROR',requestId:id})}
  })
  server.maxConnections=12
  server.setTimeout(python ? 30000 : 12000,s=>s.destroy())
  server.on('clientError',(_,socket)=>socket.destroy())
  server.on('close',terminateSessions)
  return server
}
if(require.main===module){
  const port=Number(process.env.SATR_PORT || 8787)
  if(!Number.isInteger(port)||port<1||port>65535) throw Error('Invalid SATR_PORT.')
  const server=createGateway({apiKey:process.env.SATR_API_KEY,restoreKey:process.env.SATR_RESTORE_KEY,apiRole:process.env.SATR_API_ROLE})
  server.listen(port,'127.0.0.1',()=>console.log('SATR local API listening on http://127.0.0.1:'+port))
}
module.exports={createGateway}
