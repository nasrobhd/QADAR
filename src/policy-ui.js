var policySnapshot=null
let taskApprovalUntil=0,taskApprovalTimer
function policyContext(){return {version:SatrPolicy.version,role:'analyst',purpose:$('purpose').value,destination:'local_txt'}}
let taskBlock=''
function taskPreview(){
 if(taskBlock)return {status:'BLOCK',reason:taskBlock}
 return SatrPolicy.protect(raw,policyContext())
}
function updatePolicyPreview(){
 taskApprovalUntil=0;clearTimeout(taskApprovalTimer)
 const p=taskPreview()
 policySnapshot={raw,purpose:$('purpose').value,text:p.text}
 $('policyReviewed').checked=false;$('policyExport').disabled=true
 $('policyPreview').textContent=p.status==='ALLOW'?p.text:'Export blocked: '+p.reason
 $('policyReason').textContent=p.status==='ALLOW'?'Only these task fields are included. Identity and all other prose are omitted. '+p.decisions.map(d=>d.field+': '+d.action).join(' · '):'Use explicit, unambiguous field labels. No export was created.'
 $('policyReviewed').disabled=p.status!=='ALLOW'
}
$('purpose').onchange=updatePolicyPreview
$('policyReviewed').onchange=()=>{taskApprovalUntil=$('policyReviewed').checked?Date.now()+300000:0;clearTimeout(taskApprovalTimer);$('policyExport').disabled=!$('policyReviewed').checked;if(taskApprovalUntil)taskApprovalTimer=setTimeout(updatePolicyPreview,300000)}
$('policyExport').onclick=()=>{
 const p=taskPreview()
 if(Date.now()>=taskApprovalUntil||!$('policyReviewed').checked||p.status!=='ALLOW'||policySnapshot?.raw!==raw||policySnapshot.purpose!==$('purpose').value||policySnapshot.text!==p.text){updatePolicyPreview();return}
 download(p.text,'satr-task-fields.txt');$('policyReviewed').checked=false;$('policyExport').disabled=true
}
updatePolicyPreview()

document.addEventListener('visibilitychange',()=>{if(document.hidden)updatePolicyPreview()})
