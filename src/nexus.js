// Deterministic product calculations; no model, external inference or lending decision.
const SatrNexus = (() => {
  const version = 'nexus-policy/1'
  const currencies = ['DZD','EUR','USD']
  const profiles = Object.freeze({
    financial_baseline:{type:'financing',required:['debt_ratio_pct','expense_ratio_pct','remaining_ratio_pct'],allowed:['debt_ratio_pct','expense_ratio_pct','remaining_ratio_pct']},
    financing:{type:'financing',required:['debt_ratio_pct','expense_ratio_pct','remaining_ratio_pct','projected_debt_ratio_pct'],allowed:['debt_ratio_pct','expense_ratio_pct','remaining_ratio_pct','projected_debt_ratio_pct']},
    complaint:{type:'complaint',required:['operation','amount','currency','date'],allowed:['operation','amount','currency','date']},
    repayment:{type:'financing',required:['projected_debt_ratio_pct','duration_months'],allowed:['projected_debt_ratio_pct','duration_months']},
    internal_report:{type:'internal_report',required:['debt_ratio_band'],allowed:['debt_ratio_band'],local:true,reviewer:true}
  })
  const moneyKeys = ['income','debt','expenses','proposed']
  const digits = s => s.replace(/[٠-٩۰-۹]/gu,c=>String(c.charCodeAt(0)%16)).replace('٫','.')
  function minor(value) {
    if (typeof value !== 'string') throw Error('INVALID_DECIMAL')
    const s = digits(value.trim())
    // Deliberately reject ambiguous grouping, scientific notation and excess decimals.
    if (!/^\d{1,12}(?:[.,]\d{1,2})?$/.test(s)) throw Error('INVALID_DECIMAL')
    const [a,b=''] = s.replace(',','.').split('.')
    const n = BigInt(a)*100n + BigInt(b.padEnd(2,'0'))
    if (n > 99999999999999n) throw Error('AMOUNT_LIMIT')
    return n
  }
  const rounded = (n,d) => {if(d<=0n)throw Error('ZERO_INCOME'); return n<0n?-((-n+d/2n)/d):(n+d/2n)/d}
  const decimal = n => (n<0n?'-':'') + (n<0n?-n:n)/100n + '.' + String((n<0n?-n:n)%100n).padStart(2,'0')
  const percent = (n,d) => decimal(rounded(n*10000n,d))
  function compute(facts) {
    const annual = {}, amounts = {}, currency = facts?.income?.currency
    if (!currencies.includes(currency)) throw Error('UNSUPPORTED_CURRENCY')
    for (const key of moneyKeys) {
      const f=facts[key]
      if (!f || f.currency !== currency) throw Error('CURRENCY_MISMATCH')
      if (!['monthly','annual'].includes(f.period)) throw Error('INCOMPATIBLE_PERIOD')
      amounts[key]=minor(f.amount)
      annual[key]=amounts[key]*(f.period==='monthly'?12n:1n)
    }
    if (annual.income===0n) throw Error('ZERO_INCOME')
    const remaining=annual.income-annual.debt-annual.expenses
    return {currency,period:'monthly',debt_ratio_pct:percent(annual.debt,annual.income),
      expense_ratio_pct:percent(annual.expenses,annual.income),remaining_ratio_pct:percent(remaining,annual.income),
      projected_debt_ratio_pct:percent(annual.debt+annual.proposed,annual.income),
      remaining_income:decimal(rounded(remaining,12n)),remaining_after_proposed:decimal(rounded(remaining-annual.proposed,12n)),
      debt_ratio_band:(annual.debt*100n/annual.income/10n*10n).toString()+'–'+(annual.debt*100n/annual.income/10n*10n+10n).toString()+'%',
      // Arithmetic headroom, never an eligibility or credit approval label.
      formulaVersion:'annual-minor-units/1'}
  }
  function complaint(facts) {
    const f=facts.transaction
    if (!f || !['transfer','withdrawal','deposit','financing'].includes(f.operation) || !currencies.includes(f.currency)) throw Error('MISSING_TRANSACTION')
    if (typeof f.date!=='string' || !/^\d{4}-\d{2}-\d{2}$/.test(f.date) || !Number.isFinite(Date.parse(f.date)) || new Date(f.date).toISOString().slice(0,10)!==f.date) throw Error('INVALID_DATE')
    if (f.duration!==undefined && (!Number.isInteger(f.duration)||f.duration<1||f.duration>600)) throw Error('INVALID_DURATION')
    const amount=minor(f.amount),integer=String(amount/100n)
    if(amount>=10000000000000n || /^[567]\d{8}$/.test(integer))throw Error('AMBIGUOUS_IDENTIFIER')
    return {operation:f.operation,amount:decimal(amount),currency:f.currency,date:f.date}
  }
  // Explicit task contracts may require a duration. This helper never adds a field
  // to an export and rejects any comparison not listed by the caller's policy.
  function verifyFacts(original,protectedFacts,required,allowed) {
    const known=['amount','currency','date','duration_months','operation']
    try {
      if(!Array.isArray(required)||!Array.isArray(allowed)||required.some(k=>!allowed.includes(k))||allowed.some(k=>!known.includes(k)))return false
      if(Object.keys(protectedFacts).some(k=>!allowed.includes(k)))return false
      const normalize=(key,value)=>{
        if(key==='amount')return minor(value).toString()
        if(key==='currency'){if(!currencies.includes(value))throw Error();return value}
        if(key==='date'){if(typeof value!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(value)||new Date(value).toISOString().slice(0,10)!==value)throw Error();return value}
        if(key==='duration_months'){if(!Number.isInteger(value)||value<1||value>600)throw Error();return value}
        if(!['transfer','withdrawal','deposit','financing'].includes(value))throw Error();return value
      }
      return required.every(key=>Object.hasOwn(protectedFacts,key)) && Object.keys(protectedFacts).every(key=>normalize(key,original[key])===normalize(key,protectedFacts[key]))
    }catch{return false}
  }
  function expected(facts, purpose) {
    if(purpose==='complaint') return complaint(facts)
    const values=compute(facts), out={}
    if(purpose==='repayment'){
      if(typeof facts.duration_months!=='string'||!/^\d{1,3}$/.test(facts.duration_months)||Number(facts.duration_months)<1||Number(facts.duration_months)>600)throw Error('INVALID_DURATION')
      values.duration_months=Number(facts.duration_months)
    }
    for(const key of profiles[purpose].required)out[key]=values[key]
    return out
  }
  function integrity(payload, facts, purpose) {
    try {
      const target=expected(facts,purpose), required=Object.keys(target)
      const correct=required.filter(k=>payload[k]===target[k]).length
      const extra=Object.keys(payload).filter(k=>!profiles[purpose].allowed.includes(k))
      return {passed:correct===required.length&&!extra.length,correct,required:required.length,extra:extra.length,
        reason:extra.length?'PROHIBITED_FIELDS':correct!==required.length?'FINANCIAL_INTEGRITY':'INTEGRITY_PASSED'}
    } catch {return {passed:false,correct:0,required:0,extra:0,reason:'INVALID_FINANCIAL_FACTS'}}
  }
  function optimize({raw,facts,context,provider=SatrProvider}) {
    const start=performance.now()
    const block=reason=>({version,status:'BLOCK',reason,candidates:[],selected:null,latencyMs:performance.now()-start})
    const p=profiles[context?.purpose]
    if (!p || !['analyst','employee','reviewer','compliance'].includes(context.role) || !['local_model','external_ai'].includes(context.destination) ||
        context.documentType!==p.type || !['local-runtime','approved-provider-demo'].includes(context.recipient) ||
        context.recipient!==(context.destination==='local_model'?'local-runtime':'approved-provider-demo')) return block('UNKNOWN_CONTEXT')
    if(p.reviewer&&!['reviewer','compliance'].includes(context.role))return block('REVIEWER_REQUIRED')
    const institution=context.institution||'standard'
    if(!['standard','local_only','dual_review'].includes(institution))return block('UNKNOWN_CONTEXT')
    if(institution==='local_only'&&context.destination!=='local_model')return {...block('LOCAL_PROCESSING_REQUIRED'),status:'ROUTE_LOCAL'}
    if(institution==='dual_review'&&!['reviewer','compliance'].includes(context.role))return block('REVIEWER_REQUIRED')
    if(p.local&&context.destination!=='local_model')return {...block('LOCAL_PROCESSING_REQUIRED'),status:'ROUTE_LOCAL'}
    let detection, masked
    try {
      detection=provider.validate(raw,provider.detect(raw))
      masked=SatrProtection.apply(raw,{pack:'BANKING_DEFAULT',role:context.role,destination:'local_review'})
    } catch {return block('DETECTOR_UNAVAILABLE')}
    if (detection.entities.some(h=>['SECRET','PIN','CVV','PASSWORD','API_KEY','PRIVATE_KEY'].includes(h.type)) || masked.reason==='MANDATORY_SECRET_DENY') return block('MANDATORY_SECRET_DENY')
    if(masked.status!=='REQUIRE_REVIEW')return block(masked.reason||'RESIDUAL_DETECTION')
    let exact,calculation
    try {exact=expected(facts,context.purpose);if(context.purpose!=='complaint')calculation=compute(facts)}catch(e){return block(e.message)}
    const definitions=[
      ['pseudonymization',{document:masked.out},8],
      ['redaction',{},0],
      ['generalization',calculation?{debt_ratio_band:calculation.debt_ratio_band}:{operation:exact.operation},1],
      ['selective_disclosure',context.purpose==='complaint'?exact:{income:decimal(minor(facts.income.amount)),currency:calculation.currency},4],
      ['derived_indicators',['repayment','financial_baseline'].includes(context.purpose)?exact:calculation?Object.fromEntries(profiles.financing.required.map(k=>[k,calculation[k]])):{},2]
    ]
    const candidates=definitions.map(([strategy,payload,disclosureCost])=>{
      const check=integrity(payload,facts,context.purpose)
      const inspection=typeof SatrInspection!=='undefined'?SatrInspection.inspect({text:JSON.stringify(payload),payload,purpose:context.purpose,facts,context}):{blocked:!check.passed,findings:[]}
      return {strategy,payload,disclosureCost,integrity:check,eligible:check.passed&&!inspection.blocked,inspection,
        reason:check.reason,fields:Object.keys(payload).length,utility:check.required?check.correct/check.required:0}
    })
    const eligible=candidates.filter(c=>c.eligible).sort((a,b)=>a.disclosureCost-b.disclosureCost||a.fields-b.fields)
    const selected=eligible[0] || null
    const counts={};for(const e of detection.entities)counts[e.type]=(counts[e.type]||0)+1
    return {version,status:selected?'REQUIRE_REVIEW':'ROUTE_LOCAL',reason:selected?'LEAST_DISCLOSING_ELIGIBLE':'NO_ELIGIBLE_CANDIDATE',
      candidates,selected,calculation,counts,detector:{version:detection.engineVersion,status:detection.status},
      residual:masked.residual || [],context:{...context},latencyMs:performance.now()-start}
  }
  return Object.freeze({version,profiles,currencies,minor,compute,complaint,verifyFacts,integrity,optimize})
})()
if (typeof module !== 'undefined' && module.exports) module.exports = SatrNexus
