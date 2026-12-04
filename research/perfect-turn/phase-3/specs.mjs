// Exact full-text definitions; no keyword-only inference.
export const specs={
 'Isolate':p=>p===2?null:['**Stealth**\n\n**Dominate**',{stealth:true},['stealth','opponent-dominate']],
 'Prowl':()=>['**Stealth**\n\nThe next attack with **stealth** you play this combat chain gains +1{p}.',{stealth:true,prowl:true},['stealth','chain-buff']],
 'Brutal Assault':()=>['',{},[]],
 'Hit and Run':p=>[`Your next weapon attack this turn gains **go again**.\n\nIf you have attacked with a weapon this turn, your next attack this turn gains +${4-p}{p}.\n\n**Go again**`,{hitRun:4-p,goAgain:true},['weapon-buff','go-again']],
 'Driving Blade':p=>[`Your next weapon attack this turn gains +${4-p}{p} and **go again**.\n\n**Go again**`,{driving:4-p,goAgain:true},['weapon-buff','go-again']],
 'Draw Swords':p=>[`Your next Warrior attack this turn gets +${4-p}{p}.\n\nDraw a card.\n\n**Go again**`,{warriorBuff:4-p,draw:true,goAgain:true},['draw','weapon-buff']],
 'Mighty Windup':()=>['**Instant** - Discard this: Create a Might token.',{windup:true},['discard','might']],
 'Riled Up':()=>["If you've discarded a card with 6 or more {p} this turn, this gets +1{p}.",{discardPower:true},['discard','zone-power']],
 "Autumn's Touch":()=>['',{},[]],
 'Earthlore Surge':p=>[`The next attack action card you play this turn gains +${6-p}{p}.\n\n**Go again**`,{earthBuff:6-p,goAgain:true},['card-buff','go-again']],
};
export const named={
 'arakni-solitary-confinement':'Your first attack with **stealth** each turn has **go again**.',
 'puffin':'**Action** - {t}, destroy a Gold you control: Create a Golden Cog token.\n\nThe second time you crank each turn, draw a card.',
 'kassai':"If you've drawn a card this turn, your sword attacks cost {r} less to activate.\n\n**Once per Turn Action** - Banish 2 red and 2 yellow cards from your graveyard: The next time a weapon you control hits a hero this turn, create a Gold token. **Go again**",
 'terra':'At the beginning of each end phase, if there is an Earth card in your pitch zone, you may pay {r}. If you do, create a Might token.\n\n**Essence of Earth**',
 'dash-io':'You may look at the top card of your deck at any time.\n\nOnce per turn, you may play a Mechanologist item with cost 0 or 1 from the top of your deck as though it were an instant. It costs an additional {r} to play.',
 'kayo':'You have 1 weapon zone.\n\nAttack action cards you own get +1{p} while they are in any zone other than the combat chain.\n\nThe first time you discard a card with 6 or more {p} during each of your action phases, create a Might token.',
 'uzuri':"**Once per Turn Attack Reaction** - Banish a card from your hand face down: Turn the card banished this way face up. If it's an attack action card with cost 2 or less, put target attacking card with **stealth** from the active chain link on the bottom of its owner's deck, then put the banished card onto the active chain link as the attacking card.",
 'spiders-bite':"**Once per Turn Action** - {r}{r}: **Attack**. **Go again**\n\n**Piercing 1**\n\nWhen this hits a hero, the next time they defend with 1 or more attack action cards this turn, those cards have -1{d} while defending.",
 'cintari-saber':'**Once per Turn Action** - {r}: **Attack**\n\nWhenever Cintari Saber is defended by 1 or more attack action cards, it gains +1{p} until end of turn.',
 'mandible-claw':'**Once per Turn Action** - {r}{r}: **Attack**\n\nIf you have discarded a card with 6 or more {p} this turn, this card\'s attacks **go again**.',
 'redwood-hammer':'**Once per Turn Action** - {r}{r}{r}: **Attack**\n\nIf an Earth card was pitched to attack with this, the attack gets +1{p}.',
 'gold':'**Action** - {r}{r}, destroy this: Draw a card. **Go again**',
 'might':'At the start of your turn, destroy this, then your next attack this turn gets +1{p}.',
 'golden-cog':'**Crank**\n\nThis enters the arena with a steam counter. At the start of your turn, destroy this unless you remove a steam counter from it.',
};
const upkeep='This enters the arena with a steam counter. At the start of your turn, destroy this unless you remove a steam counter from it.';
export const items={
 'boom-grenade-red':[`**Crank**\n\n${upkeep}\n\nWhen a Mechanologist attack action card you control hits a hero, destroy this and deal 4 damage to them.`,{item:true,steam:1,grenade:4}],
 'backup-protocol-red-red':[`**Crank**\n\n${upkeep}\n\n**Instant** - {r}{r}, destroy this: Return a red Mechanologist attack action card from your graveyard to your hand.`,{item:true,steam:1,retrieve:1}],
 'backup-protocol-blu-blue':[`**Crank**\n\n${upkeep}\n\n**Instant** - {r}{r}, destroy this: Return a blue Mechanologist attack action card from your graveyard to your hand.`,{item:true,steam:1,retrieve:3}],
 'mini-forcefield-red':['**Crank**\n\nThis enters the arena with 4 steam counters. At the start of your turn, destroy this unless you remove a steam counter from it.\n\n**Ward X**, where X is the number of steam counters on this.',{item:true,steam:4,ward:true}],
};
