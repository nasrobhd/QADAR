// Regenerate from the approved string only. Never copy ZIP entries or source metadata.
const SatrExport=(()=>{
 const encoder=new TextEncoder(),xml=s=>s.replace(/[<>&"']/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;',"'":'&apos;'}[c]));
 function zip(files){
  const chunks=[],directory=[];let offset=0;
  const crc=bytes=>{let c=0xffffffff;for(const b of bytes){c^=b;for(let i=0;i<8;i++)c=(c>>>1)^((c&1)?0xedb88320:0)}return ~c>>>0};
  for(const [name,text]of files){
   const n=encoder.encode(name),data=encoder.encode(text),sum=crc(data),head=new Uint8Array(30+n.length),v=new DataView(head.buffer);
   v.setUint32(0,0x04034b50,true);v.setUint16(4,20,true);v.setUint16(10,0,true);v.setUint16(12,33,true);v.setUint32(14,sum,true);v.setUint32(18,data.length,true);v.setUint32(22,data.length,true);v.setUint16(26,n.length,true);head.set(n,30);
   const central=new Uint8Array(46+n.length),c=new DataView(central.buffer);c.setUint32(0,0x02014b50,true);c.setUint16(4,20,true);c.setUint16(6,20,true);c.setUint16(14,33,true);c.setUint32(16,sum,true);c.setUint32(20,data.length,true);c.setUint32(24,data.length,true);c.setUint16(28,n.length,true);c.setUint32(42,offset,true);central.set(n,46);
   chunks.push(head,data);directory.push(central);offset+=head.length+data.length;
  }
  const end=new Uint8Array(22),e=new DataView(end.buffer);e.setUint32(0,0x06054b50,true);e.setUint16(8,files.length,true);e.setUint16(10,files.length,true);e.setUint32(12,directory.reduce((n,a)=>n+a.length,0),true);e.setUint32(16,offset,true);
  return new Blob([...chunks,...directory,end],{type:'application/vnd.openxmlformats-officedocument.wordprocessingml.document'});
 }
 function create(text,format){
  if(typeof text!=='string'||!text.trim()||text.length>12000||!text.isWellFormed()||/[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffe\uffff]/u.test(text))throw Error('EXPORT_FAILED');
  if(format==='txt')return {name:'satr-protected.txt',content:new Blob([text],{type:'text/plain;charset=utf-8'})};
  if(format==='json')return {name:'satr-protected.json',content:new Blob([JSON.stringify({text},null,2)],{type:'application/json'})};
  if(format!=='docx')throw Error('EXPORT_FAILED');
  const paragraphs=text.split(/\r\n|\r|\n/).map(line=>'<w:p><w:pPr>'+(/^[^a-zA-Z]*[\u0600-\u06ff]/u.test(line)?'<w:bidi/>':'')+'</w:pPr><w:r>'+line.split('\t').map(s=>'<w:t xml:space="preserve">'+xml(s)+'</w:t>').join('<w:tab/>')+'</w:r></w:p>').join('');
  return {name:'satr-protected.docx',content:zip([
   ['[Content_Types].xml','<?xml version="1.0" encoding="UTF-8"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>'],
   ['_rels/.rels','<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>'],
   ['word/document.xml','<?xml version="1.0" encoding="UTF-8"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>'+paragraphs+'<w:sectPr/></w:body></w:document>']])};
 }
 return Object.freeze({create});
})();
