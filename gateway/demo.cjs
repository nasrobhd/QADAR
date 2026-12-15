'use strict'
const {createGateway}=require('./server.cjs')
const {main}=require('./example.cjs')
const server=createGateway({apiKey:process.env.SATR_API_KEY})
server.listen(0,'127.0.0.1',async()=>{
  process.env.SATR_PORT=String(server.address().port)
  try {await main()}
  catch {console.error('Local demo failed. Check policy configuration and model availability.');process.exitCode=1}
  finally {server.close()}
})
