const MII='Microorganisms, Infection and Immunity 2'
const initialCatalog=()=>[[MII,2],['Genetics & Evolution',1],['Cells, Tissues & Organs',1],['Data Exploration',1]].map(([course,n])=>({id:id(),sem:'Semester '+n,course}))
let currentLecture='',linked='',query=''
const norm=s=>String(s).trim().replace(/\s+/g,' ').toLowerCase()
function classFor(n){return norm(n)==='mii2'?MII:n}
function schema(profile){
 if(!profile)return
 if(!profile.catalog)profile.catalog=profile.name==='Susan'||profile.lectures.some(l=>l.demo)?initialCatalog():[]
 profile.received??=[]
 for(let l of profile.lectures){attachCourse(profile,l.sem,l.course);l.doubts??=[]}
}
function attachCourse(profile,sem,course){
 let c=profile.catalog.find(x=>norm(x.sem)===norm(sem)&&norm(x.course)===norm(course))
 if(!c){c={sem,course,id:id()};profile.catalog.push(c)}return c
}
function addMaterial(profile,packet,receipt){
 schema(profile)
 if(receipt&&profile.received.includes(receipt))return
 const raw=normalizeStudy(packet),c=attachCourse(profile,raw.semester,classFor(raw.course))
 let l=profile.lectures.find(l=>l.sem===c.sem&&l.course===c.course&&l.week===raw.week&&norm(l.name)===norm(raw.lecture))
 if(!l){l={id:id(),name:raw.lecture,sem:c.sem,course:c.course,week:raw.week,notes:'',doubts:[]};profile.lectures.push(l)}
 if(raw.notes&&!l.notes.includes(raw.notes))l.notes=[l.notes,raw.notes].filter(Boolean).join('\n\n')
 for(let d of raw.doubts)if(!l.doubts.some(x=>norm(x.question)===norm(d.question)&&norm(x.answer)===norm(d.answer)))l.doubts.push({...d,id:id()})
 const base={course:c.course,lectureId:l.id}
 for(let item of raw.cards)if(!profile.cards.some(x=>x.lectureId===l.id&&norm(x.name)===norm(item.front)))profile.cards.push({...base,id:id(),name:item.front,notes:item.back,due:today,step:0})
 for(let item of raw.quiz)if(!profile.questions.some(x=>x.lectureId===l.id&&norm(x.name)===norm(item.question)))profile.questions.push({...base,id:id(),name:item.question,notes:item.explanation,answers:item.options,correct:item.correct})
 if(receipt)profile.received.push(receipt)
 profile.latest=l.id;return l
}
function courseForm(c){
 modal(c?'编辑课程':'新建课程',input('学期','sem',c?.sem||semester||'Semester 2')+input('课程名称','course',c?.course||'')+select('显示位置','arch',[['no','正在学习'],['yes','历史课程']],c?.arch||(!c&&semester!=='Semester 1'?'no':c?.sem==='Semester 1'?'yes':'no')),d=>{
 if(p.catalog.some(x=>x!==c&&norm(x.sem)===norm(d.sem)&&norm(x.course)===norm(d.course)))throw Error('这个学期已经有该课程。')
 if(c){for(let l of courseLectures(c)){l.course=d.course;l.sem=d.sem;for(let a of under(l))a.course=d.course}
 Object.assign(c,d)}else p.catalog.push({...d,id:id()})
 filter=semester=query='';save()
 })
}
function courseLectures(c){return p.lectures.filter(l=>l.sem===c.sem&&l.course===c.course)}
const under=l=>p.cards.concat(p.questions).filter(x=>x.lectureId===l.id)
const getL=k=>p.lectures.find(l=>l.id===k)
function book(){
 schema(p)
 let l=getL(currentLecture)
 if(l)return lesson(l)
 let cats=p.catalog.filter(c=>!semester||semester===c.sem),ls=cats.filter(c=>!filter||filter===c.course),arch=c=>(c.arch||(c.sem==='Semester 1'?'yes':'no'))==='yes'
 let group=(list,old)=>list.length?`<section class="stack"><div class="between"><h2>${old?'历史课程':'正在学习'}</h2>${tag(list.length+' 门',old?'':'mint')}</div>${list.map(c=>{
 let lessons=courseLectures(c),n=lessons.filter(x=>x.done).length,shown=lessons.filter(l=>!query||norm(l.name+' '+l.notes+' '+l.doubts.map(d=>d.question+' '+d.answer).join(' ')).includes(norm(query))||norm(c.course).includes(norm(query)))
 if(query&&!shown.length&&!norm(c.course).includes(norm(query)))return ''
 return `<section class="panel stack"><div class="between"><div class="row">${tag(c.sem,'mint')}${ib('course:'+c.id,'edit','编辑课程')}${!lessons.length?ib('rmCourse:'+c.id,'x','移除空课程'):''}</div>${btn('lecFor:'+c.id,'添加 Lecture','soft','plus')}</div>
 <div class="between"><h2>${esc(c.course)}</h2><small>${n} / ${lessons.length} 节已学</small></div>${progress(n,lessons.length)}
 ${[...new Set(shown.map(x=>x.week))].sort((a,b)=>a-b).map(w=>`<div>${tag(w?'Week '+w:'待确认周次')}${shown.filter(x=>x.week===w).map(x=>`<div class="item"><input aria-label="完成这节课" type="checkbox" data-lec="${x.id}" ${x.done?'checked':''}><div class="grow">${btn('lesson:'+x.id,esc(x.name),'lessonBtn '+(x.done?'done':''))}<small>${x.notes?'有笔记 · ':''}${x.doubts.length} 个疑问 · ${p.cards.filter(t=>t.lectureId===x.id).length} 张卡片 · ${p.questions.filter(t=>t.lectureId===x.id).length} 道题</small></div>${edits('lectures','lec',x.id)}</div>`).join('')}</div>`).join('')||'<p class="muted">'+(old?'归档位置已留好。以后可以补入旧笔记。':'还没有讲次。可以先记下今天的问题，之后再核对课程周次。')+'</p>'}</section>`
 }).join('')}</section>`:''
 return `<div class="between"><div class="row">${drop('semester',unique(p.catalog.map(c=>c.sem)),semester,'全部学期')}${drop('filter',courses(cats),filter)}</div><div class="row">${btn('course','新建课程','soft','plus')}${addBtn('lec','添加 Lecture')}</div></div>
 <div class="row"><input class="grow" placeholder="搜索讲次、笔记或问过的问题" aria-label="搜索课程" id="searchNotes" value="${esc(query)}">${btn('search','搜索','soft')}${query?btn('clearSearch','清空','text'):''}</div>
 ${query&&!ls.some(c=>norm(c.course).includes(norm(query))||courseLectures(c).some(l=>norm(l.name+' '+l.notes+' '+l.doubts.map(d=>d.question+' '+d.answer).join(' ')).includes(norm(query))))?empty('没有找到匹配内容。'):group(ls.filter(c=>!arch(c)),false)+group(ls.filter(arch),true)||empty('先创建一门课吧。')}`
}
function lecForm(x,c){
 modal(x?'编辑 Lecture':'新建 Lecture',input('学期','sem',x?.sem||c?.sem||semester||'Semester 2')+courseField(x||c||{course:filter})+input('Week（暂时不确定可填 0）','week',x?.week??1,'number','min="0" max="60" required')+input('Lecture 标题','name',x?.name)+noteArea(x?.notes),d=>{
 d.week=+d.week;d.demo=false;let chosen=attachCourse(p,d.sem,d.course);d.course=chosen.course;d.sem=chosen.sem
 if(x){Object.assign(x,d);for(let a of under(x))a.course=d.course}else{currentLecture=id();p.lectures.push({...d,id:currentLecture,doubts:[]})}
 filter=semester=query='';save()})
}
function noteArea(v){return area('课堂笔记（选填）','notes',v,'').replace('maxlength="1500"','maxlength="90000"').replace('rows="3"','rows="9"')}
function lesson(l){
 const cards=p.cards.filter(x=>x.lectureId===l.id),qs=p.questions.filter(x=>x.lectureId===l.id),miss=qs.filter(x=>x.wrong).length
 return `<div class="between">${btn('allLessons','全部课程','text','book')}${btn('lec:'+l.id,'编辑讲次','soft','edit')}</div>
 <section class="panel stack"><div class="row">${tag(l.sem)}${tag(l.week?'Week '+l.week:'待确认周次','mint')}<small>${esc(l.course)}</small></div><h1>${esc(l.name)}</h1>
 <div class="row">${btn('practice:card','记忆卡片 · '+cards.length,'soft','card')}${btn('practice:quiz','单选练习 · '+qs.length,'soft','quiz')}${btn('practice:errors','错题 · '+miss,'soft','book',miss?'':'disabled')}</div>
 <hr>${title('课堂笔记',btn('note','写笔记','text','edit'))}<p class="pre">${esc(l.notes)||'还没有笔记。'}</p></section>
 <section class="panel">${title('我问过姐姐的问题',btn('doubt','添加疑问','soft','plus'))}${l.doubts.map(d=>`<details class="doubt"><summary>${esc(d.question)}</summary><p class="pre">${esc(d.answer)}</p><div class="row">${btn('turnCard:'+d.id,'做成记忆卡','soft','card')}${ib('doubt:'+d.id,'edit','编辑问题')}${ib('rmDoubt:'+d.id,'x','删除问题')}</div></details>`).join('')||empty('记下卡住的地方和后来想通的那一步。')}</section>
 <section class="panel stack"><div class="between"><h2>本讲复习</h2>${btn('paste','粘贴一组学习内容','text')}</div>
 <div class="two">${btn('addFor:card','制作卡片','soft','plus')}${btn('addFor:quiz','添加题目','soft','plus')}</div></section>`
}
function linkField(x){
 return select('归属 Lecture（可选）','lectureId',[['','仅按课程归类'],...p.lectures.map(l=>[l.id,l.sem+' · '+l.course+' · '+l.name])],x?.lectureId||linked||currentLecture)
}
function applyLink(obj,d){
 let l=getL(d.lectureId);obj.lectureId=l?.id||'';if(l)obj.course=l.course;return obj
}
function linkedBar(){let x=getL(linked);return x?`<div class="between tint"><b>${esc(x.name)}</b>${btn('lesson:'+x.id,'回到本讲','text')}${btn('unfilter','所有讲次','text')}</div>`:''}
function pasteForm(){
 let l=getL(currentLecture)
 modal('批量收录',`<small>粘贴 Study Garden 格式的 JSON，一次添加笔记、问答、卡片和单选题。${l?'内容将归入当前 Lecture。':'未标课程的内容会放进「待归类」。'}</small>`+area('学习内容','raw').replace('1500','180000').replace('rows="3"','rows="10"'),d=>{
 let data;try{data=JSON.parse(d.raw.replace(/^```(?:json)?\s*|\s*```$/g,''))}catch{throw Error('请粘贴完整的 JSON。')}
 if(l)Object.assign(data,{semester:l.sem,week:l.week,course:l.course,lecture:l.name})
 let item=addMaterial(p,data);save();currentLecture=item.id;go('book')
 },'确认收录')
}
function courseAction(act,v){
 let l=getL(currentLecture),c=p.catalog.find(x=>x.id===v)
 switch(act){
 case 'course':return courseForm(c)
 case 'rmCourse':if(c&&!courseLectures(c).length)return confirmBox('移除这门空课程？',()=>{p.catalog=p.catalog.filter(x=>x.id!==v);filter=semester='';save()});return
 case 'lecFor':return lecForm(null,c)
 case 'search':query=$('#searchNotes').value.trim();return render()
 case 'clearSearch':query='';return render()
 case 'lesson':currentLecture=v;linked='';return go('book')
 case 'allLessons':currentLecture=linked='';return go('book')
 case 'practice':linked=currentLecture;currentLecture='';session=deck=null;qFilter=cFilter='';if(v==='errors')session={list:qList().filter(x=>x.wrong),i:0,pick:null,score:0};return go(v==='card'?'card':'quiz')
 case 'unfilter':session=deck=null;linked=qFilter=cFilter='';return render()
 case 'addFor':return v==='card'?cardForm():qForm()
 case 'note':return modal('课堂笔记',noteArea(l.notes),d=>{l.notes=d.notes;save()})
 case 'doubt':{let x=l.doubts.find(y=>y.id===v);return modal('我问过的问题',area('问题','question',x?.question)+area('答案和思考','answer',x?.answer,'').replace('1500','5000'),d=>{if(x)Object.assign(x,d);else l.doubts.push({...d,id:id()});save()})}
 case 'rmDoubt':return confirmBox('移除这条问答？已制作的卡片会保留。',()=>{l.doubts=l.doubts.filter(d=>d.id!==v);save()})
 case 'turnCard':{let d=l.doubts.find(x=>x.id===v);if(p.cards.some(x=>x.lectureId===l.id&&x.name===d.question))return toast('这张卡片已在本讲中。')
 return cardForm(null,{name:d.question,notes:d.answer,course:l.course})}
 case 'paste':return pasteForm()
 }
}
document.addEventListener('keydown',e=>{if(e.target.id==='searchNotes'&&e.key==='Enter')courseAction('search')})

