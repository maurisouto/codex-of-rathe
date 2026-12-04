import {cards} from '@flesh-and-blood/cards';
import {writeFileSync} from 'node:fs';
import {specs,named,items} from './specs.mjs';
import {additions} from './level-b.mjs';
const boundaries=['oldhim','kayo-berserker-runt','kayo-strong-arm','kassai-cintari-sellsword','ironsong-response-red'];
const subset=cards.filter(c=>Object.hasOwn(specs,c.name)||Object.hasOwn(named,c.cardIdentifier)||Object.hasOwn(items,c.cardIdentifier)||boundaries.includes(c.cardIdentifier));
const entries=subset.map(c=>{
 const text=c.functionalText??'',spec=additions[c.cardIdentifier]??specs[c.name]?.(c.pitch),item=items[c.cardIdentifier];
 const matched=spec?spec[0]===text:item?item[0]===text:Object.hasOwn(named,c.cardIdentifier)&&named[c.cardIdentifier]===text;
 const effects=spec?.[1]??item?.[1]??{},mechanics=spec?.[2]??(item?['items','crank']:[]);
 const abilities=matched?(mechanics.length?mechanics.map(id=>({id,classification:id.startsWith('opponent-')?'NEUTRALIZED':'ACTIVE'})):[{id:'named-abilities',classification:c.cardIdentifier==='terra'||c.cardIdentifier==='might'?'ASSUMED':'ACTIVE'}]):[{id:'unresolved-full-text',classification:'UNSUPPORTED'}];
 if(c.cardIdentifier==='golden-cog')abilities.push({id:'next-turn-upkeep',classification:'ASSUMED'});
 if(item){abilities.push({id:'next-turn-upkeep',classification:'ASSUMED'});if(effects.ward)abilities.push({id:'ward-defense',classification:'NEUTRALIZED'});}
 if(c.cardIdentifier==='spiders-bite'||c.cardIdentifier==='cintari-saber')abilities.push({id:'opponent-defense-effects',classification:'NEUTRALIZED'});
 const product=c.printings?.find(p=>p.tcgplayer?.productId)?.tcgplayer?.productId;
 return {id:c.cardIdentifier,name:c.name,text,cost:c.cost??null,power:c.power??null,pitch:c.pitch??null,classes:c.classes??[],talents:c.talents??[],types:c.types??[],subtypes:c.subtypes??[],legalHeroes:c.legalHeroes??[],legalFormats:c.legalFormats??[],status:matched&&!/reprise/i.test(text)?'SUPPORTED':'UNSUPPORTED',effects:matched?effects:{},mechanics,abilities,art:product?`https://tcgplayer-cdn.tcgplayer.com/product/${product}_in_1000x1000.jpg`:null,printings:c.printings?.length??0};
}).sort((a,b)=>a.id.localeCompare(b.id));
const out={catalogVersion:'3.6.239',scope:'Named Phase III families only; no whole-catalog coverage claim.',counts:{names:new Set(entries.map(c=>c.name)).size,identities:entries.length,supported:entries.filter(c=>c.status==='SUPPORTED').length,printings:entries.reduce((n,c)=>n+c.printings,0)},entries};
writeFileSync(new URL('./catalog-data.mjs',import.meta.url),'// Generated, do not edit.\nexport default '+JSON.stringify(out,null,2)+';\n');console.log(out.counts);
