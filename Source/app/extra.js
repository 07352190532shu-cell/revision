const storeItems=[['🌷','郁金香',3],['🌼','雏菊',5],['🌻','向日葵',8],['🌹','玫瑰',10],['🦋','蓝蝴蝶',12],['🍄','小蘑菇',15],['🏡','林间小屋',25],['🌈','彩虹',30]]
function garden(){
 return `<section class="panel stack">${title('我的小花园',tag('余额 '+p.coins+' 金币','sun'))}
 <div class="garden">${p.show.map(i=>`<span class="orn" style="${['top:6%;right:14%','top:35%;left:18%','top:28%;right:10%','top:5%;left:12%'][i-4]}">${storeItems[i][0]}</span>`).join('')}${pair(mood)}<div class="plots">${p.plots.map((k,i)=>btn('plot:'+i,k===null?'＋':storeItems[k][0],'','','aria-label="花圃 '+(i+1)+' '+(k===null?'空地':storeItems[k][1])+'"')).join('')}</div></div>
 <small>点空地种花，点已种的花可以移除。完成一项计划或一节课得 5 金币，完成一轮专注得 10 金币。</small></section>
 <section class="panel stack"><h2>花种与装饰</h2><div class="shop">${storeItems.map(([s,n,c],i)=>btn('shop:'+i,`<span>${s}</span>${n}<small>${i<4?'种植 · '+c+' 金币':p.owned.includes(i)?p.show.includes(i)?'收起装饰':'摆放装饰':'解锁 · '+c+' 金币'}</small>`,p.show.includes(i)?'soft':'')).join('')}</div></section>`
}
function shop(i,pos){
 if(p.owned.includes(i)){p.show.includes(i)?p.show.splice(p.show.indexOf(i),1):p.show.push(i);save();render();return}
 let [s,n,c]=storeItems[i],slot=pos??p.plots.indexOf(null)
 if(i<4&&slot===-1){dlg.close();return toast('花圃满啦，先腾出一个位置。')}
 if(c>p.coins){dlg.close();return toast('还差 '+(c-p.coins)+' 金币，去完成学习任务吧！')}
 if(i<4)p.plots[slot]=i;else{p.show.push(i);p.owned.push(i)}
 p.coins-=c;celebrate(s+' '+n+' 已放入花园');save();dlg.close();render()
}
let weekOffset=0
function stats(){
 let start=offset(today,7*weekOffset-(date(today).getDay()+6)%7),days=Array.from({length:7},(_,i)=>offset(start,i)),values=days.map(timeFor),max=Math.max(...values,1),logs=p.log.filter(e=>days.includes(e.day)),count=t=>logs.filter(e=>e.type===t).length,attempts=count('答对')+count('答错')
 return `${metrics()}<section class="panel stack"><div class="between"><h2>每周专注时间</h2><div class="inline">${ib('week:-1','left','上一周')}<small>${start} — ${short(days[6])}</small>${btn('week:1','','icon','right','aria-label="下一周" '+(weekOffset===0?'disabled':''))}</div></div>
 <h1>${mins(values.reduce((a,b)=>a+b,0))}</h1>
 <div class="bars">${values.map((n,i)=>`<div><b>${n}</b><i style="height:${n/max*120}px;${days[i]===today?'background:var(--brand)':''}"></i><small>周${'一二三四五六日'[i]}</small></div>`).join('')}</div><small>单位为分钟，仅统计已完成的专注轮次。完成任务、课程、答题或复习也能打卡。</small></section>
 <div class="four">${[['学习天数',new Set(logs.map(e=>e.day)).size+' 天'],['完成专注',count('专注')+' 轮'],['记住卡片',count('记住')+' 张'],['答题正确率',attempts?Math.round(100*count('答对')/attempts)+'%':'暂无']].map(([s,v])=>`<section class="panel"><small>${s}</small><h2>${v}</h2></section>`).join('')}</div>`
}
function users(){
 return db.users.map(a=>`<div class="item"><span class="avatar">${esc([...a.name][0])}</span><div class="grow" style="text-align:left">${esc(a.name)}<small>${a.salt?'已设密码':'免密码'}</small></div>${a===active&&p?tag('使用中','mint'):btn('enter:'+a.id,'进入','soft',a.salt?'lock':'right')}</div>`).join('')
}
function importBtn(){return `<label class="upload">导入备份<input id="import" type="file" accept=".json,application/json" hidden></label>`}
function account(){return `<div class="split"><section class="panel">${title('家庭账户',addBtn('new','添加家人'))}${users()}<hr><div class="row">${btn('pass',active.salt?'更改密码':'设置密码','soft','lock')}${active.salt?btn('lock','锁定账户','','lock'):''}${btn('rename','改名','','edit')}</div><p class="muted" style="margin-top:14px">每个人有独立的课程、记录和花园。免密码账户可被这台设备上的其他人打开。设置密码后请及时锁定，忘记密码无法恢复。</p></section>
 <div class="stack"><section class="panel stack">${title('数据与备份')}<p>${onlineGarden?'数据仅在当前 ChatGPT 账户的私有网站内同步。多台设备请依次使用。':'换设备、移动网页文件或清理浏览数据前，请先导出。'}导入会新建账户。</p><div class="row">${btn('export','导出我的备份','primary')}${importBtn()}</div>${active.id!==(db.recipient||db.users[0].id)?btn('recipient','设为接收学习包的档案','soft','inbox'):''}<small>已设密码的账户需用原密码导入，免密码备份为明文。请妥善保存。</small></section>
 <section class="panel stack"><h2>个性设置</h2>${btn('theme','主题 · '+themes[p.theme],'soft','theme')}${btn('mood','双人贴纸','','heart')}${[...p.tasks,...p.lectures,...p.cards,...p.questions].some(x=>x.demo)?btn('clearDemo','清除示例内容','text danger'):''}</section></div></div>`}
