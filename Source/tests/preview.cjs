const fs=require('fs'),http=require('http')
const srv=http.createServer((req,res)=>{if(req.url!=='/'){res.writeHead(404).end();return}
res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'});res.end(fs.readFileSync('tests/offline.html'))})
srv.listen(0,'127.0.0.1',async()=>{let url='http://127.0.0.1:'+srv.address().port+'/';console.log(url,(await fetch(url)).status)})
setTimeout(()=>srv.close(),240000)
