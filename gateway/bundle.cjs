'use strict'
const fs = require('node:fs')
const path = require('node:path')
const vm = require('node:vm')
const files = [...JSON.parse(fs.readFileSync(path.join(__dirname,'../src/engine-bundle.json'),'utf8')),'provider.js','model-runtime.js']
// Only checked-in source is compiled. The document reaches these functions as data.
const source = files.map(name => {
  const bytes=fs.readFileSync(path.join(__dirname,'../src',name))
  if(name==='neural-weights.js' && require('node:crypto').createHash('sha256').update(bytes).digest('hex')!==require('../models/neural-manifest.json').sha256)
    throw Error('Embedded model digest mismatch')
  return bytes.toString('utf8')
}).join('\n')
const engine = vm.runInNewContext(source + '\n;({advanced:SatrAdvanced,policy:SatrProtection,risk:SatrRisk,neural:SatrNeural,provider:SatrProvider,runtime:SatrModelRuntime})', {atob,crypto:require('node:crypto').webcrypto,setTimeout,clearTimeout}, {
  contextCodeGeneration: {strings:false, wasm:false}
})
const inventory = {types:engine.advanced.entityTypes, policies:engine.policy.packs}

module.exports={engine,inventory}
