const fs=require('node:fs')
const read=file=>fs.readFileSync(file,'utf8')
const modules=['packet','core','sync','course','views','learn','extra','actions']
const app=modules.map(m=>read('app/'+m+'.js')).join('\n')
new Function(app)
function page(hosted){
 return `<!doctype html>
<html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"><meta name="theme-color" content="#f6faf5"><title>Susan &amp; Sis’s Study Garden</title>
<style>${read('app/style.css')}
.pair{background-image:url("data:image/png;base64,${fs.readFileSync('app/pair.png').toString('base64')}")}</style></head>
<body><div id="app"><p style="padding:2rem;text-align:center">🦋 正在打开 Study Garden… 若一直显示这行文字，请下载后用 Edge 或 Chrome 打开。</p></div><dialog id="dlg" aria-labelledby="dt"></dialog><div role="status" id="toast" hidden></div><div id="error" hidden></div>
<script>'use strict';const HOSTED=${hosted};\n${app}</script></body></html>`
}
fs.mkdirSync('dist/.openai',{recursive:true});fs.mkdirSync('dist/server',{recursive:true})
fs.copyFileSync('.openai/hosting.json','dist/.openai/hosting.json')
fs.cpSync('drizzle','dist/.openai/drizzle',{recursive:true})
fs.writeFileSync('dist/server/index.js','const PAGE='+JSON.stringify(page(true))+';\n'+read('app/packet.js')+'\n'+read('worker.mjs'))
if(process.argv[2])fs.writeFileSync(process.argv[2],page(false))
console.log('Study Garden built')
