const SatrContext = (() => {
  const documents = [
    ["payment_dispute", /litige|conteste|dispute|اعتراض|عملية غير مصرح/iu],
    ["kyb", /\bKYB\b|bénéficiaire effectif|personne morale|تعريف المؤسسة/iu],
    ["kyc", /\bKYC\b|identification du client|تعريف العميل/iu],
    ["loan_application", /demande de crédit|loan application|طلب قرض/iu],
    ["credit_assessment", /solvabilité|credit assessment|تقييم الائتمان/iu],
    ["customer_complaint", /réclamation|complaint|شكوى/iu],
    ["account_statement", /relevé de compte|account statement|كشف حساب/iu],
    ["financial_contract", /contrat|contract|عقد/iu],
    ["bank_transfer", /virement|transfer|تحويل/iu],
    ["audit", /\baudit\b|تدقيق/iu],
    ["compliance", /conformité|compliance|امتثال/iu],
    ["internal_correspondence", /note interne|internal memo|مراسلة داخلية/iu]
  ];
  const tasks = [
    ["translation", /traduire|translate|ترجم/iu],
    ["summarization", /résumer|summarize|تلخيص/iu],
    ["statistical_analysis", /statistiques|statistics|إحصاء/iu],
    ["information_extraction", /extraire|extract|استخراج/iu],
    ["classification", /classify|classer|تصنيف/iu],
    ["financial_analysis", /analyse financière|financial analysis|تحليل مالي/iu],
    ["credit_analysis", /analyse de crédit|credit analysis|تحليل الائتمان/iu],
    ["compliance_review", /contrôle de conformité|compliance review|مراجعة الامتثال/iu],
    ["internal_reporting", /rapport interne|internal report|تقرير داخلي/iu],
    ["customer_support", /répondre|reply|support|الرد|شكوى/iu]
  ];
  function assess(text, hits) {
    const segments = Array.from(text.matchAll(/[^\r\n;؛.!؟]+/gu), m=>({
      start:m.index,end:m.index+m[0].length,language:SatrUnicode.language(m[0])
    }));
    const languages = [...new Set(segments.map(s=>s.language))];
    const documentType = documents.find(([,pattern])=>pattern.test(text))?.[0] || "unknown";
    const task = tasks.find(([,pattern])=>pattern.test(text))?.[0] || "unspecified";
    const critical = hits.some(h=>["SECRET","NIN","ACCOUNT","PASSPORT","CARD","RIB","RIP","IBAN"].includes(h.t));
    const linkable = hits.some(h=>h.t==="PERSON") && hits.some(h=>["ADDRESS","DOB","ORG","LOCATION"].includes(h.t));
    const risk = critical || linkable ? "high" : hits.length ? "review" : "unknown";
    return {documentType, task, languages, segments, risk, linkable};
  }
  return Object.freeze({assess});
})();
