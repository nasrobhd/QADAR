/* Deterministic author-generated examples. No files from held-out splits are read. */
const fs=require('node:fs'),vm=require('node:vm'),crypto=require('node:crypto'),path=require('node:path')
const root=path.resolve(__dirname,'..')
const model=vm.runInNewContext(fs.readFileSync(path.join(root,'src/neural.js'),'utf8')+';SatrNeural')
let seed=296016
function rng(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
const pick=a=>a[Math.floor(rng()*a.length)]
const words={
  fr:{p:['Aléno','Siméla','Malio','Lunèle','Narien','Souline','Térine','Maélio'],last:['Fictel','Mavrette','Oul-Démo','Azruf','Lunacier','Velanel','Darèle'],o:['Atelier','Société','Groupe','Banque','Comptoir'],os:['Lunévia','Veloria','de Démonstration','Fictalie','Orvélie'],l:['Belvédère Démo','Val Fictif','Port Orvélie','Lunécité','Dar Mavor']},
  ar:{p:['نورين','ليمان','مرون','سيرون','يملان','رونيل','رُوينا'],last:['المثالي','التجريبي','بن افتراض','التمثيلي','نموذجان','ولد خيال'],o:['مؤسسة','شركة','بنك','مجموعة'],os:['أفق المثال','القمر الوهمي','شمس الخيال','النور التجريبي'],l:['مدينة الخيال','وادي المثال','حي الغيم','مرسى الافتراض']}
}
const templates={
  fr:['Mme {p} a signé avec {o}.','Le bénéficiaire {p} attend le transfert.','Dossier de {p}, client à {l}.','Le dossier préparé par {p} arrive demain.','{o} a mandaté {p} pour le retrait.','Au guichet, {p} demande un relevé.','Titulaire : {p}. Adresse de livraison : {l}.','{p} confirme le montant à verser.','Entreprise : {o}. Ville : {l}.','Customer {p} requests a transfer from {o}.','Account holder: {p}. Branch in {l}.','Merci de confirmer la date et le montant.','Le Service Client examine le dossier de crédit.','Le virement est en attente depuis lundi.','Le montant est de 6000 DZD sur 36 mois.','La Banque Centrale publie le rapport public.'],
  ar:['طلبت السيدة {p} مراجعة الحوالة.','أكد السيد {p} استلام الشيك.','تقدّم {p} بالملف في {l}.','اسم المستفيد: {p}، الفرع في {l}.','العميل {p} يطلب تمويل المشروع.','أرسل {o} رسالة إلى {p}.','شركة العميل هي {o} في {l}.','الاسم الكامل: {p}.','{p} يطلب نسخة من الكشف.','الجهة: {o}، المكان: {l}.','لم يصل الرد بعد، يرجى مراجعة التحويل.','قسم القروض يوافق على المبلغ المطلوب.','المدة ستة أشهر والمبلغ 4000 دج.','راجع الدفتر قبل إرسال الملف.'],
  mixed:['smit client {p}، المبلغ جاهز.','Le client {p} confirme تحويل المبلغ.','سجل العميل {p} chez {o}.','{o} confirme الطلب في {l}.','wach le virement rah prêt?','سمية المستفيد {p}، dossier reçu.']
}
const samples=[]
for(let n=0;n<450;n++){
  const lang=pick(['ar','fr','mixed']), lex=words[lang==='mixed'?pick(['ar','fr']):lang]
  const values={p:pick(lex.p)+' '+pick(lex.last),o:pick(lex.o)+' '+pick(lex.os),l:pick(lex.l)}
  let text='',last=0;const spans=[]
  const template=pick(templates[lang])
  for(const m of template.matchAll(/\{([pol])\}/g)){
    text+=template.slice(last,m.index);const a=text.length;text+=values[m[1]]
    spans.push({a,b:text.length,t:{p:'PERSON',o:'ORG',l:'LOCATION'}[m[1]]});last=m.index+m[0].length
  }
  text+=template.slice(last)
  const tokens=model.tokenize(text)
  for(let i=0;i<tokens.length;i++){
    const t=tokens[i],span=spans.find(s=>t.start>=s.a&&t.end<=s.b)
    const tag=span?(t.start===span.a?'B-':'I-')+span.t:'O'
    samples.push({x:model.features(tokens,i),y:model.labels.indexOf(tag)})
  }
}
const H=model.hidden,K=model.labels.length
const init=n=>Float64Array.from({length:n},()=>0.1*(rng()-.5))
const net={input:init(model.buckets*H),bias:new Float64Array(H),output:init(K*H),outputBias:new Float64Array(K)}
for(let epoch=0;epoch<15;epoch++){
  // Fisher-Yates with a reproducible PRNG, training batches consist of one token.
  for(let n=samples.length-1;n;n--){const j=Math.floor(rng()*(n+1));[samples[n],samples[j]]=[samples[j],samples[n]]}
  const rate=.035/(1+epoch*.1)
  for(const {x,y} of samples){
    const {h,scores}=model.forward(x,net);scores[y]-=1
    const delta=new Float64Array(H)
    for(let j=0;j<K;j++){
      net.outputBias[j]-=rate*scores[j]
      for(let k=0;k<H;k++){delta[k]+=net.output[j*H+k]*scores[j];net.output[j*H+k]-=rate*h[k]*scores[j]}
    }
    for(let k=0;k<H;k++){delta[k]*=rate*(1-h[k]*h[k]);net.bias[k]-=delta[k]}
    for(const f of x)for(let k=0;k<H;k++)net.input[f*H+k]-=delta[k]
  }
}
const arrays={}
for(const [name,values]of Object.entries(net)){
  const scale=values.reduce((max,v)=>Math.max(max,Math.abs(v)),0)/127||1
  arrays[name]={scale,data:Buffer.from(Int8Array.from(values,v=>Math.round(v/scale))).toString('base64')}
}
const bytes='const SatrNeuralWeights = '+JSON.stringify({version:model.version,arrays})+'\n'
fs.writeFileSync(path.join(root,'src/neural-weights.js'),bytes)
fs.writeFileSync(path.join(root,'models/neural-manifest.json'),JSON.stringify({version:model.version,architecture:'sparse context window / tanh MLP / BIO softmax',quantization:'int8 symmetric per tensor',buckets:model.buckets,hidden:H,labels:model.labels,generated_training_documents:450,training_tokens:samples.length,seed:296016,sha256:crypto.createHash('sha256').update(bytes).digest('hex')},null,2)+'\n')
