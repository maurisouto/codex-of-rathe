import { load, legalActions, step, replay, outcome, totalDamage, score, breakdown } from './initial-tokens/engine.mjs';
import {powerInZone} from './initial-tokens/engine.mjs';
import { CARDS, HEROES, WEAPONS } from './initial-tokens/registry.mjs';
const {puzzles,certificates}=await fetch('/data.json').then(r=>r.json());
puzzles.sort((a,b)=>Number(b.versions.schema)-Number(a.versions.schema));
const $=id=>document.getElementById(id);
let puzzle=puzzles[0],state=load(puzzle),certificate=certificates.find(c=>c.id===puzzle.id);
let lookedAt=new Set(),knownCards=new Set();
const text=(tag,value)=>{const el=document.createElement(tag);el.textContent=value;return el;};
const label=uid=>!uid?'':!knownCards.has(uid)?'Face-down card':`${CARDS[state.cards[uid]].name} [pitch ${CARDS[state.cards[uid]].pitch}; ${uid}]`;
function updatePresentation(){
 const remember=uid=>{if(typeof uid==='string'&&Object.hasOwn(state.cards,uid))knownCards.add(uid);};
 knownCards=new Set();
 for(const zone of ['hand','arsenal','graveyard','pitch','chain','banish'])for(const uid of [...(puzzle.initial[zone]??[]),...(state[zone]??[])])remember(uid);
 for(const item of [...(puzzle.initial.arena??[]),...(state.arena??[])])remember(item.uid);
 for(const layer of state.stack??[])remember(layer.card);
 for(const h of state.history){
  for(const uid of [h.action.card,h.action.bottom,h.action.burn,...(h.action.pitch??[]),...(h.action.cards??[])])remember(uid);
  for(const e of h.events){remember(e.card);remember(e.old);if(e.type==='look'&&e.card)lookedAt.add(e.card);}
 }
 // Dash I/O may inspect only the current top at priority, not the next top during item resolution.
 if(state.hero==='dash-io'&&!state.stack?.length&&state.deck[0])lookedAt.add(state.deck[0]);
 for(const uid of lookedAt)remember(uid);
}
const needsKanoLook=()=>state.stack?.at(-1)?.kind==='kano'&&state.deck[0]&&!lookedAt.has(state.deck[0]);
function publicReport(value){
 if(typeof value==='string'&&Object.hasOwn(state.cards,value))return label(value);
 if(Array.isArray(value))return value.map(publicReport);
 if(value&&typeof value==='object')return Object.fromEntries(Object.entries(value).map(([k,v])=>[k,publicReport(v)]));
 return value;
}

