// Mechanical TypeScript port of research/perfect-turn/phase-2-baseline/registry.mjs; profile behavior is frozen.
import type { RuntimePuzzle, RuntimeAction, RuntimeState, PlayableCard } from '../runtime-types';
import type { CatalogCard, HeroDefinition, WeaponDefinition, MechanicDefinition, FilteredBuff, PitchPerfectAction, EngineEvent, JsonValue, InitialTokenDeclaration } from '../types';
type State = RuntimeState<number>;
type CardZone = 'hand'|'deck'|'arsenal'|'pitch'|'chain'|'graveyard'|'banish';
type Emit = (type: string, data?: Record<string, JsonValue | undefined>) => void;
type Payments = (s: State, cost: number, excluded: (string|null)[]) => string[][];
type Permission = {class?:string;subtype?:string;minimumCost?:number;maximumCost?:number;surcharge?:number;zone?:string;asInstant?:boolean};
import * as legacy from './phase-1/registry';
import expandedCatalog from './phase-2/catalog-data';
export {catalog,VERSIONS,KANO_VERSIONS,isKano,versionsFor,BASE_MECHANICS} from './phase-1/registry';
// Reuse old entry objects so legacy rule-boundary tests keep exercising the frozen engine.
export const CARDS: Record<string,CatalogCard> ={...Object.fromEntries(expandedCatalog.entries.map((c)=>[c.id,c])),...legacy.CARDS};
export const HEROES: Record<string,HeroDefinition> ={...legacy.HEROES,
 'fai-rising-rebellion':{family:'Fai',class:'Ninja',talents:['Draconic'],mechanic:'fai-retrieve',classification:'ACTIVE',text:CARDS['fai-rising-rebellion'].text,semantics:'Once per turn instant retrieves a real Phoenix Flame; RP cost max(0,3-current Draconic links).'},
 'aurora-shooting-star':{family:'Aurora',class:'Runeblade',talents:['Elemental','Lightning'],mechanic:'aurora-token',classification:'ACTIVE',text:CARDS['aurora-shooting-star'].text,semantics:'After a Lightning card is played, once-per-turn instant for 2 RP creates Lightning; Essence governs construction.'},
 'briar-warden-of-thorns':{family:'Briar',class:'Runeblade',talents:['Earth','Elemental','Lightning'],mechanic:'briar-tokens',classification:'ACTIVE',text:CARDS['briar-warden-of-thorns'].text,semantics:'First attack-action damage each turn creates Earth; second non-attack card creates Lightning; Essence governs construction. Once-per-turn Earth errata scope flagged for independent review.'},
};
export const EXPANDED_VERSIONS=Object.freeze({schema:'3',rules:'pt-expanded-0.3',engine:'0.3.0',registry:'0.3.0',catalog:legacy.VERSIONS.catalog,legality:'catalog-open-partial-2'});
export const isExpanded=(p: RuntimePuzzle | null | undefined)=>p?.versions?.schema==='3';
export const PAIRS: Record<string,string> ={
 'ira-crimson-haze':'edge-of-autumn','dash-inventor-extraordinaire':'teklo-plasma-pistol',
 'fai-rising-rebellion':'searing-emberblade','aurora-shooting-star':'star-fall',
 'briar-warden-of-thorns':'rosetta-thorn','kano-dracai-of-aether':'crucible-of-aetherweave',
};
export const WEAPONS: Record<string,WeaponDefinition> ={
 'edge-of-autumn':{cost:1,power:1,once:true,attack:true,goAgain:true},
 'teklo-plasma-pistol':{cost:0,power:2,once:false,attack:true,steam:true},
 'searing-emberblade':{cost:2,power:3,once:true,attack:true,draconicGoAgain:true},
 'star-fall':{cost:1,power:1,once:true,attack:true,lightningBonus:true},
 'rosetta-thorn':{cost:1,power:2,once:true,attack:true,mixedArcane:2},
 'crucible-of-aetherweave':{cost:1,once:true,instant:true,amplifier:1},
};
export const MECHANICS: Record<string,MechanicDefinition> ={...legacy.MECHANICS,
 rupture:['ACTIVE',['draconic-chain'],'Lava Burst gets +3 when played as chain link four or later, counting its own link.'],
 weapons:['ACTIVE',[],'Separate equipped slot, ability costs and weapon attacks; no hand-card consumption.'],
 steam:['ACTIVE',['weapons'],'Pistol load action costs 1 RP and has go again; adds one counter only if empty. Shots consume a counter and AP, without intrinsic go again.'],
 'draconic-chain':['ACTIVE',['weapons'],'Count current controlled Draconic links, including the just-added attack. Clear on chain closure, unlike turn counters.'],
 'fai-retrieve':['ACTIVE',['draconic-chain'],'Once-per-turn instant moves one actual Flame graveyard instance to hand; cost floors at zero.'],
 'graveyard-cost':['ACTIVE',['zones'],'Optional Burn Away cost banishes a graveyard Flame for +2 power and go again.'],
 'aurora-token':['ACTIVE',['tokens'],'Once-per-turn instant, Lightning-play gate and 2 RP; Essence is construction-only.'],
 'briar-tokens':['ACTIVE',['tokens'],'First attack-action damage creates Earth; exactly second non-attack card creates Lightning. Earth once-per-turn errata scope needs reviewer recheck.'],
 tokens:['ACTIVE',[],'Real observable token instances; Lightning consumes on attack-action card play from hand/arsenal, never weapon activation.'],
 'earth-defense':['NEUTRALIZED',['tokens'],'Earth defensive bonus is irrelevant; creation/existence remains observable. Next-action-phase destruction is beyond this terminal turn.'],
 'arsenal-go-again':['ACTIVE',[],'Lightning Surge gains go again only from arsenal.'],
 'arsenal-draw':['ACTIVE',['zones'],'Electrify draws on resolution only if played from arsenal.'],
 'next-hit':['ACTIVE',['attack'],'Next attack action hit deals the stated additional physical damage, not power and never a weapon trigger.'],
 'attack-arcane':['ACTIVE',['arcane'],'Arcanic Crackle deals one arcane on attack as well as its physical attack damage.'],
};
export function requiredMechanics(p: RuntimePuzzle){
 if(!isExpanded(p))return legacy.requiredMechanics(p);
 const found=new Set(['action-points','pitch-payment','zones','weapons',HEROES[p.hero]?.mechanic]);
 if(p.hero==='kano-dracai-of-aether'){found.add('kano-instant');found.add('next-arcane');}
 else found.add('attack');
 if(p.hero==='dash-inventor-extraordinaire')found.add('steam');
 if(p.hero==='aurora-shooting-star'||p.hero==='briar-warden-of-thorns')found.add('tokens');
 if(p.hero==='briar-warden-of-thorns')found.add('earth-defense');
 for(const id of Object.values(p.cards??{}))for(const m of CARDS[id]?.mechanics??[])found.add(m);
 return [...found].filter(Boolean).sort() as string[];
}
