// Presentation preferences only. No document or conversation content is persisted.
{
 Object.assign(SatrCopy.catalog,{'Ask your question…':['Posez votre question…','اكتب سؤالك هنا…'],'Appearance':['Apparence','المظهر']});
 const root=document.documentElement,system=matchMedia('(prefers-color-scheme: dark)');
 let preference='system';
 try{const saved=localStorage.getItem('qadr-appearance');if(['light','dark','system'].includes(saved))preference=saved;}catch{}
 const control=document.createElement('label');control.className='appearance-control';
 const caption=document.createElement('span'),select=document.createElement('select');select.id='appearance';
 for(const value of ['system','light','dark']){const option=document.createElement('option');option.value=value;select.append(option);}
 control.append(caption,select);document.querySelector('nav').append(control);select.value=preference;
 function apply(){root.dataset.theme=preference==='system'?(system.matches?'dark':'light'):preference;}
 select.onchange=()=>{preference=select.value;try{localStorage.setItem('qadr-appearance',preference);}catch{}apply();};
 system.addEventListener('change',apply);apply();
 const workspace=$('chatWorkspace');
 workspace.querySelector('.intro h1').id='chatHeading';workspace.querySelector('.intro p').id='chatSubtitle';
 const composer=document.createElement('div');composer.className='chat-composer';
 const promptLabel=workspace.querySelector('label[for="chatPrompt"]');promptLabel.before(composer);
 composer.append(promptLabel,$('chatPrompt'),workspace.querySelector('label[for="chatFile"]'),$('chatFile'));
 const options=document.createElement('details');options.id='chatOptions';options.className='chat-options';
 const summary=document.createElement('summary');summary.id='chatOptionsLabel';options.append(summary,$('chatFinance'),$('chatNexus'));$('chatOriginal').after(options);
 const toolbar=workspace.querySelector('.group');toolbar.classList.add('chat-toolbar');
 $('chatRuntime').classList.add('runtime-note');options.append($('chatRuntime'));
 const copy={
  en:['Appearance','System','Light','Dark','Your workspace','Ask a question or work with a document. Review what you share before sending.','Additional tools','Protect & review','Approve & send','Ask your question…','Synthetic data only. Review carefully: detection may miss sensitive information.'],
  fr:['Apparence','Système','Clair','Sombre','Votre espace de travail','Posez une question ou ajoutez un document. Vérifiez les informations avant de les partager.','Outils complémentaires','Protéger et vérifier','Approuver et envoyer','Posez votre question…','Données synthétiques uniquement. Vérifiez attentivement : la détection peut manquer des informations sensibles.'],
  ar:['المظهر','تلقائي','فاتح','داكن','مساحة عملك','اكتب سؤالك أو أرفق مستندًا، وراجع ما تشاركه قبل الإرسال.','أدوات إضافية','حماية ومراجعة','موافقة وإرسال','اكتب سؤالك هنا…','بيانات اصطناعية فقط. راجع النص بعناية؛ قد لا يُكتشف بعض المعلومات الحساسة.']
 };
 function translate(){const c=copy[SatrI18n.language]||copy.en;caption.textContent=c[0];select.setAttribute('aria-label',c[0]);[...select.options].forEach((o,i)=>o.textContent=c[i+1]);$('chatHeading').textContent=c[4];$('chatSubtitle').textContent=c[5];summary.textContent=c[6];$('chatPrepare').textContent=c[7];$('chatSend').textContent=c[8];$('chatPrompt').placeholder=c[9];workspace.querySelector('[data-chat="warning"]').textContent=c[10];document.title='QADR · '+c[4];}
 document.addEventListener('satr-language',translate);translate();
}
