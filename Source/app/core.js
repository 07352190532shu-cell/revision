'use strict'
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)],dlg=$('#dlg')
const esc=v=>String(v??'').replace(/[&<>"']/g,k=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[k]), id=()=>crypto.getRandomValues(new Uint32Array(3)).join('-')
const pad=n=>String(n).padStart(2,'0'), dateKey=(d=new Date())=>[d.getFullYear(),pad(d.getMonth()+1),pad(d.getDate())].join('-'),date=s=>new Date(s+'T12:00:00'),offset=(s,n)=>{let d=date(s);d.setDate(d.getDate()+n);return dateKey(d)},diff=(a,b)=>Math.round((date(a)-date(b))/86400000)
const weekDay='日一二三四五六',short=s=>s.slice(5).replace('-','/'), mins=n=>n<60?n+' 分钟':Math.floor(n/60)+' 小时 '+n%60+' 分钟'
const icons={inbox:'M3 14l3-9h12l3 9v6H3ZM3 14h6l1 3h4l1-3h6M12 2v9M9 8l3 3 3-3',
home:'M3 10 12 3l9 7v10H15v-7H9v7H3Z',book:'M12 6Q7 3 2 5v15q5-2 10 1 5-3 10-1V5q-5-2-10 1v15',
quiz:'M7 5H4v16h16V5h-3M8 3h8v4H8zM8 14l3 3 5-6',card:'M3 7l15-5 1 3M3 10h18v11H3zM7 14h6M7 17h3',
focus:'M9 2h6M12 6a8 8 0 1 1-.01 0M12 10v4l3 1M18 7l2-2',
calendar:'M3 5h18v16H3zM3 10h18M7 3v4M17 3v4M7 14h2M12 14h2M7 17h2',
garden:'M12 21v-7Q11 4 22 4q0 11-10 10M12 17Q2 18 2 8q10 0 10 9M5 21h14',
stats:'M4 20V11h3v9zM11 20V4h3v16zM18 20v-6h3v6z',user:'M12 3a4 4 0 1 0 .01 0M4 21v-1a8 6 0 0 1 16 0v1',
heart:'M12 21C9 18 2 13 2 8a5 5 0 0 1 10-1A5 5 0 0 1 22 8c0 5-7 10-10 13Z',
theme:'M12 2a10 10 0 1 0 0 20c6 0-3-7 4-7s7-8 1-11zM6 12h.5M9 7h.5M14 6h.5M18 10h.5',
plus:'M5 12h14M12 5v14',x:'M6 6l12 12M6 18 18 6',edit:'M4 16 17 3l4 4L8 20l-5 1zM14 6l4 4',play:'M7 4v16l13-8Z',pause:'M8 5v14M16 5v14',fire:'M12 22c-7 0-11-8-6-14l2 3q5-4 3-9 9 5 9 12a8 8 0 0 1-8 8ZM10 19q-1-3 2-5l2 4',right:'m9 5 7 7-7 7',left:'m15 5-7 7 7 7',reset:'M4 5v6h6M4 11a8 8 0 1 1 2 7',check:'m4 12 5 5L20 6',lock:'M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3'}
const ico=k=>`<svg aria-hidden="true" viewBox="0 0 24 24" class="ico"><path d="${icons[k]}"/></svg>`
const btn=(a,t,c='',i='',other='')=>`<button type="button" data-a="${esc(a)}" class="${c}" ${other}>${i?ico(i):''}${t}</button>`
const ib=(a,i,t,c='')=>btn(a,'','icon '+c,i,`aria-label="${esc(t)}" title="${esc(t)}"`)
const tag=(t,c='')=>`<span class="pill ${c}">${esc(t)}</span>`,title=(t,more='')=>`<div class="title"><h2>${t}</h2>${more}</div>`,empty=t=>`<div class="empty">${t}</div>`
const opts=(ls,sel)=>ls.map(([v,t])=>`<option value="${esc(v)}" ${String(v)===String(sel)?'selected':''}>${esc(t)}</option>`).join('')
const input=(label,name,val='',type='text',attr='required')=>`<label class="field">${label}<input type="${type}" name="${name}" value="${esc(val)}" maxlength="140" ${attr}></label>`
const area=(l,n,v='',required='required')=>`<label class="field">${l}<textarea rows="3" maxlength="1500" name="${n}" ${required}>${esc(v)}</textarea></label>`
const select=(l,n,ls,v)=>`<label class="field">${l}<select name="${n}">${opts(ls,v)}</select></label>`
const progress=(n,total)=>`<div class="track"><i style="width:${total?100*n/total:0}%"></i></div>`, pair=m=>`<div role="img" aria-label="蝴蝶帽的你和薄荷绿头发的姐姐一起${['读书','睡觉','庆祝','拥抱'][m]}" class="pair p${m}"></div>`
let submit,toastTimer
dlg.addEventListener?.('close',()=>{if(!dlg.open){dlg.innerHTML='';submit=null}})
function toast(t){let el=$('#toast');el.textContent=t;el.hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.hidden=true,3200)}
function modal(t,body,fn,ok='保存'){
 submit=fn
 dlg.innerHTML=title(t,ib('close','x','关闭')).replace('<h2>','<h2 id="dt">')+(fn?`<form id="form" class="stack">${body}<p id="validation" role="alert" class="danger" hidden></p><button type="submit" class="primary">${ok}</button></form>`:body)
 if(!dlg.open)dlg.showModal();dlg.scrollTop=0
}
dlg.onsubmit=async e=>{e.preventDefault();let data=Object.fromEntries([...new FormData(e.target)].map(([k,v])=>[k,['old','pass','again'].includes(k)?String(v):String(v).trim()])),handler=submit,el=$('#validation')
 try{if([...e.target.querySelectorAll('[required]')].some(x=>!x.value.trim()))throw Error('请填好每一项。')
 e.submitter.disabled=true;let r=await handler(data);if(r!==false){dlg.close();render()}}
 catch(err){el.hidden=false;el.textContent=err.message}finally{e.submitter.disabled=false}}
function confirmBox(text,fn){modal('确认操作','<p>'+esc(text)+'</p>',fn,'确认')}
const pages={home:'学习首页',book:'我的课程',inbox:'学习收件箱',quiz:'刷题练习',card:'记忆卡片',focus:'专注时钟',calendar:'学习日历',garden:'我的花园',stats:'学习统计',user:'家庭账户'}
const themes=['蓝莓蝴蝶','奶油粉','森林薄荷','像素蜜糖']
const seedQ=[
['DNA polymerase（DNA 聚合酶）把新的 nucleotide（核苷酸）加在哪一端？',['新链的 3′ 端','新链的 5′ 端','模板链的 3′ 端','两端都可以'],0,'新核苷酸接到新链游离的 3′-OH 上，所以新链沿 5′ → 3′ 方向延伸。'],
['Narrow-sense heritability（狭义遗传力）h² 的分子是哪一项？',['全部 genetic variance','Additive genetic variance','Environmental variance','Dominance variance'],1,'h² = Vₐ / Vₚ，只把加性遗传方差放在分子。广义遗传力 H² 才用总遗传方差。'],
['哪一种蛋白可以直接识别特定 DNA 序列，调节 transcription（转录）？',['Histone H4','DNA ligase','Sequence-specific transcription factor','Tubulin'],2,'序列特异性转录因子能识别特定 DNA 序列，例如 MyoD 与伙伴组成二聚体后识别 E-box。'],
['在没有其他因素干扰时，inbreeding（近交）对群体有什么直接影响？',['增加杂合子比例','必然改变等位基因频率','消除所有隐性等位基因','增加纯合子比例'],3,'亲缘较近的个体更有可能携带来自共同祖先的同一等位基因。'],
['Class I transposable elements（Ⅰ类转座元件）通常通过哪种中间体移动？',['RNA','蛋白质','脂质','多糖'],0,'先转录得到 RNA，再通过逆转录形成 DNA 拷贝。']]
const seedC=[['Allele（等位基因）是什么？','同一 locus（基因座）上的不同序列版本。例如，一个基因座上可能有 A 和 a 两种等位基因。'],['Epistasis（上位性）','一个基因座的基因型会影响另一个基因座对表型的作用。'],['Broad-sense heritability（广义遗传力）','H² = Vɢ / Vₚ。给定群体和环境中，表型方差中可归因于遗传差异的比例。'],['Cis-regulatory element（顺式调控元件）','影响同一 DNA 分子上基因表达的调控序列，例如 enhancer（增强子）。'],['Genetic drift（遗传漂变）','由于随机抽样，等位基因频率在世代间随机改变。小群体中的影响通常更明显。']]
let today=dateKey(),selected=today,page='home',mood=0,filter='',semester='',qFilter='',cFilter='',session=null,deck=null,flipped=false
function fresh(name,demo=false){
 let base={name,catalog:demo?initialCatalog():[],received:[],theme:2,coins:0,tasks:[],lectures:[],questions:[],cards:[],log:[],plots:Array(8).fill(null),owned:[],show:[],timer:{min:25},seed:0}
 if(demo){
 base.tasks=['MII2 · 读一页预习材料','复习 5 张 Genetics 卡片','完成一轮 25 分钟专注'].map((name,i)=>({name,id:id(),type:'计划',date:today,demo:true,auto:i}))
 base.questions=seedQ.map(([name,answers,correct,notes])=>({id:id(),name,answers,correct,notes,course:'Genetics & Evolution',demo:true}))
 base.cards=seedC.map(([name,notes])=>({id:id(),name,notes,course:'Genetics & Evolution',due:today,step:0,demo:true}))
 }
 return base
}
const KEY='study.garden.duo.2',readStore=()=>JSON.parse(localStorage.getItem(KEY)||'null')
let db,p,active,key=null,lastWrite=Promise.resolve(),conflict=false
const enc=new TextEncoder(),bin=s=>Uint8Array.from(atob(s),x=>x.charCodeAt(0)),b64=u=>{let s='';for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode(...u.subarray(i,i+8192));return btoa(s)}
async function derive(pass,salt){
 if(!crypto.subtle)throw Error('当前页面无法使用密码保护，请在系统浏览器用本地文件或 HTTPS 打开。')
 let raw=await crypto.subtle.importKey('raw',enc.encode(pass),'PBKDF2',false,['deriveKey'])
 return crypto.subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',salt:bin(salt),iterations:600000},raw,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])
}
async function seal(data,k){
 if(!k)return {data:JSON.parse(data)}
 let iv=crypto.getRandomValues(new Uint8Array(12)),cipher=await crypto.subtle.encrypt({name:'AES-GCM',iv},k,enc.encode(data))
 return {iv:b64(iv),cipher:b64(new Uint8Array(cipher))}
}
async function unlock(a,k){
 if(!a.salt)return a.data
 try{return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:bin(a.iv)},k,bin(a.cipher))))}
 catch{throw Error('密码不正确或备份文件已损坏。')}
}
function warn(t){$('#error').textContent=t;$('#error').hidden=false}
function deviceCommit(){
 try{if(conflict||readStore()?.rev!==db.rev){conflict=true;warn('其他页面已更改数据，请先导出备份再刷新本页。');return}
 db.rev=id();localStorage.setItem(KEY,JSON.stringify(db));$('#error').hidden=true}
 catch{warn('浏览器无法保存。请在关闭前导出个人备份。')}
}
function save(){
 let target=active,str=JSON.stringify(p),k=key
 if(!k){target.data=JSON.parse(str);commit();return Promise.resolve()}
 return lastWrite=lastWrite.then(async()=>{Object.assign(target,await seal(str,k));commit()}).catch(()=>warn('保存失败，请先导出备份。'))
}
function enter(a,data,k=null){
 active=a;p=data;schema(p);key=k;currentLecture=linked=query='';inboxFolder=null;db.current=a.id;page=p?'home':'user';session=deck=null;filter=semester=qFilter=cFilter='';selected=today;mood=0;weekOffset=0;commit();render();tick();setupFolder()
}
function init(){
 try{if(!onlineGarden)db=readStore()}catch{}
 if(!db){let a={name:'Susan',id:id(),data:fresh('Susan',true)};db={users:[a],current:a.id};commit()}
 active=db.users.find(a=>a.id===db.current)||db.users[0];p=active.data||null;schema(p);render();tick()
}
function earn(type,n=0,m=0,day=today,topic=''){p.coins+=n;p.log.push({day,type,n,m,topic})}
const events=(s=today)=>p.log.filter(e=>e.day===s),timeFor=s=>events(s).reduce((n,e)=>n+e.m,0)
function streak(){let days=new Set(p.log.map(e=>e.day)),s=days.has(today)?today:offset(today,-1),n=0;while(days.has(s)){n++;s=offset(s,-1)}return n}
function celebrate(msg){mood=2;toast(msg)}
function autoTask(i){let t=p.tasks.find(t=>t.demo&&t.auto===i&&!t.done);if(t){t.done=today;t.paid=true}}
const byDate=(a,b)=>a.date.localeCompare(b.date),nowTasks=()=>p.tasks.filter(t=>t.done===today||(!t.done&&t.date<=today)).sort(byDate)
const member=()=>p?esc(p.name):'',clockText=s=>pad(Math.floor(s/60))+':'+pad(s%60)

