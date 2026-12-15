'use strict';
const assert=require('node:assert/strict');
const {ChatSession}=require('../gateway/chat-core.cjs');
const {createServer}=require('../gateway/chat-server.cjs');
const approve=p=>({approved:true,id:p.id,digest:p.digest,revision:p.revision});
let checks=0;const ok=(label)=>{checks++;console.log('PASS '+label);};
(async()=>{
 let sent=[];const session=new ChatSession({model:'synthetic-mock',provider:async p=>{sent.push(JSON.stringify(p));return 'Synthetic response.';}});
 for(const text of ['Summarize email: test.person@example.test. Amount: 120000 DZD; duration: 24 months.','لخص البريد الإلكتروني: test.person@example.test','Résume le dossier. البريد: test.person@example.test']){
  const p=session.prepare({text,synthetic:true});assert(!JSON.stringify(p.payload).includes('test.person@example.test'));await session.send(approve(p));
 }ok('English, Arabic, mixed prompts protect question values and multi-turn history');
 let p=session.prepare({text:'Email: repeat@example.test and repeat@example.test',synthetic:true});let text=p.payload.contents.at(-1).parts[0].text;const tokens=text.match(/\[QADR_[^\]]+\]/g);assert.equal(tokens.length,2);assert.equal(tokens[0],tokens[1]);await session.send(approve(p));
 p=session.prepare({text:'Repeat: repeat@example.test',synthetic:true});assert(p.payload.contents.at(-1).parts[0].text.includes(tokens[0]));ok('Consistent repeated and cross-turn pseudonyms');
 await assert.rejects(session.send({...approve(p),payload:'ORIGINAL'}),/PAYLOAD_MODIFICATION/);await assert.rejects(session.send(approve(p)),/APPROVAL_INVALID/);ok('Modified request rejected and approval consumed');
 p=session.prepare({text:'Synthetic request',synthetic:true});session.invalidate();await assert.rejects(session.send(approve(p)),/APPROVAL_INVALID/);
 let time=0;const exp=new ChatSession({model:'mock',now:()=>time,provider:async()=>''});p=exp.prepare({text:'Synthetic request',synthetic:true});time=300001;await assert.rejects(exp.send(approve(p)),/APPROVAL_INVALID/);ok('Edits and expiry revoke approval');
 assert.throws(()=>session.prepare({text:'Real data',synthetic:false}),/SYNTHETIC_ONLY/);
 const fail=new ChatSession({model:'mock',detector:{policy:{apply(){throw Error('DETECTOR_UNAVAILABLE');}}}});assert.throws(()=>fail.prepare({text:'Synthetic',synthetic:true}),/DETECTOR_UNAVAILABLE/);ok('Missing confirmation and failed detector block');
 const failure=new ChatSession({model:'mock',provider:async()=>{throw Error('PROVIDER_QUOTA');}});p=failure.prepare({text:'Synthetic',synthetic:true});await assert.rejects(failure.send(approve(p)),/PROVIDER_QUOTA/);await assert.rejects(failure.send(approve(p)),/APPROVAL_INVALID/);ok('Provider failure needs fresh review');
 const echo=new ChatSession({model:'mock',provider:async p=>p.contents.at(-1).parts[0].text});p=echo.prepare({text:'Email: restore@example.test',synthetic:true});const response=await echo.send(approve(p));assert(!response.text.includes('restore@example.test'));assert(echo.restore().includes('restore@example.test'));p=echo.prepare({text:'Continue',synthetic:true});assert(!JSON.stringify(p.payload).includes('restore@example.test'));echo.reset();assert.throws(()=>echo.restore(),/NO_RESPONSE/);assert.equal(echo.values.size,0);ok('Restoration stays local; reset isolates mapping and history');
 const rogue=new ChatSession({model:'mock',provider:async()=> 'Contact surprise@example.test [UNKNOWN_9]'});p=rogue.prepare({text:'Synthetic question',synthetic:true});const guarded=await rogue.send(approve(p));assert(!guarded.text.includes('surprise@example.test'));assert(guarded.warnings.includes('UNKNOWN_PLACEHOLDER'));assert.equal(rogue.history.length,1);assert.throws(()=>rogue.restore(),/UNKNOWN_PLACEHOLDER/);ok('Response entity guard and unknown token quarantine');
 const finance=new ChatSession({model:'mock',provider:async()=> 'Verified locally.'});const facts=Object.fromEntries([['income','120000'],['debt','30000'],['expenses','40000'],['proposed','10000']].map(([k,amount])=>[k,{amount,currency:'DZD',period:'monthly'}]));p=finance.prepare({text:'Synthetic financial document: 120000 DZD',synthetic:true,finance:{confirmed:true,facts}});assert.equal(p.financial.debt_ratio_pct,'25.00');assert(!JSON.stringify(p.payload).includes('120000'));ok('Confirmed Compute Don’t Disclose and Financial Integrity Guard');
 const amounts=new ChatSession({model:'mock'});p=amounts.prepare({text:'Montant: 120000 DZD. Durée: 24 mois.',synthetic:true});assert(JSON.stringify(p.payload).includes('120000'));assert(JSON.stringify(p.payload).includes('24 mois'));ok('General mode preserves required amounts and durations');
 let deliver;const cancel=new ChatSession({model:'mock',provider:()=>new Promise(r=>deliver=r)});p=cancel.prepare({text:'Synthetic',synthetic:true});const sending=cancel.send(approve(p));cancel.reset();deliver('late answer');await assert.rejects(sending,/CANCELLED/);assert.equal(cancel.history.length,0);ok('Reset during provider request discards late completion');
 const port=18791,origin=`http://127.0.0.1:${port}`,server=createServer({model:'mock',provider:async()=> 'Synthetic answer',port});await new Promise(r=>server.listen(port,'127.0.0.1',r));
 try{
  let r=await fetch(origin+'/api/status');assert.equal(r.status,401);
  r=await fetch(origin);const cookie=r.headers.get('set-cookie').split(';')[0];assert(r.headers.get('set-cookie').includes('HttpOnly'));assert(!await r.text().then(t=>t.includes('GEMINI_API_KEY=')));
  const headers={'Cookie':cookie,'Origin':origin,'Content-Type':'application/json','X-QADR-Request':'1'};
  r=await fetch(origin+'/api/prepare',{method:'POST',headers:{...headers,Origin:'https://evil.test'},body:'{}'});assert.equal(r.status,403);
  r=await fetch(origin+'/api/prepare',{method:'POST',headers,body:JSON.stringify({text:'Email: network@example.test',synthetic:true})});p=await r.json();assert.equal(r.status,200);assert(!JSON.stringify(p.payload).includes('network@example.test'));
  r=await fetch(origin+'/api/send',{method:'POST',headers,body:JSON.stringify(approve(p))});assert.equal(r.status,200);
  r=await fetch(origin+'/.env',{headers:{Cookie:cookie}});assert.notEqual(r.status,200);
  r=await fetch(origin+'/api/send',{method:'POST',headers,body:JSON.stringify(approve(p))});assert.equal(r.status,400);
  ok('HTTP authentication, origin enforcement, exact approval, replay denial and env isolation');
 }finally{server.closeAllConnections();await new Promise(r=>server.close(r));}
 console.log(`${checks} chat test groups passed; all data synthetic.`);
})().catch(()=>{console.error('CHAT_TEST_FAILED');process.exitCode=1;});
