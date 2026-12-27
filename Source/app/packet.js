function normalizeStudy(raw){
 const check=(s,n,required=true)=>{if(!required&&s==null)return '';if(typeof s!=='string'||s.length>n||(required&&!s.trim()))throw Error('缺少必填内容或超出 '+n+' 字');return s.trim()}
 const array=(v,fn)=>{if(v===undefined)return [];if(!Array.isArray(v)||v.length>40)throw Error('每种内容最多 40 条');return v.map(fn)}
 const result={semester:check(raw.semester,80,false)||'Semester 2',course:check(raw.course,120,false)||'待归类',week:raw.week??0,lecture:check(raw.lecture,140,false)||'学习收件箱',notes:check(raw.notes,24000,false),
 doubts:array(raw.doubts,d=>({question:check(d.question,1400),answer:check(d.answer,4000)})),
 cards:array(raw.cards,d=>({front:check(d.front,1500),back:check(d.back,1500)})),
 quiz:array(raw.quiz,d=>{
 if(!Array.isArray(d.options)||d.options.length!==4||!Number.isInteger(d.correct)||d.correct<0||d.correct>3)throw Error('单选题需要四个选项及正确答案编号 0–3')
 const options=d.options.map(s=>check(s,140));if(new Set(options).size!==4)throw Error('选项必须各不相同')
 return {question:check(d.question,1500),options,correct:d.correct,explanation:check(d.explanation,1500)}
 })}
 if(!Number.isInteger(result.week)||result.week<0||result.week>60)throw Error('Week 应为 1–60，未知填 0')
 if(!result.notes&&!result.doubts.length&&!result.cards.length&&!result.quiz.length)throw Error('请至少填写一条笔记、疑问、卡片或单选题')
 if(JSON.stringify(result).length>65000)throw Error('这组内容太多，请分批收录')
 return result
}
