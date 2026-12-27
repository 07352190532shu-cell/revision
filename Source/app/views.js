const logo=`<span class="brand"><svg class="logo" viewBox="0 0 42 42"><path fill="var(--brand)" d="M20 21C17-2-7 1 5 21Q10 26 18 26C-4 30 12 48 21 28 31 48 46 30 24 26Q34 26 37 20C47 2 25-2 22 21Z"/><path d="M20 21Q21 11 15 8M22 21Q21 11 27 8" stroke="var(--deep)" stroke-width="2" fill="none"/><path d="m10 10 1 5 4 1-4 1-1 5-1-5-4-1 4-1zM31 22l1 3 3 1-3 1-1 3-1-3-3-1 3-1z" fill="white"/></svg>Study Garden</span>`
const artLand=`<svg class="land" viewBox="0 0 1000 190" aria-hidden="true"><path d="M190 190Q470 169 600 108T1000 107V190" fill="white" opacity=".3"/><path d="M370 190Q600 98 783 149T1000 73V190" fill="var(--land)" opacity=".46"/><path d="M420 190Q600 124 750 164T1000 143V190" fill="white" opacity=".35"/><g fill="#fff" font-size="34"><text x="522" y="162">✿</text><text x="940" y="135">✿</text></g><g fill="#ffce68" font-size="30"><text x="945" y="169">✦</text><text x="485" y="177">✦</text></g></svg>`
function render(){
 document.body.dataset.t=p?.theme||0
 if(!p){$('#app').innerHTML=`<div class="panel lock stack">${logo}${pair(1)}<h2>选择你的学习空间</h2>${users()}${btn('new','添加家人','soft','plus')}${importBtn()}</div>`;return}
 let dateText=`${date(today).getMonth()+1} 月 ${date(today).getDate()} 日 · 星期${weekDay[date(today).getDay()]}`
 const views={home,inbox,book,quiz,card,focus:focusView,garden,stats,user:account,calendar}
 $('#app').innerHTML=`<aside class="side">${logo}<nav aria-label="主导航">${Object.keys(pages).map((k,i)=>(i===0||i===5?'<span class="code">'+(i?'生活空间':'学习空间')+'</span>':'')+btn('go:'+k,pages[k],'nav '+(k===page?'active':''),k)).join('')}</nav><div class="foot stack smallgap">${btn('theme','切换主题','nav','theme')}${btn('go:user',`<span class="avatar">${esc([...p.name][0])}</span><span class="grow"><b class="ell">${member()}</b><small>我的档案</small></span>${ico('right')}`,'profile')}</div></aside>
 <main><div class="wrap"><header class="top"><div><div class="mobile">${logo}</div><h2 class="desktop">${pages[page]}</h2><span class="muted">${dateText}</span></div>
 <div class="tools">${page!=='focus'&&p.timer.end?btn('go:focus','<span class="clockMini"></span>','soft'):''}${btn('go:garden','<i>✦</i>'+p.coins,'coin','','aria-label="花园金币 '+p.coins+'"')}${ib('go:inbox','inbox','学习收件箱')}${ib('theme','theme','选择主题')}${ib('go:user','user','切换家人')}</div></header>
 <div class="stack">${(page==="card"||page==="quiz")?linkedBar():""}${views[page]()}</div><footer>Study Garden　✿　<span class="syncText">${syncLabel()}</span>　${btn('export','导出备份','text')}</footer></div></main>`
 let n=$('.nav.active');if(n&&innerWidth<=885)n.parentNode.scrollLeft=n.offsetLeft+n.clientWidth/2-innerWidth/2
 updateClock()
}
function go(k){page=k;render();scrollTo(0,0)}
function metric(icon,label,value,unit,c,target){return btn('go:'+target,`<span class="tile ${c}">${ico(icon)}</span><span><small>${label}</small><strong>${value}</strong><span class="unit">${unit}</span></span>`,'panel metric')}
function metrics(){let ts=nowTasks();return `<div class="metrics">${metric('focus','今日专注',timeFor(today),'分钟','soft','focus')}${metric('check','今日任务',ts.filter(t=>t.done).length+' / '+ts.length,'项','mint','calendar')}${metric('fire','连续打卡',streak(),'天','sun','stats')}</div>`}
function home(){
 let h=new Date().getHours(),hello=h<5?'夜深啦':h<12?'早上好':h<18?'下午好':'晚上好',ts=nowTasks(),due=p.cards.filter(c=>c.due<=today).length,miss=p.questions.filter(q=>q.wrong).length
 let speech=[p.timer.end?'我们正在专注，慢慢来，一次只看一页。':h<5?'已经很晚啦，先睡一觉也很好。':ts.length&&ts.every(x=>x.done)?'今日任务全部完成，给自己放个小假吧！':['挑一件小事开始吧，姐姐陪你一起学。','先打开一页笔记，看看今天会发现什么。','读完一小节，就试着用自己的话讲给我听。'][date(today).getDate()%3],'先闭眼歇一会儿，醒了我们再继续。','又完成一点啦！快看，小花园在等你。','累了可以停下来，今天已经很努力啦。']
 return `<section class="hero">${artLand}<span class="deco">✦</span><span class="deco deco2">✧</span><div class="copy"><div class="code">SUSAN &amp; SIS　✿　STUDY GARDEN</div><h1>${hello}，${member()}！</h1><p>${speech[mood]}</p><div class="row">${btn('homeStart',p.timer.end?'查看专注':p.timer.left?'继续专注':'开始专注','primary','play')}${btn('comfort','我学不下去了','','heart')}</div></div>${btn('mood',pair(mood),'art','','title="点击切换双人贴纸" aria-label="切换双人贴纸"')}</section>
 ${getL(p.latest)?btn('lesson:'+p.latest,'最近收录 · '+esc(getL(p.latest).name),'soft full','book'):''}${metrics()}<div class="split"><div class="stack"><section class="panel">${title('今日计划',btn('task','添加任务','soft','plus'))}${progress(ts.filter(t=>t.done).length,ts.length)}${tasks(ts)}</section>
 <section class="panel">${title('近期考试与截止日期',btn('go:calendar','打开日历','text'))}${upcoming()}</section>${coursePreview()}</div>
 <div class="stack">${timerPanel(false)}<section class="panel stack smallgap"><h2>复习小站</h2>${btn('go:card','今日到期 · '+due+' 张卡片','soft','card')}${btn('go:quiz','错题本 · '+miss+' 道待复习','','quiz')}</section></div></div>`
}
function coursePreview(){
 schema(p);let list=courses(p.catalog)
 if(!list.length)return ''
 return '<section class="panel stack">'+title('课程进度',btn('go:book','全部课程','text'))+list.slice(0,4).map(c=>{
  let a=p.lectures.filter(l=>l.course===c),n=a.filter(l=>l.done).length
  return '<div class="stack smallgap"><div class="between"><b>'+esc(c)+'</b><small>'+n+' / '+a.length+' 节</small></div>'+progress(n,a.length)+'</div>'
 }).join('')+'</section>'
}
function taskLine(t){
 let d=diff(t.date,today),info=t.done?'已完成':d<0?'逾期 '+(-d)+' 天':d===0?'今天':d===1?'明天':d+' 天后'
 return `<div class="item"><input id="task${t.id}" type="checkbox" data-task="${t.id}" ${t.done?'checked':''}><label for="task${t.id}" class="grow"><span class="${t.done?'done':''}">${esc(t.name)}</span><small>${t.demo?'示例 · ':''}${t.type} · ${short(t.date)} · ${info}</small></label>${t.demo&&t.auto>0&&!t.done?btn(t.auto===1?'go:card':'go:focus','去学习','text'):''}${ib('task:'+t.id,'edit','编辑任务')}${ib('remove:tasks:'+t.id,'x','移除任务')}</div>`
}
const tasks=ls=>ls.map(taskLine).join('')||empty('没有待办事项，给今天留点空白吧。')
function upcoming(){return p.tasks.filter(t=>!t.done&&t.type!=='计划').sort(byDate).slice(0,5).map(t=>{let d=diff(t.date,today);return `<div class="item">${tag(t.type,t.type==='考试'?'pink':'sun')}<div class="grow">${esc(t.name)}<small>${t.date}</small></div>${btn('showDate:'+t.date,d>0?'还剩 '+d+' 天':d===0?'今天':'已逾期 '+(-d)+' 天','text')}</div>`}).join('')||empty('还没有考试或 Deadline。<br>'+btn('exam','添加倒计时','text','plus'))}
const types=['计划','考试','Deadline']
function taskForm(t,exam=false){
 modal(t?'编辑任务':'添加任务',input('任务名称','name',t?.name)+select('类型','type',types.map(x=>[x,x]),t?.type||(exam?'考试':'计划'))+input('日期','date',t?.date||(page==='calendar'?selected:today),'date','min="1900-01-01" max="9999-12-31" required'),d=>{
 if(t)Object.assign(t,d,{demo:false,auto:null});else p.tasks.push({...d,id:id()})
 if(page==='calendar')selected=d.date;save();toast('已保存至 '+d.date)
 })
}
function calendar(){
 let first=selected.slice(0,8)+'01',n=(date(first).getDay()+6)%7,days=Array.from({length:42},(_,i)=>offset(first,i-n))
 return `<div class="split"><div class="stack"><section class="panel">${title(Number(first.slice(0,4))+' 年 '+Number(first.slice(5,7))+' 月',`<div class="inline">${ib('month:-1','left','上个月')}${btn('showDate:'+today,'今天','soft')}${ib('month:1','right','下个月')}</div>`)}
 <div class="daygrid">${[...'一二三四五六日'].map(d=>'<small>'+d+'</small>').join('')}${days.map(d=>{let ts=p.tasks.filter(t=>t.date===d&&!t.done);return btn('showDate:'+d,+d.slice(-2)+`<span class="dots">${types.map((t,i)=>ts.some(x=>x.type===t)?'<i style="color:'+['#9d83ed','#ea6991','#e9a137'][i]+'"></i>':'').join('')}</span>`,'day '+(d===today?'now ':'')+(d===selected?'primary':d.slice(0,7)===first.slice(0,7)?'':'muted'),'','aria-label="'+d+'"')}).join('')}</div><hr><div class="row">${tag('计划')}${tag('考试','pink')}${tag('Deadline','sun')}</div></section>
 <section class="panel">${title(selected,btn('task','添加','soft','plus'))}${tasks(p.tasks.filter(t=>t.date===selected))}</section></div><div class="panel">${title('考试与截止日期',ib('exam','plus','新建倒计时'))}${upcoming()}</div></div>`
}
function timerPanel(big){
 let t=p.timer,busy=t.end||t.left
 return `<section class="panel ${big?'big':''}">${title('专注时钟',big?tag('今日 '+timeFor(today)+' 分钟','mint'):btn('go:focus','自定义','text'))}
 <div class="dial"><div class="clock"></div><small>${t.end?'专注中':t.left?'已暂停':t.min+' 分钟一轮'}</small></div>
 ${big&&!busy?`<div class="row" style="justify-content:center;margin-bottom:14px">${[5,25,45,60].map(m=>btn('duration:'+m,m+' 分钟',m===t.min?'soft':'')).join('')}${btn('custom','自定义')}</div><label class="field" style="margin-bottom:16px">专注内容<select id="subject">${opts([['','自由学习'],...p.tasks.filter(x=>!x.done).map(x=>[x.name,x.name])],t.topic)}</select></label>`:''}
 ${big&&busy?'<p class="center">'+esc(t.topic||'自由学习')+'</p>':''}
 <div class="inline">${btn('timer',t.end?'暂停':t.left?'继续专注':'开始专注','primary grow',t.end?'pause':'play')}${ib('reset','reset','重置时钟','soft')}</div></section>`
}
function focusView(){return `<div class="split">${timerPanel(true)}<section class="panel stack smallgap center"><div style="width:75%;margin:auto">${pair(p.timer.left&&!p.timer.end?1:mood)}</div><h2>${p.timer.end?'我们一起读这一页。':'准备好就开始吧！'}</h2><small>一轮结束后自动记入统计，奖励 10 金币。</small>${btn('comfort','我学不下去了','soft','heart')}</section></div><section class="panel">${title('最近的专注记录')}${p.log.filter(e=>e.m).slice(-8).reverse().map(e=>`<div class="item"><small>${e.day}</small><div class="grow">${esc(e.topic||'自由学习')}</div><b>${e.m} 分钟</b></div>`).join('')||empty('完成第一轮后会显示在这里。')}</section>`}
function remain(){let t=p.timer;return t.end?Math.max(0,t.end-Date.now()):t.left||t.min*60000}
function updateClock(){
 if(!p)return;let ms=remain(),s=clockText(Math.ceil(ms/1000))
 all('.clock,.clockMini').forEach(el=>el.textContent=s);all('.dial').forEach(el=>el.style.setProperty('--percent',100*(1-ms/(60000*p.timer.min))+'%'))
 document.title=(p.timer.end?s+' · ':'')+'Study Garden'
}
function tick(){
 if(today!==dateKey()){today=dateKey();if(p)render()}
 if(!p)return;let t=p.timer
 if(t.end&&remain()<=0){
 earn('专注',10,t.min,dateKey(new Date(t.end)),t.topic)
 if(t.min===25)autoTask(2)
 p.timer={min:t.min};celebrate('完成专注，获得 10 金币！');save();render()
 }else updateClock()
}
function timer(){
 let t=p.timer;if(t.end&&remain()<=0)return tick()
 if(t.end){t.left=remain();delete t.end;mood=1}
 else{t.end=Date.now()+remain();delete t.left;mood=0}
 save();render()
}

