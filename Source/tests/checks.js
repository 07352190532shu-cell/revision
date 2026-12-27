;(async()=>{
let click=async a=>fns.click({target:{closest(){return {dataset:{a}}}}})
let changed=(dataset,checked=true)=>fns.change({target:{dataset,checked}})
let testForm=async(a,d)=>{await click(a);await submit(d);dlg.close();render()}
let str=()=>$('#app').innerHTML
assert(str().includes('Susan'));assert(valid(p))
assert.equal(p.catalog.length,4)
await click('go:book');assert(str().includes('Microorganisms'))
let pack={semester:'Semester 2',course:'MII2',week:2,lecture:'Practice',notes:'a < b',doubts:[{question:'WHY?',answer:'because'}],cards:[{front:'A',back:'B'}],quiz:[{question:'Why?',options:['a','b','c','d'],correct:0,explanation:'A'}]}
let l=addMaterial(p,pack,'abc')
assert.equal(l.course,MII);assert.equal(p.catalog.length,4);assert(valid(p))
assert(!addMaterial(p,pack,'abc'));addMaterial(p,pack);assert.equal(l.doubts.length,1)
await click('lesson:'+l.id);assert(str().includes('a &lt; b'))
await click('practice:card');assert.equal(cards().length,1)
await click('lesson:'+l.id);await click('practice:quiz');assert.equal(qList().length,1)
await click('lesson:'+l.id)
await testForm('note',{notes:'my notes'})
assert.equal(l.notes,'my notes')
await testForm('doubt',{question:'test',answer:'x'});assert.equal(l.doubts.length,2)
await testForm('turnCard:'+l.doubts[1].id,{name:'test',notes:'x',lectureId:l.id,course:MII})
assert.equal(under(l).length,3)
await click('go:inbox');assert(str().includes('学习收件箱'))
await testForm('sample',{});assert(str().includes('遗传力'));await click('go:inbox');
const fileObj={kind:'file',getFile:async()=>new Blob([JSON.stringify({...pack,lecture:'from folder'})])}
inboxFolder={queryPermission:async()=>'granted',entries:async function*(){yield ['a.study.json',fileObj];yield ['b.json',fileObj]}}
await folderScan();await folderScan();assert.equal(p.lectures.filter(x=>x.name==='from folder').length,1)
assert(valid(p));p=fresh('Susan',true);schema(p);save();render()

for(let k of Object.keys(pages)){await click('go:'+k);assert(!str().includes('undefined'),k);console.log(k,str().length)}
await click('go:home')
changed({task:p.tasks[0].id});assert.equal(p.coins,5);changed({task:p.tasks[0].id},false);changed({task:p.tasks[0].id});assert.equal(p.coins,5)
await click('go:calendar');await testForm('exam',{name:'期末',date:offset(today,3),type:'考试'});assert(str().includes('还剩 3 天'))
await click('month:1');await click('month:-1');await click('go:book')
await testForm('lec',{sem:'2',week:4,name:'<test>',course:'MII',notes:'note'});assert(str().includes('&lt;test&gt;'));await click('go:book')
changed({lec:p.lectures.at(-1).id});assert.equal(p.coins,10)
await click('go:quiz');await click('begin:all')
for(let i=0;i<5;i++){await click('answer:0');await click('nextQ')}
assert(str().includes('40 分'));await click('begin:wrong');assert.equal(session.list.length,3)
for(let i=0;i<3;i++){await click('answer:'+session.list[i].correct);await click('nextQ')}
assert(str().includes('100 分'));assert.equal(p.coins,20)
await click('go:card');await click('review:due');await click('flip');await click('rate:again');assert.equal(deck.list.length,5)
for(let i=0;i<5;i++){await click('flip');await click('rate:ok')}
assert(p.cards.every(x=>x.due===offset(today,1)));assert.equal(p.coins,25)
await click('go:focus');await click('timer');await click('timer');assert(p.timer.left);await click('timer');p.timer.end=Date.now()-100;tick();tick();assert.equal(timeFor(today),25);assert.equal(p.coins,35);assert.equal(streak(),1)
await click('go:garden');await click('shop:3');await click('shop:4');assert.equal(p.coins,13);assert.equal(p.plots[0],3);assert.deepEqual(p.show,[4])
await click('go:stats');await click('week:-1');await click('week:1');assert(str().includes('25 分钟'))
await click('go:user');await click('theme:1');assert.equal(p.theme,1);assert(valid(p))
await testForm('pass',{pass:'testtest',again:'testtest'});assert(!store[KEY].includes('MII'))
await click('export');let file=await (await fetch(download)).blob()
await click('lock');assert.equal(p,null)
await click('enter:'+active.id);await assert.rejects(()=>submit({pass:'wrong'}));await submit({pass:'testtest'});assert.equal(p.coins,13)
await testForm('new',{name:'Family',pass:'',again:''});assert.equal(p.coins,0);assert.equal(p.cards.length,0)
await restore(file);await submit({name:'restored',pass:'testtest'});assert.equal(p.coins,13);assert(valid(p));assert.equal(db.users.length,3)
await click('go:user');await testForm('clearDemo',{});assert.equal(p.cards.length,0);assert.equal(p.lectures.length,1)
console.log("PASS")
})().catch(e=>{console.error(e);process.exitCode=1})

