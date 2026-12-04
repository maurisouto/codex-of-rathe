// Mechanical TypeScript port of research/perfect-turn/registry.mjs; profile behavior is frozen.
import type { RuntimePuzzle, RuntimeAction, RuntimeState, PlayableCard } from './runtime-types';
import type { CatalogCard, HeroDefinition, WeaponDefinition, MechanicDefinition, FilteredBuff, PitchPerfectAction, EngineEvent, JsonValue, InitialTokenDeclaration } from './types';
type State = RuntimeState;
type CardZone = 'hand'|'deck'|'arsenal'|'pitch'|'chain'|'graveyard'|'banish';
type Emit = (type: string, data?: Record<string, JsonValue | undefined>) => void;
type Payments = (s: State, cost: number, excluded: (string|null)[]) => string[][];
type Permission = {class?:string;subtype?:string;minimumCost?:number;maximumCost?:number;surcharge?:number;zone?:string;asInstant?:boolean};
import * as baseline from './phase-2-baseline/registry';
import data from './phase-3/catalog-data';
export * from './phase-2-baseline/registry';
export const CARDS: Record<string,CatalogCard> ={...baseline.CARDS,...Object.fromEntries(data.entries.map((c)=>[c.id,c]))};
export const ROSTER_VERSIONS=Object.freeze({schema:'4',rules:'pt-roster-0.4',engine:'0.4.0',registry:'0.4.0',catalog:'3.6.239',legality:'catalog-open-partial-3'});
export const isRoster=(p: RuntimePuzzle | null | undefined)=>p?.versions?.schema==='4';
const hero=(id: string,family: string,classes: string[],talents: string[],mechanic: string,semantics: string): HeroDefinition=>({family,classes,class:classes[0],talents,mechanic,text:CARDS[id].text,classification:id==='terra'?'ASSUMED':'ACTIVE',semantics});
export const HEROES: Record<string,HeroDefinition> ={...baseline.HEROES,
 'arakni-solitary-confinement':hero('arakni-solitary-confinement','Arakni',['Assassin'],[],'first-stealth','First qualifying attack per turn has go again; Stealth is only a marker.'),
 puffin:hero('puffin','Puffin',['Mechanologist','Pirate'],[],'crank-second','Second crank draws. Tap and destroy Gold as an action to create a Golden Cog; its entering Crank is optional.'),
 kassai:hero('kassai','Kassai',['Warrior'],[],'sword-gold','Actual draw reduces sword activation costs; banish two red and two yellow graveyard cards for next-weapon-hit Gold.'),
 terra:hero('terra','Terra',['Guardian'],['Earth','Elemental'],'earth-finish','Owner assumption: optional once-only Earth-pitch payment immediately before Finish creates Might. No attack may follow; Might is not a current-turn buff.'),
 'dash-io':hero('dash-io','Dash',['Mechanologist'],[],'item-permission','Known deck top; once play an allowed cost-0/1 Mechanologist item as instant, paying printed cost plus one RP.'),
 kayo:hero('kayo','Kayo',['Brute'],[],'zone-discard','One weapon zone; attack cards gain one power off the chain. First effective six-power discard creates Might.'),
 uzuri:hero('uzuri','Uzuri',['Assassin'],[],'reaction-swap','Isolated own Reaction Step after costs, before damage; once banish/reveal a hand card, and if eligible replace the actual attacker in the same link.'),
};
export const ROSTER_WEAPONS: Record<string,string[]> ={'arakni-solitary-confinement':['spiders-bite'],puffin:['teklo-plasma-pistol'],kassai:['cintari-saber','cintari-saber'],terra:['redwood-hammer'],'dash-io':['teklo-plasma-pistol'],kayo:['mandible-claw'],uzuri:['spiders-bite']};
export const WEAPONS: Record<string,WeaponDefinition> ={...baseline.WEAPONS,
 'spiders-bite':{cost:2,power:1,once:true,attack:true,goAgain:true,neutralDefense:true},
 'cintari-saber':{cost:1,power:2,once:true,attack:true,sword:true,neutralDefense:true},
 'redwood-hammer':{cost:3,power:3,once:true,attack:true,earthPayment:true},
 'mandible-claw':{cost:2,power:3,once:true,attack:true,discardGoAgain:true},
};
export const MECHANICS: Record<string,MechanicDefinition> ={...baseline.MECHANICS,
 'first-stealth':['ACTIVE',['stealth'],'Arakni turn-wide first stealth attack receives Go Again.'],
 'crank-second':['ACTIVE',['crank','gold'],'Puffin taps and consumes Gold to create Cog; second Crank draws once.'],
 'sword-gold':['ACTIVE',['gold','draw'],'Kassai actual-draw discount and once-only colored grave banish for delayed Gold.'],
 'earth-finish':['ASSUMED',['might'],'Owner-authorized Earth-in-pitch/pay-one boundary action immediately before Finish.'],
 'item-permission':['ACTIVE',['items'],'Dash I/O once-only cost-0/1 Mechanologist deck-top item play as instant, plus one RP.'],
 'zone-discard':['ACTIVE',['zone-power','discard','might'],'Kayo effective-power self-discard history, not pitch.'],
 'reaction-swap':['ACTIVE',['stealth','zones'],'Uzuri isolated Reaction Step and once-only actual attacker replacement.'],
 stealth:['ACTIVE',[],'Pure marker; first qualifying attack counter is turn-wide, not chain-wide.'],
 'opponent-dominate':['NEUTRALIZED',[],'No defenders; defensive restriction has no offensive consequence.'],
 'chain-buff':['ACTIVE',['stealth'],'Prowl gives next played stealth attack +1 this chain; closure expires it.'],
 items:['ACTIVE',[],'Only the exact registered item pool; real arena instances, not a generic equipment engine.'],
 crank:['ACTIVE',['steam'],'Optional as-enter counter removal grants AP; second qualified Crank draws for Puffin. No free counter activation later.'],
 gold:['ACTIVE',[],'Shared token: Action, pay two RP, destroy, draw, go again; Puffin may instead consume it for Cog.'],
 might:['ASSUMED',[],'Creation is observable; its start-of-next-turn buff is outside this single-turn objective. It grants no current power.'],
 discard:['ACTIVE',[],'Only an actual registered self-discard ability moves hand to grave; pitch never counts.'],
 'zone-power':['ACTIVE',[],'Kayo +1 outside combat chain; effective power is used for discard thresholds.'],
 'weapon-buff':['ACTIVE',[],'Finite next-weapon/Warrior/any-attack modifiers, consumed only by the stated filter.'],
 draw:['ACTIVE',[],'Actual successful draw sets Kassai cost-reduction history.'],
 'card-buff':['ACTIVE',[],'Earthlore Surge affects the next attack action card, not a weapon.'],
};
export function requiredMechanics(p: RuntimePuzzle){
 if(!isRoster(p))return baseline.requiredMechanics(p);
 const found=new Set(['action-points','pitch-payment','zones','weapons',HEROES[p.hero]?.mechanic]);
 for(const id of Object.values(p.cards??{}))for(const m of CARDS[id]?.mechanics??[])found.add(m);
 return [...found].filter(Boolean).sort() as string[];
}
