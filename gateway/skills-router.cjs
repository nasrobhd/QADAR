'use strict';
const {registry,version}=require('../src/skills.js');
const {engine}=require('./bundle.cjs');
const vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
// Reuse the current engines. The adapter explicitly retains Chat's rules-only mode.
const scope={performance,crypto:require('node:crypto').webcrypto,TextEncoder,
 SatrProtection:{apply:(raw,options,manual)=>engine.policy.apply(raw,options,manual,[])},SatrRisk:engine.risk};
const source=['nexus.js','inspection.js','disclosure.js','trust.js'].map(f=>fs.readFileSync(path.join(__dirname,'../src',f),'utf8')).join('\n');
const {nexus,disclosure,trust,inspection}=vm.runInNewContext(source+'\n;({nexus:SatrNexus,disclosure:SatrDisclosure,trust:SatrTrust,inspection:SatrInspection})',scope);
const checklist=Object.freeze({amount:/\d[\d .,]*\s*(?:DZD|DA\b|EUR|USD|دج)/iu,duration:/\d+\s*(?:months?|mois|شهر|أشهر)/iu,date:/\b\d{4}-\d{2}-\d{2}\b/u,currency:/\b(?:DZD|EUR|USD)\b|دج/u});
const binding=p=>({payload:p.payload,recipient:p.recipient,policy:p.policy,skill:p.skill,route:p.route,purpose:p.purpose,revision:p.revision});
function plan(body,{externalAllowed=true}={}){
 const skill=registry[body.skill];if(!skill)throw Error('UNKNOWN_SKILL');
 if(body.purposeConfirmed!==true||body.purpose!==skill.purpose)throw Error('PURPOSE_CONFIRMATION_REQUIRED');
 if(Object.keys(body).some(k=>!['skill','purpose','purposeConfirmed','route','text','documents','synthetic','finance','checklist','targetLanguage','language'].includes(k)))throw Error('UNSUPPORTED_SKILL_OPTION');
 if(!['LOCAL','HYBRID','PROTECTED_AI','AUTO'].includes(body.route||'AUTO'))throw Error('UNKNOWN_ROUTE');
 let route=body.route||'AUTO';if(route==='AUTO')route=skill.routes[0];
 if(!skill.routes.includes(route))throw Error('UNSUPPORTED_ROUTE');
 if(!externalAllowed&&route!=='LOCAL')throw Error('INSTITUTION_LOCAL_ONLY');
 if(body.language!==undefined&&!['ar','fr','en'].includes(body.language))throw Error('UNSUPPORTED_LANGUAGE');
 const docs=body.documents||[];
 if(!Array.isArray(docs)||docs.length>2||docs.some(d=>!d||Object.keys(d).some(k=>!['text','type'].includes(k))||!skill.supportedInputs.includes(d.type)||typeof d.text!=='string'||!d.text.trim()))throw Error('UNSUPPORTED_DOCUMENT');
 if((['document','compliance'].includes(skill.id)&&docs.length!==1)||(skill.id==='comparison'&&docs.length!==2))throw Error('DOCUMENTS_REQUIRED');
 if(!['comparison'].includes(skill.id)&&docs.length>1)throw Error('DOCUMENT_COUNT');
 if(typeof body.text!=='string')throw Error('INPUT_LIMIT');
 const raw=[body.text,...docs.map((d,i)=>`Document ${i?'B':'A'}:\n${d.text}`)].join('\n\n');
 if(!raw.trim()||raw.length>12000)throw Error('INPUT_LIMIT');
 if(skill.id==='compliance'&&(!Array.isArray(body.checklist)||!body.checklist.length||body.checklist.length>4||new Set(body.checklist).size!==body.checklist.length||body.checklist.some(k=>!Object.hasOwn(checklist,k))))throw Error('CHECKLIST_REQUIRED');
 if(skill.id==='translation'&&!['ar','fr','en'].includes(body.targetLanguage))throw Error('TARGET_LANGUAGE_REQUIRED');
 return {skill,route,raw,docs,reason:route==='LOCAL'?'DETERMINISTIC_LOCAL_TOOL':route==='HYBRID'?'LOCAL_CALCULATION_MINIMUM_INDICATORS':'SEMANTIC_LANGUAGE_TASK',version};
}
function financial(body,raw,detector=engine){
 if(body.finance?.confirmed!==true)throw Error('FINANCIAL_CONFIRMATION_REQUIRED');
 const input=body.finance.facts;
 if(!input||Object.keys(input).some(k=>!['income','debt','expenses'].includes(k)))throw Error('FINANCIAL_FACTS_REQUIRED');
 for(const k of ['income','debt','expenses'])if(!input[k]||input[k].currency!=='DZD'||input[k].period!=='monthly')throw Error('MONTHLY_DZD_REQUIRED');
 // Nexus requires proposed. Zero is only a computation adapter: projected values
 // are never returned, estimated or disclosed by this baseline skill.
 const facts={...input,proposed:{amount:'0',currency:'DZD',period:'monthly'}};
 const calculated=nexus.compute(facts);
 const provider={detect:text=>{const result=detector.policy.apply(text,{pack:'CREDIT_ANALYSIS',role:'analyst',destination:'local_review'},[],[]);if(result.status!=='REQUIRE_REVIEW')throw Error('PROTECTION_FAILED');return {entities:result.hits.map(h=>({type:h.t})),status:'rules-only',engineVersion:'synthetic-rules'};},validate:(_,result)=>result};
 const optimized=nexus.optimize({raw,facts,provider,context:{purpose:'financial_baseline',role:'analyst',destination:'external_ai',documentType:'financing',recipient:'approved-provider-demo',institution:'standard'}});
 if(optimized.status!=='REQUIRE_REVIEW'||!optimized.selected?.integrity.passed)throw Error(optimized.reason||'FINANCIAL_INTEGRITY');
 const indicators=optimized.selected.payload;
 const risk=detector.risk.inspect(JSON.stringify(indicators));
 if(risk.findings.length||['UNKNOWN','HIGH','CRITICAL'].includes(risk.level))throw Error('DERIVED_RISK_BLOCKED');
 return {indicators,optimized,local:{currency:'DZD',period:'monthly',...indicators,remaining_income:calculated.remaining_income},warnings:['DERIVED_VALUES_CAN_BE_LINKABLE','NO_INSTALLMENT_ESTIMATE','NO_LENDING_DECISION']};
}
function localResult(plan,body,protectedDocuments,finance){
 if(plan.skill.id==='financial')return finance.local;
 if(plan.skill.id==='compliance')return {observations:body.checklist.map(field=>({field,mentionFound:checklist[field].test(plan.docs[0].text)})),limitations:'Field mentions only; no correctness verification or legal certification.'};
 if(plan.skill.id==='comparison'){
  const [a,b]=protectedDocuments.map(t=>new Set(t.split(/\r?\n/).map(s=>s.trim()).filter(Boolean)));
  return {only_in_A:[...a].filter(s=>!b.has(s)),only_in_B:[...b].filter(s=>!a.has(s)),limitations:'Exact line comparison only; semantic contradictions require reviewed AI analysis.'};
 }
 throw Error('LOCAL_TOOL_UNAVAILABLE');
}
module.exports={registry,plan,financial,localResult,binding,nexus,disclosure,trust,inspection};
