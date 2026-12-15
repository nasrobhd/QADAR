'use strict'
// Run against the local server using the same process environment credential.
async function main() {
  if(!process.env.SATR_API_KEY) throw Error('Set SATR_API_KEY.')
  const port=Number(process.env.SATR_PORT || 8787)
  if(!Number.isInteger(port)||port<1||port>65535) throw Error('Invalid port.')
  const res=await fetch('http://127.0.0.1:'+port+'/v1/protect',{
    method:'POST',redirect:'error',
    headers:{Authorization:'Bearer '+process.env.SATR_API_KEY,'Content-Type':'application/json'},
    body:JSON.stringify({text:'Email: support-demo@example.invalid\nMontant: 25000 DZD.',
      context:{pack:'CUSTOMER_SUPPORT',role:'analyst',destination:'local_review'}})
  })
  const result=await res.json()
  console.log('HTTP',res.status,result.status || result.error)
  if (!res.ok || result.status!=='REQUIRE_REVIEW' || !result.text || result.text.includes('support-demo@'))throw Error('Unexpected result')
}
module.exports={main}
if(require.main===module)main().catch(()=>{console.error('Local example failed. Check server, port and credential.');process.exitCode=1})
