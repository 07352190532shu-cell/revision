const string={type:'string'},arrayOf=(properties)=>({type:'array',maxItems:40,items:{type:'object',properties,required:Object.keys(properties),additionalProperties:false}})
const tools=[
 {name:'save_study_material',description:'当用户明确说「收录」「加入学习花园」时，把当前学习内容整理后送入 Susan & Sis 的私人学习花园。仅提交用户指定的学习内容。保留生物术语英文与中文释义。单选题 correct 从 0 起。未确认的课程、周次和讲次留空，不猜测。可仅提交笔记或任意一个数组，至少有一项。相同内容重复请求会去重。',inputSchema:{type:'object',properties:{semester:string,course:string,week:{type:'integer',minimum:0,maximum:60},lecture:string,notes:string,doubts:arrayOf({question:string,answer:string}),cards:arrayOf({front:string,back:string}),quiz:arrayOf({question:string,options:{type:'array',items:string,minItems:4,maxItems:4},correct:{type:'integer',minimum:0,maximum:3},explanation:string})},additionalProperties:false}},
 {name:'study_delivery_status',description:'查看当前登录用户等待送入学习花园的批次数，不读取笔记内容。',inputSchema:{type:'object',properties:{},additionalProperties:false}}]
const json=(data,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'no-store'}})
async function rpc({method,params,id},db,owner){
 const reply=result=>json({jsonrpc:'2.0',id,result})
 const error=(code,message)=>json({jsonrpc:'2.0',id,error:{code,message}})
 const result=(text,isError=false)=>reply({content:[{type:'text',text}],isError})
 if(method==='server/discover')return reply({supportedVersions:['2026-07-28'],capabilities:{tools:{}}})
 if(method==='initialize')return reply({protocolVersion:params?.protocolVersion||'2026-07-28',serverInfo:{name:'Study Garden',version:'3.0.0'},capabilities:{tools:{}}})
 if(method==='tools/list')return reply({tools})
 if(method==='ping')return reply({})
 if(method?.startsWith('notifications/'))return new Response(null,{status:202})
 if(method!=='tools/call')return error(-32601,'Method not found')
 if(!owner)return result('请先登录学习花园。',true)
 if(params?.name==='study_delivery_status'){
 let row=await db.prepare('SELECT count(*) AS n FROM study_inbox WHERE owner=? AND packet IS NOT NULL').bind(owner).first()
 return result('待同步 '+row.n+' 批。')
 }
 if(params?.name!=='save_study_material')return result('未找到该操作。',true)
 let packet;try{packet=JSON.stringify(normalizeStudy(params.arguments||{}))}catch(e){return result(e.message,true)}
 const receipt=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(packet))),v=>v.toString(16).padStart(2,'0')).join('')
 const ins=await db.prepare('INSERT OR IGNORE INTO study_inbox(owner,receipt,submitted,packet) VALUES(?,?,?,?)').bind(owner,receipt,Date.now(),packet).run()
 return result(ins.meta.changes?'已送入私人学习收件箱。下次打开或解锁指定档案时将自动归类。':'这组内容已提交过，已跳过重复项。')
}
export default {async fetch(req,env){
 const url=new URL(req.url),path=url.pathname,user=req.headers.get('oai-authenticated-user-id'),db=env.DB
 if(req.method==='GET'&&path==='/')return new Response(PAGE,{headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'private,no-cache','Content-Security-Policy':"default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; object-src 'none'; base-uri 'none'; form-action 'self'"}})
 if(req.method==='GET'&&path==='/favicon.ico')return new Response(null,{status:204})
 if(req.method==='POST'&&req.headers.get('origin')&&req.headers.get('origin')!==url.origin)return json({error:'origin'},403)
 if(path==='/mcp'&&req.method==='POST')return rpc(await req.json(),db,user)
 if(!user)return json({error:'请重新登录'},401)
 if(path!=='/api/garden')return json({error:'not found'},404)
 if(req.method==='GET'){
 let state=await db.prepare('SELECT revision,payload FROM study_records WHERE owner=?').bind(user).first()
 let {results}=await db.prepare('SELECT receipt,packet FROM study_inbox WHERE owner=? AND packet IS NOT NULL ORDER BY submitted LIMIT 10').bind(user).all()
 return json({revision:state?.revision||0,db:state?JSON.parse(state.payload):null,inbox:results.map(r=>({id:r.receipt,data:JSON.parse(r.packet)}))})
 }
 if(req.method!=='POST'||!req.headers.get('content-type')?.startsWith('application/json'))return json({},405)
 const {revision,db:data,ack=[]}=await req.json(),body=JSON.stringify(data)
 if(!Number.isSafeInteger(revision)||revision<0||!Array.isArray(data?.users)||!data.users.length||!Array.isArray(ack)||ack.length>10)return json({error:'format'},400)
 if(new TextEncoder().encode(body).length>1900000)return json({error:'档案接近容量上限，请导出备份并精简内容。'},413)
 const statement=revision===0?db.prepare('INSERT OR IGNORE INTO study_records(owner,revision,payload) VALUES(?,1,?)').bind(user,body):db.prepare('UPDATE study_records SET revision=revision+1,payload=? WHERE owner=? AND revision=?').bind(body,user,revision)
 const written=await statement.run()
 if(!written.meta.changes)return json({error:'conflict'},409)
 if(ack.length)await db.batch(ack.map(x=>db.prepare('UPDATE study_inbox SET packet=NULL WHERE owner=? AND receipt=?').bind(user,x)))
 return json({revision:revision+1})
}}
