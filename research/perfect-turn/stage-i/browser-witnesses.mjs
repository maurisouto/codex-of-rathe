import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
const origin=process.env.PERFECT_TURN_URL??'http://127.0.0.1:4215';
const evidence=JSON.parse(readFileSync(new URL('./authoring.json',import.meta.url)));
const version=await fetch((process.env.PERFECT_TURN_CDP??'http://127.0.0.1:9337')+'/json/version').then(r=>r.json());
const socket=new WebSocket(version.webSocketDebuggerUrl),pending=new Map();let sequence=0;
socket.onmessage=({data})=>{const m=JSON.parse(data);if(m.id){const p=pending.get(m.id);pending.delete(m.id);m.error?p.reject(new Error(m.error.message)):p.resolve(m.result);}};
await new Promise((resolve,reject)=>{socket.onopen=resolve;socket.onerror=reject;});
const send=(method,params={},sessionId)=>new Promise((resolve,reject)=>{const id=++sequence;pending.set(id,{resolve,reject});socket.send(JSON.stringify({id,method,params,...(sessionId?{sessionId}:{})}));});
const {browserContextId}=await send('Target.createBrowserContext');const results=[];
try {
 const {targetId}=await send('Target.createTarget',{url:'about:blank',browserContextId});
 const {sessionId}=await send('Target.attachToTarget',{targetId,flatten:true});
 await send('Runtime.enable',{},sessionId);
 const evaluate=async expression=>{const r=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true},sessionId);if(r.exceptionDetails)throw new Error(r.exceptionDetails.exception?.description??r.exceptionDetails.text);return r.result.value;};
 await send('Page.navigate',{url:origin},sessionId);
 const deadline=Date.now()+10000;
 while(!await evaluate("document.querySelectorAll('#puzzle option').length===68")){if(Date.now()>deadline)throw new Error('Prototype not ready.');await new Promise(r=>setTimeout(r,100));}
 for(const width of [390,1280]){
  await send('Emulation.setDeviceMetricsOverride',{width,height:900,deviceScaleFactor:1,mobile:width===390},sessionId);
  for(const row of evidence.rows)for(const type of ['optimalWitness','losingWitness']){
   await evaluate(`document.getElementById('puzzle').value=${JSON.stringify(row.id)};document.getElementById('puzzle').dispatchEvent(new Event('change'));`);
   for(const action of row[type].trace){
    assert.ok(await evaluate(`(()=>{const b=[...document.querySelectorAll('#actions button')].find(b=>b.dataset.action===${JSON.stringify(JSON.stringify(action))});if(!b)return false;b.click();return true;})()`),`${row.id}: ${JSON.stringify(action)}`);
   }
   const result=await evaluate("document.getElementById('result').textContent");
   assert.ok(result.includes(`${row[type].damage} damage`),result);
   assert.equal(result.includes('Objective met'),type==='optimalWitness');
   assert.equal(await evaluate('document.documentElement.scrollWidth>document.documentElement.clientWidth'),false);
   results.push({id:row.id,width,type,damage:row[type].damage,result,passed:true});
  }
 }
 writeFileSync(new URL('./browser-witnesses.json',import.meta.url),JSON.stringify({browser:version.Browser,cases:results.length,results},null,2)+'\n');
 console.log(`${results.length} optimal/losing UI witnesses passed.`);
}finally{await send('Target.disposeBrowserContext',{browserContextId});socket.close();}
