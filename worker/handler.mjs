export default {
 async fetch(req,env){
  const url=new URL(req.url);
  const json=(status,body)=>new Response(JSON.stringify(body),{status,headers:{'content-type':'application/json','cache-control':'no-store','x-content-type-options':'nosniff'}});
  if(url.pathname==='/api/enquiries'){
   if(req.method!=='POST')return json(405,{ok:false,error:'Method not allowed'});
   if(!String(req.headers.get('content-type')).startsWith('application/json'))return json(415,{ok:false,error:'Expected JSON'});
   const origin=req.headers.get('origin');if(origin&&origin!==url.origin)return json(403,{ok:false,error:'Invalid origin'});
   const length=Number(req.headers.get('content-length'));if(length>16000)return json(413,{ok:false,error:'Request too large'});
   let raw;try{raw=await req.text()}catch{return json(400,{ok:false,error:'Invalid request'})}
   if(raw.length>16000)return json(413,{ok:false,error:'Request too large'});
   let v;try{v=validate(JSON.parse(raw))}catch{return json(400,{ok:false,error:'Invalid JSON'})}
   if(!v)return json(400,{ok:false,error:'Please check the enquiry form'});
   if(!env.DB)return json(503,{ok:false,error:'Enquiry service is temporarily unavailable'});
   try{const id=crypto.randomUUID();await env.DB.prepare('INSERT INTO enquiries (id,created_at,name,email,phone,service,message) VALUES (?,?,?,?,?,?,?)').bind(id,new Date().toISOString(),v.name,v.email,v.phone,v.service,v.message).run();return json(201,{ok:true,id})}catch{return json(503,{ok:false,error:'Unable to record enquiry'})}
  }
  if(!['GET','HEAD'].includes(req.method))return new Response('Method not allowed',{status:405});
  const path=url.pathname==='/'?'/index.html':url.pathname;
  const item=assets[path];if(!item)return new Response('Not found',{status:404});
  const data=Uint8Array.from(atob(item.data),c=>c.charCodeAt(0));
  return new Response(req.method==='HEAD'?null:data,{headers:{'content-type':item.type,'x-content-type-options':'nosniff','cache-control':path.endsWith('.webp')?'public,max-age=86400':'no-cache'}});
 }
};