function actionLabel(a){
 const pitch=a.pitch?.length?' • pitch '+a.pitch.map(label).join(', '):'';
 if(a.kind==='finish')return 'Finish puzzle';
 if(a.kind==='close-chain')return 'Close combat chain';
 if(a.kind==='resolve-attack')return 'Pass reactions and resolve attack';
 if(a.kind==='uzuri')return 'Uzuri: banish and reveal '+label(a.card);
 if(a.kind==='discard')return 'Mighty Windup: discard '+label(a.card)+' to create Might';
 if(a.kind==='terra-finish')return 'Terra: pay 1 at the assumed pre-Finish boundary (no further attacks)'+pitch;
 if(a.kind==='puffin')return 'Puffin: tap and destroy Gold → Golden Cog'+(a.crank?' • Crank':' • retain steam');
 if(a.kind==='kassai')return 'Kassai: banish '+a.cards.map(label).join(', ')+' → next weapon hit creates Gold';
 if(a.kind==='gold')return 'Gold: pay 2, destroy and draw (go again)'+pitch;
 if(a.kind==='item')return 'Backup Protocol: pay 2 and destroy '+label(a.item)+' → retrieve '+label(a.card)+pitch;
 if(a.kind==='io-play')return 'Dash I/O: play '+label(a.card)+' as instant (printed cost + 1 resource)'+pitch;
 if(a.kind==='hero')return (state.hero==='fai-rising-rebellion'?'Retrieve '+label(a.card)+' (cost '+Math.max(0,3-state.chainLinks.filter(l=>l.talents.includes('Draconic')).length)+' resources)':'Create Embodiment of Lightning (cost 2 resources)')+pitch;
 if(a.kind==='weapon'){const w=state.weapons?.find(w=>w.uid===a.weapon)??state.weapon;return (a.ability==='load'?'Load ':a.ability==='attack'?'Attack with ':'Activate ')+CARDS[w.id].name+' ['+(a.weapon??'weapon')+']'+pitch;}
 if(a.kind==='kano')return 'Activate Kano (3 resources)'+pitch;
 if(a.kind==='resolve')return state.roster?'Resolve item'+(a.crank?' • Crank':' • retain steam'):'Resolve top layer'+(a.banish?' • banish top card and gain instant permission':' • no banish');
 return 'Play '+label(a.card)+pitch+(a.bottom?' • bottom '+label(a.bottom):'')+(a.mode?' • mode '+a.mode:'')+(a.boost?' • BOOST':'')+(a.burn?' • banish graveyard '+label(a.burn):'')+(state.roster&&CARDS[state.cards[a.card]]?.effects.item?(a.crank?' • Crank':' • retain steam'):'');
}
for(const p of puzzles){const number=p.id.match(/(?:^|-)([0-9]+)(?:-|$)/)?.[1]??'';const option=text('option',`${p.versions.schema==='7'?'[Initial tokens]':['5','6'].includes(p.versions.schema)?'[Value experiment]':p.versions.schema==='4'?'[Phase III]':p.versions.schema==='3'?'[Phase II]':'[Regression]'} Puzzle ${number} — ${CARDS[p.hero].name}`);option.value=p.id;$('puzzle').append(option);}
function reset(){puzzle=puzzles.find(p=>p.id===$('puzzle').value);certificate=certificates.find(c=>c.id===puzzle.id);state=load(puzzle);lookedAt=new Set();render();}
$('puzzle').onchange=reset;$('restart').onclick=reset;
function cardView(uid,zone){
 const c=CARDS[state.cards[uid]],el=document.createElement('article');el.dataset.cardId=c.id;el.dataset.cardUid=uid;
 if(c.art){const img=document.createElement('img');img.src=c.art;img.alt=c.name;img.loading='lazy';img.onerror=()=>img.remove();el.append(img);}
 el.append(text('strong',`${label(uid)} · Cost ${c.cost} · Power ${c.power??'—'}${state.roster&&c.power!==null?' · effective in '+zone+': '+powerInZone(state,uid,zone):''}`),text('p',c.text||'No functional abilities.'),text('small',`${c.classes.join(', ')} · ${c.types.join(', ')} · ${c.abilities.map(a=>`${a.id}: ${a.classification}`).join('; ')||'Blank text'}`));return el;
}
function render(){
 updatePresentation();
 $('brief').replaceChildren(text('h2',CARDS[puzzle.hero].name),text('p',HEROES[puzzle.hero].text),text('p',`${HEROES[puzzle.hero].classification}: ${HEROES[puzzle.hero].semantics}`),text('p',`Objective: ${puzzle.objective.type==='MAXIMUM_VALUE'?'maximize damage + generated-token value':puzzle.objective.type==='MAXIMUM_DAMAGE'?'maximize total damage':`deal at least ${puzzle.objective.threshold} damage`}. ${puzzle.quality.difficulty} (provisional). The ordered deck stays face down until cards are drawn or legitimately inspected. ${state.roster?'Signature weapon(s) and scoped items only.':state.weapon?'Signature weapon equipped; no other equipment or items.':'Weaponless Phase I regression fixture.'} ${puzzle.versions.rules}; catalog ${puzzle.versions.catalog}; Open partial-state compatibility only.`));
 if(state.weapon){const weapon=CARDS[state.weapon.id];$('brief').append(text('h3',weapon.name),text('p',weapon.text),text('p',`Steam ${state.weapon.steam} · Once-per-turn weapon spent ${state.weapon.used} · Hero activation spent ${state.heroUsed}`));}
 for(const w of state.weapons??[])$('brief').append(text('h3',CARDS[w.id].name+' ['+w.uid+']'),text('p',CARDS[w.id].text),text('p',`Steam ${w.steam} · Once-per-turn weapon spent ${w.used} · Hero activation spent ${state.heroUsed} · Hero tapped ${state.heroTapped}`));
 const setup={...puzzle.initial,deck:{count:puzzle.initial.deck.length,presentation:'Face down'},...(puzzle.initialTokens?{initialTokens:puzzle.initialTokens}:{})};
 const initial=document.createElement('details');initial.dataset.initialSetup='true';initial.append(text('summary','Inspect initial setup (deck hidden)'),text('pre',JSON.stringify(publicReport(setup),null,2)));$('brief').append(initial);
 $('stats').textContent=`Damage ${totalDamage(state)} | AP ${state.actionPoints} | Resources ${state.resources} | Attacks ${state.attacks} | Boosts ${state.boosts} | Next eligible attack +${state.buffs.reduce((a,b)=>a+(typeof b==='number'?b:b.power??0),0)} | Pending AP ${state.nextActionPoints} | Physical ${state.physical} | Arcane ${state.arcane??0}`;
 if(state.played)$('stats').textContent+=` | Cards played: attack ${state.played.attack}, non-attack ${state.played.nonAttack}, Lightning ${state.played.lightning} | Earth created ${state.earthMade??0}`;
 if(state.roster)$('stats').textContent+=` | Cranks ${state.counters.crank} | Stealth attacks ${state.counters.stealth} | Draws ${state.drawn} | Six-power discarded ${state.discardedSix} | ${state.pendingAttack?'Reaction Step — attack pending':state.ending?'Pre-Finish boundary — Finish only':'Action window'}`;
 if(state.valueProfile)$('stats').textContent+=` | Value ${score(state)} = damage ${totalDamage(state)} + generated tokens ${breakdown(state).tokenValue} (weights ${puzzle.versions.registry})`;
 if(state.infectProfile)$('stats').textContent+=' | Bloodrot weight 2: assumed opponent does not pay; future value only';
 $('actions').replaceChildren();
 if(needsKanoLook()){
  // The executor's atomic resolve combines look + banish choice. Show its look decision without changing engine state.
  const look=text('button','Resolve Kano — look at the top card');look.dataset.look='kano';look.onclick=()=>{lookedAt.add(state.deck[0]);render();};$('actions').append(look);
 }
 for(const a of needsKanoLook()?[]:legalActions(state)){const button=text('button',actionLabel(a));button.dataset.action=JSON.stringify(a);button.onclick=()=>{state=step(state,a);render();};$('actions').append(button);}
 $('zones').replaceChildren();
 for(const zone of ['hand','arsenal','deck','pitch','chain','graveyard','banish']){
  const el=document.createElement('details');el.dataset.zone=zone;el.open=['hand','arsenal','deck'].includes(zone);el.append(text('summary',`${zone} (${state[zone].length})`));
  if(zone==='deck'){
   el.append(text('p','Top first. Unseen positions stay face down.'));
   if(state.hero==='dash-io'&&!state.stack?.length&&state.deck.length)el.append(text('p','Dash I/O: the current top card may be inspected.'));
   if(state.stack?.at(-1)?.kind==='kano'&&lookedAt.has(state.deck[0]))el.append(text('p','Kano look: choose whether to banish the inspected top card.'));
  }
  for(const [index,uid] of state[zone].entries()){
   if(zone==='deck'&&!lookedAt.has(uid)){const back=document.createElement('article');back.className='card-back';back.dataset.faceDown='true';back.setAttribute('aria-label',`Face-down deck card ${index+1}`);back.append(text('strong','Face down'),text('small',`Deck position ${index+1}`));el.append(back);}
   else el.append(cardView(uid,zone));
  }
  $('zones').append(el);
 }
 if(state.stack){const stack=document.createElement('details');stack.open=true;stack.append(text('summary','Stack (top last), instant permissions and next-arcane bonuses'),text('pre',JSON.stringify(publicReport({stack:state.stack,permissions:(state.instantPermissions??[]).map(label),nextArcane:state.arcaneBuffs,pendingAttack:state.pendingAttack}),null,2)));$('zones').append(stack);}
 if(state.chainLinks){const panel=document.createElement('details');panel.open=true;panel.append(text('summary',`Current combat chain: ${state.chainLinks.length} links (${state.chainLinks.filter(l=>l.talents.includes('Draconic')).length} Draconic)`),text('pre',JSON.stringify(state.chainLinks,null,2)));$('zones').append(panel);const tokens=document.createElement('details');tokens.open=true;tokens.append(text('summary',`Tokens (${state.tokens.length})`));for(const t of state.tokens)tokens.append(text('p',`${t.uid}: ${CARDS[t.card].name} — ${CARDS[t.card].text} · Controller ${t.controller??'player'} · Steam ${t.steam??0}`));$('zones').append(tokens);}
 if(state.roster){const arena=document.createElement('details');arena.open=true;arena.append(text('summary',`Arena items (${state.arena.length})`));for(const item of state.arena)arena.append(text('p',`Steam ${item.steam}`),cardView(item.uid,'arena'));$('zones').append(arena);const modifiers=document.createElement('details');modifiers.append(text('summary','Pending modifiers and delayed effects'),text('pre',JSON.stringify({buffs:state.buffs,goldPending:state.goldPending},null,2)));$('zones').append(modifiers);}
 $('history').replaceChildren(...state.history.map((h,i)=>{const el=document.createElement('details');el.append(text('summary',`${i+1}. ${actionLabel(h.action)}`),text('pre',JSON.stringify(publicReport(h.events),null,2)));return el;}));
 $('solution').replaceChildren();$('result').textContent='';
 if(state.terminal){
  const result=outcome(puzzle,state,certificate.maximum);$('result').textContent=`${result.success?'Objective met':'Objective not met'} — ${state.valueProfile?score(state)+' value ('+totalDamage(state)+' damage + '+breakdown(state).tokenValue+' generated-token value)':totalDamage(state)+' damage'}. Verified maximum: ${certificate.maximum}.`;
  $('solution').append(text('h2','Reference solution'),text('p','Replay the certified line to reveal cards through its real actions. Unseen deck identities remain hidden.'),text('p',`${certificate.solutions.length} saved reference traces; ${certificate.states} explored states.`),text('ol',''));
  const list=$('solution').querySelector('ol');for(const a of certificate.solutions[0])list.append(text('li',actionLabel(a)));
  const button=text('button','Replay reference solution');button.id='reference';button.onclick=()=>{lookedAt=new Set();state=replay(puzzle,certificate.solutions[0]);render();};$('solution').append(button);
 }
}
render();
