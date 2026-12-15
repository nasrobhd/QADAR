// Trusted runtime adapters. No runtime/model download and no arbitrary uploaded code execution.
const SatrModelRuntime=(()=>{
 function onnx(ort,tokenizerFactory){
  if(!ort?.InferenceSession?.create||!ort.Tensor||typeof tokenizerFactory!=='function')throw Error('LOCAL_RUNTIME_UNAVAILABLE')
  return {
   async load({manifest,model,tokenizer}){
    const encoder=await tokenizerFactory(tokenizer,manifest)
    if(typeof encoder?.encode!=='function')throw Error('INVALID_TOKENIZER')
    const session=await ort.InferenceSession.create(model,{executionProviders:['wasm']})
    return {session,encoder}
   },
   async infer({handle,text,manifest}){
    const encoded=await handle.encoder.encode(text),offsets=encoded.offsets
    if(!Array.isArray(offsets)||!offsets.length||offsets.length>512||encoded.truncated!==false)throw Error('TOKEN_LIMIT')
    const feeds={}
    for(const name of handle.session.inputNames){
     const values=encoded.inputs?.[name]
     if(!Array.isArray(values)||values.length!==offsets.length||values.some(x=>!Number.isSafeInteger(x)||x<0))throw Error('INVALID_TOKENIZER')
     feeds[name]=new ort.Tensor('int64',BigInt64Array.from(values,BigInt),[1,values.length])
    }
    const output=await handle.session.run(feeds),logits=output[manifest.outputName||'logits'],width=manifest.labels.length
    if(!logits||logits.dims?.length!==3||logits.dims[0]!==1||logits.dims[1]!==offsets.length||logits.dims[2]!==width||logits.data.length!==offsets.length*width)throw Error('INVALID_MODEL_OUTPUT')
    const entities=[];let current=null,previousEnd=0
    const textLength=manifest.offsetUnit==='codepoint'?[...text].length:text.length
    for(let i=0;i<offsets.length;i++){
     const pair=offsets[i];if(!Array.isArray(pair)||pair.length!==2||pair.some(n=>!Number.isInteger(n)||n<0)||pair[1]<pair[0])throw Error('INVALID_TOKENIZER')
     if(pair[1]>textLength)throw Error('INVALID_TOKENIZER')
     if(pair[0]===pair[1]){current=null;continue}
     if(pair[0]<previousEnd)throw Error('INVALID_TOKENIZER');previousEnd=pair[1]
     const scores=Array.from(logits.data.slice(i*width,(i+1)*width));if(scores.some(n=>!Number.isFinite(n)))throw Error('INVALID_MODEL_OUTPUT')
     const top=Math.max(...scores),index=scores.indexOf(top),label=manifest.labels[index]
     const score=1/scores.reduce((sum,n)=>sum+Math.exp(n-top),0)
     if(label==='O'){current=null;continue}
     if(!/^[BI]-/.test(label))throw Error('UNSUPPORTED_LABEL_MAPPING')
     const type=label.slice(2)
     if(label.startsWith('I-')&&current?.type===type&&pair[0]>=current.end){current.end=pair[1];current.score=Math.min(current.score,score)}
     else{current={type,start:pair[0],end:pair[1],score,source:'local_onnx'};entities.push(current)}
    }
    return {status:'ready',offsetUnit:manifest.offsetUnit,engineVersion:manifest.version,entities}
   }
  }
 }
 // The host must supply a local IPC/stdin transport, never a URL supplied by a document.
 function python(transport){
  if(typeof transport!=='function')throw Error('LOCAL_RUNTIME_UNAVAILABLE')
  return {async load({manifest,model,tokenizer}){return transport({action:'load',manifest,model,tokenizer})},async infer({handle,text,manifest}){return transport({action:'infer',handle,text,manifest})}}
 }
 return Object.freeze({onnx,python})
})()
