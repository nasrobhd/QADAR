// Qualitative indicators only. Keep the original values inside this call.
const SatrRisk = (() => {
  const hints = [
    ['age', /\b\d{1,3}\s*(?:ans|years old)\b|العمر|سنة من العمر/iu, 'Use an age band'],
    ['location', /wilaya|commune|municipality|village|بلدية|ولاية|قرية/iu, 'Keep a wider region'],
    ['occupation', /profession|directeur|seul médecin|occupation|sole surgeon|المهنة|مدير|الطبيب الوحيد/iu, 'Use a job category'],
    ['employer', /employeur|employer|travaille chez|يعمل لدى|المشغل/iu, 'Omit the employer'],
    ['exact date', /\b\d{1,4}[./-]\d{1,2}[./-]\d{2,4}\b/u, 'Keep the reporting period'],
    ['amount', /\d[\d ,.]*\s*(?:DZD|DA\b|EUR|دج)/iu, 'Round amounts if the task permits'],
    ['relationship', /épou(?:x|se)|fille de|spouse|زوجة|زوجها|ابنة/iu, 'Remove family links'],
    ['unique event', /unique incident|seul incident|الحادث الوحيد/iu, 'Remove distinctive event details']
  ]
  function context(text) {
    const mapped=SatrUnicode.mapped(text).text
    const signals=hints.filter(([,pattern])=>pattern.test(mapped))
    return {indicators:signals.map(([name])=>name), recommendations:signals.map(([, ,tip])=>tip),
      level:!mapped.trim()?'UNKNOWN':signals.length>=3?'HIGH':signals.length>=2?'MODERATE':'LOW'}
  }
  function inspect(text,original='',hits=[]) {
    if(typeof text!=='string'||text.length>12000||!text.trim())return {level:'UNKNOWN',findings:['OUTPUT_LIMIT'],recommendations:[]}
    const mapped=SatrUnicode.mapped(text).text
    const findings=new Set()
    if(/(?:\d[\s./\-_:]*){12,}/u.test(mapped))findings.add('LONG_NUMBER')
    if(/(?:account|carte|rib|rip|nin|ccp|compte|الحساب|البطاقة)\s*[:#=]?\s*[*x•-]{2,}\s*\d{3,}/iu.test(mapped))findings.add('IDENTIFIER_FRAGMENT')
    if(/[\p{L}\d._+-]+\s*(?:@|\[at\])\s*[\p{L}\d.-]+\s*(?:\.|\[dot\])\s*[a-z]{2,}/iu.test(mapped))findings.add('ADDRESS_SYNTAX')
    if(/-----BEGIN [A-Z ]*PRIVATE KEY-----|(?:password|passphrase|api[_ -]?key|bearer|cvv|pin|secret|كلمة المرور)\s*[:=]\s*\S/iu.test(mapped))findings.add('CREDENTIAL')
    for(const hit of hits){
      const value=original.slice(hit.a,hit.b)
      if(value.length>=4 && text.includes(value))findings.add('ORIGINAL_VALUE')
    }
    const secondary=SatrAdvanced.residual(text)
    for(const hit of secondary.findings)if(hit.type!=='LOCATION')findings.add(hit.type)
    const quasi=context(mapped)
    return {...quasi,level:findings.has('CREDENTIAL')||secondary.critical?'CRITICAL':findings.size?'HIGH':quasi.level,findings:[...findings]}
  }
  return Object.freeze({context,inspect})
})()