function newAccount(){
 modal('添加家人',input('名字','name','','text','required')+input('密码（选填，至少 8 位）','pass','','password','minlength="8" autocomplete="new-password"')+input('确认密码','again','','password','autocomplete="new-password"')+'<small>新账户从空白开始。设置密码后无法找回，请记好密码。</small>',async d=>{
 if(db.users.some(u=>u.name===d.name))throw Error('这个名字已经用过啦。')
 if(d.pass!==d.again||d.pass&&d.pass.length<8)throw Error('请确认两次密码一致且不少于 8 位。')
 await lastWrite
 let salt=d.pass?b64(crypto.getRandomValues(new Uint8Array(16))):'',k=salt?await derive(d.pass,salt):null,data=fresh(d.name),a={name:d.name,id:id(),salt,...await seal(JSON.stringify(data),k)}
 db.users.push(a);enter(a,data,k)
 },'创建学习空间')
}
async function login(a){
 await lastWrite
 if(!a.salt)return enter(a,a.data)
 modal('进入 '+esc(a.name),input('密码','pass','','password','required autocomplete="current-password"'),async d=>{let k=await derive(d.pass,a.salt),data=await unlock(a,k);enter(a,data,k)},'进入')
}
function setPass(){
 modal('账户密码',(active.salt?input('原密码','old','','password'):'')+input('新密码','pass','','password','required minlength="8" autocomplete="new-password"')+input('重复新密码','again','','password','required autocomplete="new-password"')+'<small>请至少使用 8 个字符。仅用于当前档案，忘记后无法找回。</small>',async d=>{
 if(d.pass!==d.again||d.pass.length<8)throw Error('两次密码需一致且不少于 8 位。')
 await lastWrite;if(active.salt)await unlock(active,await derive(d.old,active.salt))
 let salt=b64(crypto.getRandomValues(new Uint8Array(16))),k=await derive(d.pass,salt)
 let sealed=await seal(JSON.stringify(p),k);Object.assign(active,sealed,{salt});delete active.data;key=k;await save();toast('密码已设置，离开时记得锁定。')
 })
}
async function backup(){
 await lastWrite;let data={format:'study-garden-v2',name:p.name,salt:active.salt||'',...await seal(JSON.stringify(p),key)}
 let el=document.createElement('a');el.href=URL.createObjectURL(new Blob([JSON.stringify(data)],{type:'application/json'}));el.download='StudyGarden-'+today+'.json';el.click();setTimeout(()=>URL.revokeObjectURL(el.href),30000)
}
function valid(x){
 const str=s=>typeof s==='string',day=s=>str(s)&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&dateKey(date(s))===s,num=Number.isSafeInteger
 const safeId=v=>str(v)&&/^\d+-\d+-\d+$/.test(v)
 if(x?.catalog&&(!Array.isArray(x.catalog)||!x.catalog.every(c=>safeId(c.id)&&str(c.sem)&&str(c.course))))return false
 if(x?.received&&(!Array.isArray(x.received)||!x.received.every(str)))return false
 if(x?.lectures?.some(l=>l.doubts&&(!Array.isArray(l.doubts)||!l.doubts.every(d=>safeId(d.id)&&str(d.question)&&str(d.answer)))))return false
 return x&&str(x.name)&&x.name.length>0&&[0,1,2,3].includes(x.theme)&&num(x.coins)&&x.coins>=0&&['tasks','lectures','questions','cards','plots','log','owned','show'].every(k=>Array.isArray(x[k]))&&
 [...x.tasks,...x.lectures,...x.questions,...x.cards].every(v=>str(v.name)&&str(v.id)&&/^\d+-\d+-\d+$/.test(v.id))&&x.tasks.every(t=>day(t.date)&&types.includes(t.type)&&(!t.done||day(t.done)))&&
 x.lectures.every(t=>str(t.sem)&&str(t.course)&&num(t.week))&&x.questions.every(t=>str(t.course)&&Array.isArray(t.answers)&&t.answers.length===4&&t.answers.every(str)&&[0,1,2,3].includes(t.correct))&&x.cards.every(t=>day(t.due)&&str(t.course)&&num(t.step)&&!!waits[t.step])&&
 x.plots.length===8&&x.plots.every(k=>[null,0,1,2,3].includes(k))&&[...x.owned,...x.show].every(k=>[4,5,6,7].includes(k))&&x.log.every(e=>day(e.day)&&num(e.m)&&e.m>=0&&e.m<=180&&str(e.type))&&num(x.timer.min)&&x.timer.min>0&&x.timer.min<=180&&(!x.timer.end||num(x.timer.end)&&Math.abs(x.timer.end)<8e15)&&(!x.timer.left||num(x.timer.left))
}
async function restore(file){
 if(!file)return
 try{
 if(file.size>5000000)throw Error()
 let a=JSON.parse(await file.text());if(a.format!=='study-garden-v2'||typeof a.name!=='string')throw Error()
 let name=a.name;while(db.users.some(u=>u.name===name))name+=' 副本'
 modal('导入学习记录',input('新档案名称','name',name)+(a.salt?input('原密码','pass','','password'):''),async d=>{
 if(db.users.some(u=>u.name===d.name))throw Error('请选择其他名称。')
 let k=a.salt?await derive(d.pass,a.salt):null,data=await unlock(a,k)
 if(!valid(data))throw Error('备份内容不完整。')
 schema(data);data.name=d.name;let account={name:d.name,id:id(),salt:a.salt||'',...await seal(JSON.stringify(data),k)}
 await lastWrite;db.users.push(account);enter(account,data,k)
 },'导入为新账户')
 }catch{toast('请选择 Study Garden 导出的 JSON 备份。')}
}
function moodDialog(){modal('你和姐姐的四种状态',`<div class="two">${['一起读书','趴着睡觉','开心庆祝','哭哭贴贴'].map((t,i)=>btn('mood:'+i,pair(i)+t,'theme '+(mood===i?'soft':''))).join('')}</div><p class="muted">选择一张放在首页。开始专注、暂停和完成学习时也会自动切换。</p>`)}
function themeDialog(){modal('选择你的主题',`<div class="two">${themes.map((t,i)=>btn('theme:'+i,'<span class="swatch" style="background:linear-gradient(120deg,'+['#ded5ff,#a58ce3','#ffdaea,#ed8fab','#ddf2db,#72b499','#ffe4a0,#d88b5d'][i]+')"></span>'+t,'theme '+(i===p.theme?'soft':''))).join('')}</div>`)}

