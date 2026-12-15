const SatrTrust = (() => {
  const version='privacy-passport/1'
  async function fingerprint(output,nonce) {
    const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(nonce+'\n'+output))
    return Array.from(new Uint8Array(digest),x=>x.toString(16).padStart(2,'0')).join('')
  }
  async function passport(result,{approved=false,revision=0}={}) {
    if(!result.selected || result.status!=='REQUIRE_REVIEW') throw Error('NO_ELIGIBLE_OUTPUT')
    const nonce=Array.from(crypto.getRandomValues(new Uint8Array(16)),x=>x.toString(16).padStart(2,'0')).join('')
    const output=JSON.stringify(result.selected.payload,null,2)
    return {schema:version,purpose:result.context.purpose,policy:result.version,detector:result.detector,
      actions:[result.selected.strategy],entityCounts:{...result.counts},residualFindings:[...result.residual,...(result.selected.inspection?.findings||[]).map(f=>f.code)],
      review:approved?'human-approved':'pending',documentRevision:revision,recipient:result.context.recipient,
      destination:result.context.destination,institutionalPolicy:result.context.institution||'standard',financialIntegrity:result.selected.integrity.passed,
      fingerprint:{algorithm:'SHA-256',scope:'nonce + LF + protected output UTF-8',nonce,value:await fingerprint(output,nonce)},
      limitations:['DETECTOR_CAN_MISS','DERIVED_VALUES_CAN_BE_LINKABLE','NOT_CERTIFICATION','MANUAL_FACT_RECONCILIATION']}
  }
  return Object.freeze({version,fingerprint,passport})
})()
if (typeof module !== 'undefined' && module.exports) module.exports = SatrTrust
