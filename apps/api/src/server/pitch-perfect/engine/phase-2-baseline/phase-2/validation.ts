// Mechanical TypeScript port of research/perfect-turn/phase-2-baseline/phase-2/validation.mjs; profile behavior is frozen.
import type { RuntimePuzzle, RuntimeAction, RuntimeState, PlayableCard } from '../../runtime-types';
import type { CatalogCard, HeroDefinition, WeaponDefinition, MechanicDefinition, FilteredBuff, PitchPerfectAction, EngineEvent, JsonValue, InitialTokenDeclaration } from '../../types';
type State = RuntimeState<number>;
type CardZone = 'hand'|'deck'|'arsenal'|'pitch'|'chain'|'graveyard'|'banish';
type Emit = (type: string, data?: Record<string, JsonValue | undefined>) => void;
type Payments = (s: State, cost: number, excluded: (string|null)[]) => string[][];
type Permission = {class?:string;subtype?:string;minimumCost?:number;maximumCost?:number;surcharge?:number;zone?:string;asInstant?:boolean};
import {CARDS,HEROES,WEAPONS,PAIRS,EXPANDED_VERSIONS,requiredMechanics} from '../registry';
import {stable} from '../phase-1/engine';
const keys=(v: unknown,list: string[])=>v&&typeof v==='object'&&!Array.isArray(v)&&stable(Object.keys(v).sort())===stable([...list].sort());
const compatible=(c: CatalogCard | null | undefined,h: HeroDefinition)=>c&&c.legalFormats.includes('Open')&&c.legalHeroes.includes(h.family)&&c.classes.every((x)=>['Generic','NotClassed',h.class].includes(x))&&c.talents.every((t)=>(h.talents??[]).includes(t));
export function validate(p: RuntimePuzzle){
 const errors=[];
 if(!keys(p,['id','version','versions','hero','setup','cards','initial','objective','requiredMechanics','quality']))return ['Invalid expanded puzzle fields.'];
 if(typeof p.id!=='string'||!/^[a-z0-9-]+$/.test(p.id)||!Number.isInteger(p.version)||p.version<1)errors.push('Invalid puzzle identity.');
 if(stable(p.versions)!==stable(EXPANDED_VERSIONS))errors.push('Expanded version mismatch.');
 const h=typeof p.hero==='string'&&Object.hasOwn(HEROES,p.hero)?HEROES[p.hero]:null;
 if(!h||!Object.hasOwn(PAIRS,p.hero))return [...errors,'Unsupported hero.'];
 if(CARDS[p.hero]?.status==='UNSUPPORTED'||CARDS[p.hero]?.text!==h.text||!CARDS[p.hero]?.legalFormats.includes('Open'))errors.push('Changed hero or format.');
 if(!keys(p.setup,['dashItem'])||p.setup.dashItem!=='declined')errors.push('Items are excluded, including Induction Chamber.');
 if(!keys(p.initial,['hand','deck','arsenal','graveyard','resources','actionPoints','weapon','heroUsed','tokens']))return [...errors,'Invalid expanded initial fields.'];
 const initial=p.initial,zones: CardZone[] = ['hand','deck','arsenal','graveyard'];
 if(zones.some((z)=>!Array.isArray(initial[z])||initial[z].some((x)=>typeof x!=='string')))return [...errors,'Invalid card zones.'];
 if(initial.hand.length>4||initial.arsenal.length>1||initial.resources!==0||initial.actionPoints!==1||initial.heroUsed!==false||!Array.isArray(initial.tokens)||initial.tokens.length)errors.push('Invalid action-phase initial values.');
 if(!p.cards||typeof p.cards!=='object'||Array.isArray(p.cards))return [...errors,'Invalid card map.'];
 const refs=zones.flatMap((z)=>initial[z]);
 if(new Set(refs).size!==refs.length||stable([...refs].sort())!==stable(Object.keys(p.cards).sort()))errors.push('Card instances must appear exactly once.');
 const copies=Object.create(null);
 for(const [uid,id] of Object.entries(p.cards)){
  const c=typeof id==='string'&&Object.hasOwn(CARDS,id)?CARDS[id]:null;
  if(!/^[a-zA-Z0-9-]+$/.test(uid)||!c||c.status!=='SUPPORTED'||!c.types.includes('Action')||c.abilities.some((a)=>a.classification==='UNSUPPORTED')){errors.push(`Unsupported card: ${id}`);continue;}
  if(!compatible(c,h))errors.push(`Hero/class/talent mismatch: ${id}`);
  if(p.hero==='kano-dracai-of-aether'&&!c.effects.arcane)errors.push('Kano supports registered arcane spells only.');
  copies[id]=(copies[id]??0)+1;if(copies[id]>2)errors.push(`Copy cap exceeded: ${id}`);
 }
 if(['aurora-shooting-star','briar-warden-of-thorns'].includes(p.hero)&&['embodiment-of-lightning','embodiment-of-earth'].some((id)=>CARDS[id]?.status!=='SUPPORTED'))errors.push('Unsupported token text.');
 const w=initial.weapon;
 if(!keys(w,['id','steam','used'])||w.id!==PAIRS[p.hero]||!Object.hasOwn(WEAPONS,w.id)||CARDS[w.id]?.status!=='SUPPORTED'||!compatible(CARDS[w.id],h)||w.used!==false||!Number.isInteger(w.steam)||w.steam<0||w.steam>1||(w.id!=='teklo-plasma-pistol'&&w.steam!==0))errors.push('Invalid signature weapon, counter or usage state.');
 if(p.hero==='fai-rising-rebellion'){
  if(initial.graveyard.length!==1||p.cards[initial.graveyard[0]]!=='phoenix-flame-red')errors.push('Fai requires exactly one real Phoenix Flame in initial graveyard.');
 }else if(initial.graveyard.length)errors.push('Non-Fai initial graveyards must be empty.');
 if(!keys(p.objective,['type','threshold'])||!['MAXIMUM_DAMAGE','MINIMUM_DAMAGE'].includes(p.objective.type)||(p.objective.type==='MAXIMUM_DAMAGE'?p.objective.threshold!==null:!Number.isInteger(p.objective.threshold)||p.objective.threshold!<=0))errors.push('Invalid objective.');
 if(stable(p.requiredMechanics)!==stable(requiredMechanics(p)))errors.push('Mechanics declaration mismatch.');
 if(!keys(p.quality,['theme','difficulty','explanation','risk','approval'])||['theme','explanation','risk'].some((k)=>typeof p.quality[k]!=='string'||!p.quality[k].trim())||!['introductory','intermediate','advanced'].includes(p.quality.difficulty)||p.quality.approval!=='PENDING_PO')errors.push('Invalid quality assessment.');
 return errors;
}
