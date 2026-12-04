// Ported catalog snapshot; values and classifications match the frozen research oracle.
import type { CatalogSnapshot } from "../../types";

const catalog: CatalogSnapshot = {
  "catalogVersion": "3.6.239",
  "scope": "Exact named families relevant to Ira/Dash and the optional Kano subset, plus boundary examples; no full catalog compatibility claim.",
  "counts": {
    "targetNames": 25,
    "matchedNames": 25,
    "identities": 61,
    "supportedIdentities": 41,
    "printings": 409
  },
  "entries": [
    {
      "id": "aether-flare-blue",
      "name": "Aether Flare",
      "text": "Deal 1 arcane damage to target opposing hero.\n\nThe next card you play this turn with an effect that deals arcane damage, instead deals that much arcane damage plus X, where X is the damage dealt by Aether Flare.",
      "cost": 1,
      "pitch": 3,
      "power": null,
      "classes": [
        "Wizard"
      ],
      "talents": [],
      "types": [
        "Action"
      ],
      "subtypes": [
        "Non-Attack"
      ],
      "legalHeroes": [
        "Blaze",
        "Broscilio",
        "Iyslander",
        "Kano",
        "Oscilio",
        "Verdance"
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
      "art": "https://tcgplayer-cdn.tcgplayer.com/product/271233_in_1000x1000.jpg",
      "status": "SUPPORTED",
      "effects": {
        "arcane": 1,
        "arcaneAmplifier": true
      },
      "mechanics": [
        "arcane",
        "next-arcane"
      ],
      "abilities": [
        {
          "id": "arcane",
          "classification": "ACTIVE"
        },
        {
          "id": "next-arcane",
          "classification": "ACTIVE"
        }
      ],
      "reason": "Complete functionalText matches reviewed primitive definition.",
      "printings": 5
    },
    {
      "id": "aether-flare-red",
      "name": "Aether Flare",
      "text": "Deal 3 arcane damage to target opposing hero.\n\nThe next card you play this turn with an effect that deals arcane damage, instead deals that much arcane damage plus X, where X is the damage dealt by Aether Flare.",
      "cost": 1,
      "pitch": 1,
      "power": null,
      "classes": [
        "Wizard"
      ],
      "talents": [],
      "types": [
        "Action"
      ],
      "subtypes": [
        "Non-Attack"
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
        "Classic Constructed",
        "Draft",
        "Living Legend",
        "Open",
        "Sealed",
        "Ultimate Pit Fight"
      ],
      "art": "https://tcgplayer-cdn.tcgplayer.com/product/271228_in_1000x1000.jpg",
      "status": "SUPPORTED",
      "effects": {
        "arcane": 3,
        "arcaneAmplifier": true
      },
      "mechanics": [
        "arcane",
        "next-arcane"
      ],
      "abilities": [
        {
          "id": "arcane",
          "classification": "ACTIVE"
        },
        {
          "id": "next-arcane",
          "classification": "ACTIVE"
        }
      ],
      "reason": "Complete functionalText matches reviewed primitive definition.",
      "printings": 5
    },
    {
      "id": "aether-flare-yellow",
      "name": "Aether Flare",
      "text": "Deal 2 arcane damage to target opposing hero.\n\nThe next card you play this turn with an effect that deals arcane damage, instead deals that much arcane damage plus X, where X is the damage dealt by Aether Flare.",
      "cost": 1,
      "pitch": 2,
      "power": null,
      "classes": [
        "Wizard"
      ],
      "talents": [],
      "types": [
        "Action"
      ],
      "subtypes": [
        "Non-Attack"
      ],
      "legalHeroes": [
        "Blaze",
        "Broscilio",
        "Iyslander",
        "Kano",
        "Oscilio",
        "Verdance"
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
      "art": "https://tcgplayer-cdn.tcgplayer.com/product/271231_in_1000x1000.jpg",
      "status": "SUPPORTED",
      "effects": {
        "arcane": 2,
        "arcaneAmplifier": true
      },
      "mechanics": [
        "arcane",
        "next-arcane"
      ],
      "abilities": [
        {
          "id": "arcane",
          "classification": "ACTIVE"
        },
        {
          "id": "next-arcane",
          "classification": "ACTIVE"
        }
      ],
      "reason": "Complete functionalText matches reviewed primitive definition.",
      "printings": 5
    },
    {
      "id": "aether-wildfire-red",
      "name": "Aether Wildfire",
      "text": "Deal 4 arcane damage to target opposing hero.\n\nIf Aether Wildfire is played during an opponents turn, until end of turn, action card effects that deal arcane damage instead deal that much arcane damage plus X, where X is the damage dealt by Aether Wildfire.",
      "cost": 2,
      "pitch": 1,
      "power": null,
      "classes": [
        "Wizard"
      ],
      "talents": [],
      "types": [
        "Action"
      ],
      "subtypes": [
        "Non-Attack"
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
        "Classic Constructed",
        "Living Legend",
        "Open",
        "Ultimate Pit Fight"
      ],
      "art": "https://tcgplayer-cdn.tcgplayer.com/product/261408_in_1000x1000.jpg",
      "status": "UNSUPPORTED",
      "effects": {},
      "mechanics": [],
      "abilities": [
        {
          "id": "unresolved-full-text",
          "classification": "UNSUPPORTED"
        }
      ],
      "reason": "Opposing-turn and turn-wide replacement effects are outside the own-turn Kano experiment.",
      "printings": 3
    },
    {
      "id": "command-and-conquer-red",
      "name": "Command and Conquer",
      "text": "Defense reaction cards can't be played this chain link. When this hits a hero, destroy all cards in their arsenal.",
      "cost": 2,
      "pitch": 1,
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
        "Ultimate Pit Fight"
      ],
      "art": "https://tcgplayer-cdn.tcgplayer.com/product/675375_in_1000x1000.jpg",
      "status": "SUPPORTED",
      "effects": {},
      "mechanics": [
        "opponent-defense-restriction",
        "opponent-arsenal"
      ],
      "abilities": [
        {
          "id": "opponent-defense-restriction",
          "classification": "NEUTRALIZED"
        },
        {
          "id": "opponent-arsenal",
          "classification": "NEUTRALIZED"
        }
      ],
      "reason": "Complete functionalText matches reviewed primitive definition.",
      "printings": 11
    },
    {
      "id": "dash-inventor-extraordinaire",
      "name": "Dash, Inventor Extraordinaire",
      "text": "You may start the game with a Mechanologist item with cost 2 or less in the arena.",
      "cost": null,
      "pitch": null,
      "power": null,
      "classes": [
        "Mechanologist"
      ],
      "talents": [],
      "types": [
        "Hero"
      ],
      "subtypes": [],
      "legalHeroes": [
        "Dash"
      ],
      "legalFormats": [
        "Living Legend",
        "Open"
      ],
      "art": "https://tcgplayer-cdn.tcgplayer.com/product/270923_in_1000x1000.jpg",
      "status": "HERO",
      "effects": {},
      "mechanics": [],
      "abilities": [],
      "reason": "Hero registry separately validates exact text.",
      "printings": 8
    },
    {
      "id": "demolition-crew-blue",
      "name": "Demolition Crew",
      "text": "As an additional cost to play Demolition Crew, reveal a card in your hand with cost 2 or greater.\n\n**Dominate**",
      "cost": 2,
      "pitch": 3,
      "power": 4,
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
      "art": "https://tcgplayer-cdn.tcgplayer.com/product/225263_in_1000x1000.jpg",
      "status": "PARTIAL",
      "effects": {},
      "mechanics": [],
      "abilities": [
        {
          "id": "unresolved-full-text",
          "classification": "UNSUPPORTED"
        },
        {
          "id": "dominate",
          "classification": "NEUTRALIZED"
        }
      ],
      "reason": "Dominate is neutralized, but reveal-as-additional-cost is not implemented.",
      "printings": 4
    },
    {
      "id": "demolition-crew-red",
      "name": "Demolition Crew",
      "text": "As an additional cost to play Demolition Crew, reveal a card in your hand with cost 2 or greater.\n\n**Dominate**",
      "cost": 2,
      "pitch": 1,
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
      "art": "https://tcgplayer-cdn.tcgplayer.com/product/489241_in_1000x1000.jpg",
      "status": "PARTIAL",
      "effects": {},
      "mechanics": [],
      "abilities": [
        {
          "id": "unresolved-full-text",
          "classification": "UNSUPPORTED"
        },
        {
          "id": "dominate",
          "classification": "NEUTRALIZED"
        }
      ],
      "reason": "Dominate is neutralized, but reveal-as-additional-cost is not implemented.",
      "printings": 5
    },
    {
      "id": "demolition-crew-yellow",
      "name": "Demolition Crew",
      "text": "As an additional cost to play Demolition Crew, reveal a card in your hand with cost 2 or greater.\n\n**Dominate**",
      "cost": 2,
      "pitch": 2,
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
      "art": "https://tcgplayer-cdn.tcgplayer.com/product/225262_in_1000x1000.jpg",
      "status": "PARTIAL",
      "effects": {},
      "mechanics": [],
      "abilities": [
        {
          "id": "unresolved-full-text",
          "classification": "UNSUPPORTED"
        },
        {
          "id": "dominate",
          "classification": "NEUTRALIZED"
        }
      ],
      "reason": "Dominate is neutralized, but reveal-as-additional-cost is not implemented.",
      "printings": 4
    },
    {
      "id": "enlightened-strike-red",
      "name": "Enlightened Strike",
      "text": "As an additional cost to play Enlightened Strike, put a card from your hand on the bottom of your deck.\n\nChoose 1;\n- When you attack with Enlightened Strike, draw a card.\n- Enlightened Strike gains +2{p}.\n- Enlightened Strike gains **go again**.",
      "cost": 0,
      "pitch": 1,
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
        "Classic Constructed",
        "Draft",
        "Living Legend",
        "Open",
        "Sealed",
        "Ultimate Pit Fight"
      ],
      "art": "https://tcgplayer-cdn.tcgplayer.com/product/675376_in_1000x1000.jpg",
      "status": "SUPPORTED",
      "effects": {
        "modal": true
      },
      "mechanics": [
        "bottom-cost",
        "modal",
        "attack-draw",
        "go-again"
      ],
      "abilities": [
        {
          "id": "bottom-cost",
          "classification": "ACTIVE"
        },
        {
          "id": "modal",
          "classification": "ACTIVE"
        },
        {
          "id": "attack-draw",
          "classification": "ACTIVE"
        },
        {
          "id": "go-again",
          "classification": "ACTIVE"
        }
      ],
      "reason": "Complete functionalText matches reviewed primitive definition.",
      "printings": 7
    },
    {
      "id": "head-jab-blue",
      "name": "Head Jab",
      "text": "**Go again**",
      "cost": 0,
      "pitch": 3,
      "power": 1,
      "classes": [
        "Ninja"
      ],
      "talents": [],
      "types": [
        "Action"
      ],
      "subtypes": [
        "Attack"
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
        "Draft",
        "Living Legend",
        "Open",
        "Sealed",
        "Silver Age",
        "Ultimate Pit Fight"
      ],
      "art": "https://tcgplayer-cdn.tcgplayer.com/product/488410_in_1000x1000.jpg",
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
      "reason": "Complete functionalText matches reviewed primitive definition.",
      "printings": 10
    },
    {
      "id": "head-jab-red",
      "name": "Head Jab",
      "text": "**Go again**",
      "cost": 0,
      "pitch": 1,
      "power": 3,
      "classes": [
        "Ninja"
      ],
      "talents": [],
      "types": [
        "Action"
      ],
      "subtypes": [
        "Attack"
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
        "Draft",
        "Living Legend",
        "Open",
        "Sealed",
        "Silver Age",
        "Ultimate Pit Fight"
      ],
      "art": "https://tcgplayer-cdn.tcgplayer.com/product/488406_in_1000x1000.jpg",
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
      "reason": "Complete functionalText matches reviewed primitive definition.",
      "printings": 9
    },
    {
      "id": "head-jab-yellow",
      "name": "Head Jab",
      "text": "**Go again**",
      "cost": 0,
      "pitch": 2,
      "power": 2,
      "classes": [
        "Ninja"
      ],
      "talents": [],
      "types": [
        "Action"
      ],
      "subtypes": [
        "Attack"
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
        "Draft",
        "Living Legend",
        "Open",
        "Sealed",
        "Silver Age",
        "Ultimate Pit Fight"
      ],
      "art": "https://tcgplayer-cdn.tcgplayer.com/product/488408_in_1000x1000.jpg",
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
      "reason": "Complete functionalText matches reviewed primitive definition.",
      "printings": 8
    },
    {
      "id": "ira-crimson-haze",
      "name": "Ira, Crimson Haze",
      "text": "Your second attack each turn gets +1{p}.",
      "cost": null,
      "pitch": null,
      "power": null,
      "classes": [
        "Ninja"
      ],
      "talents": [],
      "types": [
        "Hero"
      ],
      "subtypes": [
        "Young"
      ],
      "legalHeroes": [
        "Ira"
      ],
      "legalFormats": [
        "Blitz",
        "Clash",
        "Open",
        "Silver Age",
        "Ultimate Pit Fight"
      ],
      "art": "https://tcgplayer-cdn.tcgplayer.com/product/517463_in_1000x1000.jpg",
      "status": "HERO",
      "effects": {},
      "mechanics": [],
      "abilities": [],
      "reason": "Hero registry separately validates exact text.",
      "printings": 8
    },
    {
      "id": "kano-dracai-of-aether",
      "name": "Kano, Dracai of Aether",
      "text": "**Instant** - {r}{r}{r}: Look at the top card of your deck. If it's a 'non-attack' action card, you may banish it. If you do, you may play it this turn as though it were an instant.",
      "cost": null,
      "pitch": null,
      "power": null,
      "classes": [
        "Wizard"
      ],
      "talents": [],
      "types": [
        "Hero"
      ],
      "subtypes": [],
      "legalHeroes": [
        "Kano"
      ],
      "legalFormats": [
        "Living Legend",
        "Open"
      ],
      "art": "https://tcgplayer-cdn.tcgplayer.com/product/271156_in_1000x1000.jpg",
      "status": "HERO",
      "effects": {},
      "mechanics": [],
      "abilities": [],
      "reason": "Hero registry separately validates exact text.",
      "printings": 8
    },
    {
      "id": "lead-the-charge-blue",
      "name": "Lead the Charge",
      "text": "The next time you play an action card with cost 2 or greater this turn, gain 1 action point.\n\n**Go again**",
      "cost": 0,
      "pitch": 3,
      "power": null,
      "classes": [
        "Generic"
      ],
      "talents": [],
      "types": [
        "Action"
      ],
      "subtypes": [
        "Non-Attack"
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
      "art": "https://tcgplayer-cdn.tcgplayer.com/product/225857_in_1000x1000.jpg",
      "status": "UNSUPPORTED",
      "effects": {},
      "mechanics": [],
      "abilities": [
        {
          "id": "unresolved-full-text",
          "classification": "UNSUPPORTED"
        }
      ],
      "reason": "Unknown or changed functionalText; fail closed.",
      "printings": 4
    },
    {
      "id": "lead-the-charge-red",
      "name": "Lead the Charge",
      "text": "The next time you play an action card with cost 0 or greater this turn, gain 1 action point.\n\n**Go again**",
      "cost": 0,
      "pitch": 1,
      "power": null,
      "classes": [
        "Generic"
      ],
      "talents": [],
      "types": [
        "Action"
      ],
      "subtypes": [
        "Non-Attack"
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
      "art": "https://tcgplayer-cdn.tcgplayer.com/product/225855_in_1000x1000.jpg",
      "status": "SUPPORTED",
      "effects": {
        "goAgain": true,
        "nextActionPoint": true
      },
      "mechanics": [
        "next-action-point",
        "go-again"
      ],
      "abilities": [
        {
          "id": "next-action-point",
          "classification": "ACTIVE"
        },
        {
          "id": "go-again",
          "classification": "ACTIVE"
        }
      ],
      "reason": "Complete functionalText matches reviewed primitive definition.",
      "printings": 4
    },
    {
      "id": "lead-the-charge-yellow",
      "name": "Lead the Charge",
      "text": "The next time you play an action card with cost 1 or greater this turn, gain 1 action point.\n\n**Go again**",
      "cost": 0,
      "pitch": 2,
      "power": null,
      "classes": [
        "Generic"
      ],
      "talents": [],
      "types": [
        "Action"
      ],
      "subtypes": [
        "Non-Attack"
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
      "art": "https://tcgplayer-cdn.tcgplayer.com/product/225856_in_1000x1000.jpg",
      "status": "UNSUPPORTED",
      "effects": {},
      "mechanics": [],
      "abilities": [
        {
          "id": "unresolved-full-text",
          "classification": "UNSUPPORTED"
        }
      ],
      "reason": "Unknown or changed functionalText; fail closed.",
      "printings": 4
    },
    {
      "id": "leg-tap-blue",
      "name": "Leg Tap",
      "text": "**Go again**",
      "cost": 1,
      "pitch": 3,
      "power": 2,
      "classes": [
        "Ninja"
      ],
      "talents": [],
      "types": [
        "Action"
      ],
      "subtypes": [
        "Attack"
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
        "Draft",
        "Living Legend",
        "Open",
        "Sealed",
        "Silver Age",
        "Ultimate Pit Fight"
      ],
      "art": "https://tcgplayer-cdn.tcgplayer.com/product/271027_in_1000x1000.jpg",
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
      "reason": "Complete functionalText matches reviewed primitive definition.",
      "printings": 5
    },
    {
      "id": "leg-tap-red",
      "name": "Leg Tap",
      "text": "**Go again**",
      "cost": 1,
      "pitch": 1,
      "power": 4,
      "classes": [
        "Ninja"
      ],
      "talents": [],
      "types": [
        "Action"
      ],
      "subtypes": [
        "Attack"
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
        "Draft",
        "Living Legend",
        "Open",
        "Sealed",
        "Silver Age",
        "Ultimate Pit Fight"
      ],
      "art": "https://tcgplayer-cdn.tcgplayer.com/product/517484_in_1000x1000.jpg",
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
      "reason": "Complete functionalText matches reviewed primitive definition.",
      "printings": 7
    },
    {
      "id": "leg-tap-yellow",
      "name": "Leg Tap",
      "text": "**Go again**",
      "cost": 1,
      "pitch": 2,
      "power": 3,
      "classes": [
        "Ninja"
      ],
      "talents": [],
      "types": [
        "Action"
      ],
      "subtypes": [
        "Attack"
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
        "Draft",
        "Living Legend",
        "Open",
        "Sealed",
        "Silver Age",
        "Ultimate Pit Fight"
      ],
      "art": "https://tcgplayer-cdn.tcgplayer.com/product/517497_in_1000x1000.jpg",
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
      "reason": "Complete functionalText matches reviewed primitive definition.",
      "printings": 7
    },
    {
      "id": "maximum-velocity-red",
      "name": "Maximum Velocity",
      "text": "Play this only if you've **boosted** 3 or more times this turn.",
      "cost": 2,
      "pitch": 1,
      "power": 10,
      "classes": [
        "Mechanologist"
      ],
      "talents": [],
      "types": [
        "Action"
      ],
      "subtypes": [
        "Attack"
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
      "art": "https://tcgplayer-cdn.tcgplayer.com/product/518654_in_1000x1000.jpg",
      "status": "SUPPORTED",
      "effects": {
        "minimumBoosts": 3
      },
      "mechanics": [
        "boost-gate"
      ],
      "abilities": [
        {
          "id": "boost-gate",
          "classification": "ACTIVE"
        }
      ],
      "reason": "Complete functionalText matches reviewed primitive definition.",
      "printings": 6
    },
    {
      "id": "nimblism-blue",
      "name": "Nimblism",
      "text": "The next attack action card with cost 1 or less you play this turn gains +1{p}.\n\n**Go again**",
      "cost": 0,
      "pitch": 3,
      "power": null,
      "classes": [
        "Generic"
      ],
      "talents": [],
      "types": [
        "Action"
      ],
      "subtypes": [
        "Non-Attack"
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
      "art": "https://tcgplayer-cdn.tcgplayer.com/product/633365_in_1000x1000.jpg",
      "status": "UNSUPPORTED",
      "effects": {},
      "mechanics": [],
      "abilities": [
        {
          "id": "unresolved-full-text",
          "classification": "UNSUPPORTED"
        }
      ],
      "reason": "Unknown or changed functionalText; fail closed.",
      "printings": 7
    },
    {
      "id": "nimblism-red",
      "name": "Nimblism",
      "text": "The next attack action card with cost 1 or less you play this turn gains +3{p}.\n\n**Go again**",
      "cost": 0,
      "pitch": 1,
      "power": null,
      "classes": [
        "Generic"
      ],
      "talents": [],
      "types": [
        "Action"
      ],
      "subtypes": [
        "Non-Attack"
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
      "art": "https://tcgplayer-cdn.tcgplayer.com/product/676564_in_1000x1000.jpg",
      "status": "SUPPORTED",
      "effects": {
        "goAgain": true,
        "nextBuff": true
      },
      "mechanics": [
        "next-power",
        "go-again"
      ],
      "abilities": [
        {
          "id": "next-power",
          "classification": "ACTIVE"
        },
        {
          "id": "go-again",
          "classification": "ACTIVE"
        }
      ],
      "reason": "Complete functionalText matches reviewed primitive definition.",
      "printings": 10
    },
    {
      "id": "nimblism-yellow",
      "name": "Nimblism",
      "text": "The next attack action card with cost 1 or less you play this turn gains +2{p}.\n\n**Go again**",
      "cost": 0,
      "pitch": 2,
      "power": null,
      "classes": [
        "Generic"
      ],
      "talents": [],
      "types": [
        "Action"
      ],
      "subtypes": [
        "Non-Attack"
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
      "art": "https://tcgplayer-cdn.tcgplayer.com/product/633364_in_1000x1000.jpg",
      "status": "UNSUPPORTED",
      "effects": {},
      "mechanics": [],
      "abilities": [
        {
          "id": "unresolved-full-text",
          "classification": "UNSUPPORTED"
        }
      ],
      "reason": "Unknown or changed functionalText; fail closed.",
      "printings": 7
    },
    {
      "id": "overblast-blue",
      "name": "Overblast",
      "text": "Overblast gains +X{p}, where X is the number of times you have **boosted** this combat chain.",
      "cost": 2,
      "pitch": 3,
      "power": 3,
      "classes": [
        "Mechanologist"
      ],
      "talents": [],
      "types": [
        "Action"
      ],
      "subtypes": [
        "Attack"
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
        "Classic Constructed",
        "Living Legend",
        "Open",
        "Silver Age",
        "Ultimate Pit Fight"
      ],
      "art": "https://tcgplayer-cdn.tcgplayer.com/product/226015_in_1000x1000.jpg",
      "status": "PARTIAL",
      "effects": {},
      "mechanics": [],
      "abilities": [
        {
          "id": "unresolved-full-text",
          "classification": "UNSUPPORTED"
        }
      ],
      "reason": "Combat-chain boost count differs from the implemented turn counter; not interchangeable.",
      "printings": 4
    },
    {
      "id": "overblast-red",
      "name": "Overblast",
      "text": "Overblast gains +X{p}, where X is the number of times you have **boosted** this combat chain.",
      "cost": 2,
      "pitch": 1,
      "power": 5,
      "classes": [
        "Mechanologist"
      ],
      "talents": [],
      "types": [
        "Action"
      ],
      "subtypes": [
        "Attack"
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
        "Classic Constructed",
        "Living Legend",
        "Open",
        "Silver Age",
        "Ultimate Pit Fight"
      ],
      "art": "https://tcgplayer-cdn.tcgplayer.com/product/676781_in_1000x1000.jpg",
      "status": "PARTIAL",
      "effects": {},
      "mechanics": [],
      "abilities": [
        {
          "id": "unresolved-full-text",
          "classification": "UNSUPPORTED"
        }
      ],
      "reason": "Combat-chain boost count differs from the implemented turn counter; not interchangeable.",
      "printings": 5
    },
    {
      "id": "overblast-yellow",
      "name": "Overblast",
      "text": "Overblast gains +X{p}, where X is the number of times you have **boosted** this combat chain.",
      "cost": 2,
      "pitch": 2,
      "power": 4,
      "classes": [
        "Mechanologist"
      ],
      "talents": [],
      "types": [
        "Action"
      ],
      "subtypes": [
        "Attack"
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
        "Classic Constructed",
        "Living Legend",
        "Open",
        "Silver Age",
        "Ultimate Pit Fight"
      ],
      "art": "https://tcgplayer-cdn.tcgplayer.com/product/226014_in_1000x1000.jpg",
      "status": "PARTIAL",
      "effects": {},
      "mechanics": [],
      "abilities": [
        {
          "id": "unresolved-full-text",
          "classification": "UNSUPPORTED"
        }
      ],
      "reason": "Combat-chain boost count differs from the implemented turn counter; not interchangeable.",
      "printings": 4
    },
    {
      "id": "pummel-blue",
      "name": "Pummel",
      "text": "Choose 1;\n- Target club or hammer weapon attack gains +2{p}.\n- Target attack action with cost 2 or greater gains +2{p} and \"If this hits a hero, they discard a card.\"",
      "cost": 2,
      "pitch": 3,
      "power": null,
      "classes": [
        "Generic"
      ],
      "talents": [],
      "types": [
        "Attack Reaction"
      ],
      "subtypes": [],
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
      "art": "https://tcgplayer-cdn.tcgplayer.com/product/271133_in_1000x1000.jpg",
      "status": "UNSUPPORTED",
      "effects": {},
      "mechanics": [],
      "abilities": [
        {
          "id": "unresolved-full-text",
          "classification": "UNSUPPORTED"
        }
      ],
      "reason": "Own attack reactions require a Level C timing extension.",
      "printings": 6
    },
    {
      "id": "pummel-red",
      "name": "Pummel",
      "text": "Choose 1;\n- Target club or hammer weapon attack gains +4{p}.\n- Target attack action with cost 2 or greater gains +4{p} and \"If this hits a hero, they discard a card.\"",
      "cost": 2,
      "pitch": 1,
      "power": null,
      "classes": [
        "Generic"
      ],
      "talents": [],
      "types": [
        "Attack Reaction"
      ],
      "subtypes": [],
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
      "art": "https://tcgplayer-cdn.tcgplayer.com/product/676787_in_1000x1000.jpg",
      "status": "UNSUPPORTED",
      "effects": {},
      "mechanics": [],
      "abilities": [
        {
          "id": "unresolved-full-text",
          "classification": "UNSUPPORTED"
        }
      ],
      "reason": "Own attack reactions require a Level C timing extension.",
      "printings": 9
    },
    {
      "id": "pummel-yellow",
      "name": "Pummel",
      "text": "Choose 1;\n- Target club or hammer weapon attack gains +3{p}.\n- Target attack action with cost 2 or greater gains +3{p} and \"If this hits a hero, they discard a card.\"",
      "cost": 2,
      "pitch": 2,
      "power": null,
      "classes": [
        "Generic"
      ],
      "talents": [],
      "types": [
        "Attack Reaction"
      ],
      "subtypes": [],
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
      "art": "https://tcgplayer-cdn.tcgplayer.com/product/271130_in_1000x1000.jpg",
      "status": "UNSUPPORTED",
      "effects": {},
      "mechanics": [],
      "abilities": [
        {
          "id": "unresolved-full-text",
          "classification": "UNSUPPORTED"
        }
      ],
      "reason": "Own attack reactions require a Level C timing extension.",
      "printings": 5
    },
    {
      "id": "scalding-rain-blue",
      "name": "Scalding Rain",
      "text": "Deal 2 arcane damage to target hero.",
      "cost": 1,
      "pitch": 3,
      "power": null,
      "classes": [
        "Wizard"
      ],
      "talents": [],
      "types": [
        "Action"
      ],
      "subtypes": [
        "Non-Attack"
      ],
      "legalHeroes": [
        "Blaze",
        "Broscilio",
        "Iyslander",
        "Kano",
        "Oscilio",
        "Verdance"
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
      "art": "https://tcgplayer-cdn.tcgplayer.com/product/271252_in_1000x1000.jpg",
      "status": "SUPPORTED",
      "effects": {
        "arcane": 2
      },
      "mechanics": [
        "arcane"
      ],
      "abilities": [
        {
          "id": "arcane",
          "classification": "ACTIVE"
        }
      ],
      "reason": "Complete functionalText matches reviewed primitive definition.",
      "printings": 5
    },
    {
      "id": "scalding-rain-red",
      "name": "Scalding Rain",
      "text": "Deal 4 arcane damage to target hero.",
      "cost": 1,
      "pitch": 1,
      "power": null,
      "classes": [
        "Wizard"
      ],
      "talents": [],
      "types": [
        "Action"
      ],
      "subtypes": [
        "Non-Attack"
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
        "Classic Constructed",
        "Draft",
        "Living Legend",
        "Open",
        "Sealed",
        "Silver Age",
        "Ultimate Pit Fight"
      ],
      "art": "https://tcgplayer-cdn.tcgplayer.com/product/271246_in_1000x1000.jpg",
      "status": "SUPPORTED",
      "effects": {
        "arcane": 4
      },
      "mechanics": [
        "arcane"
      ],
      "abilities": [
        {
          "id": "arcane",
          "classification": "ACTIVE"
        }
      ],
      "reason": "Complete functionalText matches reviewed primitive definition.",
      "printings": 5
    },
    {
      "id": "scalding-rain-yellow",
      "name": "Scalding Rain",
      "text": "Deal 3 arcane damage to target hero.",
      "cost": 1,
      "pitch": 2,
      "power": null,
      "classes": [
        "Wizard"
      ],
      "talents": [],
      "types": [
        "Action"
      ],
      "subtypes": [
        "Non-Attack"
      ],
      "legalHeroes": [
        "Blaze",
        "Broscilio",
        "Iyslander",
        "Kano",
        "Oscilio",
        "Verdance"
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
      "art": "https://tcgplayer-cdn.tcgplayer.com/product/271248_in_1000x1000.jpg",
      "status": "SUPPORTED",
      "effects": {
        "arcane": 3
      },
      "mechanics": [
        "arcane"
      ],
      "abilities": [
        {
          "id": "arcane",
          "classification": "ACTIVE"
        }
      ],
      "reason": "Complete functionalText matches reviewed primitive definition.",
      "printings": 5
    },
    {
      "id": "scar-for-a-scar-blue",
      "name": "Scar for a Scar",
      "text": "When this is played, if you have less {h} than an opposing hero, it gets **go again**.",
      "cost": 0,
      "pitch": 3,
      "power": 2,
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
      "art": "https://tcgplayer-cdn.tcgplayer.com/product/275639_in_1000x1000.jpg",
      "status": "UNSUPPORTED",
      "effects": {},
      "mechanics": [],
      "abilities": [
        {
          "id": "unresolved-full-text",
          "classification": "UNSUPPORTED"
        }
      ],
      "reason": "Opponent life comparison affects go again.",
      "printings": 6
    },
    {
      "id": "scar-for-a-scar-red",
      "name": "Scar for a Scar",
      "text": "When this is played, if you have less {h} than an opposing hero, it gets **go again**.",
      "cost": 0,
      "pitch": 1,
      "power": 4,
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
      "art": "https://tcgplayer-cdn.tcgplayer.com/product/676665_in_1000x1000.jpg",
      "status": "UNSUPPORTED",
      "effects": {},
      "mechanics": [],
      "abilities": [
        {
          "id": "unresolved-full-text",
          "classification": "UNSUPPORTED"
        }
      ],
      "reason": "Opponent life comparison affects go again.",
      "printings": 16
    },
    {
      "id": "scar-for-a-scar-yellow",
      "name": "Scar for a Scar",
      "text": "When this is played, if you have less {h} than an opposing hero, it gets **go again**.",
      "cost": 0,
      "pitch": 2,
      "power": 3,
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
      "art": "https://tcgplayer-cdn.tcgplayer.com/product/275636_in_1000x1000.jpg",
      "status": "UNSUPPORTED",
      "effects": {},
      "mechanics": [],
      "abilities": [
        {
          "id": "unresolved-full-text",
          "classification": "UNSUPPORTED"
        }
      ],
      "reason": "Opponent life comparison affects go again.",
      "printings": 6
    },
    {
      "id": "snatch-blue",
      "name": "Snatch",
      "text": "When this hits, draw a card.",
      "cost": 0,
      "pitch": 3,
      "power": 2,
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
      "art": "https://tcgplayer-cdn.tcgplayer.com/product/271019_in_1000x1000.jpg",
      "status": "SUPPORTED",
      "effects": {
        "drawOnHit": true
      },
      "mechanics": [
        "on-hit-draw"
      ],
      "abilities": [
        {
          "id": "on-hit-draw",
          "classification": "ACTIVE"
        }
      ],
      "reason": "Complete functionalText matches reviewed primitive definition.",
      "printings": 5
    },
    {
      "id": "snatch-red",
      "name": "Snatch",
      "text": "When this hits, draw a card.",
      "cost": 0,
      "pitch": 1,
      "power": 4,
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
      "art": "https://tcgplayer-cdn.tcgplayer.com/product/557938_in_1000x1000.jpg",
      "status": "SUPPORTED",
      "effects": {
        "drawOnHit": true
      },
      "mechanics": [
        "on-hit-draw"
      ],
      "abilities": [
        {
          "id": "on-hit-draw",
          "classification": "ACTIVE"
        }
      ],
      "reason": "Complete functionalText matches reviewed primitive definition.",
      "printings": 11
    },
    {
      "id": "snatch-yellow",
      "name": "Snatch",
      "text": "When this hits, draw a card.",
      "cost": 0,
      "pitch": 2,
      "power": 3,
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
      "art": "https://tcgplayer-cdn.tcgplayer.com/product/271017_in_1000x1000.jpg",
      "status": "SUPPORTED",
      "effects": {
        "drawOnHit": true
      },
      "mechanics": [
        "on-hit-draw"
      ],
      "abilities": [
        {
          "id": "on-hit-draw",
          "classification": "ACTIVE"
        }
      ],
      "reason": "Complete functionalText matches reviewed primitive definition.",
      "printings": 5
    },
    {
      "id": "surging-strike-blue",
      "name": "Surging Strike",
      "text": "**Go again**",
      "cost": 2,
      "pitch": 3,
      "power": 3,
      "classes": [
        "Ninja"
      ],
      "talents": [],
      "types": [
        "Action"
      ],
      "subtypes": [
        "Attack"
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
        "Draft",
        "Living Legend",
        "Open",
        "Sealed",
        "Silver Age",
        "Ultimate Pit Fight"
      ],
      "art": "https://tcgplayer-cdn.tcgplayer.com/product/488447_in_1000x1000.jpg",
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
      "reason": "Complete functionalText matches reviewed primitive definition.",
      "printings": 7
    },
    {
      "id": "surging-strike-red",
      "name": "Surging Strike",
      "text": "**Go again**",
      "cost": 2,
      "pitch": 1,
      "power": 5,
      "classes": [
        "Ninja"
      ],
      "talents": [],
      "types": [
        "Action"
      ],
      "subtypes": [
        "Attack"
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
        "Draft",
        "Living Legend",
        "Open",
        "Sealed",
        "Silver Age",
        "Ultimate Pit Fight"
      ],
      "art": "https://tcgplayer-cdn.tcgplayer.com/product/488445_in_1000x1000.jpg",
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
      "reason": "Complete functionalText matches reviewed primitive definition.",
      "printings": 8
    },
    {
      "id": "surging-strike-yellow",
      "name": "Surging Strike",
      "text": "**Go again**",
      "cost": 2,
      "pitch": 2,
      "power": 4,
      "classes": [
        "Ninja"
      ],
      "talents": [],
      "types": [
        "Action"
      ],
      "subtypes": [
        "Attack"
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
        "Draft",
        "Living Legend",
        "Open",
        "Sealed",
        "Silver Age",
        "Ultimate Pit Fight"
      ],
      "art": "https://tcgplayer-cdn.tcgplayer.com/product/488446_in_1000x1000.jpg",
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
      "reason": "Complete functionalText matches reviewed primitive definition.",
      "printings": 8
    },
    {
      "id": "throttle-blue",
      "name": "Throttle",
      "text": "**Boost**",
      "cost": 2,
      "pitch": 3,
      "power": 4,
      "classes": [
        "Mechanologist"
      ],
      "talents": [],
      "types": [
        "Action"
      ],
      "subtypes": [
        "Attack"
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
        "Classic Constructed",
        "Draft",
        "Living Legend",
        "Open",
        "Sealed",
        "Silver Age",
        "Ultimate Pit Fight"
      ],
      "art": "https://tcgplayer-cdn.tcgplayer.com/product/676824_in_1000x1000.jpg",
      "status": "SUPPORTED",
      "effects": {
        "boost": true
      },
      "mechanics": [
        "boost"
      ],
      "abilities": [
        {
          "id": "boost",
          "classification": "ACTIVE"
        }
      ],
      "reason": "Complete functionalText matches reviewed primitive definition.",
      "printings": 7
    },
    {
      "id": "throttle-red",
      "name": "Throttle",
      "text": "**Boost**",
      "cost": 2,
      "pitch": 1,
      "power": 6,
      "classes": [
        "Mechanologist"
      ],
      "talents": [],
      "types": [
        "Action"
      ],
      "subtypes": [
        "Attack"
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
        "Classic Constructed",
        "Draft",
        "Living Legend",
        "Open",
        "Sealed",
        "Silver Age",
        "Ultimate Pit Fight"
      ],
      "art": "https://tcgplayer-cdn.tcgplayer.com/product/676823_in_1000x1000.jpg",
      "status": "SUPPORTED",
      "effects": {
        "boost": true
      },
      "mechanics": [
        "boost"
      ],
      "abilities": [
        {
          "id": "boost",
          "classification": "ACTIVE"
        }
      ],
      "reason": "Complete functionalText matches reviewed primitive definition.",
      "printings": 9
    },
    {
      "id": "throttle-yellow",
      "name": "Throttle",
      "text": "**Boost**",
      "cost": 2,
      "pitch": 2,
      "power": 5,
      "classes": [
        "Mechanologist"
      ],
      "talents": [],
      "types": [
        "Action"
      ],
      "subtypes": [
        "Attack"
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
        "Classic Constructed",
        "Draft",
        "Living Legend",
        "Open",
        "Sealed",
        "Silver Age",
        "Ultimate Pit Fight"
      ],
      "art": "https://tcgplayer-cdn.tcgplayer.com/product/517580_in_1000x1000.jpg",
      "status": "SUPPORTED",
      "effects": {
        "boost": true
      },
      "mechanics": [
        "boost"
      ],
      "abilities": [
        {
          "id": "boost",
          "classification": "ACTIVE"
        }
      ],
      "reason": "Complete functionalText matches reviewed primitive definition.",
      "printings": 6
    },
    {
      "id": "voltic-bolt-blue",
      "name": "Voltic Bolt",
      "text": "Deal 3 arcane damage to target hero.",
      "cost": 2,
      "pitch": 3,
      "power": null,
      "classes": [
        "Wizard"
      ],
      "talents": [],
      "types": [
        "Action"
      ],
      "subtypes": [
        "Non-Attack"
      ],
      "legalHeroes": [
        "Blaze",
        "Broscilio",
        "Iyslander",
        "Kano",
        "Oscilio",
        "Verdance"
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
      "art": "https://tcgplayer-cdn.tcgplayer.com/product/676831_in_1000x1000.jpg",
      "status": "SUPPORTED",
      "effects": {
        "arcane": 3
      },
      "mechanics": [
        "arcane"
      ],
      "abilities": [
        {
          "id": "arcane",
          "classification": "ACTIVE"
        }
      ],
      "reason": "Complete functionalText matches reviewed primitive definition.",
      "printings": 7
    },
    {
      "id": "voltic-bolt-red",
      "name": "Voltic Bolt",
      "text": "Deal 5 arcane damage to target hero.",
      "cost": 2,
      "pitch": 1,
      "power": null,
      "classes": [
        "Wizard"
      ],
      "talents": [],
      "types": [
        "Action"
      ],
      "subtypes": [
        "Non-Attack"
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
        "Classic Constructed",
        "Draft",
        "Living Legend",
        "Open",
        "Sealed",
        "Silver Age",
        "Ultimate Pit Fight"
      ],
      "art": "https://tcgplayer-cdn.tcgplayer.com/product/271265_in_1000x1000.jpg",
      "status": "SUPPORTED",
      "effects": {
        "arcane": 5
      },
      "mechanics": [
        "arcane"
      ],
      "abilities": [
        {
          "id": "arcane",
          "classification": "ACTIVE"
        }
      ],
      "reason": "Complete functionalText matches reviewed primitive definition.",
      "printings": 7
    },
    {
      "id": "voltic-bolt-yellow",
      "name": "Voltic Bolt",
      "text": "Deal 4 arcane damage to target hero.",
      "cost": 2,
      "pitch": 2,
      "power": null,
      "classes": [
        "Wizard"
      ],
      "talents": [],
      "types": [
        "Action"
      ],
      "subtypes": [
        "Non-Attack"
      ],
      "legalHeroes": [
        "Blaze",
        "Broscilio",
        "Iyslander",
        "Kano",
        "Oscilio",
        "Verdance"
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
      "art": "https://tcgplayer-cdn.tcgplayer.com/product/271268_in_1000x1000.jpg",
      "status": "SUPPORTED",
      "effects": {
        "arcane": 4
      },
      "mechanics": [
        "arcane"
      ],
      "abilities": [
        {
          "id": "arcane",
          "classification": "ACTIVE"
        }
      ],
      "reason": "Complete functionalText matches reviewed primitive definition.",
      "printings": 6
    },
    {
      "id": "wounding-blow-blue",
      "name": "Wounding Blow",
      "text": "",
      "cost": 0,
      "pitch": 3,
      "power": 2,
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
      "art": "https://tcgplayer-cdn.tcgplayer.com/product/552026_in_1000x1000.jpg",
      "status": "SUPPORTED",
      "effects": {},
      "mechanics": [],
      "abilities": [],
      "reason": "Complete functionalText matches reviewed primitive definition.",
      "printings": 7
    },
    {
      "id": "wounding-blow-red",
      "name": "Wounding Blow",
      "text": "",
      "cost": 0,
      "pitch": 1,
      "power": 4,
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
      "art": "https://tcgplayer-cdn.tcgplayer.com/product/552024_in_1000x1000.jpg",
      "status": "SUPPORTED",
      "effects": {},
      "mechanics": [],
      "abilities": [],
      "reason": "Complete functionalText matches reviewed primitive definition.",
      "printings": 7
    },
    {
      "id": "wounding-blow-yellow",
      "name": "Wounding Blow",
      "text": "",
      "cost": 0,
      "pitch": 2,
      "power": 3,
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
      "art": "https://tcgplayer-cdn.tcgplayer.com/product/552025_in_1000x1000.jpg",
      "status": "SUPPORTED",
      "effects": {},
      "mechanics": [],
      "abilities": [],
      "reason": "Complete functionalText matches reviewed primitive definition.",
      "printings": 5
    },
    {
      "id": "zap-blue",
      "name": "Zap",
      "text": "Deal 1 arcane damage to target hero.",
      "cost": 0,
      "pitch": 3,
      "power": null,
      "classes": [
        "Wizard"
      ],
      "talents": [],
      "types": [
        "Action"
      ],
      "subtypes": [
        "Non-Attack"
      ],
      "legalHeroes": [
        "Blaze",
        "Broscilio",
        "Iyslander",
        "Kano",
        "Oscilio",
        "Verdance"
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
      "art": "https://tcgplayer-cdn.tcgplayer.com/product/271281_in_1000x1000.jpg",
      "status": "SUPPORTED",
      "effects": {
        "arcane": 1
      },
      "mechanics": [
        "arcane"
      ],
      "abilities": [
        {
          "id": "arcane",
          "classification": "ACTIVE"
        }
      ],
      "reason": "Complete functionalText matches reviewed primitive definition.",
      "printings": 5
    },
    {
      "id": "zap-red",
      "name": "Zap",
      "text": "Deal 3 arcane damage to target hero.",
      "cost": 0,
      "pitch": 1,
      "power": null,
      "classes": [
        "Wizard"
      ],
      "talents": [],
      "types": [
        "Action"
      ],
      "subtypes": [
        "Non-Attack"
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
        "Classic Constructed",
        "Draft",
        "Living Legend",
        "Open",
        "Sealed",
        "Silver Age",
        "Ultimate Pit Fight"
      ],
      "art": "https://tcgplayer-cdn.tcgplayer.com/product/271275_in_1000x1000.jpg",
      "status": "SUPPORTED",
      "effects": {
        "arcane": 3
      },
      "mechanics": [
        "arcane"
      ],
      "abilities": [
        {
          "id": "arcane",
          "classification": "ACTIVE"
        }
      ],
      "reason": "Complete functionalText matches reviewed primitive definition.",
      "printings": 5
    },
    {
      "id": "zap-yellow",
      "name": "Zap",
      "text": "Deal 2 arcane damage to target hero.",
      "cost": 0,
      "pitch": 2,
      "power": null,
      "classes": [
        "Wizard"
      ],
      "talents": [],
      "types": [
        "Action"
      ],
      "subtypes": [
        "Non-Attack"
      ],
      "legalHeroes": [
        "Blaze",
        "Broscilio",
        "Iyslander",
        "Kano",
        "Oscilio",
        "Verdance"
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
      "art": "https://tcgplayer-cdn.tcgplayer.com/product/271277_in_1000x1000.jpg",
      "status": "SUPPORTED",
      "effects": {
        "arcane": 2
      },
      "mechanics": [
        "arcane"
      ],
      "abilities": [
        {
          "id": "arcane",
          "classification": "ACTIVE"
        }
      ],
      "reason": "Complete functionalText matches reviewed primitive definition.",
      "printings": 5
    },
    {
      "id": "zero-to-sixty-blue",
      "name": "Zero to Sixty",
      "text": "**Boost**",
      "cost": 0,
      "pitch": 3,
      "power": 2,
      "classes": [
        "Mechanologist"
      ],
      "talents": [],
      "types": [
        "Action"
      ],
      "subtypes": [
        "Attack"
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
        "Classic Constructed",
        "Draft",
        "Living Legend",
        "Open",
        "Sealed",
        "Silver Age",
        "Ultimate Pit Fight"
      ],
      "art": "https://tcgplayer-cdn.tcgplayer.com/product/676839_in_1000x1000.jpg",
      "status": "SUPPORTED",
      "effects": {
        "boost": true
      },
      "mechanics": [
        "boost"
      ],
      "abilities": [
        {
          "id": "boost",
          "classification": "ACTIVE"
        }
      ],
      "reason": "Complete functionalText matches reviewed primitive definition.",
      "printings": 7
    },
    {
      "id": "zero-to-sixty-red",
      "name": "Zero to Sixty",
      "text": "**Boost**",
      "cost": 0,
      "pitch": 1,
      "power": 4,
      "classes": [
        "Mechanologist"
      ],
      "talents": [],
      "types": [
        "Action"
      ],
      "subtypes": [
        "Attack"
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
        "Classic Constructed",
        "Draft",
        "Living Legend",
        "Open",
        "Sealed",
        "Silver Age",
        "Ultimate Pit Fight"
      ],
      "art": "https://tcgplayer-cdn.tcgplayer.com/product/676837_in_1000x1000.jpg",
      "status": "SUPPORTED",
      "effects": {
        "boost": true
      },
      "mechanics": [
        "boost"
      ],
      "abilities": [
        {
          "id": "boost",
          "classification": "ACTIVE"
        }
      ],
      "reason": "Complete functionalText matches reviewed primitive definition.",
      "printings": 10
    },
    {
      "id": "zero-to-sixty-yellow",
      "name": "Zero to Sixty",
      "text": "**Boost**",
      "cost": 0,
      "pitch": 2,
      "power": 3,
      "classes": [
        "Mechanologist"
      ],
      "talents": [],
      "types": [
        "Action"
      ],
      "subtypes": [
        "Attack"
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
        "Classic Constructed",
        "Draft",
        "Living Legend",
        "Open",
        "Sealed",
        "Silver Age",
        "Ultimate Pit Fight"
      ],
      "art": "https://tcgplayer-cdn.tcgplayer.com/product/676838_in_1000x1000.jpg",
      "status": "SUPPORTED",
      "effects": {
        "boost": true
      },
      "mechanics": [
        "boost"
      ],
      "abilities": [
        {
          "id": "boost",
          "classification": "ACTIVE"
        }
      ],
      "reason": "Complete functionalText matches reviewed primitive definition.",
      "printings": 8
    },
    {
      "id": "zipper-hit-blue",
      "name": "Zipper Hit",
      "text": "**Boost**",
      "cost": 1,
      "pitch": 3,
      "power": 3,
      "classes": [
        "Mechanologist"
      ],
      "talents": [],
      "types": [
        "Action"
      ],
      "subtypes": [
        "Attack"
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
        "Classic Constructed",
        "Draft",
        "Living Legend",
        "Open",
        "Sealed",
        "Silver Age",
        "Ultimate Pit Fight"
      ],
      "art": "https://tcgplayer-cdn.tcgplayer.com/product/676842_in_1000x1000.jpg",
      "status": "SUPPORTED",
      "effects": {
        "boost": true
      },
      "mechanics": [
        "boost"
      ],
      "abilities": [
        {
          "id": "boost",
          "classification": "ACTIVE"
        }
      ],
      "reason": "Complete functionalText matches reviewed primitive definition.",
      "printings": 8
    },
    {
      "id": "zipper-hit-red",
      "name": "Zipper Hit",
      "text": "**Boost**",
      "cost": 1,
      "pitch": 1,
      "power": 5,
      "classes": [
        "Mechanologist"
      ],
      "talents": [],
      "types": [
        "Action"
      ],
      "subtypes": [
        "Attack"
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
        "Classic Constructed",
        "Draft",
        "Living Legend",
        "Open",
        "Sealed",
        "Silver Age",
        "Ultimate Pit Fight"
      ],
      "art": "https://tcgplayer-cdn.tcgplayer.com/product/676840_in_1000x1000.jpg",
      "status": "SUPPORTED",
      "effects": {
        "boost": true
      },
      "mechanics": [
        "boost"
      ],
      "abilities": [
        {
          "id": "boost",
          "classification": "ACTIVE"
        }
      ],
      "reason": "Complete functionalText matches reviewed primitive definition.",
      "printings": 10
    },
    {
      "id": "zipper-hit-yellow",
      "name": "Zipper Hit",
      "text": "**Boost**",
      "cost": 1,
      "pitch": 2,
      "power": 4,
      "classes": [
        "Mechanologist"
      ],
      "talents": [],
      "types": [
        "Action"
      ],
      "subtypes": [
        "Attack"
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
        "Classic Constructed",
        "Draft",
        "Living Legend",
        "Open",
        "Sealed",
        "Silver Age",
        "Ultimate Pit Fight"
      ],
      "art": "https://tcgplayer-cdn.tcgplayer.com/product/676841_in_1000x1000.jpg",
      "status": "SUPPORTED",
      "effects": {
        "boost": true
      },
      "mechanics": [
        "boost"
      ],
      "abilities": [
        {
          "id": "boost",
          "classification": "ACTIVE"
        }
      ],
      "reason": "Complete functionalText matches reviewed primitive definition.",
      "printings": 9
    }
  ]
};

export default catalog;
