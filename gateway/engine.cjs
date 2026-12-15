'use strict'
const path = require('node:path')
const {spawnSync} = require('node:child_process')
const {parentPort,workerData} = require('node:worker_threads')

const {engine,inventory}=require('./bundle.cjs')
function metadata(hit) {
  return {
    type:hit.t, start:hit.a, end:hit.b, confidence:hit.confidence,
    sources:hit.sources, sensitivity:hit.sensitivity, reasons:hit.reason_codes
  }
}
function candidates(text) {
  if (!workerData?.python) return undefined
  // The executable comes from startup configuration. Input never enters argv or logs.
  const child = spawnSync(workerData.python, [path.join(__dirname,'../tools/model_infer.py')], {
    input: JSON.stringify({text}), encoding:'utf8', windowsHide:true, timeout:20000,
    env:{...workerData.runtimeEnv,PYTHONUTF8:'1'}, maxBuffer:1024*1024
  })
  if (child.status !== 0 || child.error) throw Error('LOCAL_INFERENCE_FAILED')
  const extra = JSON.parse(child.stdout)
  if (!Array.isArray(extra) || extra.length>2048) throw Error('INVALID_MODEL_RESULT')
  return [...engine.neural.predict(text),...extra]
}
function processRequest({route, body}) {
  if (route === '/v1/entity-types') return {entityTypes:inventory.types}
  if (route === '/v1/policies') return {policies:inventory.policies}
  const predictions=candidates(body.text)
  if (route === '/v1/detect') return {entities:engine.advanced.scan(body.text,[],new Set(),predictions).hits.map(metadata), offsetUnit:'utf16'}
  if (route === '/v1/assess-risk') {
    const {documentType,task,languages,risk} = engine.advanced.scan(body.text,[],new Set(),predictions).context
    return {documentType,task,languages,risk,contextualRisk:engine.risk.context(body.text)}
  }
  const result = engine.policy.apply(body.text, body.context, [], predictions)
  if (!['ALLOW','REQUIRE_REVIEW'].includes(result.status)) return {status:result.status,reason:result.reason}
  // Internal return to the parent. Offsets and the request are dropped after responding.
  return {status:result.status, reason:result.reason, text:result.out,
    spans:result.hits.map(({a,b,t,token,action}) => ({a,b,t,token,action}))}
}
parentPort.on('message', message => {
  try {parentPort.postMessage({ok:true, result:processRequest(message)})}
  catch {parentPort.postMessage({ok:false})}
})
