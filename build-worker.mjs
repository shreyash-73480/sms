import {readdir,readFile,writeFile,mkdir,cp,rm} from 'node:fs/promises';
import {extname,join} from 'node:path';
const mime={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.svg':'image/svg+xml','.webp':'image/webp'};
const assets={};
async function walk(dir){for(const e of await readdir(dir,{withFileTypes:true})){const path=join(dir,e.name);if(e.isDirectory())await walk(path);else assets['/'+path.replace(/^public\//,'')]={type:mime[extname(path)],data:(await readFile(path)).toString('base64')}}}
await walk('public');await rm('dist',{recursive:true,force:true});await mkdir('dist/server',{recursive:true});await mkdir('dist/.openai',{recursive:true});await cp('.openai/hosting.json','dist/.openai/hosting.json');await cp('drizzle','dist/drizzle',{recursive:true});
const validation=(await readFile('validate.mjs','utf8')).replaceAll('export ','');const handler=await readFile('worker/handler.mjs','utf8');
await writeFile('dist/server/index.js','const assets='+JSON.stringify(assets)+';\n'+validation+'\n'+handler);
console.log('Worker built with '+Object.keys(assets).length+' assets.');
