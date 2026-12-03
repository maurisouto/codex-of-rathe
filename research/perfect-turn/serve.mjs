import http from 'node:http';
import { readFileSync } from 'node:fs';
import { PUZZLES } from './puzzles.mjs';
import { checkCertificate } from './validator.mjs';
const certificates=JSON.parse(readFileSync(new URL('./evidence/certificates.json',import.meta.url)));
for(const p of PUZZLES){const errors=checkCertificate(p,certificates.find(c=>c.id===p.id));if(errors.length)throw new Error(`${p.id}: ${errors.join('; ')} Run certification first.`);}
const files={'/':'prototype.html','/prototype.mjs':'prototype.mjs','/engine.mjs':'engine.mjs','/kano-engine.mjs':'kano-engine.mjs','/registry.mjs':'registry.mjs','/catalog-data.mjs':'catalog-data.mjs'};
const port=Number(process.env.PORT??4179);
http.createServer((req,res)=>{
  const path=new URL(req.url,'http://localhost').pathname;
  if(req.method!=='GET'){res.writeHead(405);res.end();return;}
  res.setHeader('Cache-Control','no-store');
  if(path==='/data.json'){res.setHeader('Content-Type','application/json');res.end(JSON.stringify({puzzles:PUZZLES,certificates}));return;}
  const file=files[path];if(!file){res.writeHead(404);res.end('Not found');return;}
  res.setHeader('Content-Type',file.endsWith('.html')?'text/html; charset=utf-8':'text/javascript; charset=utf-8');
  res.end(readFileSync(new URL(file,import.meta.url)));
}).listen(port,'127.0.0.1',()=>console.log(`Perfect Turn RESEARCH ONLY: http://127.0.0.1:${port} (${PUZZLES.length} technically certified puzzles; PO/Mission C approval pending)`));
