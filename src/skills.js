// Shared declarative registry. The trusted runtime owns all policy enforcement.
const QadrSkills = (() => {
 const rows = [
  ['financial','Financial analysis','Analyse financière','التحليل المالي','financing',
   ['Confirmed monthly income, debt and expenses. Optional financing amount and duration; no installment estimate.','Revenus, dettes et dépenses mensuels confirmés. Montant et durée facultatifs ; aucune estimation de mensualité.','دخل وأقساط دين ونفقات شهرية مؤكدة. مبلغ التمويل ومدته اختياريان؛ لا تقدير للقسط.'],
   'CREDIT_ANALYSIS',['nexus.compute','nexus.optimize','nexus.integrity'],['summary','indicators','limitations','next_steps'],['LOCAL','HYBRID'],
   'Explain only the supplied locally computed indicators. Never approve or reject lending. Do not estimate installments, rates, affordability or missing financing terms.'],
  ['document','Document intelligence','Analyse documentaire','تحليل المستندات','document_summary',
   ['One document. Summarize its content and distinguish missing information from known facts.','Un document. Résumez le contenu et distinguez les informations manquantes des faits.','مستند واحد. تلخيص المحتوى وفصل المعلومات الناقصة عن الحقائق الواردة.'],
   'BANKING_DEFAULT',['validated_document_parser'],['summary','key_information','missing_information','limitations'],['PROTECTED_AI'],
   'Summarize the document. Identify relevant facts and missing information without inventing facts. Cite document A for observations.'],
  ['complaint','Complaint assistant','Assistant réclamations','مساعد الشكاوى','complaint_draft',
   ['A complaint or document. Retain necessary amounts and dates; produce a draft for human review only.','Une réclamation ou un document. Préservez montants et dates nécessaires ; brouillon à vérifier.','نص شكوى أو مستند. الاحتفاظ بالمبالغ والتواريخ اللازمة وإعداد مسودة للمراجعة البشرية فقط.'],
   'CUSTOMER_SUPPORT',['validated_document_parser'],['category','issue','transaction_details','response_draft','missing_information'],['PROTECTED_AI'],
   'Categorize the banking complaint, identify its issue and supported transaction details, and draft a professional response. Do not invent dates or amounts, send messages, promise compensation or represent the draft as approved.'],
  ['compliance','Checklist review','Revue de liste de contrôle','مراجعة قائمة التحقق','configured_checklist',
   ['One document and an explicit checklist. Local checks find field mentions, not legal compliance.','Un document et une liste explicite. Les contrôles locaux détectent des mentions, pas la conformité juridique.','مستند وقائمة تحقق محددة. الفحص المحلي يبحث عن ذكر الحقول ولا يثبت الامتثال القانوني.'],
   'BANKING_DEFAULT',['field_presence_check'],['observations','potential_inconsistencies','missing_information','limitations'],['LOCAL','PROTECTED_AI'],
   'Review only the supplied checklist. Separate observed mentions, possible inconsistencies and missing information. These are observations, not verified legal findings, certification or regulatory compliance.'],
  ['comparison','Document comparison','Comparaison de documents','مقارنة المستندات','document_comparison',
   ['Two documents. Compare facts, financial values and contractual relationships using consistent aliases.','Deux documents. Comparez faits, montants et relations contractuelles avec des pseudonymes cohérents.','مستندان. مقارنة الحقائق والمبالغ والعلاقات التعاقدية بأسماء مستعارة متسقة.'],
   'BANKING_DEFAULT',['validated_document_parser','line_comparison'],['differences','missing_information','potential_contradictions','limitations'],['LOCAL','PROTECTED_AI'],
   'Compare document A with document B. Preserve financial values and relationships. Identify differences, absent information and potential contradictions with evidence from A/B. Do not infer an identity or resolve unsupported facts.'],
  ['translation','Translation & reporting','Traduction et rapports','الترجمة والتقارير','translation_report',
   ['Text or document and a target language: Arabic, French or English. Preserve approved values and aliases.','Texte ou document et langue cible : arabe, français ou anglais. Préservez valeurs approuvées et pseudonymes.','نص أو مستند ولغة هدف: العربية أو الفرنسية أو الإنجليزية. الحفاظ على القيم المعتمدة والأسماء المستعارة.'],
   'BANKING_DEFAULT',['validated_document_parser'],['translation','executive_summary','notes'],['PROTECTED_AI'],
   'Translate into the specified target language and provide an executive summary. Preserve exact approved amounts, durations, terminology and pseudonyms. Do not add facts.']
 ];
 const registry=Object.fromEntries(rows.map(([id,en,fr,ar,purpose,description,policy,tools,output,routes,instructions])=>[id,{
  id,name:{en,fr,ar},description:{en:description[0],fr:description[1],ar:description[2]},purpose,
  supportedInputs:['text','txt','pdf','docx'],requiredInformation:description[0],
  prohibitedInformation:['credentials','identity originals','pseudonym mapping',...(id==='financial'?['raw financial facts','document prose','previous conversation']:[])],
  policy,localTools:tools,instructions,output,routes,approval:'Explicit exact-payload approval for every external send',
  protection:'Mandatory institutional restrictions always apply; rules-only synthetic demo until model readiness is verified.'
 }]));
 function freeze(value){Object.values(value).forEach(v=>{if(v&&typeof v==='object')freeze(v)});return Object.freeze(value)}
 return freeze({version:'qadr-skills/1',registry});
})();
if(typeof module!=='undefined'&&module.exports)module.exports=QadrSkills;
