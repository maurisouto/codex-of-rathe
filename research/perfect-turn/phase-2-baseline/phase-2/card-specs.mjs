export const specs = {
  'Lava Burst': () => ['**Rupture** - If Lava Burst is played as chain link 4 or higher, it has +3{p}.',{rupture:true},['rupture']],
  'Ronin Renegade': () => ['**Go again**',{goAgain:true},['go-again']],
  'Lava Vein Loyalty': () => ['If you control 2 or more Draconic chain links, this gets **go again**.',{draconicGoAgain:true},['draconic-chain']],
  'Phoenix Flame': () => ['If you control 2 or more Draconic chain links, this gets +1{p}.\n\n**Go again**',{flame:true,goAgain:true},['draconic-chain','go-again']],
  'Burn Away': () => ['As an additional cost to play Burn Away, you may banish a Phoenix Flame from your graveyard. When you do, Burn Away gains +2{p} and **go again**.',{burnFlame:true},['graveyard-cost']],
  'Lightning Surge': () => ["If this was played from arsenal, it gets **go again**.",{arsenalGoAgain:true},['arsenal-go-again']],
  "Heaven's Claws": () => ['',{},[]],
  'Electrify': pitch => [`The next time an attack action card hits a hero this turn, it deals ${4-pitch} damage to them.\n\nIf Electrify is played from arsenal, draw a card.\n\n**Go again**`,{nextHit:4-pitch,arsenalDraw:true,goAgain:true},['next-hit','arsenal-draw','go-again']],
  'Arcanic Crackle': () => ['Deal 1 arcane damage to target hero.',{attackArcane:1},['attack-arcane']],
};
export const heroTexts = {
 'fai-rising-rebellion': 'You may start the game with a Phoenix Flame in your graveyard.\n\n**Once per Turn Instant** - {r}{r}{r}: Return a Phoenix Flame from your graveyard to your hand. This ability costs {r} less for each Draconic chain link you control.',
 'aurora-shooting-star': "**Once per Turn Instant** - {r}{r}: Create an Embodiment of Lightning token. Activate this only if you've played a Lightning card this turn.\n\n**Essence of Lightning**",
 'briar-warden-of-thorns': "**Essence of Earth and Lightning**\n\nThe first time an attack action card you control deals damage to an opposing hero, create an Embodiment of Earth token.\n\nWhenever you play your second 'non-attack' action card each turn, create an Embodiment of Lightning token.",
};
export const weaponTexts = {
 'edge-of-autumn':'**Once per Turn Action** - {r}: **Attack**. **Go again**',
 'teklo-plasma-pistol':'**Action** - Remove a steam counter from Teklo Plasma Pistol: **Attack**\n\n**Action** - {r}: If there are no steam counters on Teklo Plasma Pistol, put a steam counter on it. **Go again**',
 'searing-emberblade':"**Once per Turn Action** - {r}{r}: **Attack**\n\nIf you control 2 or more Draconic chain links, this card's attacks get **go again**.",
 'rosetta-thorn':"**Once per Turn Action** - {r}: **Attack**\n\nWhenever you attack with Rosetta Thorn, if you've played an attack action card and a 'non-attack' action card this turn, deal 2 arcane damage to target hero.",
 'star-fall':"**Once per Turn Action** - {r}: **Attack**\n\nIf you've played a Lightning card this turn, this card's attacks get +1{p} and **go again**.",
 'crucible-of-aetherweave':"**Once per Turn Instant** - {r}: The next card you play this turn with an effect that deals arcane damage, instead deals that much arcane damage plus 1.",
};
export const tokenTexts = {
 'embodiment-of-lightning':'When you play an attack action card, destroy this, then the attack gets **go again**.',
 'embodiment-of-earth':"'Non-attack' action cards you control have +1{d} while defending.\n\nAt the beginning of your action phase, destroy Embodiment of Earth.",
};
