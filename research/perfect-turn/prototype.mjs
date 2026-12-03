import { load, legalActions, step, replay, outcome, totalDamage } from './engine.mjs';
import { CARDS, HEROES, WEAPONS } from './registry.mjs';
const {puzzles,certificates}=await fetch('/data.json').then(r=>r.json());
puzzles.sort((a,b)=>Number(b.versions.schema==='3')-Number(a.versions.schema==='3'));
const $=id=>document.getElementById(id);
let puzzle=puzzles[0],state=load(puzzle),certificate=certificates.find(c=>c.id===puzzle.id);
const text=(tag,value)=>{const el=document.createElement(tag);el.textContent=value;return el;};
const label=uid=>uid?`${CARDS[state.cards[uid]].name} [pitch ${CARDS[state.cards[uid]].pitch}; ${uid}]`:'';
const actionLabel=a=>a.kind==='finish'?'Finish puzzle':a.kind==='close-chain'?'Close combat chain':a.kind==='hero'?`${state.hero==='fai-rising-rebellion'?'Retrieve '+label(a.card)+' (cost '+Math.max(0,3-state.chainLinks.filter(l=>l.talents.includes('Draconic')).length)+' resources)':'Create Embodiment of Lightning (cost 2 resources)'}${a.pitch.length?' • pitch '+a.pitch.map(label).join(', '):''}`:a.kind==='weapon'?`${a.ability==='attack'?'Attack with':a.ability==='load'?'Load':'Activate'} ${CARDS[state.weapon.id].name} (cost ${a.ability==='load'?1:WEAPONS[state.weapon.id].cost} resources)${a.pitch.length?' • pitch '+a.pitch.map(label).join(', '):''}`:a.kind==='kano'?`Activate Kano (3 resources)${a.pitch.length?' • pitch '+a.pitch.map(label).join(', '):''}`:a.kind==='resolve'?`Resolve top layer${a.banish?' • banish top card and gain instant permission':' • no banish'}`:`Play ${label(a.card)}${a.pitch.length?' • pitch '+a.pitch.map(label).join(', '):''}${a.bottom?' • bottom '+label(a.bottom):''}${a.mode?' • mode '+a.mode:''}${a.boost?' • BOOST':''}${a.burn?' • banish graveyard '+label(a.burn):''}`;
for(const p of puzzles){const option=text('option',`${p.versions.schema==='3'?'[Phase II]':'[Regression]'} ${p.id} — ${p.quality.theme}`);option.value=p.id;$('puzzle').append(option);}
function reset(){puzzle=puzzles.find(p=>p.id===$('puzzle').value);certificate=certificates.find(c=>c.id===puzzle.id);state=load(puzzle);render();}
$('puzzle').onchange=reset;$('restart').onclick=reset;
function cardView(uid){
 const c=CARDS[state.cards[uid]],el=document.createElement('article');
 if(c.art){const img=document.createElement('img');img.src=c.art;img.alt=c.name;img.loading='lazy';img.onerror=()=>img.remove();el.append(img);}
 el.append(text('strong',`${label(uid)} · Cost ${c.cost} · Power ${c.power??'—'}`),text('p',c.text||'No functional abilities.'),text('small',`${c.classes.join(', ')} · ${c.types.join(', ')} · ${c.abilities.map(a=>`${a.id}: ${a.classification}`).join('; ')||'Blank text'}`));return el;
}
function render(){
 $('brief').replaceChildren(text('h2',CARDS[puzzle.hero].name),text('p',HEROES[puzzle.hero].text),text('p',`${HEROES[puzzle.hero].classification}: ${HEROES[puzzle.hero].semantics}`),text('p',`Objective: ${puzzle.objective.type==='MAXIMUM_DAMAGE'?'maximize total damage':`deal at least ${puzzle.objective.threshold} damage`}. ${puzzle.quality.difficulty} (provisional). All remaining deck cards are known. ${state.weapon?'Signature weapon equipped; no other equipment or items.':'Weaponless Phase I regression fixture.'} ${puzzle.versions.rules}; catalog ${puzzle.versions.catalog}; Open partial-state compatibility only.`));
 if(state.weapon){const weapon=CARDS[state.weapon.id];$('brief').append(text('h3',weapon.name),text('p',weapon.text),text('p',`Steam ${state.weapon.steam} · Once-per-turn weapon spent ${state.weapon.used} · Hero activation spent ${state.heroUsed}`));}
 const initial=document.createElement('details');initial.append(text('summary','Inspect complete initial state'),text('pre',JSON.stringify(puzzle.initial,null,2)));$('brief').append(initial);
 $('stats').textContent=`Damage ${totalDamage(state)} | AP ${state.actionPoints} | Resources ${state.resources} | Attacks ${state.attacks} | Boosts ${state.boosts} | Next eligible attack +${state.buffs.reduce((a,b)=>a+b,0)} | Pending AP ${state.nextActionPoints} | Physical ${state.physical} | Arcane ${state.arcane??0}`;
 if(state.played)$('stats').textContent+=` | Cards played: attack ${state.played.attack}, non-attack ${state.played.nonAttack}, Lightning ${state.played.lightning} | Earth created ${state.earthMade}`;
 $('actions').replaceChildren();
 for(const a of legalActions(state)){const button=text('button',actionLabel(a));button.dataset.action=JSON.stringify(a);button.onclick=()=>{state=step(state,a);render();};$('actions').append(button);}
 $('zones').replaceChildren();
 for(const zone of ['hand','arsenal','deck','pitch','chain','graveyard','banish']){
  const el=document.createElement('details');el.open=['hand','arsenal'].includes(zone);el.append(text('summary',`${zone} (${state[zone].length})`));
  for(const uid of state[zone])el.append(cardView(uid));$('zones').append(el);
 }
 if(state.stack){const stack=document.createElement('details');stack.open=true;stack.append(text('summary','Stack (top last), instant permissions and next-arcane bonuses'),text('pre',JSON.stringify({stack:state.stack,permissions:state.instantPermissions.map(label),nextArcane:state.arcaneBuffs},null,2)));$('zones').append(stack);}
 if(state.chainLinks){const panel=document.createElement('details');panel.open=true;panel.append(text('summary',`Current combat chain: ${state.chainLinks.length} links (${state.chainLinks.filter(l=>l.talents.includes('Draconic')).length} Draconic)`),text('pre',JSON.stringify(state.chainLinks,null,2)));$('zones').append(panel);const tokens=document.createElement('details');tokens.open=true;tokens.append(text('summary',`Tokens (${state.tokens.length})`));for(const t of state.tokens)tokens.append(text('p',`${t.uid}: ${CARDS[t.card].name} — ${CARDS[t.card].text}`));$('zones').append(tokens);}
 $('history').replaceChildren(...state.history.map((h,i)=>{const el=document.createElement('details');el.append(text('summary',`${i+1}. ${actionLabel(h.action)}`),text('pre',JSON.stringify(h.events,null,2)));return el;}));
 $('solution').replaceChildren();$('result').textContent='';
 if(state.terminal){
  const result=outcome(puzzle,state,certificate.maximum);$('result').textContent=`${result.success?'Objective met':'Objective not met'} — ${totalDamage(state)} damage. Verified maximum: ${certificate.maximum}.`;
  $('solution').append(text('h2','Reference solution'),text('p',puzzle.quality.explanation),text('p',`${certificate.solutions.length} saved reference traces; ${certificate.states} explored states.`),text('ol',''));
  const list=$('solution').querySelector('ol');for(const a of certificate.solutions[0])list.append(text('li',actionLabel(a)));
  const button=text('button','Replay reference solution');button.id='reference';button.onclick=()=>{state=replay(puzzle,certificate.solutions[0]);render();};$('solution').append(button);
 }
}
render();
