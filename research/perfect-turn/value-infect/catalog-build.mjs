import{cards}from'@flesh-and-blood/cards';
import{writeFileSync}from'node:fs';
const infect='**Stealth**\n\nWhen this hits a hero, create a Bloodrot Pox token under their control.';
const pox='At the beginning of your end phase, destroy Bloodrot Pox, then it deals 2 damage to you unless you pay {r}{r}{r}.';
const entries=['infect-red','infect-yellow','infect-blue','bloodrot-pox'].map(id=>{
 const c=cards.find(c=>c.cardIdentifier===id);if(!c||c.functionalText!==(id==='bloodrot-pox'?pox:infect))throw new Error('Unknown catalog identity/text: '+id);
 const expected={'infect-red':[1,3],'infect-yellow':[2,2],'infect-blue':[3,1]};
 if(id==='bloodrot-pox'&&(!c.types.includes('Token')||!c.subtypes.includes('Aura')))throw new Error('Unknown Bloodrot token type.');
 if(id!=='bloodrot-pox'&&(c.cost!==0||c.pitch!==expected[id][0]||c.power!==expected[id][1]||!c.classes.includes('Assassin')||!c.legalHeroes.includes('Arakni')||!c.legalFormats.includes('Open')))throw new Error('Catalog stats/compatibility drift: '+id);
 const product=c.printings?.find(p=>p.tcgplayer?.productId)?.tcgplayer?.productId;
 return {id,name:c.name,text:c.functionalText,cost:c.cost??null,power:c.power??null,pitch:c.pitch??null,classes:c.classes??[],talents:c.talents??[],types:c.types??[],subtypes:c.subtypes??[],legalHeroes:c.legalHeroes??[],legalFormats:c.legalFormats??[],status:'SUPPORTED',effects:id==='bloodrot-pox'?{}:{stealth:true,bloodrot:true},mechanics:id==='bloodrot-pox'?['bloodrot-valuation']:['stealth','bloodrot-on-hit'],abilities:id==='bloodrot-pox'?[{id:'opponent-end-phase-no-payment',classification:'ASSUMED'}]:[{id:'stealth',classification:'ACTIVE'},{id:'on-hit-opponent-token',classification:'ACTIVE'}],art:product?`https://tcgplayer-cdn.tcgplayer.com/product/${product}_in_1000x1000.jpg`:null};
});
writeFileSync(new URL('./catalog-data.mjs',import.meta.url),'// Generated targeted catalog 3.6.239 identities; exact functionalText checked.\nexport default '+JSON.stringify(entries,null,2)+';\n');console.log(entries.map(c=>({id:c.id,cost:c.cost,power:c.power,pitch:c.pitch})));
