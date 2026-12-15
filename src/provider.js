// Product-side adapter. Detection algorithms and model artifacts belong to Member A.
const SatrProvider = (() => {
  const version = 'satr-provider/2'
  const registry=new Map(), builtin='embedded'
  let active=builtin, generation=0, cached=null, state='ready'
  const safeId=x=>typeof x==='string'&&/^[a-zA-Z0-9][a-zA-Z0-9_.:/-]{0,79}$/.test(x)
  function utf16Offset(text, offset) {
    if (!Number.isInteger(offset) || offset < 0) throw Error('INVALID_OFFSET')
    let units = 0, points = 0
    for (const ch of text) { if (points++ === offset) return units; units += ch.length }
    if (points === offset) return units
    throw Error('INVALID_OFFSET')
  }
  function validate(text, response) {
    if (!response || response.status !== 'ready' || response.offsetUnit !== 'utf16' ||
        !safeId(response.engineVersion) || !Array.isArray(response.entities) || response.entities.length>12000) throw Error('DETECTOR_UNAVAILABLE')
    let end = 0
    for (const h of response.entities) {
      if (!SatrAdvanced.entityTypes.includes(h.type) || !Number.isInteger(h.start) || !Number.isInteger(h.end) ||
          h.start < end || h.end <= h.start || h.end > text.length || !Number.isFinite(h.score) || h.score < 0 || h.score > 1 ||
          typeof h.source !== 'string' || !h.source || h.source.length>100 || [h.start,h.end].some(n => n > 0 && n < text.length && /[\uD800-\uDBFF]/.test(text[n-1]) && /[\uDC00-\uDFFF]/.test(text[n]))) throw Error('INVALID_DETECTOR_CONTRACT')
      end = h.end
    }
    return response
  }
  function detect(text) {
    if (typeof text !== 'string' || !text.trim() || text.length > 12000) throw Error('INPUT_LIMIT')
    const scan = SatrAdvanced.scan(text,[],new Set(),predictions(text))
    return validate(text, {status:'ready',offsetUnit:'utf16',engineVersion:active===builtin?SatrNeural.version:registry.get(active)?.manifest.version||active,
      entities:scan.hits.map(h=>({type:h.t,start:h.a,end:h.b,score:h.confidence ?? 0,source:(h.sources || ['existing-engine']).join('+')}))})
  }
  function predictions(text){
    if(active===builtin)return SatrNeural.predict(text)
    if(active==='rules')return []
    if(!cached||cached.text!==text||cached.generation!==generation||state!=='ready')throw Error('DETECTOR_UNAVAILABLE')
    return cached.entities.map(h=>({type:h.type,start:h.start,end:h.end,confidence:h.score,source:h.source}))
  }
  function select(id){
    generation++;cached=null;active=id;state=[builtin,'rules'].includes(id)?'ready':registry.has(id)?'pending':'unavailable'
    if(typeof document!=='undefined')document.dispatchEvent(new Event('satr-provider-changed'))
  }
  function clear(){generation++;cached=null;if(![builtin,'rules'].includes(active))state=registry.has(active)?'pending':'unavailable'}
  async function register(manifest,artifacts,runtime){
    if(!manifest||!safeId(manifest.id)||[builtin,'rules'].includes(manifest.id)||!safeId(manifest.version)||
       !['onnx','python-local'].includes(manifest.runtime)||!['utf16','codepoint'].includes(manifest.offsetUnit)||
       !Array.isArray(manifest.labels)||!manifest.labels.length||manifest.labels.length>128||
       manifest.labels.some(x=>x!=='O'&&!SatrAdvanced.entityTypes.includes(x.replace(/^[BI]-/,'')))||
       !manifest.artifacts||!['model','tokenizer'].every(k=>/^[a-f0-9]{64}$/.test(manifest.artifacts[k]))||
       !runtime||typeof runtime.load!=='function'||typeof runtime.infer!=='function')throw Error('INVALID_MODEL_MANIFEST')
    const bytes={}
    for(const key of ['model','tokenizer']){
      const b=artifacts?.[key];if(!(b instanceof Uint8Array)||!b.length||b.length>67108864)throw Error('MODEL_ARTIFACT_LIMIT')
      bytes[key]=b.slice();const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes[key])),n=>n.toString(16).padStart(2,'0')).join('')
      if(digest!==manifest.artifacts[key])throw Error('MODEL_HASH_MISMATCH')
    }
    const config=JSON.parse(JSON.stringify(manifest))
    const handle=await runtime.load({manifest:config,model:bytes.model,tokenizer:bytes.tokenizer})
    registry.set(config.id,{manifest:config,runtime,handle});if(active===config.id)select(active)
    return config.id
  }
  async function prepare(text){
    if(typeof text!=='string'||!text.trim()||text.length>12000)throw Error('INPUT_LIMIT')
    if([builtin,'rules'].includes(active)){predictions(text);return}
    const entry=registry.get(active),id=++generation;cached=null;state='pending'
    if(!entry){state='unavailable';throw Error('DETECTOR_UNAVAILABLE')}
    let timer
    try{
      const response=await Promise.race([entry.runtime.infer({handle:entry.handle,text,manifest:JSON.parse(JSON.stringify(entry.manifest))}),new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('DETECTOR_UNAVAILABLE')),20000)})])
      if(id!==generation)throw Error('STALE_MODEL_RESPONSE')
      if(response?.engineVersion!==entry.manifest.version||response?.offsetUnit!==entry.manifest.offsetUnit)throw Error('INVALID_DETECTOR_CONTRACT')
      const converted=response.offsetUnit==='codepoint'?{...response,offsetUnit:'utf16',entities:response.entities.map(h=>({...h,start:utf16Offset(text,h.start),end:utf16Offset(text,h.end)}))}:response
      const checked=validate(text,converted)
      cached={text,generation:id,entities:checked.entities.map(h=>({...h}))};state='ready'
    }catch{if(id===generation){cached=null;state='failed'}throw Error('DETECTOR_UNAVAILABLE')}
    finally{clearTimeout(timer)}
  }
  function inventory(){return [{id:builtin,version:SatrNeural.version,runtime:'embedded',available:true},{id:'rules',version:'rules-only',runtime:'embedded',available:true},...Array.from(registry,([id,e])=>({id,version:e.manifest.version,runtime:e.manifest.runtime,available:true}))]}
  return Object.freeze({version,detect,validate,utf16Offset,predictions,select,register,prepare,clear,inventory,get active(){return active},get status(){return state}})
})()
if (typeof module !== 'undefined' && module.exports) module.exports = SatrProvider
