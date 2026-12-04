import assert from 'node:assert/strict';
import {mkdirSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';
const origin=process.env.PERFECT_TURN_URL??'http://127.0.0.1:4179';
const cdp=process.env.PERFECT_TURN_CDP??'http://127.0.0.1:9337';
const screenshotDir=process.env.PERFECT_TURN_SCREENSHOT_DIR??'/tmp/perfect-turn-deck';
mkdirSync(screenshotDir,{recursive:true});
const {puzzles,certificates}=await fetch(origin+'/data.json').then(r=>r.json());
const version=await fetch(cdp+'/json/version').then(r=>r.json());
const socket=new WebSocket(version.webSocketDebuggerUrl),pending=new Map();let id=0;
socket.onmessage=({data})=>{const msg=JSON.parse(data);if(msg.id){const p=pending.get(msg.id);pending.delete(msg.id);msg.error?p.reject(new Error(msg.error.message)):p.resolve(msg.result);}};
await new Promise((resolve,reject)=>{socket.onopen=resolve;socket.onerror=reject;});
const send=(method,params={},sessionId)=>new Promise((resolve,reject)=>{const n=++id;pending.set(n,{resolve,reject});socket.send(JSON.stringify({id:n,method,params,...(sessionId?{sessionId}:{})}));});
const {browserContextId}=await send('Target.createBrowserContext');const results=[];
try{
 const {targetId}=await send('Target.createTarget',{url:'about:blank',browserContextId});
 const {sessionId}=await send('Target.attachToTarget',{targetId,flatten:true});await send('Runtime.enable',{},sessionId);
 const evaluate=async expression=>{const r=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true},sessionId);if(r.exceptionDetails)throw new Error(r.exceptionDetails.exception?.description??r.exceptionDetails.text);return r.result.value;};
 await send('Page.navigate',{url:origin},sessionId);
 const deadline=Date.now()+10000;while(!await evaluate(`document.querySelectorAll('#puzzle option').length===${puzzles.length}`)){if(Date.now()>deadline)throw new Error('Prototype did not load.');await new Promise(r=>setTimeout(r,100));}
 const select=async id=>{await evaluate(`document.getElementById('puzzle').value=${JSON.stringify(id)};document.getElementById('puzzle').dispatchEvent(new Event('change'));`);return puzzles.find(p=>p.id===id);};
 const click=async action=>{const ok=await evaluate(`(()=>{const b=[...document.querySelectorAll('#actions button')].find(b=>b.dataset.action===${JSON.stringify(JSON.stringify(action))});if(!b)return false;b.click();return true;})()`);assert.ok(ok,JSON.stringify(action));};
 const choose=async predicate=>{const a=await evaluate(`(()=>{const b=[...document.querySelectorAll('#actions button[data-action]')].find(b=>(${predicate})(JSON.parse(b.dataset.action)));return b?JSON.parse(b.dataset.action):null;})()`);assert.ok(a,predicate);await click(a);return a;};
 const snapshot=()=>evaluate(`(()=>{const d=document.querySelector('[data-zone=deck]');return {backs:d.querySelectorAll('[data-face-down]').length,faceUp:[...d.querySelectorAll('[data-card-uid]')].map(e=>e.dataset.cardUid),imagesOnBacks:d.querySelectorAll('[data-face-down] img').length,hand:[...document.querySelectorAll('[data-zone=hand] [data-card-uid]')].map(e=>e.dataset.cardUid),arsenal:[...document.querySelectorAll('[data-zone=arsenal] [data-card-uid]')].map(e=>e.dataset.cardUid),setup:JSON.parse(document.querySelector('[data-initial-setup] pre').textContent),history:document.getElementById('history').children.length,stats:document.getElementById('stats').textContent,body:document.body.textContent};})()`);
 async function screenshot(name){
  await evaluate("document.querySelectorAll('#zones details').forEach(d=>d.open=['hand','arsenal','deck'].includes(d.dataset.zone))");
  const clip=await evaluate("(()=>{const r=document.getElementById('zones').getBoundingClientRect();return {x:r.x+scrollX,y:r.y+scrollY,width:r.width,height:r.height,scale:1};})()");
  const{data}=await send('Page.captureScreenshot',{format:'png',captureBeyondViewport:true,clip},sessionId);writeFileSync(join(screenshotDir,name),Buffer.from(data,'base64'));
 }
 for(const width of [390,1280]){
  await send('Emulation.setDeviceMetricsOverride',{width,height:900,deviceScaleFactor:1,mobile:width===390},sessionId);
  const gold=await select('damage-kassai-71-gold-and-blades');const hidden=gold.initial.deck[0];let before=await snapshot();assert.equal(before.backs,1);assert.deepEqual(before.faceUp,[]);assert.equal(before.imagesOnBacks,0);assert.deepEqual(before.hand,gold.initial.hand);assert.deepEqual(before.arsenal,gold.initial.arsenal);assert.deepEqual(before.setup.deck,{count:1,presentation:'Face down'});assert.ok(!before.body.includes('; '+hidden+']'));
  if(width===1280)await screenshot('gold-before-draw.png');
  await choose("a=>a.kind==='gold'&&a.pitch.length===1&&a.pitch[0]==='c4'");let after=await snapshot();assert.equal(after.backs,0);assert.ok(after.hand.includes(hidden));assert.ok(after.body.includes('; '+hidden+']'));assert.equal(after.history,1);if(width===1280)await screenshot('gold-after-draw.png');
  await evaluate("document.getElementById('restart').click()");after=await snapshot();assert.equal(after.backs,1);assert.ok(!after.hand.includes(hidden));assert.ok(!after.body.includes('; '+hidden+']'));results.push({width,scenario:'Gold real draw/reveal and Restart hide',passed:true});

  await select('damage-kassai-71-gold-and-blades');await choose("a=>a.kind==='finish'");let finished=await snapshot();assert.ok(!finished.body.includes('; '+hidden+']'));assert.ok(await evaluate("document.getElementById('solution').textContent.includes('Face-down card')"));
  await evaluate("document.getElementById('reference').click()");finished=await snapshot();assert.ok(finished.body.includes('; '+hidden+']'));assert.equal(finished.backs,0);results.push({width,scenario:'Unseen reference identities stay hidden until real reference replay',passed:true});

  const mode=await select('ira-04-strike-fork');const modeDraw=mode.initial.deck[0];before=await snapshot();assert.equal(before.backs,1);assert.ok(!before.body.includes('Snatch'));await choose("a=>a.kind==='play'&&a.mode==='draw'");after=await snapshot();assert.ok(after.hand.includes(modeDraw));assert.ok(after.body.includes('Snatch'));assert.equal(after.backs,1);assert.deepEqual(after.faceUp,[]);await evaluate("document.getElementById('restart').click()");assert.ok(!(await snapshot()).body.includes('Snatch'));results.push({width,scenario:'Attack draw mode reveals unique hidden card without initial inspector/title leak',passed:true});

  const hit=await select('ira-03-borrowed-tempo'),hitUid=hit.initial.deck[0];for(const a of certificates.find(c=>c.id===hit.id).solutions[0]){await click(a);if((await snapshot()).hand.includes(hitUid))break;}after=await snapshot();assert.ok(after.hand.includes(hitUid));assert.equal(after.backs,0);results.push({width,scenario:'On-hit draw reveals card normally',passed:true});

  const boost=await select('dash-05-mixed-fuel'),fuel=boost.initial.deck[0];assert.equal((await snapshot()).backs,2);await choose("a=>a.kind==='play'&&a.boost===true");after=await snapshot();assert.equal(after.backs,1);assert.equal(after.faceUp.length,0);assert.ok(await evaluate(`!!document.querySelector('[data-zone=banish] [data-card-uid="${fuel}"]')`));results.push({width,scenario:'Boost reveals only the actual banished fuel, not the next top',passed:true});

  const io=await select('iii-io-56-permission-and-crank');before=await snapshot();assert.deepEqual(before.faceUp,[io.initial.deck[0]]);assert.equal(before.backs,1);await choose("a=>a.kind==='io-play'");after=await snapshot();assert.equal(after.backs,1);assert.deepEqual(after.faceUp,[]);await choose("a=>a.kind==='resolve'&&a.crank===true");after=await snapshot();assert.deepEqual(after.faceUp,[io.initial.deck[1]]);assert.equal(after.backs,0);results.push({width,scenario:'Dash I/O shows only legitimate top and waits through unresolved item',passed:true});

  const kano=await select('kano-13-beyond-one-action');assert.equal((await snapshot()).backs,2);await choose("a=>a.kind==='kano'");before=await snapshot();assert.equal(before.backs,2);assert.ok(await evaluate("!!document.querySelector('[data-look=kano]')"));await evaluate("document.querySelector('[data-look=kano]').click()");after=await snapshot();assert.equal(after.stats,before.stats);assert.equal(after.history,before.history);assert.deepEqual(after.faceUp,[kano.initial.deck[0]]);assert.equal(after.backs,1);await choose("a=>a.kind==='resolve'&&a.banish===false");assert.deepEqual((await snapshot()).faceUp,[kano.initial.deck[0]]);
  await evaluate("document.getElementById('restart').click()");assert.equal((await snapshot()).backs,2);await choose("a=>a.kind==='kano'");await evaluate("document.querySelector('[data-look=kano]').click()");await choose("a=>a.kind==='resolve'&&a.banish===true");after=await snapshot();assert.equal(after.backs,1);assert.deepEqual(after.faceUp,[]);results.push({width,scenario:'Kano explicit presentation look does not mutate engine counters/history; next top stays hidden',passed:true});
  assert.equal(await evaluate('document.documentElement.scrollWidth>document.documentElement.clientWidth'),false);
 }
 console.log(JSON.stringify({browser:version.Browser,cases:results.length,screenshots:['gold-before-draw.png','gold-after-draw.png'],results},null,2));
}finally{await send('Target.disposeBrowserContext',{browserContextId});socket.close();}
