'use strict';
const assert=require('node:assert/strict');
const {ChatSession,determineRoute,skillRegistry}=require('../gateway/chat-core.cjs');
const {nexus}=require('../gateway/skills-router.cjs');

let sent=0;
const session=new ChatSession({model:'synthetic-mock',provider:async()=>{sent++;return 'Synthetic protected explanation.';}});

(async()=>{
 assert.equal(Object.keys(skillRegistry).length,6);
 assert.equal(determineRoute({skill:'financial',purpose:'financing',purposeConfirmed:true,route:'HYBRID',finance:{}}).route,'HYBRID');
 assert.throws(()=>determineRoute({skill:'financial',purpose:'unknown',purposeConfirmed:true}),/PURPOSE_CONFIRMATION_REQUIRED/);
 assert.throws(()=>determineRoute({skill:'document',purpose:'document_summary',purposeConfirmed:true,route:'LOCAL'}),/UNSUPPORTED_ROUTE/);

 const facts=Object.fromEntries([['income','120000'],['debt','25000'],['expenses','45000']].map(([k,amount])=>[k,{amount,currency:'DZD',period:'monthly'}]));
 const calculated=nexus.compute({...facts,proposed:{amount:'0',currency:'DZD',period:'monthly'}});
 assert.equal(calculated.debt_ratio_pct,'20.83');
 assert.equal(calculated.remaining_income,'50000.00');

 const local=session.prepare({synthetic:true,text:'Synthetic financing worksheet',skill:'financial',purpose:'financing',purposeConfirmed:true,route:'LOCAL',finance:{confirmed:true,facts}});
 assert.equal(local.route,'LOCAL');
 assert.equal(local.externalRequests,0);
 assert.equal(local.local.debt_to_income_pct,'20.83');
 assert.equal(local.local.remaining_monthly_income,'50000.00');
 assert.equal(sent,0);

 const hybrid=session.prepare({synthetic:true,text:'Synthetic financing worksheet',skill:'financial',purpose:'financing',purposeConfirmed:true,route:'HYBRID',finance:{confirmed:true,facts:{...facts,proposed:{amount:'0',currency:'DZD',period:'monthly'}}}});
 assert.equal(hybrid.route,'HYBRID');
 assert(!JSON.stringify(hybrid.payload).includes('120000'));
 assert(!JSON.stringify(hybrid.payload).includes('25000'));
 assert(!JSON.stringify(hybrid.payload).includes('45000'));

 const first=hybrid.digest;
 await session.send({approved:true,id:hybrid.id,digest:first,revision:hybrid.revision});
 assert.equal(sent,1);
 const changed=await session.prepare({synthetic:true,text:'Synthetic financing worksheet',skill:'complaint',purpose:'complaint_draft',purposeConfirmed:true,route:'PROTECTED_AI'});
 await assert.rejects(session.send({approved:true,id:changed.id,digest:first,revision:changed.revision}),/APPROVAL_INVALID/);
 assert.throws(()=>session.prepare({synthetic:true,text:'Synthetic',skill:'document',purpose:'document_summary',purposeConfirmed:true,route:'BLOCKED'}),/ROUTE_BLOCKED/);

 console.log('PASS skills registry, router modes, synthetic financing and approval binding');
})().catch(e=>{console.error(e.stack||e);process.exitCode=1});
