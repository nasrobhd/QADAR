// Advanced is an additional scan mode. The historical detector remains independently runnable.
const SatrAdvanced = (() => {
  const extraTypes = {DATE:"Date",RIP:"Postal identity statement",IBAN:"International bank account",NIS:"Statistical identifier",
    RC:"Commercial register",ORG:"Organization",LOCATION:"Location",PASSPORT:"Passport",CUSTOMER_ID:"Customer ID",
    CONTRACT_ID:"Contract ID",CNAS:"Social insurance ID",CASNOS:"Self-employed insurance ID",SECRET:"Credential"};
  Object.assign(types,extraTypes);
  const entityTypes = Object.freeze(Object.keys(types));
  const numeric = new Set(["PHONE","ACCOUNT","CCP","RIB","RIP","NIN","NIF","NIS","CARD","NUMBER","LONG"]);
  function canonical(type, input) {
    // Keep text identity conservative. Accent folding and Alef folding are for recognition only.
    let value=input.normalize("NFC").replace(/[٠-٩۰-۹]/gu,c=>String(c.charCodeAt(0)%16))
      .replace(/[\u061c\u200b-\u200f\u202a-\u202e\u2066-\u2069\ufeff]/gu,"").trim();
    if(type==="SECRET" || type==="MANUAL") return value;
    if(type==="EMAIL") {const at=value.lastIndexOf("@");return value.slice(0,at)+value.slice(at).toLowerCase()}
    if(numeric.has(type)&&/^[+\d ()./-]+$/u.test(value)) {
      value=value.replace(/\D/gu,"");
      if(type==="PHONE")value=value.replace(/^(?:00)?2130?/u,"0");
      return value;
    }
    if(type==="PERSON")value=value.replace(/[\u0640\u064b-\u065f\u0670]/gu,"");
    if(type==="CCP") {
      const parts=value.match(/^(\d[\d .()/-]*?)(?:\s+(?:clé|cle|مفتاح)\s*(\d{1,3}))?$/iu);
      if(parts)return parts[1].replace(/\D/gu,"")+(parts[2]?"/"+parts[2]:"");
    }
    if(type==="IBAN") return value.toUpperCase().replace(/\s+/gu,"");
    return value.toLowerCase().replace(/\s+/gu," ");
  }
  function legacy(view) {
    return scan(view.text,"balanced").hits.flatMap(h=>{
      if(h.b<=h.a || !view.text.slice(h.a,h.b).trim())return [];
      const before=view.text.slice(Math.max(0,h.a-45),h.a);
      if(h.why==="Length heuristic" && /(?:référence publique|public reference|مرجع عام)\s*[:=]?\s*$/iu.test(before))return [];
      const standalone=h.why==="Length heuristic";
      return [{a:view.starts[h.a],b:view.ends[h.b-1],t:standalone?"LONG":h.t,
        why:standalone?"Unlabelled long number":h.why,confidence:h.why==="Local name model"?0.62:0.71,
        sources:["legacy_detector"],reason_codes:[standalone?"UNLABELLED_NUMBER":"BASELINE_MATCH"]}];
    });
  }
  function candidatePriority(h) {
    if(h.t==="SECRET")return 4;
    if(h.t==="MANUAL")return 3;
    if(h.sources.includes("dz_banking_field"))return 2;
    return 1;
  }
  function strongest(a,b) {
    return candidatePriority(b)-candidatePriority(a) || b.confidence-a.confidence || (b.b-b.a)-(a.b-a.a) || a.t.localeCompare(b.t);
  }
  function fuse(candidates) {
    // Mask the union of each overlapping cluster so a class conflict cannot expose a suffix.
    const sorted=candidates.sort((a,b)=>a.a-b.a || b.b-a.b || strongest(a,b));
    const clusters=[];
    for(const hit of sorted) {
      const prior=clusters.at(-1);
      if(!prior||prior.end<=hit.a)clusters.push({start:hit.a,end:hit.b,members:[hit]});
      else {prior.end=Math.max(prior.end,hit.b);prior.members.push(hit)}
    }
    return clusters.map(c=>{
      const winner=c.members.sort(strongest)[0];
      const conflict=c.members.some(h=>h.t!==winner.t);
      return {...winner,a:c.start,b:c.end,sources:[...new Set(c.members.flatMap(h=>h.sources))],
        reason_codes:[...new Set(c.members.flatMap(h=>h.reason_codes).concat(conflict?["TYPE_CONFLICT"]:[]))]};
    });
  }
  function checkRange(raw,a,b) {
    const boundary=i=>!(i>0 && /[\ud800-\udbff]/u.test(raw[i-1]) && /[\udc00-\udfff]/u.test(raw[i]||""));
    return Number.isInteger(a)&&Number.isInteger(b)&&a>=0&&b<=raw.length&&b>a&&boundary(a)&&boundary(b);
  }
  function modelHits(raw, predictions) {
    if(!Array.isArray(predictions)||predictions.length>12000)throw Error("Invalid local NER response");
    return predictions.map(p=>{
      if(!p||!entityTypes.includes(p.type)||!checkRange(raw,p.start,p.end)||!Number.isFinite(p.confidence)||p.confidence<0||p.confidence>1)throw Error("Invalid local NER span");
      return {a:p.start,b:p.end,t:p.type,confidence:p.confidence,why:"Local NER signal",sources:[p.source==="davlan_distilbert"?"davlan_distilbert":"local_neural_ner"],reason_codes:["MODEL_MATCH"]};
    });
  }
  function repeatNames(view, candidates) {
    const names=new Map();
    for(const h of candidates)if((h.t==="PERSON"||h.t==="ORG") && h.b-h.a>=3) {
      // Exact bounded phrase repeats only. No linking across sessions or surnames alone.
      const name=SatrUnicode.mapped(view.raw.slice(h.a,h.b)).text.trim();
      if(name.length>=3 && !names.has(name))names.set(name,h.t);
    }
    const result=[];
    for(const [name,type] of names) {
      const literal=name.replace(/[.*+?^$\x7b\x7d()|[\]\\]/gu,"\\$&").replace(/[ \t]+/gu,"[ \\t]+");
      const regex=new RegExp("(?<![\\p{L}\\p{N}_])"+literal+"(?![\\p{L}\\p{N}_])","giu");
      for(const m of view.text.matchAll(regex))result.push({a:view.starts[m.index],b:view.ends[m.index+m[0].length-1],t:type,
        confidence:0.65,why:"Repeated local mention",sources:["document_repeat"],reason_codes:["REPEATED_MENTION"]});
    }
    return result;
  }
  function advancedScan(raw,manual=[],kept=new Set(),neural) {
    if(typeof raw!=="string"||raw.length>12000)throw Error("Use up to 12,000 UTF-16 units");
    const view={...SatrUnicode.mapped(raw),raw};
    const predictions=neural??(typeof SatrNeural!=="undefined"?SatrNeural.predict(raw):[]);
    const fields=SatrBanking.collect(view);
    // Prefer a complete specific address label over the legacy short label,
    // which can otherwise absorb the trailing words of the field name.
    const historical=legacy(view).filter(h=>!(h.t==="ADDRESS" && fields.some(f=>f.t==="ADDRESS"&&f.a>=h.a&&f.b===h.b)));
    const candidates=[...fields,...historical,...modelHits(raw,predictions)];
    candidates.push(...repeatNames(view,candidates));
    for(const span of manual) {
      if(!checkRange(raw,span.a,span.b))throw Error("Invalid review span");
      candidates.push({a:span.a,b:span.b,t:"MANUAL",confidence:1,why:"Selected by reviewer",sources:["human_review"],reason_codes:["REVIEWER_MASK"]});
    }
    const hits=fuse(candidates).filter(h=>h.t==="SECRET"||!kept.has(h.a+":"+h.b));
    let out="",end=0;
    const table=new Map(),counts=new Map();
    for(const h of hits) {
      const value=raw.slice(h.a,h.b);
      const key=h.t+":"+canonical(h.t,value);
      if(!table.has(key)) {
        let n=counts.get(h.t)||0,token;
        do {token="["+h.t+"_"+(++n)+"]"} while(raw.includes(token));
        counts.set(h.t,n);table.set(key,token);
      }
      h.token=table.get(key);h.language=SatrUnicode.language(value);
      h.sensitivity=["SECRET","NIN","CARD","ACCOUNT","RIB","RIP","PASSPORT"].includes(h.t)?"critical":"high";
      out+=raw.slice(end,h.a)+h.token;end=h.b;
    }
    return {hits,unique:table.size,out:out+raw.slice(end),modelStatus:neural!==undefined?"provided":typeof SatrNeural!=="undefined"?"embedded":"unavailable",context:SatrContext.assess(raw,hits)};
  }
  function residual(text) {
    const result=advancedScan(text);
    return {requiresReview:result.hits.length>0,critical:result.hits.some(h=>h.sensitivity==="critical"),
      findings:result.hits.map(({a,b,t,sensitivity})=>({start:a,end:b,type:t,sensitivity})),risk:result.context.risk};
  }
  return Object.freeze({scan:advancedScan,assess:text=>advancedScan(text).context,residual,canonical,entityTypes});
})();
