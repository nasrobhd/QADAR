
{
 const T=SatrI18n.t;
 const note=$('form').querySelector('p');note.dataset.t='importNote';note.textContent=T('importNote');
 const file=$('file');file.accept='.txt,.json,.pdf,.docx';const drop=$('drop');drop.replaceChildren();const label=document.createElement('span');label.dataset.t='importChoose';label.textContent=T('importChoose');drop.append(label,document.createElement('br'),file);
 const format=document.createElement('select');format.id='exportFormat';format.setAttribute('aria-label',T('exportFormat'));
 for(const type of ['txt','json','docx'])format.add(new Option(type.toUpperCase(),type));
 $('save').before(format);format.onchange=()=>document.dispatchEvent(new Event('satr-export-format'));
 const exportNote=document.createElement('p');exportNote.dataset.t='exportNote';exportNote.textContent=T('exportNote');$('workspaceInspection').append(exportNote);
 const bulk=document.createElement('button');bulk.id='bulkMask';bulk.className='mini';bulk.dataset.t='bulkMask';bulk.textContent=T('bulkMask');$('restore').after(bulk);
 bulk.onclick=()=>{if(!kept.size)return;snapshot();kept.clear();render()};
 const task=document.createElement('select');task.id='utilityTask';task.setAttribute('aria-label',T('utilityTask'));$('report').before(task);
 const help=$('utility').querySelector('p');help.dataset.t='taskNote';help.textContent=T('taskNote');
 function options(){const selected=task.value;task.replaceChildren();for(const name of SatrUtility.tasks)task.add(new Option(T('task_'+name),name));task.value=selected||'banking'}
 function comparison(){
  bulk.disabled=!kept.size;format.setAttribute('aria-label',T('exportFormat'));task.setAttribute('aria-label',T('utilityTask'));
  const resultTask=SatrUtility.compare(raw,result?.out||'',task.value),container=$('compare');container.replaceChildren();container.style.display='block';
  const table=document.createElement('table'),head=table.createTHead().insertRow();
  for(const key of ['taskField','taskOriginal','taskProtected','status']){const cell=document.createElement('th');cell.scope='col';cell.textContent=T(key);head.append(cell)}
  const body=table.createTBody();for(const [key,value]of Object.entries(resultTask.before)){
   const row=body.insertRow();for(const v of [T(key),value??'—',resultTask.after[key]??'—',T(value===null?'taskAbsent':value===resultTask.after[key]?'taskPreserved':'taskChanged')])row.insertCell().textContent=v;
  }
  const scroll=document.createElement('div');scroll.className='scroll';scroll.append(table);container.append(scroll);
 }
 task.onchange=comparison;options();comparison();
 document.addEventListener('satr-document-rendered',comparison);
 document.addEventListener('satr-language',()=>{options();comparison()});
 for(const id of ['src','dest']){$(id).tabIndex=0;$(id).setAttribute('role','region');$(id).setAttribute('aria-label',id==='src'?'Original document':'Protected document')}
}
