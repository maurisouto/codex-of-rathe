// Mechanical TypeScript port of research/perfect-turn/phase-3/validation.mjs; profile behavior is frozen.
import type { RuntimePuzzle, RuntimeAction, RuntimeState, PlayableCard } from '../runtime-types';
import type { CatalogCard, HeroDefinition, WeaponDefinition, MechanicDefinition, FilteredBuff, PitchPerfectAction, EngineEvent, JsonValue, InitialTokenDeclaration } from '../types';
type State = RuntimeState;
type CardZone = 'hand'|'deck'|'arsenal'|'pitch'|'chain'|'graveyard'|'banish';
type Emit = (type: string, data?: Record<string, JsonValue | undefined>) => void;
type Payments = (s: State, cost: number, excluded: (string|null)[]) => string[][];
type Permission = {class?:string;subtype?:string;minimumCost?:number;maximumCost?:number;surcharge?:number;zone?:string;asInstant?:boolean};
import {CARDS,HEROES,ROSTER_WEAPONS,ROSTER_VERSIONS,requiredMechanics} from '../registry';
import {stable} from '../phase-2-baseline/engine';
const keys=(v: unknown,ks: string[])=>v&&typeof v==='object'&&!Array.isArray(v)&&stable(Object.keys(v).sort())===stable([...ks].sort());
const known=(id: unknown)=>typeof id==='string'&&Object.hasOwn(CARDS,id)?CARDS[id]:null;
export const compatible=(c: CatalogCard | null | undefined,h: HeroDefinition)=>c&&c.legalFormats.includes('Open')&&c.legalHeroes.includes(h.family)&&c.classes.some((x)=>['Generic','NotClassed',...h.classes!].includes(x))&&c.talents.every((t)=>h.talents!.includes(t));
export function validate(p: RuntimePuzzle){
 const errors=[];
 if(!keys(p,['id','version','versions','hero','setup','cards','initial','objective','requiredMechanics','quality']))return ['Invalid schema-4 fields.'];
 if(typeof p.id!=='string'||!/^[a-z0-9-]+$/.test(p.id)||!Number.isInteger(p.version)||p.version<1)errors.push('Invalid identity.');
 if(stable(p.versions)!==stable(ROSTER_VERSIONS))errors.push('Roster version mismatch.');
 const h=typeof p.hero==='string'&&Object.hasOwn(ROSTER_WEAPONS,p.hero)?HEROES[p.hero]:null;
 if(!h||known(p.hero)?.status!=='SUPPORTED')return [...errors,'Unsupported hero/variant.'];
 if(!keys(p.setup,['assumptions'])||stable(p.setup.assumptions)!==stable(p.hero==='terra'?['terra-prefinish']:[]))errors.push('Explicit owner assumptions mismatch.');
 const tokens=p.hero==='puffin'?['gold','golden-cog']:p.hero==='kassai'?['gold']:['kayo','terra'].includes(p.hero)?['might']:[];
 if(tokens.some((id)=>known(id)?.status!=='SUPPORTED'))errors.push('Unknown relevant token text.');
 const i=p.initial;
 if(!keys(i,['hand','deck','arsenal','graveyard','arena','resources','actionPoints','weapons','heroUsed','heroTapped','tokens']))return [...errors,'Invalid initial state.'];
 if(['hand','deck','arsenal','graveyard','arena','weapons','tokens'].some((z)=>!Array.isArray(i[z as keyof typeof i])))return [...errors,'Invalid zones.'];
 if(i.hand.length>4||i.arsenal.length>1||i.resources!==0||i.actionPoints!==1||i.heroUsed!==false||i.heroTapped!==false)errors.push('Invalid phase start.');
 if(!p.cards||typeof p.cards!=='object'||Array.isArray(p.cards))return [...errors,'Invalid instance map.'];
 const refs=[...i.hand,...i.deck,...i.arsenal,...i.graveyard,...i.arena.map((x)=>x?.uid)];
 if(refs.some((x)=>typeof x!=='string')||new Set(refs).size!==refs.length||stable([...refs].sort())!==stable(Object.keys(p.cards).sort()))errors.push('Each real card must occupy exactly one initial zone.');
 const copies=Object.create(null);
 for(const [uid,id] of Object.entries(p.cards)){
  const c=known(id);if(p.hero==='kassai'&&c&&/reprise/i.test(c.text))errors.push('Reprise is UNSUPPORTED, including grave/pitch material.');
  if(!/^[a-zA-Z0-9-]+$/.test(uid)||!c||c.status!=='SUPPORTED'||!c.types.includes('Action')||c.abilities.some((a)=>a.classification==='UNSUPPORTED')){errors.push(`Unsupported card ${id}`);continue;}
  if(!compatible(c,h))errors.push(`Class/talent/hero mismatch ${id}`);
  if(p.hero==='dash-io'&&c.effects.grenade)errors.push('Dash I/O grenade responses require a separate attack window; this restricted pool excludes them.');
  if(p.hero==='uzuri'&&(c.effects.prowl||c.effects.modal||c.effects.item||c.effects.draw||c.effects.attackArcane))errors.push('Uzuri isolated pool excludes unresolved on-attack/timing effects.');
  if(c.effects.modal||c.effects.arcane||c.effects.flame||c.effects.burnFlame||c.effects.rupture||c.effects.nextHit||c.effects.arsenalDraw||c.effects.arsenalGoAgain||c.effects.attackArcane)errors.push('Card belongs to another scoped profile.');
  copies[id]=(copies[id]??0)+1;if(copies[id]>2)errors.push(`Copy cap ${id}`);
 }
 if(stable(i.weapons.map((w)=>w?.id))!==stable(ROSTER_WEAPONS[p.hero])||new Set(i.weapons.map((w)=>w?.uid)).size!==i.weapons.length)errors.push('Weapon set/identity mismatch.');
 for(const w of i.weapons){const c=known(w?.id);if(!keys(w,['uid','id','steam','used'])||typeof w.uid!=='string'||!c||c.status!=='SUPPORTED'||!compatible(c,h)||w.used!==false||!Number.isInteger(w.steam)||w.steam<0||w.steam>(w.id==='teklo-plasma-pistol'?1:0))errors.push('Invalid equipped weapon.');}
 if(p.hero==='kayo'&&(i.weapons.length!==1||known(i.weapons[0]?.id)?.subtypes.includes('2H')))errors.push('Kayo has one weapon zone.');
 for(const a of i.arena){const c=known(p.cards[a?.uid]);if(!keys(a,['uid','steam'])||!c?.effects.item||!Number.isInteger(a.steam)||a.steam<0||a.steam>c.effects.steam!)errors.push('Invalid registered item arena state.');}
 if(new Set([...Object.keys(p.cards),...i.weapons.map((w)=>w?.uid),...i.tokens.map((t)=>t?.uid)]).size!==Object.keys(p.cards).length+i.weapons.length+i.tokens.length)errors.push('Global instance identities must be distinct.');
 if(i.tokens.length>2||(!['puffin','kassai'].includes(p.hero)&&i.tokens.length))errors.push('Only explicit Gold may persist into this initial turn.');
 if(new Set(i.tokens.map((t)=>t?.uid)).size!==i.tokens.length)errors.push('Duplicate token identity.');
 for(const t of i.tokens)if(!keys(t,['uid','card','steam'])||typeof t.uid!=='string'||t.card!=='gold'||t.steam!==0)errors.push('Invalid initial token.');
 if(!keys(p.objective,['type','threshold'])||!['MAXIMUM_DAMAGE','MINIMUM_DAMAGE'].includes(p.objective.type)||(p.objective.type==='MAXIMUM_DAMAGE'?p.objective.threshold!==null:!Number.isInteger(p.objective.threshold)||p.objective.threshold!<=0))errors.push('Invalid objective.');
 if(stable(p.requiredMechanics)!==stable(requiredMechanics(p)))errors.push('Mechanics coverage mismatch.');
 if(!keys(p.quality,['theme','difficulty','explanation','risk','approval'])||['theme','explanation','risk'].some((k)=>typeof p.quality[k]!=='string'||!p.quality[k].trim())||!['introductory','intermediate','advanced'].includes(p.quality.difficulty)||p.quality.approval!=='PENDING_PO')errors.push('Invalid quality assessment.');
 return errors;
}
