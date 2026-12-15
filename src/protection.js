const SatrProtection = (() => {
  const version = 'dz-banking-v2.1'
  const profiles = Object.freeze({
    BANKING_DEFAULT: {},
    CUSTOMER_SUPPORT: {person: 'BANK_CUSTOMER'},
    KYC_REVIEW: {local: true, reviewer: true},
    KYB_REVIEW: {local: true, reviewer: true, person: 'COMPANY_REPRESENTATIVE'},
    CREDIT_ANALYSIS: {person: 'BORROWER'},
    FINANCIAL_REPORTING: {fields: 'aggregate_analytics'},
    INTERNAL_AUDIT: {local: true, reviewer: true},
    EXTERNAL_AI_STRICT: {fields: 'support_reply'},
    LOCAL_AI_PROCESSING: {local: true},
    STATISTICAL_ANALYSIS: {fields: 'aggregate_analytics'}
  })
  const secrets = new Set(['SECRET','PRIVATE_KEY','API_KEY','PASSWORD','AUTHENTICATION_SECRET','PIN','CVV'])
  const packs = Object.freeze(Object.keys(profiles))
  function deny(reason, context = {}) {
    return {version,status:'BLOCK',reason,out:'',hits:[],unique:0,context,residual:[]}
  }
  function validOptions(options) {
    return options && Object.keys(options).sort().join(',') === 'destination,pack,role' &&
      typeof options.pack === 'string' && packs.includes(options.pack) &&
      ['analyst','employee','reviewer','compliance'].includes(options.role) &&
      ['local_review','external_ai','local_model'].includes(options.destination)
  }
  function apply(text, options, manual = [], predictions) {
    if (!validOptions(options)) return deny('UNKNOWN_POLICY_CONTEXT')
    if (typeof text !== 'string' || !text.trim() || text.length > 12000) return deny('INPUT_LIMIT')
    const detected = SatrAdvanced.scan(text,manual,new Set(),predictions??(typeof SatrProvider!=='undefined'?SatrProvider.predictions(text):undefined))
    if (detected.hits.some(h => secrets.has(h.t)) ||
        /(?:\b(?:cvv|pin|api[_ -]?key|password|secret)\b|كلمة المرور|الرقم السري|mot de passe)\s*[:=]/iu.test(text)) {
      return deny('MANDATORY_SECRET_DENY',detected.context)
    }
    const profile = profiles[options.pack]
    if (profile.reviewer && !['reviewer','compliance'].includes(options.role)) return deny('REVIEWER_REQUIRED')
    if (profile.local && options.destination === 'external_ai') {
      return {...deny('LOCAL_PROCESSING_REQUIRED'),status:'ROUTE_LOCAL'}
    }
    const externalPurpose = options.pack==='CREDIT_ANALYSIS' ? 'financing_extract' : 'support_reply'
    const purpose = profile.fields || (options.destination === 'external_ai' ? externalPurpose : null)
    if (purpose) {
      const fields = SatrPolicy.protect(text,{role:'analyst',destination:'local_txt',version:SatrPolicy.version,purpose})
      if (fields.status !== 'ALLOW') return deny(fields.reason,detected.context)
      return {version,status:'REQUIRE_REVIEW',reason:'ONLY_TASK_FIELDS',out:fields.text,
        unique:0,hits:[],decisions:fields.decisions,context:detected.context,residual:[]}
    }
    const aliases = new Map()
    const used = new Set(detected.hits.map(h=>h.token))
    let index = 0, out = '', inspection = '', end = 0
    const hits = detected.hits.map(hit => {
      let token = hit.token
      if (profile.person && hit.t === 'PERSON') {
        if (!aliases.has(token)) {
          let candidate
          do {candidate = '[' + profile.person + '_' + (++index) + ']'} while (text.includes(candidate) || used.has(candidate))
          used.add(candidate)
          aliases.set(token,candidate)
        }
        token = aliases.get(token)
      }
      const suppress = ['CUSTOMER_SUPPORT','CREDIT_ANALYSIS'].includes(options.pack) && ['ADDRESS','DOB'].includes(hit.t)
      const redact = hit.t === 'MANUAL'
      const action = suppress ? 'SUPPRESS' : redact ? 'REDACT' : 'PSEUDONYMIZE'
      if (suppress || redact) token = suppress ? '' : '•••'
      out += text.slice(end,hit.a) + token
      inspection += text.slice(end,hit.a) + ' '.repeat(token.length)
      end = hit.b
      return {...hit,token,action}
    })
    out += text.slice(end)
    inspection += text.slice(end)
    const risk = inspection.trim() ? SatrRisk.inspect(inspection,text,hits) : {level:'LOW',findings:[],recommendations:[]}
    const residual = risk.findings
    if (out.length>12000 || !out.trim()) return deny('OUTPUT_LIMIT',detected.context)
    if (residual.length || risk.level==='UNKNOWN') return {...deny('RESIDUAL_DETECTION',detected.context),residual,risk}
    return {version,status:'REQUIRE_REVIEW',out,hits,unique:new Set(hits.map(h=>h.token)).size,
      residual,risk,context:detected.context,reason:risk.level==='HIGH'?'REVIEW_LINKABLE_CONTEXT':'REVIEW_PROTECTED_TEXT'}
  }
  return Object.freeze({version,packs,apply})
})()

