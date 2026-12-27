import {DatabaseSync} from 'node:sqlite'
import fs from 'node:fs'
import assert from 'node:assert/strict'
import worker from '../dist/server/index.js'
const conn=new DatabaseSync(':memory:')
conn.exec(fs.readFileSync('drizzle/0000_study.sql','utf8'))
const DB={prepare(query){let s=conn.prepare(query);return {bind(...args){return {first:()=>s.get(...args),all:()=>({results:s.all(...args)}),run:()=>({meta:s.run(...args)})}}}},batch:items=>items.map(s=>s.run())}
function route(user,path,data,origin){
 let headers={'content-type':'application/json'};if(user)headers['oai-authenticated-user-id']=user
 if(origin)headers.origin=origin
 return worker.fetch(new Request('https://example.test'+path,{headers,method:data?'POST':'GET',body:JSON.stringify(data)}),{DB})
}
const call=async(...a)=>(await route(...a)).json()
const api='/api/garden'
let index=await route('a','/');assert((await index.text()).includes('const HOSTED=true'))
assert.equal((await route('',api)).status,401)
assert.equal((await route('a',api,{},'https://other.test')).status,403)
let rpc=(name,args,user='a')=>call(user,'/mcp',{jsonrpc:'2.0',id:1,method:'tools/call',params:{name,arguments:args}})
let list=await call('','/mcp',{jsonrpc:'2.0',id:0,method:'tools/list'});assert.equal(list.result.tools.length,2)
let op='save_study_material',args={course:'MII2',notes:'hello'}
assert((await rpc(op,args,'')).result.isError)
assert((await rpc(op,{})).result.isError)
assert((await rpc(op,{quiz:[{correct:7}]})).result.isError)
assert(!(await rpc(op,args)).result.isError);assert((await rpc(op,args)).result.content[0].text.includes('重复'))
let data=await call('a',api)
assert.equal(data.inbox.length,1)
assert.equal((await call('b',api)).inbox.length,0)
let payload={revision:0,db:{users:[{name:'test'}]},ack:[]}
assert.equal((await call('a',api,payload)).revision,1)
payload.ack=[data.inbox[0].id]
assert.equal((await route('a',api,payload)).status,409)
assert.equal((await call('a',api)).inbox.length,1)
payload.revision=1
assert.equal((await call('a',api,payload)).revision,2)
assert.equal((await call('a',api)).inbox.length,0)
assert.equal((await call('b',api)).db,null)
assert((await rpc(op,args)).result.content[0].text.includes('重复'))
console.log('PASS private routes, MCP, D1 sync, repeated packets, conflicts')
