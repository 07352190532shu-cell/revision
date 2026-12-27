const unique=ls=>[...new Set(ls)].sort(),courses=arr=>unique(arr.map(x=>x.course)),allCourses=()=>courses([...p.catalog,...p.lectures,...p.questions,...p.cards])
const courseField=x=>input('课程','course',x?.course||'','text','list="courselist" required')+`<datalist id="courselist">${opts(allCourses().map(v=>[v,v]))}</datalist>`
const drop=(key,values,value,label='全部课程')=>`<select class="auto" aria-label="${label}" id="${key}">${opts([['',label],...values.map(v=>[v,v])],value)}</select>`
const addBtn=(a,t)=>btn(a,t,'primary','plus')
const edits=(list,act,id)=>ib(act+':'+id,'edit','编辑')+ib('remove:'+list+':'+id,'x','删除')
const letters='ABCD'
function qForm(q){
 modal(q?'编辑题目':'添加单选题',courseField(q||{course:getL(linked||currentLecture)?.course||qFilter})+linkField(q)+area('题干','name',q?.name)+[...letters].map((l,i)=>input('选项 '+l,'a'+i,q?.answers[i])).join('')+select('正确答案','correct',[...letters].map((l,i)=>[i,l]),q?.correct||0)+area('解析（选填）','notes',q?.notes,''),d=>{
 let answers=[0,1,2,3].map(i=>d['a'+i]);if(new Set(answers).size<4)throw Error('四个选项需要各不相同。')
 let data={name:d.name,course:d.course,notes:d.notes,correct:+d.correct,answers,demo:false}
 applyLink(data,d);if(q)Object.assign(q,data);else p.questions.push({...data,id:id()});qFilter='';save()
 })
}
const qList=()=>p.questions.filter(q=>linked?q.lectureId===linked:!qFilter||q.course===qFilter)
function quiz(){
 let ls=qList(),miss=ls.filter(q=>q.wrong)
 if(!session)return `<div class="between">${linked?'':drop('qFilter',courses(p.questions),qFilter)}${addBtn('question','添加题目')}</div>
 <div class="two narrow">${[['单选练习',ls,'开始答题','all','quiz'],['错题本',miss,'重练错题','wrong','book']].map(([t,l,b,k,i])=>`<section class="panel stack"><div class="between"><h2>${t}</h2>${tag(l.length+' 道题',k==='all'?'':'pink')}</div><p class="muted">${k==='all'?'每题首次在当天答对，获得 2 金币。':'答错自动收录，再次答对后移出。'}</p>${btn('begin:'+k,b,k==='all'?'primary':'soft',i,l.length?'':'disabled')}</section>`).join('')}</div>
 <section class="panel">${title('题库')}${ls.map(q=>`<div class="item"><div class="grow">${esc(q.name)}<small>${q.demo?'示例 · ':''}${esc(q.course)}${q.wrong?' · 待订正':''}</small></div>${edits('questions','question',q.id)}</div>`).join('')||empty('这门课还没有题目。')}</section>`
 let {list,i,pick,score}=session,q=list[i]
 if(!q)return `<div class="panel center stack"><div style="width:180px;margin:auto">${pair(2)}</div><h1>${Math.round(score/list.length*100)} 分</h1><p>答对 ${score} / ${list.length} 道 · ${list.length-score} 道需要订正</p>${btn('exitQ','回到题库','primary')}${miss.length?btn('begin:wrong','重练错题','soft'):''}</div>`
 return `<section class="panel stack"><div class="between">${tag('第 '+(i+1)+' / '+list.length+' 题')}${btn('exitQ','结束练习','text')}</div>${progress(i+(pick==null?0:1),list.length)}
 <h2>${esc(q.name)}</h2>${q.answers.map((a,j)=>btn('answer:'+j,'<b>'+letters[j]+'</b><span>'+esc(a)+'</span>','option '+(pick==null?'':j===q.correct?'mint':j===pick?'pink':''),'',pick==null?'':'disabled')).join('')}
 ${pick==null?'':`<div class="tint"><b>${pick===q.correct?'答对啦！':'已加入错题本。'} 正确答案为 ${letters[q.correct]}</b><p>${esc(q.notes)}</p></div>${btn('nextQ',i===list.length-1?'查看成绩':'下一题','primary')}`}</section>`
}
function answer(j){
 let s=session;if(!s||s.pick!=null)return
 let q=s.list[s.i];s.pick=j;q.wrong=j!==q.correct
 if(!q.wrong){s.score++;earn('答对',q.reward===today?0:2);q.reward=today;mood=2}else earn('答错')
 save();render()
}
function cardForm(x,preset){let src=x||preset;
 modal(x?'编辑卡片':'添加记忆卡片',courseField(src||{course:getL(linked||currentLecture)?.course||cFilter})+linkField(x)+area('正面 · 问题','name',src?.name)+area('背面 · 答案','notes',src?.notes),d=>{
 applyLink(d,d);if(x)Object.assign(x,d,{demo:false});else p.cards.push({...d,due:today,step:0,id:id()});cFilter='';save()
 })
}
const cards=()=>p.cards.filter(c=>linked?c.lectureId===linked:!cFilter||c.course===cFilter).sort((a,b)=>a.due.localeCompare(b.due))
const waits=[1,3,7,14,30,60,120]
function card(){
 let ls=cards(),due=ls.filter(c=>c.due<=today)
 if(!deck)return `<div class="between">${linked?'':drop('cFilter',courses(p.cards),cFilter)}${addBtn('newCard','制作卡片')}</div>
 <section class="panel stack">${title('间隔复习',tag(due.length+' 张到期','mint'))}<p class="muted">记住后依次间隔 1、3、7、14、30、60、120 天。没记住的卡片会回到本轮末尾。每张卡片每天首次记住可得 1 金币。</p>
 <div class="row">${btn('review:due','复习到期卡片','primary','card',due.length?'':'disabled')}${btn('review:preview','自由翻看（不改进度）','soft','',ls.length?'':'disabled')}</div></section>
 <section class="panel">${title('我的卡组 · '+ls.length)}${ls.map(x=>`<div class="item"><div class="grow">${esc(x.name)}<small>${x.demo?'示例 · ':''}${esc(x.course)} · ${x.due<=today?'今天复习':'下次 '+x.due}</small></div>${edits('cards','newCard',x.id)}</div>`).join('')||empty('制作你的第一张记忆卡片吧。')}</section>`
 let x=deck.list[0]
 if(!x)return `<div class="panel center stack"><div style="width:185px;margin:auto">${pair(2)}</div><h2>${deck.preview?'翻看完啦！':'本轮复习完成！'}</h2>${btn('exitC','返回卡组','primary')}</div>`
 return `<section class="panel stack"><div class="between">${tag((deck.preview?'自由翻看':'间隔复习')+' · 剩余 '+deck.list.length)}${btn('exitC','退出','text')}</div>
 ${btn('flip',`<small>${flipped?'背面 · 答案':'正面 · 问题'}</small><span>${esc(flipped?x.notes:x.name)}</span><small>点击翻面 ↻</small>`,'flip')}
 ${deck.preview?btn('rate:skip','下一张','primary'):flipped?`<div class="two">${btn('rate:again','没记住 · 再来','soft')}${btn('rate:ok','记住了 · '+waits[x.step]+' 天后','primary')}</div>`:'<small class="center">先想一下答案，再翻开卡片。</small>'}</section>`
}
function rate(action){
 let x=deck.list.shift();flipped=false
 if(!deck.preview){
 if(action==='again'){x.step=0;x.due=today;deck.list.push(x);earn('再练')}
 else{x.due=offset(today,waits[x.step]);x.step=Math.min(waits.length-1,x.step+1);earn('记住',x.reward===today?0:1);x.reward=today;if(p.cards.filter(c=>c.demo&&c.reward===today).length>=5)autoTask(1)}
 if(!deck.list.length)celebrate('复习完成，辛苦啦！');save()
 }
 render()
}
