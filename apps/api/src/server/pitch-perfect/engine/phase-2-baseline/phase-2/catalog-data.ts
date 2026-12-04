// Ported catalog snapshot; values and classifications match the frozen research oracle.
import type { CatalogSnapshot } from "../../types";

const catalog: CatalogSnapshot = {
  "catalogVersion": "3.6.239",
  "counts": {
    "names": 22,
    "identities": 36,
    "supported": 33,
    "printings": 206
  },
  "entries": [
    {
      "id": "arcanic-crackle-blue",
      "name": "Arcanic Crackle",
      "text": "Deal 1 arcane damage to target hero.",
      "cost": 0,
      "pitch": 3,
      "power": 1,
      "classes": [
        "Runeblade"
      ],
      "talents": [],
      "types": [
        "Action"
      ],
      "subtypes": [
        "Attack"
      ],
      "legalHeroes": [
        "Aurora",
        "Aurora2",
        "Briar",
        "Chane",
        "Florian",
        "Viserai",
        "Vynnset"
      ],
      "legalFormats": [
        "Blitz",
        "Clash",
        "Classic Constructed",
        "Draft",
        "Living Legend",
        "Open",
        "Sealed",
        "Silver Age",
        "Ultimate Pit Fight"
      ],
      "status": "SUPPORTED",
      "effects": {
        "attackArcane": 1
      },
      "mechanics": [
        "attack-arcane"
      ],
      "abilities": [
        {
          "id": "attack-arcane",
          "classification": "ACTIVE"
        }
      ],
      "reason": "Exact full text reviewed for Phase II.",
      "printings": 6,
      "art": "https://tcgplayer-cdn.tcgplayer.com/product/237875_in_1000x1000.jpg"
    },
    {
      "id": "arcanic-crackle-red",
      "name": "Arcanic Crackle",
      "text": "Deal 1 arcane damage to target hero.",
      "cost": 0,
      "pitch": 1,
      "power": 3,
      "classes": [
        "Runeblade"
      ],
      "talents": [],
      "types": [
        "Action"
      ],
      "subtypes": [
        "Attack"
      ],
      "legalHeroes": [
        "Aurora",
        "Aurora2",
        "Briar",
        "Chane",
        "Florian",
        "Viserai",
        "Vynnset"
      ],
      "legalFormats": [
        "Blitz",
        "Clash",
        "Classic Constructed",
        "Draft",
        "Living Legend",
        "Open",
        "Sealed",
        "Silver Age",
        "Ultimate Pit Fight"
      ],
      "status": "SUPPORTED",
      "effects": {
        "attackArcane": 1
      },
      "mechanics": [
        "attack-arcane"
      ],
      "abilities": [
        {
          "id": "attack-arcane",
          "classification": "ACTIVE"
        }
      ],
      "reason": "Exact full text reviewed for Phase II.",
      "printings": 5,
      "art": "https://tcgplayer-cdn.tcgplayer.com/product/237877_in_1000x1000.jpg"
    },
    {
      "id": "arcanic-crackle-yellow",
      "name": "Arcanic Crackle",
      "text": "Deal 1 arcane damage to target hero.",
      "cost": 0,
      "pitch": 2,
      "power": 2,
      "classes": [
        "Runeblade"
      ],
      "talents": [],
      "types": [
        "Action"
      ],
      "subtypes": [
        "Attack"
      ],
      "legalHeroes": [
        "Aurora",
        "Aurora2",
        "Briar",
        "Chane",
        "Florian",
        "Viserai",
        "Vynnset"
      ],
      "legalFormats": [
        "Blitz",
        "Clash",
        "Classic Constructed",
        "Draft",
        "Living Legend",
        "Open",
        "Sealed",
        "Silver Age",
        "Ultimate Pit Fight"
      ],
      "status": "SUPPORTED",
      "effects": {
        "attackArcane": 1
      },
      "mechanics": [
        "attack-arcane"
      ],
      "abilities": [
        {
          "id": "attack-arcane",
          "classification": "ACTIVE"
        }
      ],
      "reason": "Exact full text reviewed for Phase II.",
      "printings": 4,
      "art": "https://tcgplayer-cdn.tcgplayer.com/product/237876_in_1000x1000.jpg"
    },
    {
      "id": "aurora-shooting-star",
      "name": "Aurora, Shooting Star",
      "text": "**Once per Turn Instant** - {r}{r}: Create an Embodiment of Lightning token. Activate this only if you've played a Lightning card this turn.\n\n**Essence of Lightning**",
      "cost": null,
      "pitch": null,
      "power": null,
      "classes": [
        "Runeblade"
      ],
      "talents": [
        "Elemental",
        "Lightning"
      ],
      "types": [
        "Hero"
      ],
      "subtypes": [],
      "legalHeroes": [
        "Aurora"
      ],
      "legalFormats": [
        "Living Legend",
        "Open"
      ],
      "status": "SUPPORTED",
      "effects": {},
      "mechanics": [],
      "abilities": [
        {
          "id": "hero-and-construction-abilities",
          "classification": "ACTIVE"
        }
      ],
      "reason": "Exact full text reviewed for Phase II.",
      "printings": 6,
      "art": "https://tcgplayer-cdn.tcgplayer.com/product/561264_in_1000x1000.jpg"
    },
    {
      "id": "briar-warden-of-thorns",
      "name": "Briar, Warden of Thorns",
      "text": "**Essence of Earth and Lightning**\n\nThe first time an attack action card you control deals damage to an opposing hero, create an Embodiment of Earth token.\n\nWhenever you play your second 'non-attack' action card each turn, create an Embodiment of Lightning token.",
      "cost": null,
      "pitch": null,
      "power": null,
      "classes": [
        "Runeblade"
      ],
      "talents": [
        "Earth",
        "Elemental",
        "Lightning"
      ],
      "types": [
        "Hero"
      ],
      "subtypes": [],
      "legalHeroes": [
        "Briar"
      ],
      "legalFormats": [
        "Living Legend",
        "Open"
      ],
      "status": "SUPPORTED",
      "effects": {},
      "mechanics": [],
      "abilities": [
        {
          "id": "hero-and-construction-abilities",
          "classification": "ACTIVE"
        }
      ],
      "reason": "Exact full text reviewed for Phase II.",
      "printings": 9,
      "art": "https://tcgplayer-cdn.tcgplayer.com/product/577788_in_1000x1000.jpg"
    },
    {
      "id": "burn-away-red",
      "name": "Burn Away",
      "text": "As an additional cost to play Burn Away, you may banish a Phoenix Flame from your graveyard. When you do, Burn Away gains +2{p} and **go again**.",
      "cost": 0,
      "pitch": 1,
      "power": 2,
      "classes": [
        "NotClassed"
      ],
      "talents": [
        "Draconic"
      ],
      "types": [
        "Action"
      ],
      "subtypes": [
        "Attack"
      ],
      "legalHeroes": [
        "Cindra",
        "Dromai",
        "Emperor",
        "Fai",
        "Fang",
        "Taipanis"
      ],
      "legalFormats": [
        "Blitz",
        "Clash",
        "Classic Constructed",
        "Draft",
        "Living Legend",
        "Open",
        "Sealed",
        "Silver Age",
        "Ultimate Pit Fight"
      ],
      "status": "SUPPORTED",
      "effects": {
        "burnFlame": true
      },
      "mechanics": [
        "graveyard-cost"
      ],
      "abilities": [
        {
          "id": "graveyard-cost",
          "classification": "ACTIVE"
        }
      ],
      "reason": "Exact full text reviewed for Phase II.",
      "printings": 2,
      "art": "https://tcgplayer-cdn.tcgplayer.com/product/274411_in_1000x1000.jpg"
    },
    {
      "id": "crucible-of-aetherweave",
      "name": "Crucible of Aetherweave",
      "text": "**Once per Turn Instant** - {r}: The next card you play this turn with an effect that deals arcane damage, instead deals that much arcane damage plus 1.",
      "cost": null,
      "pitch": null,
      "power": null,
      "classes": [
        "Wizard"
      ],
      "talents": [],
      "types": [
        "Weapon"
      ],
      "subtypes": [
        "2H",
        "Staff"
      ],
      "legalHeroes": [
        "Blaze",
        "Broscilio",
        "Emperor",
        "Iyslander",
        "Kano",
        "Oscilio",
        "Verdance"
      ],
      "legalFormats": [
        "Blitz",
        "Clash",
        "Draft",
        "Living Legend",
        "Open",
        "Sealed",
        "Silver Age",
        "Ultimate Pit Fight"
      ],
      "status": "SUPPORTED",
      "effects": {},
      "mechanics": [],
      "abilities": [
        {
          "id": "weapon-abilities",
          "classification": "ACTIVE"
        }
      ],
      "reason": "Exact full text reviewed for Phase II.",
      "printings": 9,
      "art": "https://tcgplayer-cdn.tcgplayer.com/product/676732_in_1000x1000.jpg"
    },
    {
      "id": "edge-of-autumn",
      "name": "Edge of Autumn",
      "text": "**Once per Turn Action** - {r}: **Attack**. **Go again**",
      "cost": null,
      "pitch": null,
      "power": 1,
      "classes": [
        "Ninja"
      ],
      "talents": [],
      "types": [
        "Weapon"
      ],
      "subtypes": [
        "2H",
        "Sword"
      ],
      "legalHeroes": [
        "Benji",
        "Cindra",
        "Fai",
        "Ira",
        "Katsu",
        "Zen"
      ],
      "legalFormats": [
        "Blitz",
        "Clash",
        "Classic Constructed",
        "Living Legend",
        "Open",
        "Silver Age",
        "Ultimate Pit Fight"
      ],
      "status": "SUPPORTED",
      "effects": {},
      "mechanics": [],
      "abilities": [
        {
          "id": "weapon-abilities",
          "classification": "ACTIVE"
        }
      ],
      "reason": "Exact full text reviewed for Phase II.",
      "printings": 8,
      "art": "https://tcgplayer-cdn.tcgplayer.com/product/517465_in_1000x1000.jpg"
    },
    {
      "id": "electrify-blue",
      "name": "Electrify",
      "text": "The next time an attack action card hits a hero this turn, it deals 1 damage to them.\n\nIf Electrify is played from arsenal, draw a card.\n\n**Go again**",
      "cost": 1,
      "pitch": 3,
      "power": null,
      "classes": [
        "NotClassed"
      ],
      "talents": [
        "Lightning"
      ],
      "types": [
        "Action"
      ],
      "subtypes": [
        "Non-Attack"
      ],
      "legalHeroes": [
        "Aurora",
        "Aurora2",
        "Briar",
        "Broscilio",
        "Lexi",
        "Oscilio",
        "Starvo",
        "Zyggy"
      ],
      "legalFormats": [
        "Blitz",
        "Clash",
        "Classic Constructed",
        "Draft",
        "Living Legend",
        "Open",
        "Sealed",
        "Silver Age",
        "Ultimate Pit Fight"
      ],
      "status": "SUPPORTED",
      "effects": {
        "nextHit": 1,
        "arsenalDraw": true,
        "goAgain": true
      },
      "mechanics": [
        "next-hit",
        "arsenal-draw",
        "go-again"
      ],
      "abilities": [
        {
          "id": "next-hit",
          "classification": "ACTIVE"
        },
        {
          "id": "arsenal-draw",
          "classification": "ACTIVE"
        },
        {
          "id": "go-again",
          "classification": "ACTIVE"
        }
      ],
      "reason": "Exact full text reviewed for Phase II.",
      "printings": 6,
      "art": "https://tcgplayer-cdn.tcgplayer.com/product/248426_in_1000x1000.jpg"
    },
    {
      "id": "electrify-red",
      "name": "Electrify",
      "text": "The next time an attack action card hits a hero this turn, it deals 3 damage to them.\n\nIf Electrify is played from arsenal, draw a card.\n\n**Go again**",
      "cost": 1,
      "pitch": 1,
      "power": null,
      "classes": [
        "NotClassed"
      ],
      "talents": [
        "Lightning"
      ],
      "types": [
        "Action"
      ],
      "subtypes": [
        "Non-Attack"
      ],
      "legalHeroes": [
        "Aurora",
        "Aurora2",
        "Briar",
        "Broscilio",
        "Lexi",
        "Oscilio",
        "Starvo",
        "Zyggy"
      ],
      "legalFormats": [
        "Blitz",
        "Clash",
        "Classic Constructed",
        "Draft",
        "Living Legend",
        "Open",
        "Sealed",
        "Silver Age",
        "Ultimate Pit Fight"
      ],
      "status": "SUPPORTED",
      "effects": {
        "nextHit": 3,
        "arsenalDraw": true,
        "goAgain": true
      },
      "mechanics": [
        "next-hit",
        "arsenal-draw",
        "go-again"
      ],
      "abilities": [
        {
          "id": "next-hit",
          "classification": "ACTIVE"
        },
        {
          "id": "arsenal-draw",
          "classification": "ACTIVE"
        },
        {
          "id": "go-again",
          "classification": "ACTIVE"
        }
      ],
      "reason": "Exact full text reviewed for Phase II.",
      "printings": 5,
      "art": "https://tcgplayer-cdn.tcgplayer.com/product/248421_in_1000x1000.jpg"
    },
    {
      "id": "electrify-yellow",
      "name": "Electrify",
      "text": "The next time an attack action card hits a hero this turn, it deals 2 damage to them.\n\nIf Electrify is played from arsenal, draw a card.\n\n**Go again**",
      "cost": 1,
      "pitch": 2,
      "power": null,
      "classes": [
        "NotClassed"
      ],
      "talents": [
        "Lightning"
      ],
      "types": [
        "Action"
      ],
      "subtypes": [
        "Non-Attack"
      ],
      "legalHeroes": [
        "Aurora",
        "Aurora2",
        "Briar",
        "Broscilio",
        "Lexi",
        "Oscilio",
        "Starvo",
        "Zyggy"
      ],
      "legalFormats": [
        "Blitz",
        "Clash",
        "Classic Constructed",
        "Draft",
        "Living Legend",
        "Open",
        "Sealed",
        "Silver Age",
        "Ultimate Pit Fight"
      ],
      "status": "SUPPORTED",
      "effects": {
        "nextHit": 2,
        "arsenalDraw": true,
        "goAgain": true
      },
      "mechanics": [
        "next-hit",
        "arsenal-draw",
        "go-again"
      ],
      "abilities": [
        {
          "id": "next-hit",
          "classification": "ACTIVE"
        },
        {
          "id": "arsenal-draw",
          "classification": "ACTIVE"
        },
        {
          "id": "go-again",
          "classification": "ACTIVE"
        }
      ],
      "reason": "Exact full text reviewed for Phase II.",
      "printings": 5,
      "art": "https://tcgplayer-cdn.tcgplayer.com/product/248424_in_1000x1000.jpg"
    },
    {
      "id": "embodiment-of-earth",
      "name": "Embodiment of Earth",
      "text": "'Non-attack' action cards you control have +1{d} while defending.\n\nAt the beginning of your action phase, destroy Embodiment of Earth.",
      "cost": null,
      "pitch": null,
      "power": null,
      "classes": [
        "NotClassed"
      ],
      "talents": [
        "Elemental"
      ],
      "types": [
        "Token"
      ],
      "subtypes": [
        "Aura"
      ],
      "legalHeroes": [
        "Aurora",
        "Briar",
        "Florian",
        "Iyslander",
        "Jarl",
        "Lexi",
        "Oldhim",
        "Oscilio",
        "Shiyana",
        "Starvo",
        "Terra",
        "Verdance",
        "Yorick"
      ],
      "legalFormats": [
        "Blitz",
        "Clash",
        "Classic Constructed",
        "Draft",
        "Living Legend",
        "Open",
        "Sealed",
        "Silver Age",
        "Ultimate Pit Fight"
      ],
      "status": "SUPPORTED",
      "effects": {},
      "mechanics": [],
      "abilities": [
        {
          "id": "earth-defense",
          "classification": "NEUTRALIZED"
        },
        {
          "id": "next-action-phase-destruction",
          "classification": "ASSUMED"
        }
      ],
      "reason": "Exact full text reviewed for Phase II.",
      "printings": 9,
      "art": "https://tcgplayer-cdn.tcgplayer.com/product/565401_in_1000x1000.jpg"
    },
    {
      "id": "embodiment-of-lightning",
      "name": "Embodiment of Lightning",
      "text": "When you play an attack action card, destroy this, then the attack gets **go again**.",
      "cost": null,
      "pitch": null,
      "power": null,
      "classes": [
        "NotClassed"
      ],
      "talents": [
        "Elemental"
      ],
      "types": [
        "Token"
      ],
      "subtypes": [
        "Aura"
      ],
      "legalHeroes": [
        "Aurora",
        "Briar",
        "Florian",
        "Iyslander",
        "Jarl",
        "Lexi",
        "Oldhim",
        "Oscilio",
        "Shiyana",
        "Starvo",
        "Terra",
        "Verdance",
        "Yorick"
      ],
      "legalFormats": [
        "Blitz",
        "Clash",
        "Classic Constructed",
        "Draft",
        "Living Legend",
        "Open",
        "Sealed",
        "Silver Age",
        "Ultimate Pit Fight"
      ],
      "status": "SUPPORTED",
      "effects": {},
      "mechanics": [],
      "abilities": [
        {
          "id": "lightning-consume",
          "classification": "ACTIVE"
        }
      ],
      "reason": "Exact full text reviewed for Phase II.",
      "printings": 10,
      "art": "https://tcgplayer-cdn.tcgplayer.com/product/565402_in_1000x1000.jpg"
    },
    {
      "id": "fai-rising-rebellion",
      "name": "Fai, Rising Rebellion",
      "text": "You may start the game with a Phoenix Flame in your graveyard.\n\n**Once per Turn Instant** - {r}{r}{r}: Return a Phoenix Flame from your graveyard to your hand. This ability costs {r} less for each Draconic chain link you control.",
      "cost": null,
      "pitch": null,
      "power": null,
      "classes": [
        "Ninja"
      ],
      "talents": [
        "Draconic"
      ],
      "types": [
        "Hero"
      ],
      "subtypes": [],
      "legalHeroes": [
        "Fai"
      ],
      "legalFormats": [
        "Classic Constructed",
        "Living Legend",
        "Open"
      ],
      "status": "SUPPORTED",
      "effects": {},
      "mechanics": [],
      "abilities": [
        {
          "id": "hero-and-construction-abilities",
          "classification": "ACTIVE"
        }
      ],
      "reason": "Exact full text reviewed for Phase II.",
      "printings": 4,
      "art": "https://tcgplayer-cdn.tcgplayer.com/product/275839_in_1000x1000.jpg"
    },
    {
      "id": "heavens-claws-blue",
      "name": "Heaven's Claws",
      "text": "",
      "cost": 1,
      "pitch": 3,
      "power": 3,
      "classes": [
        "NotClassed"
      ],
      "talents": [
        "Lightning"
      ],
      "types": [
        "Action"
      ],
      "subtypes": [
        "Attack"
      ],
      "legalHeroes": [
        "Aurora",
        "Aurora2",
        "Briar",
        "Broscilio",
        "Lexi",
        "Oscilio",
        "Starvo",
        "Zyggy"
      ],
      "legalFormats": [
        "Blitz",
        "Clash",
        "Classic Constructed",
        "Draft",
        "Living Legend",
        "Open",
        "Sealed",
        "Silver Age",
        "Ultimate Pit Fight"
      ],
      "status": "SUPPORTED",
      "effects": {},
      "mechanics": [],
      "abilities": [],
      "reason": "Exact full text reviewed for Phase II.",
      "printings": 7,
      "art": "https://tcgplayer-cdn.tcgplayer.com/product/565659_in_1000x1000.jpg"
    },
    {
      "id": "heavens-claws-red",
      "name": "Heaven's Claws",
      "text": "",
      "cost": 1,
      "pitch": 1,
      "power": 5,
      "classes": [
        "NotClassed"
      ],
      "talents": [
        "Lightning"
      ],
      "types": [
        "Action"
      ],
      "subtypes": [
        "Attack"
      ],
      "legalHeroes": [
        "Aurora",
        "Aurora2",
        "Briar",
        "Broscilio",
        "Lexi",
        "Oscilio",
        "Starvo",
        "Zyggy"
      ],
      "legalFormats": [
        "Blitz",
        "Clash",
        "Classic Constructed",
        "Draft",
        "Living Legend",
        "Open",
        "Sealed",
        "Silver Age",
        "Ultimate Pit Fight"
      ],
      "status": "SUPPORTED",
      "effects": {},
      "mechanics": [],
      "abilities": [],
      "reason": "Exact full text reviewed for Phase II.",
      "printings": 8,
      "art": "https://tcgplayer-cdn.tcgplayer.com/product/565657_in_1000x1000.jpg"
    },
    {
      "id": "heavens-claws-yellow",
      "name": "Heaven's Claws",
      "text": "",
      "cost": 1,
      "pitch": 2,
      "power": 4,
      "classes": [
        "NotClassed"
      ],
      "talents": [
        "Lightning"
      ],
      "types": [
        "Action"
      ],
      "subtypes": [
        "Attack"
      ],
      "legalHeroes": [
        "Aurora",
        "Aurora2",
        "Briar",
        "Broscilio",
        "Lexi",
        "Oscilio",
        "Starvo",
        "Zyggy"
      ],
      "legalFormats": [
        "Blitz",
        "Clash",
        "Classic Constructed",
        "Draft",
        "Living Legend",
        "Open",
        "Sealed",
        "Silver Age",
        "Ultimate Pit Fight"
      ],
      "status": "SUPPORTED",
      "effects": {},
      "mechanics": [],
      "abilities": [],
      "reason": "Exact full text reviewed for Phase II.",
      "printings": 7,
      "art": "https://tcgplayer-cdn.tcgplayer.com/product/565658_in_1000x1000.jpg"
    },
    {
      "id": "induction-chamber-red",
      "name": "Induction Chamber",
      "text": "**Action** - {r}: If there are no steam counters on Induction Chamber, put a steam counter on it. **Go again**\n\n**Once per Turn Attack Reaction** - Remove a steam counter from Induction Chamber: Target Mechanologist pistol attack gains **go again**.",
      "cost": 2,
      "pitch": 1,
      "power": null,
      "classes": [
        "Mechanologist"
      ],
      "talents": [],
      "types": [
        "Action"
      ],
      "subtypes": [
        "Item",
        "Non-Attack"
      ],
      "legalHeroes": [
        "Dash",
        "Data Doll",
        "Maxx",
        "Puffin",
        "Teklovossen"
      ],
      "legalFormats": [
        "Blitz",
        "Classic Constructed",
        "Draft",
        "Living Legend",
        "Open",
        "Sealed",
        "Ultimate Pit Fight"
      ],
      "status": "UNSUPPORTED",
      "effects": {},
      "mechanics": [],
      "abilities": [
        {
          "id": "unsupported-text",
          "classification": "UNSUPPORTED"
        }
      ],
      "reason": "Unregistered text; Induction Chamber reaction timing is deliberately excluded.",
      "printings": 5,
      "art": "https://tcgplayer-cdn.tcgplayer.com/product/270967_in_1000x1000.jpg"
    },
    {
      "id": "lava-burst-red",
      "name": "Lava Burst",
      "text": "**Rupture** - If Lava Burst is played as chain link 4 or higher, it has +3{p}.",
      "cost": 0,
      "pitch": 1,
      "power": 2,
      "classes": [
        "NotClassed"
      ],
      "talents": [
        "Draconic"
      ],
      "types": [
        "Action"
      ],
      "subtypes": [
        "Attack"
      ],
      "legalHeroes": [
        "Cindra",
        "Dromai",
        "Emperor",
        "Fai",
        "Fang",
        "Taipanis"
      ],
      "legalFormats": [
        "Blitz",
        "Clash",
        "Classic Constructed",
        "Draft",
        "Living Legend",
        "Open",
        "Sealed",
        "Silver Age",
        "Ultimate Pit Fight"
      ],
      "status": "SUPPORTED",
      "effects": {
        "rupture": true
      },
      "mechanics": [
        "rupture"
      ],
      "abilities": [
        {
          "id": "rupture",
          "classification": "ACTIVE"
        }
      ],
      "reason": "Exact full text reviewed for Phase II.",
      "printings": 4,
      "art": "https://tcgplayer-cdn.tcgplayer.com/product/676660_in_1000x1000.jpg"
    },
    {
      "id": "lava-vein-loyalty-blue",
      "name": "Lava Vein Loyalty",
      "text": "If you control 2 or more Draconic chain links, this gets **go again**.",
      "cost": 0,
      "pitch": 3,
      "power": 1,
      "classes": [
        "Ninja"
      ],
      "talents": [
        "Draconic"
      ],
      "types": [
        "Action"
      ],
      "subtypes": [
        "Attack"
      ],
      "legalHeroes": [
        "Cindra",
        "Fai"
      ],
      "legalFormats": [
        "Blitz",
        "Clash",
        "Classic Constructed",
        "Draft",
        "Living Legend",
        "Open",
        "Sealed",
        "Silver Age",
        "Ultimate Pit Fight"
      ],
      "status": "SUPPORTED",
      "effects": {
        "draconicGoAgain": true
      },
      "mechanics": [
        "draconic-chain"
      ],
      "abilities": [
        {
          "id": "draconic-chain",
          "classification": "ACTIVE"
        }
      ],
      "reason": "Exact full text reviewed for Phase II.",
      "printings": 3,
      "art": "https://tcgplayer-cdn.tcgplayer.com/product/275723_in_1000x1000.jpg"
    },
    {
      "id": "lava-vein-loyalty-red",
      "name": "Lava Vein Loyalty",
      "text": "If you control 2 or more Draconic chain links, this gets **go again**.",
      "cost": 0,
      "pitch": 1,
      "power": 3,
      "classes": [
        "Ninja"
      ],
      "talents": [
        "Draconic"
      ],
      "types": [
        "Action"
      ],
      "subtypes": [
        "Attack"
      ],
      "legalHeroes": [
        "Cindra",
        "Fai"
      ],
      "legalFormats": [
        "Blitz",
        "Clash",
        "Classic Constructed",
        "Draft",
        "Living Legend",
        "Open",
        "Sealed",
        "Silver Age",
        "Ultimate Pit Fight"
      ],
      "status": "SUPPORTED",
      "effects": {
        "draconicGoAgain": true
      },
      "mechanics": [
        "draconic-chain"
      ],
      "abilities": [
        {
          "id": "draconic-chain",
          "classification": "ACTIVE"
        }
      ],
      "reason": "Exact full text reviewed for Phase II.",
      "printings": 4,
      "art": "https://tcgplayer-cdn.tcgplayer.com/product/612586_in_1000x1000.jpg"
    },
    {
      "id": "lava-vein-loyalty-yellow",
      "name": "Lava Vein Loyalty",
      "text": "If you control 2 or more Draconic chain links, this gets **go again**.",
      "cost": 0,
      "pitch": 2,
      "power": 2,
      "classes": [
        "Ninja"
      ],
      "talents": [
        "Draconic"
      ],
      "types": [
        "Action"
      ],
      "subtypes": [
        "Attack"
      ],
      "legalHeroes": [
        "Cindra",
        "Fai"
      ],
      "legalFormats": [
        "Blitz",
        "Clash",
        "Classic Constructed",
        "Draft",
        "Living Legend",
        "Open",
        "Sealed",
        "Silver Age",
        "Ultimate Pit Fight"
      ],
      "status": "SUPPORTED",
      "effects": {
        "draconicGoAgain": true
      },
      "mechanics": [
        "draconic-chain"
      ],
      "abilities": [
        {
          "id": "draconic-chain",
          "classification": "ACTIVE"
        }
      ],
      "reason": "Exact full text reviewed for Phase II.",
      "printings": 2,
      "art": "https://tcgplayer-cdn.tcgplayer.com/product/275717_in_1000x1000.jpg"
    },
    {
      "id": "lightning-surge-blue",
      "name": "Lightning Surge",
      "text": "If this was played from arsenal, it gets **go again**.",
      "cost": 0,
      "pitch": 3,
      "power": 2,
      "classes": [
        "NotClassed"
      ],
      "talents": [
        "Lightning"
      ],
      "types": [
        "Action"
      ],
      "subtypes": [
        "Attack"
      ],
      "legalHeroes": [
        "Aurora",
        "Aurora2",
        "Briar",
        "Broscilio",
        "Lexi",
        "Oscilio",
        "Starvo",
        "Zyggy"
      ],
      "legalFormats": [
        "Blitz",
        "Clash",
        "Classic Constructed",
        "Draft",
        "Living Legend",
        "Open",
        "Sealed",
        "Silver Age",
        "Ultimate Pit Fight"
      ],
      "status": "SUPPORTED",
      "effects": {
        "arsenalGoAgain": true
      },
      "mechanics": [
        "arsenal-go-again"
      ],
      "abilities": [
        {
          "id": "arsenal-go-again",
          "classification": "ACTIVE"
        }
      ],
      "reason": "Exact full text reviewed for Phase II.",
      "printings": 5,
      "art": "https://tcgplayer-cdn.tcgplayer.com/product/565662_in_1000x1000.jpg"
    },
    {
      "id": "lightning-surge-red",
      "name": "Lightning Surge",
      "text": "If this was played from arsenal, it gets **go again**.",
      "cost": 0,
      "pitch": 1,
      "power": 4,
      "classes": [
        "NotClassed"
      ],
      "talents": [
        "Lightning"
      ],
      "types": [
        "Action"
      ],
      "subtypes": [
        "Attack"
      ],
      "legalHeroes": [
        "Aurora",
        "Aurora2",
        "Briar",
        "Broscilio",
        "Lexi",
        "Oscilio",
        "Starvo",
        "Zyggy"
      ],
      "legalFormats": [
        "Blitz",
        "Clash",
        "Classic Constructed",
        "Draft",
        "Living Legend",
        "Open",
        "Sealed",
        "Silver Age",
        "Ultimate Pit Fight"
      ],
      "status": "SUPPORTED",
      "effects": {
        "arsenalGoAgain": true
      },
      "mechanics": [
        "arsenal-go-again"
      ],
      "abilities": [
        {
          "id": "arsenal-go-again",
          "classification": "ACTIVE"
        }
      ],
      "reason": "Exact full text reviewed for Phase II.",
      "printings": 9,
      "art": "https://tcgplayer-cdn.tcgplayer.com/product/565660_in_1000x1000.jpg"
    },
    {
      "id": "lightning-surge-yellow",
      "name": "Lightning Surge",
      "text": "If this was played from arsenal, it gets **go again**.",
      "cost": 0,
      "pitch": 2,
      "power": 3,
      "classes": [
        "NotClassed"
      ],
      "talents": [
        "Lightning"
      ],
      "types": [
        "Action"
      ],
      "subtypes": [
        "Attack"
      ],
      "legalHeroes": [
        "Aurora",
        "Aurora2",
        "Briar",
        "Broscilio",
        "Lexi",
        "Oscilio",
        "Starvo",
        "Zyggy"
      ],
      "legalFormats": [
        "Blitz",
        "Clash",
        "Classic Constructed",
        "Draft",
        "Living Legend",
        "Open",
        "Sealed",
        "Silver Age",
        "Ultimate Pit Fight"
      ],
      "status": "SUPPORTED",
      "effects": {
        "arsenalGoAgain": true
      },
      "mechanics": [
        "arsenal-go-again"
      ],
      "abilities": [
        {
          "id": "arsenal-go-again",
          "classification": "ACTIVE"
        }
      ],
      "reason": "Exact full text reviewed for Phase II.",
      "printings": 7,
      "art": "https://tcgplayer-cdn.tcgplayer.com/product/565661_in_1000x1000.jpg"
    },
    {
      "id": "phoenix-flame-red",
      "name": "Phoenix Flame",
      "text": "If you control 2 or more Draconic chain links, this gets +1{p}.\n\n**Go again**",
      "cost": 0,
      "pitch": 1,
      "power": 0,
      "classes": [
        "NotClassed"
      ],
      "talents": [
        "Draconic"
      ],
      "types": [
        "Action"
      ],
      "subtypes": [
        "Attack"
      ],
      "legalHeroes": [
        "Cindra",
        "Dromai",
        "Emperor",
        "Fai",
        "Fang",
        "Taipanis"
      ],
      "legalFormats": [
        "Blitz",
        "Clash",
        "Classic Constructed",
        "Draft",
        "Living Legend",
        "Open",
        "Sealed",
        "Silver Age",
        "Ultimate Pit Fight"
      ],
      "status": "SUPPORTED",
      "effects": {
        "flame": true,
        "goAgain": true
      },
      "mechanics": [
        "draconic-chain",
        "go-again"
      ],
      "abilities": [
        {
          "id": "draconic-chain",
          "classification": "ACTIVE"
        },
        {
          "id": "go-again",
          "classification": "ACTIVE"
        }
      ],
      "reason": "Exact full text reviewed for Phase II.",
      "printings": 6,
      "art": "https://tcgplayer-cdn.tcgplayer.com/product/676662_in_1000x1000.jpg"
    },
    {
      "id": "raging-onslaught-blue",
      "name": "Raging Onslaught",
      "text": "",
      "cost": 3,
      "pitch": 3,
      "power": 5,
      "classes": [
        "Generic"
      ],
      "talents": [],
      "types": [
        "Action"
      ],
      "subtypes": [
        "Attack"
      ],
      "legalHeroes": [
        "Arakni",
        "Aurora",
        "Aurora2",
        "Azalea",
        "Benji",
        "Betsy",
        "Blaze",
        "Bolfar",
        "Boltyn",
        "Bravo",
        "Brevant",
        "Briar",
        "Broscilio",
        "Brutus",
        "Chane",
        "Cindra",
        "Crackni",
        "Crix",
        "Dash",
        "Data Doll",
        "Dorinthea",
        "Dromai",
        "Enigma",
        "Fai",
        "Fang",
        "Florian",
        "Frankie",
        "Genis",
        "Gravy Bones",
        "Hala",
        "Ira",
        "Iyslander",
        "Jarl",
        "Kano",
        "Kassai",
        "Katsu",
        "Kavdaen",
        "Kayo",
        "Kox",
        "Levia",
        "Lexi",
        "Librarian",
        "Lyath",
        "Marlynn",
        "Maxx",
        "Melody",
        "Nuu",
        "Oldhim",
        "Olympia",
        "Oscilio",
        "Pleiades",
        "Prism",
        "Puffin",
        "RKO",
        "Reya",
        "Rhinar",
        "Riptide",
        "Ruu'di",
        "Scurv",
        "Shiyana",
        "Slippy",
        "Squizzy",
        "Starvo",
        "Taipanis",
        "Taylor",
        "Teklovossen",
        "Terra",
        "Theryon",
        "Tuffnut",
        "Uzuri",
        "Valda",
        "Verdance",
        "Victor",
        "Viserai",
        "Vynnset",
        "Yoji",
        "Yorick",
        "Zen",
        "Zyggy"
      ],
      "legalFormats": [
        "Blitz",
        "Clash",
        "Classic Constructed",
        "Draft",
        "Living Legend",
        "Open",
        "Sealed",
        "Silver Age",
        "Ultimate Pit Fight"
      ],
      "status": "UNSUPPORTED",
      "effects": {},
      "mechanics": [],
      "abilities": [
        {
          "id": "unsupported-text",
          "classification": "UNSUPPORTED"
        }
      ],
      "reason": "Unregistered text; Induction Chamber reaction timing is deliberately excluded.",
      "printings": 5,
      "art": "https://tcgplayer-cdn.tcgplayer.com/product/225273_in_1000x1000.jpg"
    },
    {
      "id": "raging-onslaught-red",
      "name": "Raging Onslaught",
      "text": "",
      "cost": 3,
      "pitch": 1,
      "power": 7,
      "classes": [
        "Generic"
      ],
      "talents": [],
      "types": [
        "Action"
      ],
      "subtypes": [
        "Attack"
      ],
      "legalHeroes": [
        "Arakni",
        "Aurora",
        "Aurora2",
        "Azalea",
        "Benji",
        "Betsy",
        "Blaze",
        "Bolfar",
        "Boltyn",
        "Bravo",
        "Brevant",
        "Briar",
        "Broscilio",
        "Brutus",
        "Chane",
        "Cindra",
        "Crackni",
        "Crix",
        "Dash",
        "Data Doll",
        "Dorinthea",
        "Dromai",
        "Emperor",
        "Enigma",
        "Fai",
        "Fang",
        "Florian",
        "Frankie",
        "Genis",
        "Gravy Bones",
        "Hala",
        "Ira",
        "Iyslander",
        "Jarl",
        "Kano",
        "Kassai",
        "Katsu",
        "Kavdaen",
        "Kayo",
        "Kox",
        "Levia",
        "Lexi",
        "Librarian",
        "Lyath",
        "Marlynn",
        "Maxx",
        "Melody",
        "Nuu",
        "Oldhim",
        "Olympia",
        "Oscilio",
        "Pleiades",
        "Prism",
        "Puffin",
        "RKO",
        "Reya",
        "Rhinar",
        "Riptide",
        "Ruu'di",
        "Scurv",
        "Shiyana",
        "Slippy",
        "Squizzy",
        "Starvo",
        "Taipanis",
        "Taylor",
        "Teklovossen",
        "Terra",
        "Theryon",
        "Tuffnut",
        "Uzuri",
        "Valda",
        "Verdance",
        "Victor",
        "Viserai",
        "Vynnset",
        "Yoji",
        "Yorick",
        "Zen",
        "Zyggy"
      ],
      "legalFormats": [
        "Blitz",
        "Clash",
        "Classic Constructed",
        "Draft",
        "Living Legend",
        "Open",
        "Sealed",
        "Silver Age",
        "Ultimate Pit Fight"
      ],
      "status": "SUPPORTED",
      "effects": {},
      "mechanics": [],
      "abilities": [],
      "reason": "Exact full text reviewed for Phase II.",
      "printings": 4,
      "art": "https://tcgplayer-cdn.tcgplayer.com/product/225271_in_1000x1000.jpg"
    },
    {
      "id": "raging-onslaught-yellow",
      "name": "Raging Onslaught",
      "text": "",
      "cost": 3,
      "pitch": 2,
      "power": 6,
      "classes": [
        "Generic"
      ],
      "talents": [],
      "types": [
        "Action"
      ],
      "subtypes": [
        "Attack"
      ],
      "legalHeroes": [
        "Arakni",
        "Aurora",
        "Aurora2",
        "Azalea",
        "Benji",
        "Betsy",
        "Blaze",
        "Bolfar",
        "Boltyn",
        "Bravo",
        "Brevant",
        "Briar",
        "Broscilio",
        "Brutus",
        "Chane",
        "Cindra",
        "Crackni",
        "Crix",
        "Dash",
        "Data Doll",
        "Dorinthea",
        "Dromai",
        "Enigma",
        "Fai",
        "Fang",
        "Florian",
        "Frankie",
        "Genis",
        "Gravy Bones",
        "Hala",
        "Ira",
        "Iyslander",
        "Jarl",
        "Kano",
        "Kassai",
        "Katsu",
        "Kavdaen",
        "Kayo",
        "Kox",
        "Levia",
        "Lexi",
        "Librarian",
        "Lyath",
        "Marlynn",
        "Maxx",
        "Melody",
        "Nuu",
        "Oldhim",
        "Olympia",
        "Oscilio",
        "Pleiades",
        "Prism",
        "Puffin",
        "RKO",
        "Reya",
        "Rhinar",
        "Riptide",
        "Ruu'di",
        "Scurv",
        "Shiyana",
        "Slippy",
        "Squizzy",
        "Starvo",
        "Taipanis",
        "Taylor",
        "Teklovossen",
        "Terra",
        "Theryon",
        "Tuffnut",
        "Uzuri",
        "Valda",
        "Verdance",
        "Victor",
        "Viserai",
        "Vynnset",
        "Yoji",
        "Yorick",
        "Zen",
        "Zyggy"
      ],
      "legalFormats": [
        "Blitz",
        "Clash",
        "Classic Constructed",
        "Draft",
        "Living Legend",
        "Open",
        "Sealed",
        "Silver Age",
        "Ultimate Pit Fight"
      ],
      "status": "UNSUPPORTED",
      "effects": {},
      "mechanics": [],
      "abilities": [
        {
          "id": "unsupported-text",
          "classification": "UNSUPPORTED"
        }
      ],
      "reason": "Unregistered text; Induction Chamber reaction timing is deliberately excluded.",
      "printings": 6,
      "art": "https://tcgplayer-cdn.tcgplayer.com/product/273183_in_1000x1000.jpg"
    },
    {
      "id": "ronin-renegade-blue",
      "name": "Ronin Renegade",
      "text": "**Go again**",
      "cost": 0,
      "pitch": 3,
      "power": 1,
      "classes": [
        "Ninja"
      ],
      "talents": [
        "Draconic"
      ],
      "types": [
        "Action"
      ],
      "subtypes": [
        "Attack"
      ],
      "legalHeroes": [
        "Cindra",
        "Fai"
      ],
      "legalFormats": [
        "Blitz",
        "Clash",
        "Classic Constructed",
        "Draft",
        "Living Legend",
        "Open",
        "Sealed",
        "Silver Age",
        "Ultimate Pit Fight"
      ],
      "status": "SUPPORTED",
      "effects": {
        "goAgain": true
      },
      "mechanics": [
        "go-again"
      ],
      "abilities": [
        {
          "id": "go-again",
          "classification": "ACTIVE"
        }
      ],
      "reason": "Exact full text reviewed for Phase II.",
      "printings": 3,
      "art": "https://tcgplayer-cdn.tcgplayer.com/product/275665_in_1000x1000.jpg"
    },
    {
      "id": "ronin-renegade-red",
      "name": "Ronin Renegade",
      "text": "**Go again**",
      "cost": 0,
      "pitch": 1,
      "power": 3,
      "classes": [
        "Ninja"
      ],
      "talents": [
        "Draconic"
      ],
      "types": [
        "Action"
      ],
      "subtypes": [
        "Attack"
      ],
      "legalHeroes": [
        "Cindra",
        "Fai"
      ],
      "legalFormats": [
        "Blitz",
        "Clash",
        "Classic Constructed",
        "Draft",
        "Living Legend",
        "Open",
        "Sealed",
        "Silver Age",
        "Ultimate Pit Fight"
      ],
      "status": "SUPPORTED",
      "effects": {
        "goAgain": true
      },
      "mechanics": [
        "go-again"
      ],
      "abilities": [
        {
          "id": "go-again",
          "classification": "ACTIVE"
        }
      ],
      "reason": "Exact full text reviewed for Phase II.",
      "printings": 6,
      "art": "https://tcgplayer-cdn.tcgplayer.com/product/676664_in_1000x1000.jpg"
    },
    {
      "id": "ronin-renegade-yellow",
      "name": "Ronin Renegade",
      "text": "**Go again**",
      "cost": 0,
      "pitch": 2,
      "power": 2,
      "classes": [
        "Ninja"
      ],
      "talents": [
        "Draconic"
      ],
      "types": [
        "Action"
      ],
      "subtypes": [
        "Attack"
      ],
      "legalHeroes": [
        "Cindra",
        "Fai"
      ],
      "legalFormats": [
        "Blitz",
        "Clash",
        "Classic Constructed",
        "Draft",
        "Living Legend",
        "Open",
        "Sealed",
        "Silver Age",
        "Ultimate Pit Fight"
      ],
      "status": "SUPPORTED",
      "effects": {
        "goAgain": true
      },
      "mechanics": [
        "go-again"
      ],
      "abilities": [
        {
          "id": "go-again",
          "classification": "ACTIVE"
        }
      ],
      "reason": "Exact full text reviewed for Phase II.",
      "printings": 2,
      "art": "https://tcgplayer-cdn.tcgplayer.com/product/275660_in_1000x1000.jpg"
    },
    {
      "id": "rosetta-thorn",
      "name": "Rosetta Thorn",
      "text": "**Once per Turn Action** - {r}: **Attack**\n\nWhenever you attack with Rosetta Thorn, if you've played an attack action card and a 'non-attack' action card this turn, deal 2 arcane damage to target hero.",
      "cost": null,
      "pitch": null,
      "power": 2,
      "classes": [
        "Runeblade"
      ],
      "talents": [],
      "types": [
        "Weapon"
      ],
      "subtypes": [
        "2H",
        "Sword"
      ],
      "legalHeroes": [
        "Aurora",
        "Aurora2",
        "Briar",
        "Chane",
        "Florian",
        "Viserai",
        "Vynnset"
      ],
      "legalFormats": [
        "Blitz",
        "Clash",
        "Draft",
        "Open",
        "Sealed",
        "Ultimate Pit Fight"
      ],
      "status": "SUPPORTED",
      "effects": {},
      "mechanics": [],
      "abilities": [
        {
          "id": "weapon-abilities",
          "classification": "ACTIVE"
        }
      ],
      "reason": "Exact full text reviewed for Phase II.",
      "printings": 7,
      "art": "https://tcgplayer-cdn.tcgplayer.com/product/577790_in_1000x1000.jpg"
    },
    {
      "id": "searing-emberblade",
      "name": "Searing Emberblade",
      "text": "**Once per Turn Action** - {r}{r}: **Attack**\n\nIf you control 2 or more Draconic chain links, this card's attacks get **go again**.",
      "cost": null,
      "pitch": null,
      "power": 3,
      "classes": [
        "Ninja"
      ],
      "talents": [
        "Draconic"
      ],
      "types": [
        "Weapon"
      ],
      "subtypes": [
        "2H",
        "Sword"
      ],
      "legalHeroes": [
        "Cindra",
        "Fai"
      ],
      "legalFormats": [
        "Blitz",
        "Clash",
        "Classic Constructed",
        "Draft",
        "Living Legend",
        "Open",
        "Sealed",
        "Silver Age",
        "Ultimate Pit Fight"
      ],
      "status": "SUPPORTED",
      "effects": {},
      "mechanics": [],
      "abilities": [
        {
          "id": "weapon-abilities",
          "classification": "ACTIVE"
        }
      ],
      "reason": "Exact full text reviewed for Phase II.",
      "printings": 5,
      "art": "https://tcgplayer-cdn.tcgplayer.com/product/676643_in_1000x1000.jpg"
    },
    {
      "id": "star-fall",
      "name": "Star Fall",
      "text": "**Once per Turn Action** - {r}: **Attack**\n\nIf you've played a Lightning card this turn, this card's attacks get +1{p} and **go again**.",
      "cost": null,
      "pitch": null,
      "power": 1,
      "classes": [
        "Runeblade"
      ],
      "talents": [
        "Lightning"
      ],
      "types": [
        "Weapon"
      ],
      "subtypes": [
        "2H",
        "Sword"
      ],
      "legalHeroes": [
        "Aurora",
        "Aurora2",
        "Briar"
      ],
      "legalFormats": [
        "Blitz",
        "Clash",
        "Draft",
        "Living Legend",
        "Open",
        "Sealed",
        "Silver Age",
        "Ultimate Pit Fight"
      ],
      "status": "SUPPORTED",
      "effects": {},
      "mechanics": [],
      "abilities": [
        {
          "id": "weapon-abilities",
          "classification": "ACTIVE"
        }
      ],
      "reason": "Exact full text reviewed for Phase II.",
      "printings": 6,
      "art": "https://tcgplayer-cdn.tcgplayer.com/product/565393_in_1000x1000.jpg"
    },
    {
      "id": "teklo-plasma-pistol",
      "name": "Teklo Plasma Pistol",
      "text": "**Action** - Remove a steam counter from Teklo Plasma Pistol: **Attack**\n\n**Action** - {r}: If there are no steam counters on Teklo Plasma Pistol, put a steam counter on it. **Go again**",
      "cost": null,
      "pitch": null,
      "power": 2,
      "classes": [
        "Mechanologist"
      ],
      "talents": [],
      "types": [
        "Weapon"
      ],
      "subtypes": [
        "2H",
        "Pistol"
      ],
      "legalHeroes": [
        "Dash",
        "Data Doll",
        "Maxx",
        "Puffin",
        "Teklovossen"
      ],
      "legalFormats": [
        "Blitz",
        "Clash",
        "Draft",
        "Living Legend",
        "Open",
        "Sealed",
        "Silver Age",
        "Ultimate Pit Fight"
      ],
      "status": "SUPPORTED",
      "effects": {},
      "mechanics": [],
      "abilities": [
        {
          "id": "weapon-abilities",
          "classification": "ACTIVE"
        }
      ],
      "reason": "Exact full text reviewed for Phase II.",
      "printings": 7,
      "art": "https://tcgplayer-cdn.tcgplayer.com/product/270936_in_1000x1000.jpg"
    }
  ]
};

export default catalog;
