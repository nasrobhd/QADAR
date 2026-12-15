// Dedicated disposable worker; no rendering, JavaScript actions, URLs or attachments.
onmessage=async({data})=>{
 let loading;
 try{
  const bytes=new Uint8Array(data);
  if(bytes.length>5000000||new TextDecoder().decode(bytes.slice(0,5))!=='%PDF-')throw Error('IMPORT_INVALID');
  loading=pdfjsLib.getDocument({data:bytes,verbosity:0,stopAtErrors:true,isEvalSupported:false,
   useSystemFonts:false,disableFontFace:true,useWorkerFetch:false,isOffscreenCanvasSupported:false,
   isImageDecoderSupported:false,enableXfa:false,disableAutoFetch:true,disableStream:true,disableRange:true,
   maxImageSize:0,fontExtraProperties:false});
  loading.onPassword=()=>{postMessage({error:'PDF_PASSWORD'});loading.destroy()};
  const doc=await loading.promise;
  if(doc.numPages>40)throw Error('PDF_PAGES');
  const pages=[];let length=0,items=0;
  for(let p=1;p<=doc.numPages;p++){
   const page=await doc.getPage(p),reader=page.streamTextContent({disableNormalization:false}).getReader();
   let line='',previousY=null,row=[];
   const flush=()=>{
    if(!row.length)return;
    const rtl=row.reduce((n,i)=>n+(i.str.match(/[\u0600-\u06ff\ufb50-\ufdff\ufe70-\ufeff]/g)||[]).length,0)>row.reduce((n,i)=>n+(i.str.match(/[a-zA-Z]/g)||[]).length,0);
    if(rtl)row.sort((a,b)=>b.transform[4]-a.transform[4]);
    let prev;for(const item of row){
     const gap=prev?(rtl?prev.transform[4]-(item.transform[4]+item.width):item.transform[4]-(prev.transform[4]+prev.width)):0;
     if(prev&&gap>Math.max(1,Math.abs(item.transform[0])*.15)&&!line.endsWith(' ')&&!item.str.startsWith(' '))line+=' ';
     line+=item.str.replace(/[\ufb50-\ufdff\ufe70-\ufeff]/g,c=>c.normalize('NFKC'));prev=item;
    }line+='\n';row=[];
   };
   while(true){
    const {value,done}=await reader.read();if(done)break;
    for(const item of value.items){
     if(typeof item.str!=='string')continue;
     if(++items>20000)throw Error('IMPORT_LIMIT');
     const y=item.transform?.[5];
     if(previousY!==null&&y!==undefined&&Math.abs(y-previousY)>2)flush();
     row.push(item);previousY=y;if(item.hasEOL)flush();
     length+=item.str.length+1;if(length>12000)throw Error('IMPORT_LIMIT');
    }
   }
   flush();
   // A blank or image-only page cannot be silently omitted from a protected document.
   if(!line.trim())throw Error('PDF_NO_TEXT');
   pages.push(line.trim());page.cleanup();
  }
  postMessage({text:pages.join('\n\n')});
 }catch(e){postMessage({error:['IMPORT_LIMIT','IMPORT_INVALID','PDF_PAGES','PDF_NO_TEXT'].includes(e.message)?e.message:e.name==='PasswordException'?'PDF_PASSWORD':'PDF_INVALID'})}
 finally{if(loading)await loading.destroy().catch(()=>{})}
};
