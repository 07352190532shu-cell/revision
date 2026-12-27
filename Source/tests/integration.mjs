import fs from 'node:fs'
import {DatabaseSync} from 'node:sqlite'
import vm from 'node:vm'
import assert from 'node:assert/strict'
import worker from '../dist/server/index.js'
const db=new DatabaseSync(':memory:')
db.exec(fs.readFileSync('drizzle/0000_study.sql','utf8'))
const DB={prepare(q){let s=db.prepare(q);return {bind(...args){return {first:()=>s.get(...args),all:()=>({results:s.all(...args)}),run:()=>({meta:s.run(...args)})}}}},batch:items=>items.map(s=>s.run())}
const request=(path,options={})=>worker.fetch(new Request('https://example.test'+path,{...options,headers:{...options.headers,'oai-authenticated-user-id':'A'}}),{DB})
let html=await (await request('/')).text()
const script=html.split('<script>')[1].split('</script>')[0].replace('boot();setInterval','const ready=boot();setInterval')
async function device(){
 let els={}
 const sandbox={crypto,console,TextEncoder,TextDecoder,fetch:request,innerWidth:1300,window:{},setTimeout:()=>{},clearTimeout:()=>{},setInterval:()=>{},document:{body:{dataset:{}},addEventListener(){},querySelectorAll(){return []},querySelector(s){return els[s]??={style:{},innerHTML:''}}}}
 const ctx=vm.createContext(sandbox),run=str=>vm.runInContext(str,ctx)
 run(script);await run('ready')
 for(let i=0;i<20&&run('writing');i++)await new Promise(r=>setImmediate(r))
 assert.equal(run('dirty'),false)
 return run
}
let first=await device()
let args=JSON.parse(fs.readFileSync('tests/example.study.json','utf8'))
let receipt=await request('/mcp',{method:'POST',body:JSON.stringify({jsonrpc:'2.0',id:1,method:'tools/call',params:{name:'save_study_material',arguments:args}})})
assert.equal((await receipt.json()).result.isError,false)
await first('poll()')
for(let i=0;i<20&&first('writing');i++)await new Promise(r=>setImmediate(r))
assert.equal(first('p.lectures[0].doubts.length'),1)
let second=await device()
assert.equal(second('getL(p.latest).name'),args.lecture)
assert.equal(second('under(getL(p.latest)).length'),2)
assert.equal((await (await request('/api/garden')).json()).inbox.length,0)
console.log('PASS note submission → browser import → saved revision → second browser model')
