/* CPU-only token classifier. UTF-16 offsets always refer to the original string. */
const SatrNeural = (() => {
  const labels = ['O', 'B-PERSON', 'I-PERSON', 'B-ORG', 'I-ORG', 'B-LOCATION', 'I-LOCATION']
  const buckets = 2048
  const hidden = 24
  const word = /[\p{L}\p{M}]+(?:[-’'][\p{L}\p{M}]+)*|[\p{N}]+|[^\s]/gu
  function tokenize(text) {
    return Array.from(text.matchAll(word), m => {
      const normalized = m[0].normalize('NFC').toLowerCase()
        .replace(/[\u0640\u064b-\u065f]/gu, '').replace(/[إأآ]/gu, 'ا')
      const shape = /\p{Script=Arabic}/u.test(m[0]) ? 'ar' : /^\p{Lu}/u.test(m[0]) ? 'capital' :
        /\p{L}/u.test(m[0]) ? 'lower' : /\p{N}/u.test(m[0]) ? 'number' : 'punct'
      return {normalized, shape, start:m.index, end:m.index + m[0].length}
    })
  }
  function hash(s) {
    let h=2166136261
    for(let j=0;j<s.length;j++) h=Math.imul(h^s.charCodeAt(j),16777619)
    return (h>>>0)%buckets
  }
  function features(tokens,i) {
    const out=[]
    for(let d=-3;d<=3;d++) {
      const t=tokens[i+d]
      out.push(hash(d+'w'+(t?.normalized??'_')),hash(d+'s'+(t?.shape??'_')))
      if(d===0&&t)out.push(hash('prefix'+t.normalized.slice(0,2)),hash('suffix'+t.normalized.slice(-3)))
    }
    return out
  }
  function forward(indices, net) {
    const h=Float64Array.from(net.bias)
    for(const f of indices)for(let k=0;k<hidden;k++)h[k]+=net.input[f*hidden+k]
    for(let k=0;k<hidden;k++)h[k]=Math.tanh(h[k])
    const scores=Float64Array.from(net.outputBias)
    for(let c=0;c<labels.length;c++)for(let k=0;k<hidden;k++)scores[c]+=net.output[c*hidden+k]*h[k]
    const max=Math.max(...scores)
    let norm=0
    for(let c=0;c<scores.length;c++)norm+=(scores[c]=Math.exp(scores[c]-max))
    for(let c=0;c<scores.length;c++)scores[c]/=norm
    return {h,scores}
  }
  function unpack(encoded) {
    const bytes=Uint8Array.from(atob(encoded.data),ch=>ch.charCodeAt(0))
    return Float32Array.from(new Int8Array(bytes.buffer),v=>v*encoded.scale)
  }
  let net
  function predict(text) {
    if(typeof text!=='string'||text.length>12000)throw new RangeError('Neural input limit')
    if(!net)net=Object.fromEntries(Object.entries(SatrNeuralWeights.arrays).map(([k,v])=>[k,unpack(v)]))
    const tokens=tokenize(text), spans=[]
    let active=null
    for(let i=0;i<tokens.length;i++) {
      const t=tokens[i], {scores}=forward(features(tokens,i),net)
      const rank=scores.indexOf(Math.max(...scores)), tag=labels[rank], type=tag.slice(2)
      if(!rank||scores[rank]<0.78||t.shape==='punct'||t.shape==='number'){active=null;continue}
      if(tag.startsWith('I-')&&active?.type===type&&/^[ \t]*$/u.test(text.slice(active.end,t.start))){
        active.end=t.end;active.confidence=Math.min(active.confidence,scores[rank]);continue
      }
      if(!tag.startsWith('B-')){active=null;continue}
      active={type,start:t.start,end:t.end,confidence:scores[rank],source:'local_neural_ner',
        sources:['local_neural_ner'],reason_codes:['SYNTHETIC_CONTEXT_TAGGER'],why:'Local neural sequence tagger (uncalibrated)'}
      spans.push(active)
    }
    return spans
  }
  return Object.freeze({predict,tokenize,features,forward,labels,buckets,hidden,version:'satr-context-ner-v1'})
})()
