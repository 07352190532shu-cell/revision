const onlineGarden=typeof HOSTED!=='undefined'&&HOSTED
let revision=0,writing=false,dirty=false,paused=false,checking=false,ack=new Set(),pending=0,lastSynced='',inboxFolder=null,folderStatus='',reading=false
function syncLabel(){
 if(!onlineGarden)return inboxFolder?(folderStatus||'收件夹已连接'):'仅此浏览器'
 return paused?'需要处理同步冲突':writing?'正在同步':dirty?'等待同步':lastSynced?'云端已同步':'正在连接'
}
function syncText(){all('.syncText').forEach(el=>el.textContent=syncLabel())}
function commit(){
 if(!onlineGarden)return deviceCommit()
 dirty=true;syncText();flush()
}
async function request(options={}){
 let r=await fetch('/api/garden',{cache:'no-store',...options})
 if(r.status===409){paused=true;throw Error('另一台设备已更新。请先导出本机备份，再刷新网页加载云端版本。')}
 if(!r.ok)throw Error(r.status===413?'档案过大，请导出备份并精简内容。':'无法连接云端，请检查网络或重新登录。')
 return r.json()
}
async function flush(){
 if(!onlineGarden||writing||!dirty||paused)return
 writing=true;syncText()
 try{
 while(dirty){
 dirty=false;let sent=[...ack].slice(0,10)
 let result=await request({method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({revision,db,ack:sent})})
 revision=result.revision;lastSynced=new Date().toLocaleTimeString();sent.forEach(k=>ack.delete(k));$('#error').hidden=true
 }
 }catch(e){dirty=true;warn(e.message+' 当前修改尚未同步。')}
 finally{writing=false;syncText()}
}
async function poll(force=false){
 if(!onlineGarden)return folderScan(force)
 if(paused||checking||writing||dlg.open||dirty||document.hidden){if(dirty)flush();return}
 checking=true
 let old=revision
 try{
 let snapshot=await request()
 if(dirty||writing||old!==revision||dlg.open)return
 if(snapshot.revision!==revision){
 paused=true;warn('云端记录已更新。请刷新网页查看，当前页面已暂停写入。');syncText();return
 }
 await collect(snapshot.inbox)
 if(!dirty&&!paused)$('#error').hidden=true
 if(force&&!snapshot.inbox.length)toast('已是最新内容。')
 }catch(e){warn(e.message)}finally{checking=false}
}
async function collect(items){
 pending=items.length
 if(!items.length||!p||active.id!==(db.recipient||db.users[0].id))return
 let count=0
 for(let item of items){
 if(addMaterial(p,item.data,item.id))count++
 if(onlineGarden)ack.add(item.id)
 }
 pending=0
 if(count||onlineGarden)await save()
 if(count){render();toast('收到 '+count+' 批学习内容，已归入课程。')}
}
function folderDB(mode,val){
 return new Promise((resolve,reject)=>{
 let req=indexedDB.open('study-garden-inbox',1)
 req.onupgradeneeded=()=>req.result.createObjectStore('links')
 req.onerror=()=>reject(req.error)
 req.onsuccess=()=>{let d=req.result,tx=d.transaction('links',mode==='get'?'readonly':'readwrite'),s=tx.objectStore('links'),key='folder:'+active.id
 let op=mode==='get'?s.get(key):mode==='set'?s.put(val,key):s.delete(key)
 tx.oncomplete=()=>{d.close();resolve(op.result)};tx.onabort=()=>reject(tx.error)}
 })
}
async function setupFolder(){
 inboxFolder=null;folderStatus=''
 if(onlineGarden||!p||!('showDirectoryPicker' in window)||active.id!==(db.recipient||db.users[0].id))return
 let who=active
 try{let handle=await folderDB('get');if(!handle||active!==who||!p)return
 inboxFolder=handle
 if(await handle.queryPermission({mode:'read'})!=='granted')folderStatus='需要重新授权'
 else await folderScan(false)
 if(page==='inbox'&&!dlg.open)render();syncText()
 }catch{}
}
async function connectFolder(){
 try{
 let handle=inboxFolder&&folderStatus==='需要重新授权'?inboxFolder:await window.showDirectoryPicker({id:'study-garden',mode:'read'})
 if(await handle.requestPermission({mode:'read'})!=='granted')throw Error()
 inboxFolder=handle;folderStatus=''
 try{await folderDB('set',handle)}catch{toast('仅在本次打开期间连接。')}
 await folderScan(true);render()
 }catch(e){if(e.name!=='AbortError')toast('无法连接。可选择学习包文件或直接粘贴。')}
}
async function packetFile(file){
 if(file.size>700000)throw Error('单个学习包不能超过 700 KB')
 let data=normalizeStudy(JSON.parse((await file.text()).replace(/^\uFEFF/,'')))
 let digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(JSON.stringify(data)))
 return {id:'file-'+b64(new Uint8Array(digest)),data}
}
async function folderScan(force=false){
 if(!inboxFolder||reading||!p||active.id!==(db.recipient||db.users[0].id)||dlg.open||document.hidden)return
 let folder=inboxFolder,who=active
 reading=true
 try{
 if(await folder.queryPermission({mode:'read'})!=='granted'){folderStatus='需要重新授权';return}
 let packets=[],bad=0
 for await(const [name,file] of folder.entries()){
 if(file.kind!=='file'||!name.toLowerCase().endsWith('.study.json'))continue
 try{let item=await packetFile(await file.getFile());if(!p.received.includes(item.id))packets.push(item)}catch{bad++}
 }
 if(folder!==inboxFolder||active!==who||!p||dlg.open)return
 folderStatus=bad?'有 '+bad+' 个格式错误的文件':''
 await collect(packets)
 if(force&&!packets.length)toast(folderStatus||'没有新学习包。')
 }catch{folderStatus='文件夹不可用'}finally{reading=false;syncText()}
}
function inbox(){
 let receiver=db.users.find(u=>u.id===(db.recipient||db.users[0].id)),mine=active===receiver
 return `<div class="split"><div class="stack"><section class="panel stack"><div class="between"><h2>学习收件箱</h2><span class="pill mint syncText">${syncLabel()}</span></div>
 <p>${onlineGarden?'已连接网站插件后，在对话里说「收录到学习花园」，再打开接收档案即可自动归类。':'连接一个专用文件夹。网页打开期间，每 15 秒检查一次新的 .study.json 学习包。文件只在本机读取。'}</p>
 <div class="tint"><b>接收档案 · ${esc(receiver.name)}</b><p class="muted">${mine?'只在此档案打开时接收，相同学习包只收一次。':'切换到这个档案后接收。'}${onlineGarden?'待接收内容暂存于站点，收录成功后清除原文。':'换浏览器或重启后可能需要重新授权。'}</p></div>
 ${mine?`<div class="row">${onlineGarden?'':'showDirectoryPicker' in window?btn('folder',folderStatus?'重新授权':inboxFolder?'更换收件夹':'连接收件夹','primary','plus'):'<small>此浏览器不支持文件夹连接。请在电脑上用 Edge 或 Chrome，或直接选择下方的学习包。</small>'}${onlineGarden||inboxFolder?btn('poll','立即检查','soft','reset'):''}${inboxFolder?btn('detach','断开连接','text'):''}</div>`:btn('enter:'+receiver.id,'切换到接收档案','soft')}
 ${mine&&inboxFolder?'<small>已选择 '+esc(inboxFolder.name)+'</small>':''}
 ${getL(p.latest)?btn('lesson:'+p.latest,'最近收录 · '+esc(getL(p.latest).name),'soft','book'):''}
 </section><section class="panel stack"><h2>快速补充</h2><div class="row"><label class="upload">选择学习包<input type="file" accept=".json,application/json" id="studyFile" hidden></label>${btn('paste','粘贴学习内容','soft')}${btn('sample','试收一份遗传力样例','text')}</div><small>这里接收新内容。旧版的个人备份请在「家庭账户」里恢复。</small></section></div>
 <section class="panel stack"><div style="width:60%;margin:auto">${pair(0)}</div><h2>下次问完，怎么收录？</h2><p>${onlineGarden?'例如「把刚才关于 DNA replication 的问题收录到 Genetics & Evolution，一张卡片加一道题」。':'告诉姐姐把答案整理成学习包，保存到你选的文件夹。新对话需要知道文件夹位置并且有权写入。'}</p>
 ${onlineGarden?'':btn('collectPrompt','查看收录指令','soft')}
 <small>没有确认周次和讲次时，内容会标为待确认，之后可在课程里编辑。</small></section></div>`
}
function collectPrompt(){
 modal('复制给下一次对话',area('可按需修改，填上你的文件夹完整路径','instruction','请把刚才的生物问题收录到 Study Garden，在【我的收件文件夹完整路径】中新建一个唯一命名的 .study.json 文件，UTF-8。按这个 JSON 结构填真实内容，英文术语附中文，正确选项编号从 0 开始，周次未知填 0，不确定的课程填待归类。\n'+JSON.stringify({semester:'Semester 2',course:'MII2',week:0,lecture:'学习收件箱',notes:'笔记',doubts:[{question:'我问的问题',answer:'答案'}],cards:[{front:'问题',back:'答案'}],quiz:[{question:'题干',options:['A','B','C','D'],correct:0,explanation:'解析'}]})).replace('rows="3"','rows="12"')+btn('copyPrompt','复制指令','primary full'))
}
async function syncAction(act){
 if(act==='sample'){
 let example={"semester":"Semester 1","course":"Genetics & Evolution","week":0,"lecture":"回顾 · Heritability（遗传力）","notes":"这是一份练习用的收件样例，按你以前问过的问题整理。周次留空，之后可以编辑。\n\nH² = Vɢ / Vₚ，h² = Vₐ / Vₚ。两者都描述特定环境中一个群体内的表型差异。","doubts":[{"question":"为什么 narrow-sense heritability（狭义遗传力）只看 additive effects（加性效应）？","answer":"在经典数量遗传模型中，加性遗传方差反映可由亲代等位基因的平均效应预测的差异。显性和上位效应取决于具体组合，这些组合可能在子代中重新排列。"}],"cards":[{"front":"Broad-sense heritability（广义遗传力）和 h² 的分子分别是什么？","back":"H² 用总遗传方差 Vɢ，h² 用加性遗传方差 Vₐ。两者分母都是表型方差 Vₚ。"}],"quiz":[{"question":"某群体 Vₚ = 100，Vɢ = 60，Vₐ = 35。狭义遗传力 h² 是多少？","options":["0.60","0.35","0.25","0.65"],"correct":1,"explanation":"h² = Vₐ / Vₚ = 35 / 100 = 0.35。0.60 是这道题里的广义遗传力。"}]}
 return confirmBox('将遗传力样例的笔记、问答、卡片和选择题归入第一学期 Genetics & Evolution，确定吗？',()=>{let l=addMaterial(p,example);save();currentLecture=l.id;go('book')})
 }
 if(act==='folder')return connectFolder()
 if(act==='detach'){inboxFolder=null;folderStatus='';try{await folderDB('delete')}catch{}return render()}
 if(act==='poll')return poll(true)
 if(act==='collectPrompt')return collectPrompt()
 if(act==='copyPrompt'){let field=dlg.querySelector('textarea');field.select();try{await navigator.clipboard.writeText(field.value);dlg.close();toast('已复制')}catch{field.focus();field.select()}}
}
document.addEventListener('change',async e=>{
 if(e.target.id!=='studyFile'||!e.target.files[0])return
 let file=e.target.files[0],who=active;e.target.value=''
 try{let item=await packetFile(file);if(active!==who||!p)return;let l=addMaterial(p,item.data,item.id);if(!l)return toast('已收过这份学习包。');await save();currentLecture=l.id;go('book');toast('已收录到本讲。')}
 catch{toast('请检查学习包格式，或使用「粘贴学习内容」查看错误。')}
})
async function boot(){
 if(!onlineGarden){init();setupFolder();return}
 try{
 let data=await request();revision=data.revision;db=data.db;lastSynced=new Date().toLocaleTimeString()
 init();await collect(data.inbox)
 }catch(e){warn('读取失败，请检查网络并刷新。未覆盖已有资料。');$('#app').innerHTML=btn('reload','重新加载','primary')}
}
window.addEventListener?.('beforeunload',e=>{if(onlineGarden&&(dirty||writing)){e.preventDefault();e.returnValue=true}})

