const assert=require('node:assert/strict')
const html=require('fs').readFileSync('tests/offline.html','utf8')
let store={},fns={},els={},download,window=globalThis,innerWidth=1200,scrollTo=()=>{},setInterval=()=>{},setTimeout=()=>{},clearTimeout=()=>{}
let document={body:{dataset:{}},addEventListener(k,f){fns[k]=f},querySelectorAll(){return []},querySelector(s){return els[s]??={dataset:{},style:{setProperty(){}},innerHTML:'',showModal(){this.open=true},close(){this.open=false}}},createElement(){return {click(){download=this.href}}}}
let localStorage={getItem(k){return store[k]??null},setItem(k,v){store[k]=v}}
let run=html.split('<script>')[1].split('</script>')[0]
eval(run+'\n'+require('fs').readFileSync('tests/checks.js','utf8'))

