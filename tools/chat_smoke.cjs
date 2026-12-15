'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');
const {ChatSession}=require('../gateway/chat-core.cjs');
const {loadEnv,discover,sdk}=require('../gateway/chat-server.cjs');
(async()=>{
 loadEnv();const status=await discover();if(!status.model){console.log('Discovery diagnostic: '+JSON.stringify(await sdk({operation:'models'})));throw Error(status.error);}
 let outgoing,wire;
 const chat=new ChatSession({model:status.model,provider:async(payload,signal)=>{
  outgoing=JSON.parse(JSON.stringify(payload));
  assert(!JSON.stringify(outgoing).includes('smoke.person@example.test'));
  assert(!JSON.stringify(outgoing).includes(process.env.GEMINI_API_KEY));
  const result=await sdk({operation:'generate',...payload},signal,{syntheticWireCheck:true});wire=result.wire;
  assert(wire);assert.deepEqual(wire.contents,payload.contents);
  assert(!JSON.stringify(wire).includes('smoke.person@example.test'));
  assert(!JSON.stringify(wire).includes(process.env.GEMINI_API_KEY));
  assert(!wire.tools?.length);assert.equal(wire.store,false);
  return result.text;
 }});
 const p=chat.prepare({text:'Synthetic test. Email: smoke.person@example.test. Reply in French with one sentence confirming that the email is protected. Keep its placeholder unchanged.',synthetic:true});
 const r=await chat.send({approved:true,id:p.id,digest:p.digest,revision:p.revision});
 assert(r.text.trim());assert(!r.text.includes('smoke.person@example.test'));
 fs.mkdirSync('test-results',{recursive:true});
 fs.writeFileSync('test-results/chat-smoke.json',JSON.stringify({model:status.model,passed:true,outgoing,wire,response:r.text,warnings:r.warnings},null,2));
 console.log('PASS real synthetic Gemini response and serialized HTTP body inspection; evidence: test-results/chat-smoke.json; model='+status.model);
})().catch(e=>{console.error(/^[A-Z_]+$/.test(e.message)?e.message:'SMOKE_FAILED');process.exitCode=1;});
