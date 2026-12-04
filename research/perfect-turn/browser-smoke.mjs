import assert from 'node:assert/strict';
import { writeFileSync } from 'node:fs';
const origin=process.env.PERFECT_TURN_URL??'http://127.0.0.1:4179';
const cdp=process.env.PERFECT_TURN_CDP??'http://127.0.0.1:9337';
const {puzzles,certificates}=await fetch(origin+'/data.json').then(r=>r.json());
const version=await fetch(cdp+'/json/version').then(r=>r.json());
const socket=new WebSocket(version.webSocketDebuggerUrl),pending=new Map();let id=0;
socket.onmessage=({data})=>{const msg=JSON.parse(data);if(msg.id){const p=pending.get(msg.id);pending.delete(msg.id);msg.error?p.reject(new Error(msg.error.message)):p.resolve(msg.result);}};
await new Promise((resolve,reject)=>{socket.onopen=resolve;socket.onerror=reject;});
const send=(method,params={},sessionId)=>new Promise((resolve,reject)=>{const n=++id;pending.set(n,{resolve,reject});socket.send(JSON.stringify({id:n,method,params,...(sessionId?{sessionId}:{})}));});
const {browserContextId}=await send('Target.createBrowserContext');
const results=[];
try {
 const {targetId}=await send('Target.createTarget',{url:'about:blank',browserContextId});
 const {sessionId}=await send('Target.attachToTarget',{targetId,flatten:true});
 await send('Runtime.enable',{},sessionId);
 const evaluate=async expression=>{const r=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true},sessionId);if(r.exceptionDetails)throw new Error(r.exceptionDetails.exception?.description??r.exceptionDetails.text);return r.result.value;};
 await send('Page.navigate',{url:origin},sessionId);
 const deadline=Date.now()+10000;
 while(!await evaluate(`document.querySelectorAll('#puzzle option').length===${puzzles.length}`)){if(Date.now()>deadline)throw new Error('Prototype did not load.');await new Promise(r=>setTimeout(r,100));}
 for(const width of [390,1280]) {
  await send('Emulation.setDeviceMetricsOverride',{width,height:900,deviceScaleFactor:1,mobile:width===390},sessionId);
  for(const p of puzzles) {
   const cert=certificates.find(c=>c.id===p.id);
   await evaluate(`document.getElementById('puzzle').value=${JSON.stringify(p.id)}; document.getElementById('puzzle').dispatchEvent(new Event('change'));`);
   assert.ok(await evaluate("document.getElementById('stats').textContent.includes('Damage 0 | AP 1 | Resources 0')"));
   assert.equal(await evaluate("document.getElementById('reference')===null"),true);
   const visibleTop=p.hero==='dash-io'&&p.initial.deck.length?1:0;
   assert.equal(await evaluate("document.querySelectorAll('[data-zone=deck] article[data-face-down]').length"),p.initial.deck.length-visibleTop);
   assert.equal(await evaluate("document.querySelectorAll('[data-zone=deck] article[data-card-uid]').length"),visibleTop);
   assert.equal(await evaluate("document.querySelectorAll('[data-zone=deck] [data-face-down] img').length"),0);
   assert.equal(await evaluate("JSON.parse(document.querySelector('[data-initial-setup] pre').textContent).deck.count"),p.initial.deck.length);

   for(const action of cert.solutions[0]) {
    await evaluate("document.querySelector('[data-look=\"kano\"]')?.click()");
    const found=await evaluate(`(()=>{const b=[...document.querySelectorAll('#actions button')].find(b=>b.dataset.action===${JSON.stringify(JSON.stringify(action))});if(!b)return false;b.click();return true;})()`);
    assert.ok(found,`${p.id}: reference action not selectable`);
   }
   const result=await evaluate("document.getElementById('result').textContent");assert.ok(result.includes(`Objective met — ${cert.maximum} ${p.objective.type==='MAXIMUM_VALUE'?'value':'damage'}`),result);
   if(p.objective.type==='MAXIMUM_VALUE'){
    const b=cert.referenceBreakdowns[0];assert.ok(result.includes(`${b.damage} damage + ${b.tokenValue} generated-token value`));
    assert.ok(await evaluate(`document.getElementById('stats').textContent.includes(${JSON.stringify(p.versions.registry)})`));
    if(p.versions.schema==='6'&&b.tokens.some(t=>t.type==='bloodrot-pox'&&t.count>0))assert.ok(await evaluate("document.getElementById('zones').textContent.includes('Controller opponent')"));
   }
   assert.equal(await evaluate('document.documentElement.scrollWidth>document.documentElement.clientWidth'),false);
   await evaluate("document.getElementById('reference').click()");
   assert.equal(await evaluate("document.getElementById('result').textContent"),result);
   await evaluate("document.getElementById('restart').click()");
   assert.equal(await evaluate("document.getElementById('history').children.length"),0);
   if(p.versions.schema==='3'){assert.ok(await evaluate(`document.getElementById('brief').textContent.includes(${JSON.stringify(`Steam ${p.initial.weapon.steam} · Once-per-turn weapon spent false · Hero activation spent false`)})`));assert.ok(await evaluate("document.getElementById('zones').textContent.includes('Current combat chain: 0 links')"));assert.ok(await evaluate("document.getElementById('zones').textContent.includes('Tokens (0)')"));}
   if(['4','5','6','7'].includes(p.versions.schema)){assert.ok(await evaluate("document.getElementById('zones').textContent.includes('Current combat chain: 0 links')"));assert.ok(await evaluate(`document.getElementById('zones').textContent.includes('Tokens (${p.initialTokens?p.initialTokens.reduce((n,t)=>n+t.count,0):p.initial.tokens.length})')`));assert.ok(await evaluate("document.getElementById('brief').textContent.includes('Hero activation spent false · Hero tapped false')"));assert.ok(await evaluate("!document.getElementById('stats').textContent.includes('Reaction Step')"));}
   results.push({id:p.id,width,...(p.objective.type==='MAXIMUM_VALUE'?{value:cert.maximum}:{damage:cert.maximum}),passed:true});
  }
 }
 const {data}=await send('Page.captureScreenshot',{format:'png',captureBeyondViewport:true},sessionId);
 writeFileSync(process.env.PERFECT_TURN_SCREENSHOT??'/tmp/perfect-turn-prototype.png',Buffer.from(data,'base64'));
 console.log(JSON.stringify({browser:version.Browser,cases:results.length,results},null,2));
}finally{await send('Target.disposeBrowserContext',{browserContextId});socket.close();}
