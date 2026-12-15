// Presentation only: original document, detector and approval state remain owned by their modules.
{
 Object.assign(SatrCopy.catalog,{
  'At least 14 characters':['Au moins 14 caractères','14 حرفًا على الأقل'],
  '64 hexadecimal characters':['64 caractères hexadécimaux','64 محرفًا بالنظام الست عشري']
 });
 SatrI18n.add({
  qadrWorkspace:['Document workspace','Espace documentaire','مساحة المستندات'],
  qadrIntro:['Add a document, review the protected version, then export.','Ajoutez un document, vérifiez la version protégée, puis exportez.','أضف مستندًا، راجع النسخة المحمية، ثم صدّرها.'],
  qadrWorkspaceNav:['Workspace','Documents','المستندات'],qadrLabNav:['Lab','Laboratoire','المختبر'],
  qadrSettingsNav:['Settings','Paramètres','الإعدادات'],qadrTrustNav:['Trust','Confiance','الثقة'],
  qadrLocal:['Processed on this device','Traité sur cet appareil','تتم المعالجة على هذا الجهاز'],
  qadrSession:['Session memory only','Mémoire de session uniquement','ذاكرة الجلسة فقط'],
  qadrReview:['Review before export','Vérifier avant l’export','المراجعة قبل التصدير'],
  qadrOriginalNote:['SOURCE DOCUMENT · REVIEW HIGHLIGHTS','DOCUMENT SOURCE · VÉRIFIER LES DÉTECTIONS','المستند الأصلي · راجع مواضع الكشف'],
  qadrProtectedNote:['MEASURED DISCLOSURE · REVIEW REQUIRED','DIVULGATION MESURÉE · VÉRIFICATION REQUISE','إفصاح بقدر الحاجة · المراجعة مطلوبة'],
  qadrTagline:['Knowledge in the right measure.','La juste mesure de l’information.','لكل حاجة قدرٌ من المعرفة.'],
  qadrFooter:['Local processing / Human review / Controlled disclosure','Traitement local / Révision humaine / Divulgation contrôlée','معالجة محلية / مراجعة بشرية / إفصاح مضبوط'],
  qadrHome:['About QADR ↗','Découvrir QADR ↗','عن قَدْر ↗'],
  qadrGuard:['Guard ↗','Guard ↗','الحماية ↗'],
  qadrMore:['More','Plus','المزيد'],qadrDetections:['Review detections and corrections','Détections et corrections','تفاصيل الكشف والتصحيح'],
  qadrAdvanced:['Advanced options','Options avancées','خيارات متقدمة'],
  qadrDetails:['Technical details','Détails techniques','التفاصيل التقنية'],
  qadrStrategies:['Compare protection strategies','Comparer les stratégies','مقارنة طرق الحماية'],
  qadrReviewTitle:['Review before sharing','Vérifier avant de partager','راجع قبل المشاركة'],
  qadrReviewHelp:['Check both versions and any findings below before approving this export.','Vérifiez les deux versions et les remarques ci-dessous avant d’autoriser l’export.','راجع النسختين والملاحظات أدناه قبل الموافقة على التصدير.'],
  qadrResultTitle:['Your result appears here','Votre résultat apparaîtra ici','ستظهر النتيجة هنا'],
  qadrResultHelp:['Enter the facts or load an example, then compute. You can review the result before exporting.','Saisissez les informations ou chargez un exemple, puis calculez. Vous pourrez vérifier le résultat avant l’export.','أدخل المعلومات أو اختر مثالًا، ثم اضغط احسب. يمكنك مراجعة النتيجة قبل تصديرها.']
 });
 const bind=(el,key)=>{el.dataset.t=key;el.textContent=SatrI18n.t(key);return el};
 const create=(tag,key,className)=>{const el=document.createElement(tag);if(className)el.className=className;if(key)bind(el,key);return el};
 for(const [id,key] of [['ws','qadrWorkspaceNav'],['ev','qadrLabNav'],['security','qadrSettingsNav'],['trustTab','qadrTrustNav']])bind($(id),key);
 const intro=$('workspace').querySelector('.intro');
 bind(intro.querySelector('h1'),'qadrWorkspace');bind(intro.querySelector('p'),'qadrIntro');
 // Keep the explicit export review close to the document it authorizes.
 $('workspace').querySelector('.grid').after($('workspaceInspection'));
 const about=document.querySelector('nav a[href="nexus-pitch.html"]');about.href='welcome.html';bind(about,'qadrHome');
 const syncHome=()=>{about.href='welcome.html?lang='+SatrI18n.language};document.addEventListener('satr-language',syncHome);
 const guard=document.querySelector('nav a[href="#integrations"]');bind(guard,'qadrGuard');
 const footer=create('div',null,'qadr-footer');const wordmark=create('strong');wordmark.textContent='QADR. / قَدْر';footer.append(wordmark,create('span','qadrLocal'));document.querySelector('main').append(footer);
 // Fold supplementary controls without rebuilding their nodes or losing event handlers.
 function fold(nodes,key,id){
  const items=nodes.filter(Boolean);if(!items.length)return;
  const detail=create('details',null,'qadr-disclosure');if(id)detail.id=id;
  detail.append(create('summary',key));items[0].before(detail);items.forEach(el=>detail.append(el));return detail;
 }
 const detections=fold([$('legend').closest('article')],'qadrDetections','qadrDetections');
 const advanced=fold([$('bankingGateway'),$('utility'),$('purpose').closest('article'),$('integrations')],'qadrAdvanced','qadrAdvanced');
 // Findings and export blockers must remain visible even while optional controls are folded.
 const review=$('workspaceInspection');bind(review.querySelector('h2'),'qadrReviewTitle');bind(review.querySelector('p'),'qadrReviewHelp');
 review.querySelector('.consent').before($('notice'),$('localExportStatus'));
 $('src').addEventListener('click',event=>{if(event.target.closest('mark'))detections.open=true},true);
 guard.onclick=()=>{$('ws').click();advanced.open=true;requestAnimationFrame(()=>$('integrations').scrollIntoView({block:'start'}))};
 fold([$('nxCandidates').closest('article')],'qadrStrategies','qadrStrategies');
 const emptyResult=create('article',null,'panel qadr-empty-result');emptyResult.append(create('h2','qadrResultTitle'),create('p','qadrResultHelp'));$('nxDecision').closest('.product-grid>div').prepend(emptyResult);
 fold([$('passportView')],'qadrDetails');fold([$('mosaicView')],'qadrDetails');
 fold([$('complianceRows').closest('article'),$('runtimeSettings')],'qadrAdvanced','qadrTrustAdvanced');
 const vaultPanels=[...$('vault').children].filter(el=>el.matches('article.panel'));
 fold(vaultPanels,'qadrDetails','qadrSecurityDetails');
 // Three main destinations; infrequent pages remain one click away.
 const nav=document.querySelector('nav'),more=create('details',null,'qadr-more'),moreLabel=create('summary','qadrMore'),menu=create('div',null,'qadr-more-items');
 more.id='qadrMore';more.append(moreLabel,menu);$('language').closest('label').before(more);menu.append($('ev'),$('security'),guard,about);
 nav.addEventListener('click',event=>{if(event.target.closest('button,a'))more.open=false});
 document.addEventListener('click',event=>{if(!more.contains(event.target))more.open=false});
 document.addEventListener('keydown',event=>{if(event.key==='Escape'&&more.open){more.open=false;moreLabel.focus()}});
 const tabs={workspace:'ws',nexus:'nxTab',trust:'trustTab',lab:'ev',settings:'security'};
 const section=new URLSearchParams(location.search).get('view');if(tabs[section])$(tabs[section]).click();
 const lang=new URLSearchParams(location.search).get('lang');if(['en','fr','ar'].includes(lang)){$('language').value=lang;SatrI18n.set(lang)}else SatrI18n.apply();syncHome();
 if(location.hash==='#integrations'){advanced.open=true;requestAnimationFrame(()=>$('integrations').scrollIntoView({block:'start'}))}
}
