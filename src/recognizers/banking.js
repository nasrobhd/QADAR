// Field names identify the meaning of a value, including malformed and synthetic IDs.
// The DGI identifies NIF as a fiscal identity and Algérie Poste distinguishes CCP/RIP.
// Neither reference is used as a checksum or authenticity test.
const SatrBanking = (() => {
  const definitions = [];
  const identifier = /(?:[\p{L}\d]+[-/.][\p{L}\d./-]+|[A-Z]{1,6}\d[\dA-Z-]{2,}|\d(?:[ ./-]?\d){2,35})/.source;
  const number = /\+?\d(?:[ .()/-]?\d){2,35}/.source;
  const phrase = /[^\r\n;؛!?؟]{2,120}/.source;
  const names = /[\p{L}\p{M}]+(?:['’\-][\p{L}\p{M}]+)*(?:[ \t]+[\p{L}\p{M}]+(?:['’\-][\p{L}\p{M}]+)*){0,6}/.source;
  const fieldEnd = /(?:[ \t]+(?:signale|demande|souhaite|conteste|confirme|sollicite|déclare|reçoit|a signé|est|reports|requests|يطلب|تطلب|يؤكد|تؤكد|يشكو|تشتكي|يريد|يود|قام|قدمت|أكد|اكد|تقدم)\b|[ \t]+(?:يطلب|تطلب|يؤكد|تؤكد|يشكو|تشتكي|يريد|يود|قام|قدمت)(?=[ \t]|$))/iu;
  function field(type, label, pattern, confidence = 0.93, trim) {
    const regex = new RegExp("(?<![\\p{L}\\d_])(?:"+label+")(?![\\p{L}\\d_])(?:[ \\t]+(?:n°|no\\.?|numéro|number))?[ \\t]*(?:[:：=#-][ \\t]*|[ \\t]+)("+pattern+")","dgimu");
    definitions.push({type, languages:["ar","fr","en","mixed","darija"], countries:["DZ"], context:label, pattern:regex,
      confidence, source:"dz_banking_field", reason:"Banking field label", trim});
  }
  field("RIB","RIB|relevé d.identité bancaire",identifier);
  field("RIP","RIP|relevé d.identité postale",identifier);
  field("CCP","CCP|compte courant postal|الحساب البريدي الجاري|الحساب البريدي","(?:"+number+")(?:[ \\t]+(?:clé|cle|مفتاح)[ \\t]*\\d{1,3})?");
  field("CARD","card|carte(?: bancaire| de paiement)?|رقم البطاقة|البطاقة البنكية",number);
  field("ACCOUNT","account(?: number)?|numéro de compte|compte(?: bancaire)?|رقم الحساب",identifier);
  field("NIN","NIN|numéro d.identification nationale|numéro d.identité nationale|بطاقة التعريف الوطنية|رقم التعريف الوطني",identifier);
  field("NIF","NIF|identifiant fiscal|numéro d.identification fiscale|الرقم الجبائي|رقم التعريف الجبائي",identifier);
  field("NIS","NIS|رقم التعريف الاحصائي",identifier);
  field("RC","RC|registre de commerce|السجل التجاري",identifier);
  field("PASSPORT","passport|passeport|جواز السفر",identifier);
  field("CUSTOMER_ID","customer[_ -]?id|identifiant client|رقم العميل",identifier);
  field("CONTRACT_ID","contract[_ -]?id|numéro de contrat|رقم العقد",identifier);
  field("CNAS","CNAS",identifier);
  field("CASNOS","CASNOS",identifier);
  field("IBAN","IBAN","[A-Z]{2}\\d{2}(?:[ \\t]?[A-Z\\d]{1,4}){1,8}");
  field("PHONE","phone|numéro de téléphone|téléphone|tél|mobile|رقم الهاتف|هاتف|الهاتف",number);
  field("DOB","DOB|date de naissance|né(?:e)? le|تاريخ الميلاد|مواليد","\\d{1,4}[-/.]\\d{1,2}[-/.]\\d{2,4}");
  field("ADDRESS","address|adresse(?: de résidence)?|domicilié(?:e)? à|عنوان الاقامة|العنوان|عنوان",phrase,0.92,v=>v.split(/[.!]/u)[0]);
  field("ORG","org|organisation|organization|raison sociale|اسم المؤسسة|اسم الشركة",phrase,0.90,v=>v.split(/[.!]/u)[0]);
  field("LOCATION","location|lieu|wilaya|الولاية|الموقع",names,0.86,v=>v.split(fieldEnd)[0]);
  field("PERSON","person|nom(?: complet)?|titulaire du compte|titulaire|صاحب الحساب|client(?:e)?|bénéficiaire|borrower|account holder|customer|الاسم|العميل|المستفيد|السيد(?:ة)?|مقدم الطلب|Mme|Mlle|Monsieur|Madame|Mr|Mrs",names,0.88,v=>v.split(fieldEnd)[0]);
  // Include spaces and punctuation in a labelled credential. The conservative
  // boundary may hide trailing prose, but does not expose a password suffix.
  field("SECRET","secret|password|passphrase|bearer|access[_ -]?token|refresh[_ -]?token|mot de passe|api[_ -]?key|PIN|CVV|CVC|كلمة المرور|الرقم السري","[^\\r\\n]+",0.99);
  definitions.push({type:"SECRET", languages:["*"], countries:["*"], context:"PEM private key",
    pattern:/(-----BEGIN (?:[A-Z0-9]+ )*PRIVATE KEY-----[\s\S]*?(?:-----END (?:[A-Z0-9]+ )*PRIVATE KEY-----|$))/dgu,
    source:"private_key_envelope", confidence:0.99, reason:"Private-key envelope"});
  // Labelled PIN/password tokens are sensitive even when they are not numeric.
  definitions.push({type:"EMAIL",languages:["*"],countries:["*"],context:"",pattern:/(?<![\p{L}\d._%+-])([\p{L}\d._%+-]+@[\p{L}\d.-]+\.[a-z]{2,})/dgiu,source:"email_syntax",confidence:0.97,reason:"Email syntax"});
  function collect(view) {
    const hits = [];
    for (const spec of definitions) {
      for (const match of view.text.matchAll(spec.pattern)) {
        const value = (spec.trim ? spec.trim(match[1]) : match[1]).trimEnd();
        if (!value || /^[\s:：=#-]+$/u.test(value)) continue;
        // Unlabelled salutations can introduce a name; a lone action verb after
        // "client" is ordinary prose rather than a one-word named person.
        if(spec.type==="PERSON" && /^(?:demande|confirme|signale|souhaite|رغب|يريد|يطلب|تطلب)(?:\s|$)/iu.test(value))continue;
        const begin = match.indices[1][0];
        const digits=value.replace(/\D/gu,"");
        const validation=spec.type==="CARD" && digits.length>=12 && digits.length<=19
          ? (luhn(digits)?"LUHN_PASS":"LUHN_FAIL") : null;
        hits.push({a:view.starts[begin], b:view.ends[begin + value.length - 1], t:spec.type,
          why:spec.reason, confidence:spec.confidence, sources:[spec.source],
          reason_codes:validation?["PATTERN_MATCH",validation]:["PATTERN_MATCH"]});
      }
    }
    return hits;
  }
  return Object.freeze({definitions, collect});
})();
