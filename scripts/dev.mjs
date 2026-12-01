import './build.mjs';
import http from 'node:http';
const {default:worker}=await import('../dist/server/index.js');
const portArg=process.argv.indexOf('--port');
const port=Number(process.env.PORT||(portArg>=0&&process.argv[portArg+1])||4173);
http.createServer(async(req,res)=>{
  try{
    const chunks=[];for await(const c of req)chunks.push(c);
    const url='http://'+req.headers.host+req.url;
    const request=new Request(url,{method:req.method,headers:req.headers,body:chunks.length?Buffer.concat(chunks):undefined});
    const response=await worker.fetch(request,{});
    res.writeHead(response.status,Object.fromEntries(response.headers));
    res.end(Buffer.from(await response.arrayBuffer()));
  }catch{res.writeHead(500);res.end('Preview unavailable');}
}).listen(port,'127.0.0.1',()=>console.log('Research Pathways Studio: http://127.0.0.1:'+port));
