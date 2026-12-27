document.addEventListener('change',e=>{
 let el=e.target,v=el.value,k=el.id
 if(k==='import'){restore(el.files[0]);el.value='';return}
 if(k==='subject'){p.timer.topic=v;save();return}
 if(k==='semester'){semester=v;filter=''}else if(k==='filter')filter=v;else if(k==='qFilter')qFilter=v;else if(k==='cFilter')cFilter=v
 else if(el.dataset.task||el.dataset.lec){
 let lecture=!!el.dataset.lec,t=(lecture?p.lectures:p.tasks).find(x=>x.id===(el.dataset.lec||el.dataset.task))
 t.done=el.checked?today:null
 if(t.done&&!t.paid){earn(lecture?'课程':'计划',5);t.paid=true;celebrate('完成一项！获得 5 金币 ✦')}
 save()
 }else return
 render()
})
document.addEventListener('click',async e=>{
 let el=e.target.closest('[data-a]');if(!el||el.disabled)return
 let [act,v,z]=el.dataset.a.split(':'),i=+v,find=k=>p[k].find(x=>x.id===v)
 switch(act){
 case 'go':linked=currentLecture='';if(v==='book'){semester=filter=query=''};return go(v)
 case 'close':return dlg.close()
 case 'task':return taskForm(find('tasks'))
 case 'exam':return taskForm(null,true)
 case 'showDate':selected=v;return go('calendar')
 case 'month':{let d=date(selected.slice(0,8)+'01');d.setMonth(d.getMonth()+i);if(d.getFullYear()>=1900&&d.getFullYear()<=9999)selected=dateKey(d);break}
 case 'week':weekOffset=Math.min(0,weekOffset+i);break
 case 'lec':return lecForm(find('lectures'))
 case 'question':return qForm(find('questions'))
 case 'newCard':return cardForm(find('cards'))
 case 'remove':return confirmBox('确定移除「'+p[v].find(x=>x.id===z).name+'」吗？',()=>{p[v]=p[v].filter(x=>x.id!==z);if(v==='lectures')for(let x of p.cards.concat(p.questions))if(x.lectureId===z)x.lectureId='';if(v==='lectures')filter=semester='';if(v==='cards')cFilter='';if(v==='questions')qFilter='';save()})
 case 'homeStart':if(!p.timer.end)timer();return go('focus')
 case 'timer':return timer()
 case 'reset':if(!p.timer.end&&!p.timer.left)return toast('时钟已就绪。')
 return confirmBox('重置后，这轮未完成的时间不会计入统计。',()=>{p.timer={min:p.timer.min};mood=0;save()})
 case 'duration':p.timer.min=i;save();break
 case 'custom':return modal('自定义专注时间',input('分钟数（1–180）','min',p.timer.min,'number','min="1" max="180" required'),d=>{if(p.timer.end||p.timer.left)return;p.timer.min=+d.min;save()})
 case 'comfort':if(p.timer.end)timer();mood=3;render()
 return modal('姐姐在这儿呢 ♡',`<div class="stack center"><div style="width:60%;margin:auto">${pair(3)}</div><p>${p.timer.left?'计时已经暂停。':''}先松松肩膀，喝口水。<br>等你准备好了，我们只挑一页，圈出一个没看懂的词。剩下的慢慢来。</p>${btn('mood:1','我想先休息一下','soft')}${btn('tiny','陪我再学 5 分钟','primary')}</div>`)
 case 'tiny':dlg.close();if(p.timer.left)return confirmBox('开始新的 5 分钟，会放弃之前暂停的这一轮。',()=>{p.timer={min:5};timer();go('focus')});p.timer={min:5};timer();return go('focus')
 case 'begin':session={list:qList().filter(x=>v==='all'||x.wrong),i:0,score:0,pick:null};break
 case 'answer':return answer(i)
 case 'nextQ':session.i++;session.pick=null;break
 case 'exitQ':session=null;break
 case 'review':deck={list:cards().filter(x=>v==='preview'||x.due<=today),preview:v==='preview'};flipped=false;break
 case 'flip':flipped=!flipped;break
 case 'rate':return rate(v)
 case 'exitC':deck=null;break
 case 'shop':return shop(i,z===undefined?undefined:+z)
 case 'plot':if(p.plots[i]===null)return modal('选择花种',`<div class="shop">${storeItems.slice(0,4).map(([s,n,c],k)=>btn('shop:'+k+':'+i,'<span>'+s+'</span>'+n+' · '+c+' 金币')).join('')}</div>`)
 return confirmBox('移除这朵花？用过的金币不会退还。',()=>{p.plots[i]=null;save()})
 case 'theme':if(v===undefined)return themeDialog();p.theme=i;dlg.close();save();break
 case 'mood':if(v===undefined)return moodDialog();mood=i;dlg.close();return go('home')
 case 'export':return backup()
 case 'new':return newAccount()
 case 'enter':return login(db.users.find(a=>a.id===v))
 case 'pass':return setPass()
 case 'lock':await lastWrite;enter(active,null);document.title='Study Garden';break
 case 'rename':return modal('修改名称',input('名字','name',p.name),d=>{if(db.users.some(a=>a!==active&&a.name===d.name))throw Error('这个名字已经有人使用。');active.name=p.name=d.name;save()})
 default:return courseAction(act,v)
 case 'reload':return location.reload()
 case 'recipient':return confirmBox('新内容将送入当前档案，确认切换？',()=>{db.recipient=active.id;commit();setupFolder()})
 case 'sample':case 'folder':case 'detach':case 'poll':case 'collectPrompt':case 'copyPrompt':return syncAction(act)
 case 'clearDemo':return confirmBox('将移除所有未编辑的示例任务、课程、题目和卡片，保留学习统计与金币。',()=>{for(let k of ['tasks','lectures','cards','questions'])p[k]=p[k].filter(x=>!x.demo);session=deck=null;filter=semester=qFilter=cFilter='';save()})
 }
 render()
})
boot();setInterval(()=>{if(db)tick()},500);setInterval(()=>{if(db)poll()},15000);document.addEventListener('visibilitychange',()=>{if(db){tick();if(!document.hidden)poll()}})


