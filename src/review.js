let kept=new Set(),historyStack=[],classifications=new Map()
const position=h=>h.a+':'+h.b
function snapshot(){
 historyStack.push({manual:manual.slice(),kept:new Set(kept),classifications:new Map(classifications)})
 if(historyStack.length>40)historyStack.shift()
}
function fields(text){
 const d=digits(text)
 const op=/virement|تحويل/i.test(d)?'Transfer':/retrait|سحب/i.test(d)?'Withdrawal':/dépôt|إيداع/i.test(d)?'Deposit':''
 const value=d.match(/(\d[\d ]*)\s*(?:DA\b|DZD\b|دج)/i)?.[1].replace(/ /g,'')
 return [op,value?value+' DZD':'']
}
function updateReview(counts){
 const original=fields(raw),after=fields(result.out)
 const states=original.map((v,i)=>!v?'No match':v===after[i]?'Preserved':'Changed')
 $('utility').hidden=!raw
 $('compare').replaceChildren()
 for(let i=0;i<2;i++){
  const block=document.createElement('div'),label=document.createElement('small'),line=document.createElement('strong'),status=document.createElement('span')
  label.textContent=['Operation','First DZD amount'][i]
  line.textContent=(original[i]||'—')+' → '+(after[i]||'—')
  status.textContent=states[i];status.className='pill '+(states[i]==='Preserved'?'':'warning')
  block.append(label,line,status);$('compare').append(block)
 }
 $('undo').disabled=!historyStack.length
 $('restore').disabled=!kept.size&&!manual.length&&!classifications.size
 $('notice').textContent=kept.size?kept.size+' detected span(s) left visible by reviewer. Check before sharing.':''
 $('notice').hidden=!kept.size
 const rows=Object.entries(counts).map(([category,occurrences])=>{
  const group=result.hits.filter(h=>h.t===category)
  return {category,occurrences,unique:new Set(group.map(h=>h.token)).size,protected:occurrences,
   methods:[...new Set(group.flatMap(h=>h.sources||[h.why==='Local name model'?'legacy_model':'pattern']))],
   review:category==='MANUAL'?'manual':'pending'}
 })
 $('typeReport').replaceChildren()
 const t=document.createElement('table'),head=t.insertRow()
 for(const label of ['Category / النوع','Occurrences','Unique','Protected','Method','Review']){
  const cell=document.createElement('th');cell.textContent=label;head.append(cell)
 }
 for(const r of rows){
  const tr=t.insertRow()
  for(const value of [types[r.category]||r.category,r.occurrences,r.unique,r.protected,r.methods.join(' + '),r.review])
   tr.insertCell().textContent=value
 }
 $('typeReport').append(t)
 $('report').onclick=()=>{
  const report={version:'SATR-C4-RC1',mode:$('mode').value,maskedByType:counts,
    distinctTokens:result.unique,keptByReviewer:kept.size,operation:states[0],amount:states[1],
    categories:rows,reviewedClassifications:Object.fromEntries([...classifications.values()].map(type=>[type,[...classifications.values()].filter(t=>t===type).length])),utility:SatrUtility.tasks.map(task=>{const c=SatrUtility.compare(raw,result.out,task);return {task,scored:c.total,preserved:c.protected_correct,reference:'original deterministic extraction; not model accuracy'}}),automaticAccuracy:'not measured for this document',mappingIncluded:false}
  download(JSON.stringify(report,null,2),'satr-review.json')
 }

}
function download(content,name){
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([content],{type:'application/octet-stream'}))
 a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
}
function resetReview(){manual=[];kept.clear();classifications.clear();historyStack=[]}
