import {spawn} from 'node:child_process';
import {mkdtemp, readFile, readdir, rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';import {join} from 'node:path';import assert from 'node:assert/strict';
import {validate} from './validate.mjs';
const data=await mkdtemp(join(tmpdir(),'sms-test-'));let child=spawn(process.execPath,['server.mjs'],{env:{...process.env,PORT:'0',SMS_DATA_DIR:data},stdio:['ignore','pipe','inherit']});
try{
 const port=await new Promise((res,rej)=>{child.stdout.on('data',b=>{const m=String(b).match(/localhost:(\d+)/);if(m)res(m[1])});child.on('error',rej);setTimeout(()=>rej(new Error('startup timeout')),5000).unref()});const origin='http://127.0.0.1:'+port;
 for(const page of ['/','/services.html','/management.html','/about.html','/contact.html']){let r=await fetch(origin+page);assert.equal(r.status,200);let html=await r.text();assert.match(html,/Siddhata Management Services/);for(const m of html.matchAll(/(?:src|href)="(assets\/[^"]+|style\.css|main\.js|config\.js)"/g)){assert.equal((await fetch(origin+'/'+m[1])).status,200)}}
 const good={name:'Test Person',email:'test@example.com',phone:'+919999999999',service:'marketing',message:'This is an automated test.',website:''};assert.ok(validate(good));assert.equal(validate({...good,email:'bad'}),null);
 const post=body=>fetch(origin+'/api/enquiries',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body)});
 assert.equal((await post({...good,email:'bad'})).status,400);const r=await post(good);assert.equal(r.status,201);const receipt=await r.json();assert.equal(receipt.ok,true);const records=(await readFile(join(data,'enquiries.ndjson'),'utf8')).trim().split('\n').map(JSON.parse);assert.equal(records.length,1);assert.equal(records[0].id,receipt.id);assert.equal(records[0].name,good.name);assert.equal((await fetch(origin+'/data/enquiries.ndjson')).status,404);
 const worker=(await import('./dist/server/index.js')).default;const wr=await worker.fetch(new Request('https://sms.example/services.html'),{});assert.equal(wr.status,200);let saved;const fakeDB={prepare(sql){assert.match(sql,/INSERT INTO enquiries/);return {bind(...args){saved=args;return {async run(){}}}}}};const wrPost=await worker.fetch(new Request('https://sms.example/api/enquiries',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(good)}),{DB:fakeDB});assert.equal(wrPost.status,201);assert.equal(saved[2],good.name);
 console.log('PASS: five pages, linked assets, validation, local enquiry persistence, private data path, worker static response and D1 binding.');
}finally{child.kill();await rm(data,{recursive:true,force:true})}
