import {createServer} from 'node:http';
import {readFile,appendFile,mkdir} from 'node:fs/promises';
import {resolve,extname,dirname,sep} from 'node:path';
import {fileURLToPath} from 'node:url';
import {randomUUID} from 'node:crypto';
import {validate} from './validate.mjs';
const root=dirname(fileURLToPath(import.meta.url)),publicDir=resolve(root,'public'),dataDir=resolve(process.env.SMS_DATA_DIR||resolve(root,'data'));
const types={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.webp':'image/webp','.svg':'image/svg+xml'};
const rate=new Map();
function json(res,status,body){res.writeHead(status,{'Content-Type':'application/json','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});res.end(JSON.stringify(body))}
const server=createServer(async(req,res)=>{
 try{
  const url=new URL(req.url,'http://localhost');
  if(url.pathname==='/api/enquiries'){
   if(req.method!=='POST')return json(res,405,{ok:false,error:'Method not allowed'});
   if(!String(req.headers['content-type']).startsWith('application/json'))return json(res,415,{ok:false,error:'Expected JSON'});
   const key=req.socket.remoteAddress||'unknown',now=Date.now();for(const [k,v] of rate)if(now-v.start>60000)rate.delete(k);const bucket=rate.get(key)||{start:now,n:0};if(++bucket.n>8)return json(res,429,{ok:false,error:'Too many requests'});rate.set(key,bucket);
   let raw='';for await(const c of req){raw+=c;if(raw.length>16000)return json(res,413,{ok:false,error:'Request too large'})}
   let body;try{body=JSON.parse(raw)}catch{return json(res,400,{ok:false,error:'Invalid JSON'})}
   const v=validate(body);if(!v)return json(res,400,{ok:false,error:'Please check the enquiry form'});
   const id=randomUUID();await mkdir(dataDir,{recursive:true,mode:0o700});await appendFile(resolve(dataDir,'enquiries.ndjson'),JSON.stringify({id,createdAt:new Date().toISOString(),...v})+'\n',{mode:0o600});return json(res,201,{ok:true,id});
  }
  if(!['GET','HEAD'].includes(req.method)){res.writeHead(405);return res.end('Method not allowed')}
  const path=decodeURIComponent(url.pathname)==='/'?'/index.html':decodeURIComponent(url.pathname);
  const file=resolve(publicDir,'.'+path);
  if(!file.startsWith(publicDir+sep)){res.writeHead(403);return res.end('Forbidden')}
  const type=types[extname(file)];if(!type){res.writeHead(404);return res.end('Not found')}
  const bytes=await readFile(file);res.writeHead(200,{'Content-Type':type,'X-Content-Type-Options':'nosniff','Cache-Control':extname(file)==='.webp'?'public, max-age=86400':'no-cache'});res.end(req.method==='HEAD'?undefined:bytes)
 }catch(e){if(!res.headersSent)res.writeHead(e.code==='ENOENT'?404:500);res.end(e.code==='ENOENT'?'Not found':'Unable to process request')}
});
server.listen(Number(process.env.PORT||3000),'0.0.0.0',()=>console.log('SMS website: http://localhost:'+server.address().port));

