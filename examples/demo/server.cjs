'use strict';
// A single local demo. No account data, external requests or model calls.
const http=require('node:http');
const {readFileSync}=require('node:fs');
const {join}=require('node:path');
const {createShop}=require('../shop/index.cjs');
const {createCalendar}=require('../bookings/index.cjs');
const files={
  '/':['index.html','text/html'], '/demo.css':['demo.css','text/css'], '/demo.js':['demo.js','text/javascript'],
  '/symbol.png':['../../assets/symbol.png','image/png'], '/logo.png':['../../assets/logo.png','image/png'],
  '/salon.webp':['../../assets/salon.webp','image/webp'], '/audio.webp':['../../assets/audio.webp','image/webp']
};
function createDemo(){
  let shop=createShop(),calendar=createCalendar();
  return http.createServer(async(req,res)=>{
    const host='127.0.0.1:'+req.socket.localPort;
    res.setHeader('Cache-Control','no-store');
    res.setHeader('Content-Security-Policy',"default-src 'self'; frame-ancestors 'none'; base-uri 'none'");
    res.setHeader('X-Content-Type-Options','nosniff');
    function reply(status,body,type='application/json'){
      res.writeHead(status,{'Content-Type':type});
      res.end(type==='application/json'?JSON.stringify(body):body);
    }
    if(req.headers.host!==host || (req.headers.origin && req.headers.origin!=='http://'+host))return reply(403,{});
    if(req.method==='GET' && Object.hasOwn(files,req.url)){
      const [path,type]=files[req.url];
      return reply(200,readFileSync(join(__dirname,path)),type);
    }
    if(req.method!=='POST' || req.headers['x-cab-demo']!=='1')return reply(404,{});
    try{
      if(req.url==='/search')return reply(200,shop.search()[0]);
      if(req.url==='/add')return reply(200,shop.add());
      if(req.url==='/slots')return reply(200,(await calendar.availability()).slots.map(s=>s.id));
      if(req.url.startsWith('/reserve/'))return reply(200,await calendar.reserve(decodeURIComponent(req.url.slice(9))));
      if(req.url==='/reset'){shop=createShop();calendar=createCalendar();return reply(200,{});}
      return reply(404,{});
    }catch(error){return reply(409,{error:error.code||'demo_error'});}
  });
}
module.exports={createDemo};
if(require.main===module){
  const demo=createDemo();
  demo.listen(0,'127.0.0.1',()=>console.log('Open http://127.0.0.1:'+demo.address().port+' in your browser. Ctrl+C to stop.'));
}
