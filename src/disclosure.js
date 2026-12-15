// Session-only disclosure metadata. Never retains values, documents or fingerprints.
const SatrDisclosure = (() => {
  function createSession() {
    let exports = 0
    const fields = new Set(), purposes = new Set(), recipients = new Set(),history=[]
    function describe(result) {
      if (!result?.selected?.integrity?.passed || result.status !== 'REQUIRE_REVIEW' ||
          result.version !== SatrNexus.version) throw Error('NO_ELIGIBLE_OUTPUT')
      const context = result.context, profile = SatrNexus.profiles[context?.purpose]
      const names = Object.keys(result.selected.payload)
      if (!profile || context.documentType !== profile.type ||
          !['analyst','employee','reviewer','compliance'].includes(context.role) ||
          !['local_model','external_ai'].includes(context.destination) ||
          context.recipient !== (context.destination === 'local_model' ? 'local-runtime' : 'approved-provider-demo') ||
          (profile.local && context.destination !== 'local_model') ||
          (profile.reviewer && !['reviewer','compliance'].includes(context.role)) ||
          profile.required.some(key => !names.includes(key)) || names.some(key => !profile.allowed.includes(key))) throw Error('UNKNOWN_CONTEXT')
      return {names, purpose:context.purpose, recipient:context.recipient}
    }
    function assess(result) {
      const meta = describe(result)
      return {blocked:exports >= 100, needsReview:exports > 0,
        exports, newFields:meta.names.filter(key => !fields.has(key)),
        combinedFields:[...new Set([...fields, ...meta.names])],
        combinedPurposes:[...new Set([...purposes, meta.purpose])]}
    }
    function record(result, acknowledged=false) {
      const risk = assess(result)
      if (risk.blocked || (risk.needsReview && !acknowledged)) throw Error('MOSAIC_REVIEW_REQUIRED')
      const meta = describe(result)
      exports++;meta.names.forEach(key => fields.add(key));purposes.add(meta.purpose);recipients.add(meta.recipient)
      history.push({sequence:exports,purpose:meta.purpose,recipient:meta.recipient,fields:[...meta.names],at:new Date().toISOString()})
      return snapshot()
    }
    function snapshot() {
      const groups=new Map()
      for(const entry of history){const key=entry.recipient+'/'+entry.purpose;if(!groups.has(key))groups.set(key,{recipient:entry.recipient,purpose:entry.purpose,exports:0,exposures:{}});const group=groups.get(key);group.exports++;for(const name of entry.fields)group.exposures[name]=(group.exposures[name]||0)+1}
      return {schema:'disclosure-session/2',exports,fields:[...fields],purposes:[...purposes],recipients:[...recipients],groups:[...groups.values()],history:history.map(e=>({...e,fields:[...e.fields]}))}
    }
    function clear() {exports=0;fields.clear();purposes.clear();recipients.clear();history.length=0}
    return Object.freeze({assess,record,snapshot,clear})
  }
  return Object.freeze({createSession})
})()
