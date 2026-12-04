// Ported catalog snapshot; values and classifications match the frozen research oracle.
import type { CatalogSnapshot } from "../types";

const catalog: CatalogSnapshot = {
  "catalogVersion": "3.6.239",
  "scope": "Named Phase III families only; no whole-catalog coverage claim.",
  "counts": {
    "names": 33,
    "identities": 53,
    "supported": 48,
    "printings": 299
  },
  "entries": [
    {
      "id": "arakni-solitary-confinement",
      "name": "Arakni, Solitary Confinement",
      "text": "Your first attack with **stealth** each turn has **go again**.",
      "cost": null,
      "power": null,
      "pitch": null,
      "classes": [
        "Assassin"
      ],
      "talents": [],
      "types": [
        "Hero"
      ],
      "subtypes": [
        "Young"
      ],
      "legalHeroes": [
        "Arakni"
      ],
      "legalFormats": [
        "Blitz",
        "Clash",
        "Draft",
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
          "id": "named-abilities",
          "classification": "ACTIVE"
        }
      ],
      "art": "https://tcgplayer-cdn.tcgplayer.com/product/614357_in_1000x1000.jpg",
      "printings": 6
    },
    {
      "id": "autumns-touch-blue",
      "name": "Autumn's Touch",
      "text": "",
      "cost": 3,
      "power": 5,
      "pitch": 3,
      "classes": [
        "NotClassed"
      ],
      "talents": [
        "Earth"
      ],
      "types": [
        "Action"
      ],
      "subtypes": [
        "Attack"
      ],
      "legalHeroes": [
        "Briar",
        "Florian",
        "Jarl",
        "Oldhim",
        "Starvo",
        "Terra",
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
      "status": "SUPPORTED",
      "effects": {},
      "mechanics": [],
      "abilities": [
        {
          "id": "named-abilities",
          "classification": "ACTIVE"
        }
      ],
      "art": "https://tcgplayer-cdn.tcgplayer.com/product/565646_in_1000x1000.jpg",
      "printings": 10
    },
    {
      "id": "autumns-touch-red",
      "name": "Autumn's Touch",
      "text": "",
      "cost": 3,
      "power": 7,
      "pitch": 1,
      "classes": [
        "NotClassed"
      ],
      "talents": [
        "Earth"
      ],
      "types": [
        "Action"
      ],
      "subtypes": [
        "Attack"
      ],
      "legalHeroes": [
        "Briar",
        "Florian",
        "Jarl",
        "Oldhim",
        "Starvo",
        "Terra",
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
      "status": "SUPPORTED",
      "effects": {},
      "mechanics": [],
      "abilities": [
        {
          "id": "named-abilities",
          "classification": "ACTIVE"
        }
      ],
      "art": "https://tcgplayer-cdn.tcgplayer.com/product/565644_in_1000x1000.jpg",
      "printings": 6
    },
    {
      "id": "autumns-touch-yellow",
      "name": "Autumn's Touch",
      "text": "",
      "cost": 3,
      "power": 6,
      "pitch": 2,
      "classes": [
        "NotClassed"
      ],
      "talents": [
        "Earth"
      ],
      "types": [
        "Action"
      ],
      "subtypes": [
        "Attack"
      ],
      "legalHeroes": [
        "Briar",
        "Florian",
        "Jarl",
        "Oldhim",
        "Starvo",
        "Terra",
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
      "status": "SUPPORTED",
      "effects": {},
      "mechanics": [],
      "abilities": [
        {
          "id": "named-abilities",
          "classification": "ACTIVE"
        }
      ],
      "art": "https://tcgplayer-cdn.tcgplayer.com/product/565645_in_1000x1000.jpg",
      "printings": 7
    },
    {
      "id": "backup-protocol-blu-blue",
      "name": "Backup Protocol: BLU",
      "text": "**Crank**\n\nThis enters the arena with a steam counter. At the start of your turn, destroy this unless you remove a steam counter from it.\n\n**Instant** - {r}{r}, destroy this: Return a blue Mechanologist attack action card from your graveyard to your hand.",
      "cost": 0,
      "power": null,
      "pitch": 3,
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
        "item": true,
        "steam": 1,
        "retrieve": 3
      },
      "mechanics": [
        "items",
        "crank"
      ],
      "abilities": [
        {
          "id": "items",
          "classification": "ACTIVE"
        },
        {
          "id": "crank",
          "classification": "ACTIVE"
        },
        {
          "id": "next-turn-upkeep",
          "classification": "ASSUMED"
        }
      ],
      "art": "https://tcgplayer-cdn.tcgplayer.com/product/518250_in_1000x1000.jpg",
      "printings": 3
    },
    {
      "id": "backup-protocol-red-red",
      "name": "Backup Protocol: RED",
      "text": "**Crank**\n\nThis enters the arena with a steam counter. At the start of your turn, destroy this unless you remove a steam counter from it.\n\n**Instant** - {r}{r}, destroy this: Return a red Mechanologist attack action card from your graveyard to your hand.",
      "cost": 0,
      "power": null,
      "pitch": 1,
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
        "item": true,
        "steam": 1,
        "retrieve": 1
      },
      "mechanics": [
        "items",
        "crank"
      ],
      "abilities": [
        {
          "id": "items",
          "classification": "ACTIVE"
        },
        {
          "id": "crank",
          "classification": "ACTIVE"
        },
        {
          "id": "next-turn-upkeep",
          "classification": "ASSUMED"
        }
      ],
      "art": "https://tcgplayer-cdn.tcgplayer.com/product/518248_in_1000x1000.jpg",
      "printings": 5
    },
    {
      "id": "boom-grenade-red",
      "name": "Boom Grenade",
      "text": "**Crank**\n\nThis enters the arena with a steam counter. At the start of your turn, destroy this unless you remove a steam counter from it.\n\nWhen a Mechanologist attack action card you control hits a hero, destroy this and deal 4 damage to them.",
      "cost": 0,
      "power": null,
      "pitch": 1,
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
        "item": true,
        "steam": 1,
        "grenade": 4
      },
      "mechanics": [
        "items",
        "crank"
      ],
      "abilities": [
        {
          "id": "items",
          "classification": "ACTIVE"
        },
        {
          "id": "crank",
          "classification": "ACTIVE"
        },
        {
          "id": "next-turn-upkeep",
          "classification": "ASSUMED"
        }
      ],
      "art": "https://tcgplayer-cdn.tcgplayer.com/product/676709_in_1000x1000.jpg",
      "printings": 5
    },
    {
      "id": "brutal-assault-blue",
      "name": "Brutal Assault",
      "text": "",
      "cost": 2,
      "power": 4,
      "pitch": 3,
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
          "id": "named-abilities",
          "classification": "ACTIVE"
        }
      ],
      "art": "https://tcgplayer-cdn.tcgplayer.com/product/226048_in_1000x1000.jpg",
      "printings": 5
    },
    {
      "id": "brutal-assault-red",
      "name": "Brutal Assault",
      "text": "",
      "cost": 2,
      "power": 6,
      "pitch": 1,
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
          "id": "named-abilities",
          "classification": "ACTIVE"
        }
      ],
      "art": "https://tcgplayer-cdn.tcgplayer.com/product/276866_in_1000x1000.jpg",
      "printings": 5
    },
    {
      "id": "brutal-assault-yellow",
      "name": "Brutal Assault",
      "text": "",
      "cost": 2,
      "power": 5,
      "pitch": 2,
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
          "id": "named-abilities",
          "classification": "ACTIVE"
        }
      ],
      "art": "https://tcgplayer-cdn.tcgplayer.com/product/226047_in_1000x1000.jpg",
      "printings": 4
    },
    {
      "id": "cintari-saber",
      "name": "Cintari Saber",
      "text": "**Once per Turn Action** - {r}: **Attack**\n\nWhenever Cintari Saber is defended by 1 or more attack action cards, it gains +1{p} until end of turn.",
      "cost": null,
      "power": 2,
      "pitch": null,
      "classes": [
        "Warrior"
      ],
      "talents": [],
      "types": [
        "Weapon"
      ],
      "subtypes": [
        "1H",
        "Sword"
      ],
      "legalHeroes": [
        "Boltyn",
        "Dorinthea",
        "Emperor",
        "Fang",
        "Hala",
        "Kassai",
        "Olympia"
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
          "id": "named-abilities",
          "classification": "ACTIVE"
        },
        {
          "id": "opponent-defense-effects",
          "classification": "NEUTRALIZED"
        }
      ],
      "art": "https://tcgplayer-cdn.tcgplayer.com/product/537338_in_1000x1000.jpg",
      "printings": 15
    },
    {
      "id": "dash-io",
      "name": "Dash I/O",
      "text": "You may look at the top card of your deck at any time.\n\nOnce per turn, you may play a Mechanologist item with cost 0 or 1 from the top of your deck as though it were an instant. It costs an additional {r} to play.",
      "cost": null,
      "power": null,
      "pitch": null,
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
        "Classic Constructed",
        "Living Legend",
        "Open"
      ],
      "status": "SUPPORTED",
      "effects": {},
      "mechanics": [],
      "abilities": [
        {
          "id": "named-abilities",
          "classification": "ACTIVE"
        }
      ],
      "art": "https://tcgplayer-cdn.tcgplayer.com/product/518238_in_1000x1000.jpg",
      "printings": 6
    },
    {
      "id": "draw-swords-blue",
      "name": "Draw Swords",
      "text": "Your next Warrior attack this turn gets +1{p}.\n\nDraw a card.\n\n**Go again**",
      "cost": 3,
      "power": null,
      "pitch": 3,
      "classes": [
        "Warrior"
      ],
      "talents": [],
      "types": [
        "Action"
      ],
      "subtypes": [
        "Non-Attack"
      ],
      "legalHeroes": [
        "Boltyn",
        "Dorinthea",
        "Fang",
        "Hala",
        "Kassai",
        "Olympia"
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
        "warriorBuff": 1,
        "draw": true,
        "goAgain": true
      },
      "mechanics": [
        "draw",
        "weapon-buff"
      ],
      "abilities": [
        {
          "id": "draw",
          "classification": "ACTIVE"
        },
        {
          "id": "weapon-buff",
          "classification": "ACTIVE"
        }
      ],
      "art": "https://tcgplayer-cdn.tcgplayer.com/product/533533_in_1000x1000.jpg",
      "printings": 3
    },
    {
      "id": "draw-swords-red",
      "name": "Draw Swords",
      "text": "Your next Warrior attack this turn gets +3{p}.\n\nDraw a card.\n\n**Go again**",
      "cost": 3,
      "power": null,
      "pitch": 1,
      "classes": [
        "Warrior"
      ],
      "talents": [],
      "types": [
        "Action"
      ],
      "subtypes": [
        "Non-Attack"
      ],
      "legalHeroes": [
        "Boltyn",
        "Dorinthea",
        "Emperor",
        "Fang",
        "Hala",
        "Kassai",
        "Olympia"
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
        "warriorBuff": 3,
        "draw": true,
        "goAgain": true
      },
      "mechanics": [
        "draw",
        "weapon-buff"
      ],
      "abilities": [
        {
          "id": "draw",
          "classification": "ACTIVE"
        },
        {
          "id": "weapon-buff",
          "classification": "ACTIVE"
        }
      ],
      "art": "https://tcgplayer-cdn.tcgplayer.com/product/533531_in_1000x1000.jpg",
      "printings": 3
    },
    {
      "id": "draw-swords-yellow",
      "name": "Draw Swords",
      "text": "Your next Warrior attack this turn gets +2{p}.\n\nDraw a card.\n\n**Go again**",
      "cost": 3,
      "power": null,
      "pitch": 2,
      "classes": [
        "Warrior"
      ],
      "talents": [],
      "types": [
        "Action"
      ],
      "subtypes": [
        "Non-Attack"
      ],
      "legalHeroes": [
        "Boltyn",
        "Dorinthea",
        "Fang",
        "Hala",
        "Kassai",
        "Olympia"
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
        "warriorBuff": 2,
        "draw": true,
        "goAgain": true
      },
      "mechanics": [
        "draw",
        "weapon-buff"
      ],
      "abilities": [
        {
          "id": "draw",
          "classification": "ACTIVE"
        },
        {
          "id": "weapon-buff",
          "classification": "ACTIVE"
        }
      ],
      "art": "https://tcgplayer-cdn.tcgplayer.com/product/533532_in_1000x1000.jpg",
      "printings": 3
    },
    {
      "id": "driving-blade-blue",
      "name": "Driving Blade",
      "text": "Your next weapon attack this turn gains +1{p} and **go again**.\n\n**Go again**",
      "cost": 2,
      "power": null,
      "pitch": 3,
      "classes": [
        "Warrior"
      ],
      "talents": [],
      "types": [
        "Action"
      ],
      "subtypes": [
        "Non-Attack"
      ],
      "legalHeroes": [
        "Boltyn",
        "Dorinthea",
        "Fang",
        "Hala",
        "Kassai",
        "Olympia"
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
        "driving": 1,
        "goAgain": true
      },
      "mechanics": [
        "weapon-buff",
        "go-again"
      ],
      "abilities": [
        {
          "id": "weapon-buff",
          "classification": "ACTIVE"
        },
        {
          "id": "go-again",
          "classification": "ACTIVE"
        }
      ],
      "art": "https://tcgplayer-cdn.tcgplayer.com/product/270901_in_1000x1000.jpg",
      "printings": 6
    },
    {
      "id": "driving-blade-red",
      "name": "Driving Blade",
      "text": "Your next weapon attack this turn gains +3{p} and **go again**.\n\n**Go again**",
      "cost": 2,
      "power": null,
      "pitch": 1,
      "classes": [
        "Warrior"
      ],
      "talents": [],
      "types": [
        "Action"
      ],
      "subtypes": [
        "Non-Attack"
      ],
      "legalHeroes": [
        "Boltyn",
        "Dorinthea",
        "Emperor",
        "Fang",
        "Hala",
        "Kassai",
        "Olympia"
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
        "driving": 3,
        "goAgain": true
      },
      "mechanics": [
        "weapon-buff",
        "go-again"
      ],
      "abilities": [
        {
          "id": "weapon-buff",
          "classification": "ACTIVE"
        },
        {
          "id": "go-again",
          "classification": "ACTIVE"
        }
      ],
      "art": "https://tcgplayer-cdn.tcgplayer.com/product/270897_in_1000x1000.jpg",
      "printings": 6
    },
    {
      "id": "driving-blade-yellow",
      "name": "Driving Blade",
      "text": "Your next weapon attack this turn gains +2{p} and **go again**.\n\n**Go again**",
      "cost": 2,
      "power": null,
      "pitch": 2,
      "classes": [
        "Warrior"
      ],
      "talents": [],
      "types": [
        "Action"
      ],
      "subtypes": [
        "Non-Attack"
      ],
      "legalHeroes": [
        "Boltyn",
        "Dorinthea",
        "Fang",
        "Hala",
        "Kassai",
        "Olympia"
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
        "driving": 2,
        "goAgain": true
      },
      "mechanics": [
        "weapon-buff",
        "go-again"
      ],
      "abilities": [
        {
          "id": "weapon-buff",
          "classification": "ACTIVE"
        },
        {
          "id": "go-again",
          "classification": "ACTIVE"
        }
      ],
      "art": "https://tcgplayer-cdn.tcgplayer.com/product/273142_in_1000x1000.jpg",
      "printings": 6
    },
    {
      "id": "earthlore-surge-blue",
      "name": "Earthlore Surge",
      "text": "The next attack action card you play this turn gains +3{p}.\n\n**Go again**",
      "cost": 2,
      "power": null,
      "pitch": 3,
      "classes": [
        "NotClassed"
      ],
      "talents": [
        "Earth"
      ],
      "types": [
        "Action"
      ],
      "subtypes": [
        "Non-Attack"
      ],
      "legalHeroes": [
        "Briar",
        "Florian",
        "Jarl",
        "Oldhim",
        "Starvo",
        "Terra",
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
      "status": "SUPPORTED",
      "effects": {
        "earthBuff": 3,
        "goAgain": true
      },
      "mechanics": [
        "card-buff",
        "go-again"
      ],
      "abilities": [
        {
          "id": "card-buff",
          "classification": "ACTIVE"
        },
        {
          "id": "go-again",
          "classification": "ACTIVE"
        }
      ],
      "art": "https://tcgplayer-cdn.tcgplayer.com/product/248514_in_1000x1000.jpg",
      "printings": 6
    },
    {
      "id": "earthlore-surge-red",
      "name": "Earthlore Surge",
      "text": "The next attack action card you play this turn gains +5{p}.\n\n**Go again**",
      "cost": 2,
      "power": null,
      "pitch": 1,
      "classes": [
        "NotClassed"
      ],
      "talents": [
        "Earth"
      ],
      "types": [
        "Action"
      ],
      "subtypes": [
        "Non-Attack"
      ],
      "legalHeroes": [
        "Briar",
        "Florian",
        "Jarl",
        "Oldhim",
        "Starvo",
        "Terra",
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
      "status": "SUPPORTED",
      "effects": {
        "earthBuff": 5,
        "goAgain": true
      },
      "mechanics": [
        "card-buff",
        "go-again"
      ],
      "abilities": [
        {
          "id": "card-buff",
          "classification": "ACTIVE"
        },
        {
          "id": "go-again",
          "classification": "ACTIVE"
        }
      ],
      "art": "https://tcgplayer-cdn.tcgplayer.com/product/248511_in_1000x1000.jpg",
      "printings": 5
    },
    {
      "id": "earthlore-surge-yellow",
      "name": "Earthlore Surge",
      "text": "The next attack action card you play this turn gains +4{p}.\n\n**Go again**",
      "cost": 2,
      "power": null,
      "pitch": 2,
      "classes": [
        "NotClassed"
      ],
      "talents": [
        "Earth"
      ],
      "types": [
        "Action"
      ],
      "subtypes": [
        "Non-Attack"
      ],
      "legalHeroes": [
        "Briar",
        "Florian",
        "Jarl",
        "Oldhim",
        "Starvo",
        "Terra",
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
      "status": "SUPPORTED",
      "effects": {
        "earthBuff": 4,
        "goAgain": true
      },
      "mechanics": [
        "card-buff",
        "go-again"
      ],
      "abilities": [
        {
          "id": "card-buff",
          "classification": "ACTIVE"
        },
        {
          "id": "go-again",
          "classification": "ACTIVE"
        }
      ],
      "art": "https://tcgplayer-cdn.tcgplayer.com/product/248512_in_1000x1000.jpg",
      "printings": 4
    },
    {
      "id": "gold",
      "name": "Gold",
      "text": "**Action** - {r}{r}, destroy this: Draw a card. **Go again**",
      "cost": null,
      "power": null,
      "pitch": null,
      "classes": [
        "Generic"
      ],
      "talents": [],
      "types": [
        "Token"
      ],
      "subtypes": [
        "Item"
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
      "abilities": [
        {
          "id": "named-abilities",
          "classification": "ACTIVE"
        }
      ],
      "art": "https://tcgplayer-cdn.tcgplayer.com/product/624373_in_1000x1000.jpg",
      "printings": 17
    },
    {
      "id": "golden-cog",
      "name": "Golden Cog",
      "text": "**Crank**\n\nThis enters the arena with a steam counter. At the start of your turn, destroy this unless you remove a steam counter from it.",
      "cost": null,
      "power": null,
      "pitch": null,
      "classes": [
        "Mechanologist"
      ],
      "talents": [],
      "types": [
        "Token"
      ],
      "subtypes": [
        "Item"
      ],
      "legalHeroes": [
        "Dash",
        "Data Doll",
        "Maxx",
        "Puffin",
        "Shiyana",
        "Teklovossen",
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
          "id": "named-abilities",
          "classification": "ACTIVE"
        },
        {
          "id": "next-turn-upkeep",
          "classification": "ASSUMED"
        }
      ],
      "art": "https://tcgplayer-cdn.tcgplayer.com/product/638043_in_1000x1000.jpg",
      "printings": 4
    },
    {
      "id": "hit-and-run-blue",
      "name": "Hit and Run",
      "text": "Your next weapon attack this turn gains **go again**.\n\nIf you have attacked with a weapon this turn, your next attack this turn gains +1{p}.\n\n**Go again**",
      "cost": 0,
      "power": null,
      "pitch": 3,
      "classes": [
        "Warrior"
      ],
      "talents": [],
      "types": [
        "Action"
      ],
      "subtypes": [
        "Non-Attack"
      ],
      "legalHeroes": [
        "Boltyn",
        "Dorinthea",
        "Fang",
        "Hala",
        "Kassai",
        "Olympia"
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
      "effects": {
        "hitRun": 1,
        "goAgain": true
      },
      "mechanics": [
        "weapon-buff",
        "go-again"
      ],
      "abilities": [
        {
          "id": "weapon-buff",
          "classification": "ACTIVE"
        },
        {
          "id": "go-again",
          "classification": "ACTIVE"
        }
      ],
      "art": "https://tcgplayer-cdn.tcgplayer.com/product/676604_in_1000x1000.jpg",
      "printings": 7
    },
    {
      "id": "hit-and-run-red",
      "name": "Hit and Run",
      "text": "Your next weapon attack this turn gains **go again**.\n\nIf you have attacked with a weapon this turn, your next attack this turn gains +3{p}.\n\n**Go again**",
      "cost": 0,
      "power": null,
      "pitch": 1,
      "classes": [
        "Warrior"
      ],
      "talents": [],
      "types": [
        "Action"
      ],
      "subtypes": [
        "Non-Attack"
      ],
      "legalHeroes": [
        "Boltyn",
        "Dorinthea",
        "Emperor",
        "Fang",
        "Hala",
        "Kassai",
        "Olympia"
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
      "effects": {
        "hitRun": 3,
        "goAgain": true
      },
      "mechanics": [
        "weapon-buff",
        "go-again"
      ],
      "abilities": [
        {
          "id": "weapon-buff",
          "classification": "ACTIVE"
        },
        {
          "id": "go-again",
          "classification": "ACTIVE"
        }
      ],
      "art": "https://tcgplayer-cdn.tcgplayer.com/product/270903_in_1000x1000.jpg",
      "printings": 5
    },
    {
      "id": "hit-and-run-yellow",
      "name": "Hit and Run",
      "text": "Your next weapon attack this turn gains **go again**.\n\nIf you have attacked with a weapon this turn, your next attack this turn gains +2{p}.\n\n**Go again**",
      "cost": 0,
      "power": null,
      "pitch": 2,
      "classes": [
        "Warrior"
      ],
      "talents": [],
      "types": [
        "Action"
      ],
      "subtypes": [
        "Non-Attack"
      ],
      "legalHeroes": [
        "Boltyn",
        "Dorinthea",
        "Fang",
        "Hala",
        "Kassai",
        "Olympia"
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
      "effects": {
        "hitRun": 2,
        "goAgain": true
      },
      "mechanics": [
        "weapon-buff",
        "go-again"
      ],
      "abilities": [
        {
          "id": "weapon-buff",
          "classification": "ACTIVE"
        },
        {
          "id": "go-again",
          "classification": "ACTIVE"
        }
      ],
      "art": "https://tcgplayer-cdn.tcgplayer.com/product/270905_in_1000x1000.jpg",
      "printings": 5
    },
    {
      "id": "ironsong-response-red",
      "name": "Ironsong Response",
      "text": "**Reprise** - If the defending hero has defended with a card from their hand this chain link, target weapon attack gains +3{p}.",
      "cost": 0,
      "power": null,
      "pitch": 1,
      "classes": [
        "Warrior"
      ],
      "talents": [],
      "types": [
        "Attack Reaction"
      ],
      "subtypes": [],
      "legalHeroes": [
        "Boltyn",
        "Dorinthea",
        "Emperor",
        "Fang",
        "Hala",
        "Kassai",
        "Olympia"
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
          "id": "unresolved-full-text",
          "classification": "UNSUPPORTED"
        }
      ],
      "art": "https://tcgplayer-cdn.tcgplayer.com/product/676585_in_1000x1000.jpg",
      "printings": 9
    },
    {
      "id": "isolate-blue",
      "name": "Isolate",
      "text": "**Stealth**\n\n**Dominate**",
      "cost": 0,
      "power": 1,
      "pitch": 3,
      "classes": [
        "Assassin"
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
        "Crackni",
        "Nuu",
        "Slippy",
        "Uzuri"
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
        "stealth": true
      },
      "mechanics": [
        "stealth",
        "opponent-dominate"
      ],
      "abilities": [
        {
          "id": "stealth",
          "classification": "ACTIVE"
        },
        {
          "id": "opponent-dominate",
          "classification": "NEUTRALIZED"
        }
      ],
      "art": "https://tcgplayer-cdn.tcgplayer.com/product/487185_in_1000x1000.jpg",
      "printings": 3
    },
    {
      "id": "isolate-red",
      "name": "Isolate",
      "text": "**Stealth**\n\n**Dominate**",
      "cost": 0,
      "power": 3,
      "pitch": 1,
      "classes": [
        "Assassin"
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
        "Crackni",
        "Nuu",
        "Slippy",
        "Uzuri"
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
        "stealth": true
      },
      "mechanics": [
        "stealth",
        "opponent-dominate"
      ],
      "abilities": [
        {
          "id": "stealth",
          "classification": "ACTIVE"
        },
        {
          "id": "opponent-dominate",
          "classification": "NEUTRALIZED"
        }
      ],
      "art": "https://tcgplayer-cdn.tcgplayer.com/product/487179_in_1000x1000.jpg",
      "printings": 4
    },
    {
      "id": "isolate-yellow",
      "name": "Isolate",
      "text": "**Stealth**\n\n**Dominate**",
      "cost": 0,
      "power": 2,
      "pitch": 2,
      "classes": [
        "Assassin"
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
        "Crackni",
        "Nuu",
        "Slippy",
        "Uzuri"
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
        "stealth": true
      },
      "mechanics": [
        "stealth",
        "opponent-dominate"
      ],
      "abilities": [
        {
          "id": "stealth",
          "classification": "ACTIVE"
        },
        {
          "id": "opponent-dominate",
          "classification": "NEUTRALIZED"
        }
      ],
      "art": "https://tcgplayer-cdn.tcgplayer.com/product/487183_in_1000x1000.jpg",
      "printings": 3
    },
    {
      "id": "kassai",
      "name": "Kassai",
      "text": "If you've drawn a card this turn, your sword attacks cost {r} less to activate.\n\n**Once per Turn Action** - Banish 2 red and 2 yellow cards from your graveyard: The next time a weapon you control hits a hero this turn, create a Gold token. **Go again**",
      "cost": null,
      "power": null,
      "pitch": null,
      "classes": [
        "Warrior"
      ],
      "talents": [],
      "types": [
        "Hero"
      ],
      "subtypes": [
        "Young"
      ],
      "legalHeroes": [
        "Kassai"
      ],
      "legalFormats": [
        "Blitz",
        "Clash",
        "Draft",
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
          "id": "named-abilities",
          "classification": "ACTIVE"
        }
      ],
      "art": "https://tcgplayer-cdn.tcgplayer.com/product/536816_in_1000x1000.jpg",
      "printings": 4
    },
    {
      "id": "kassai-cintari-sellsword",
      "name": "Kassai, Cintari Sellsword",
      "text": "Your second sword attack each turn costs {r} less.\n\nAt the beginning of your end phase, if you have attacked 2 or more times with weapons this turn, create a Copper token for each weapon attack that hit.",
      "cost": null,
      "power": null,
      "pitch": null,
      "classes": [
        "Warrior"
      ],
      "talents": [],
      "types": [
        "Hero"
      ],
      "subtypes": [
        "Young"
      ],
      "legalHeroes": [
        "Kassai"
      ],
      "legalFormats": [
        "Blitz",
        "Clash",
        "Open",
        "Silver Age",
        "Ultimate Pit Fight"
      ],
      "status": "UNSUPPORTED",
      "effects": {},
      "mechanics": [],
      "abilities": [
        {
          "id": "unresolved-full-text",
          "classification": "UNSUPPORTED"
        }
      ],
      "art": "https://tcgplayer-cdn.tcgplayer.com/product/677672_in_1000x1000.jpg",
      "printings": 8
    },
    {
      "id": "kayo",
      "name": "Kayo",
      "text": "You have 1 weapon zone.\n\nAttack action cards you own get +1{p} while they are in any zone other than the combat chain.\n\nThe first time you discard a card with 6 or more {p} during each of your action phases, create a Might token.",
      "cost": null,
      "power": null,
      "pitch": null,
      "classes": [
        "Brute"
      ],
      "talents": [],
      "types": [
        "Hero"
      ],
      "subtypes": [
        "Young"
      ],
      "legalHeroes": [
        "Kayo"
      ],
      "legalFormats": [
        "Blitz",
        "Clash",
        "Draft",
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
          "id": "named-abilities",
          "classification": "ACTIVE"
        }
      ],
      "art": "https://tcgplayer-cdn.tcgplayer.com/product/664859_in_1000x1000.jpg",
      "printings": 5
    },
    {
      "id": "kayo-berserker-runt",
      "name": "Kayo, Berserker Runt",
      "text": "Whenever you play an attack action card with base power 6 or more {p}, roll a 6 sided die. On;\n\n- 1 to 4 - Halve the attack's base {p}, rounded down.\n\n- 5 to 6 - Double the attack's base {p}.",
      "cost": null,
      "power": null,
      "pitch": null,
      "classes": [
        "Brute"
      ],
      "talents": [],
      "types": [
        "Hero"
      ],
      "subtypes": [
        "Young"
      ],
      "legalHeroes": [
        "Kayo"
      ],
      "legalFormats": [
        "Blitz",
        "Clash",
        "Open",
        "Silver Age",
        "Ultimate Pit Fight"
      ],
      "status": "UNSUPPORTED",
      "effects": {},
      "mechanics": [],
      "abilities": [
        {
          "id": "unresolved-full-text",
          "classification": "UNSUPPORTED"
        }
      ],
      "art": "https://tcgplayer-cdn.tcgplayer.com/product/270909_in_1000x1000.jpg",
      "printings": 6
    },
    {
      "id": "kayo-strong-arm",
      "name": "Kayo, Strong-arm",
      "text": "You start the game with 1 weapon zone.\n\n**Instant** - {r}{r}{r}{r}, {t}: Target attack action card you control has 6 base {p}.\n\nWhenever the crowd boos you, create a Vigor token.",
      "cost": null,
      "power": null,
      "pitch": null,
      "classes": [
        "Brute"
      ],
      "talents": [
        "Reviled"
      ],
      "types": [
        "Hero"
      ],
      "subtypes": [
        "Young"
      ],
      "legalHeroes": [
        "RKO"
      ],
      "legalFormats": [
        "Blitz",
        "Clash",
        "Draft",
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
          "id": "unresolved-full-text",
          "classification": "UNSUPPORTED"
        }
      ],
      "art": "https://tcgplayer-cdn.tcgplayer.com/product/653952_in_1000x1000.jpg",
      "printings": 3
    },
    {
      "id": "mandible-claw",
      "name": "Mandible Claw",
      "text": "**Once per Turn Action** - {r}{r}: **Attack**\n\nIf you have discarded a card with 6 or more {p} this turn, this card's attacks **go again**.",
      "cost": null,
      "power": 3,
      "pitch": null,
      "classes": [
        "Brute"
      ],
      "talents": [],
      "types": [
        "Weapon"
      ],
      "subtypes": [
        "1H",
        "Claw"
      ],
      "legalHeroes": [
        "Kayo",
        "Levia",
        "RKO",
        "Rhinar",
        "Tuffnut"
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
          "id": "named-abilities",
          "classification": "ACTIVE"
        }
      ],
      "art": "https://tcgplayer-cdn.tcgplayer.com/product/676764_in_1000x1000.jpg",
      "printings": 14
    },
    {
      "id": "might",
      "name": "Might",
      "text": "At the start of your turn, destroy this, then your next attack this turn gets +1{p}.",
      "cost": null,
      "power": null,
      "pitch": null,
      "classes": [
        "Generic"
      ],
      "talents": [],
      "types": [
        "Token"
      ],
      "subtypes": [
        "Aura"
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
      "abilities": [
        {
          "id": "named-abilities",
          "classification": "ASSUMED"
        }
      ],
      "art": "https://tcgplayer-cdn.tcgplayer.com/product/549278_in_1000x1000.jpg",
      "printings": 14
    },
    {
      "id": "mighty-windup-blue",
      "name": "Mighty Windup",
      "text": "**Instant** - Discard this: Create a Might token.",
      "cost": 3,
      "power": 5,
      "pitch": 3,
      "classes": [
        "Brute",
        "Guardian"
      ],
      "talents": [],
      "types": [
        "Action"
      ],
      "subtypes": [
        "Attack"
      ],
      "legalHeroes": [
        "Betsy",
        "Bolfar",
        "Bravo",
        "Brevant",
        "Crix",
        "Jarl",
        "Kayo",
        "Kox",
        "Levia",
        "Lyath",
        "Oldhim",
        "Pleiades",
        "RKO",
        "Reya",
        "Rhinar",
        "Starvo",
        "Terra",
        "Tuffnut",
        "Valda",
        "Victor",
        "Yoji"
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
        "windup": true
      },
      "mechanics": [
        "discard",
        "might"
      ],
      "abilities": [
        {
          "id": "discard",
          "classification": "ACTIVE"
        },
        {
          "id": "might",
          "classification": "ACTIVE"
        }
      ],
      "art": "https://tcgplayer-cdn.tcgplayer.com/product/549270_in_1000x1000.jpg",
      "printings": 5
    },
    {
      "id": "mighty-windup-red",
      "name": "Mighty Windup",
      "text": "**Instant** - Discard this: Create a Might token.",
      "cost": 3,
      "power": 7,
      "pitch": 1,
      "classes": [
        "Brute",
        "Guardian"
      ],
      "talents": [],
      "types": [
        "Action"
      ],
      "subtypes": [
        "Attack"
      ],
      "legalHeroes": [
        "Betsy",
        "Bolfar",
        "Bravo",
        "Brevant",
        "Crix",
        "Jarl",
        "Kayo",
        "Kox",
        "Levia",
        "Lyath",
        "Oldhim",
        "Pleiades",
        "RKO",
        "Reya",
        "Rhinar",
        "Starvo",
        "Terra",
        "Tuffnut",
        "Valda",
        "Victor",
        "Yoji"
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
        "windup": true
      },
      "mechanics": [
        "discard",
        "might"
      ],
      "abilities": [
        {
          "id": "discard",
          "classification": "ACTIVE"
        },
        {
          "id": "might",
          "classification": "ACTIVE"
        }
      ],
      "art": "https://tcgplayer-cdn.tcgplayer.com/product/533551_in_1000x1000.jpg",
      "printings": 3
    },
    {
      "id": "mighty-windup-yellow",
      "name": "Mighty Windup",
      "text": "**Instant** - Discard this: Create a Might token.",
      "cost": 3,
      "power": 6,
      "pitch": 2,
      "classes": [
        "Brute",
        "Guardian"
      ],
      "talents": [],
      "types": [
        "Action"
      ],
      "subtypes": [
        "Attack"
      ],
      "legalHeroes": [
        "Betsy",
        "Bolfar",
        "Bravo",
        "Brevant",
        "Crix",
        "Jarl",
        "Kayo",
        "Kox",
        "Levia",
        "Lyath",
        "Oldhim",
        "Pleiades",
        "RKO",
        "Reya",
        "Rhinar",
        "Starvo",
        "Terra",
        "Tuffnut",
        "Valda",
        "Victor",
        "Yoji"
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
        "windup": true
      },
      "mechanics": [
        "discard",
        "might"
      ],
      "abilities": [
        {
          "id": "discard",
          "classification": "ACTIVE"
        },
        {
          "id": "might",
          "classification": "ACTIVE"
        }
      ],
      "art": "https://tcgplayer-cdn.tcgplayer.com/product/533552_in_1000x1000.jpg",
      "printings": 4
    },
    {
      "id": "mini-forcefield-red",
      "name": "Mini Forcefield",
      "text": "**Crank**\n\nThis enters the arena with 4 steam counters. At the start of your turn, destroy this unless you remove a steam counter from it.\n\n**Ward X**, where X is the number of steam counters on this.",
      "cost": 1,
      "power": null,
      "pitch": 1,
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
        "item": true,
        "steam": 4,
        "ward": true
      },
      "mechanics": [
        "items",
        "crank"
      ],
      "abilities": [
        {
          "id": "items",
          "classification": "ACTIVE"
        },
        {
          "id": "crank",
          "classification": "ACTIVE"
        },
        {
          "id": "next-turn-upkeep",
          "classification": "ASSUMED"
        },
        {
          "id": "ward-defense",
          "classification": "NEUTRALIZED"
        }
      ],
      "art": "https://tcgplayer-cdn.tcgplayer.com/product/518271_in_1000x1000.jpg",
      "printings": 2
    },
    {
      "id": "oldhim",
      "name": "Oldhim",
      "text": "**Essence of Earth and Ice**\n\n**Once per Turn Defense Reaction** - {r}{r}{r}: If an Earth card is pitched this way, prevent the next 2 damage that would be dealt to Oldhim this turn. If an Ice card is pitched this way, the attacking hero puts a card from their hand on top of their deck.",
      "cost": null,
      "power": null,
      "pitch": null,
      "classes": [
        "Guardian"
      ],
      "talents": [
        "Earth",
        "Elemental",
        "Ice"
      ],
      "types": [
        "Hero"
      ],
      "subtypes": [
        "Young"
      ],
      "legalHeroes": [
        "Oldhim"
      ],
      "legalFormats": [
        "Blitz",
        "Clash",
        "Draft",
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
          "id": "unresolved-full-text",
          "classification": "UNSUPPORTED"
        }
      ],
      "art": "https://tcgplayer-cdn.tcgplayer.com/product/677681_in_1000x1000.jpg",
      "printings": 6
    },
    {
      "id": "prowl-blue",
      "name": "Prowl",
      "text": "**Stealth**\n\nThe next attack with **stealth** you play this combat chain gains +1{p}.",
      "cost": 0,
      "power": 1,
      "pitch": 3,
      "classes": [
        "Assassin"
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
        "Crackni",
        "Nuu",
        "Slippy",
        "Uzuri"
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
        "stealth": true,
        "prowl": true
      },
      "mechanics": [
        "stealth",
        "chain-buff"
      ],
      "abilities": [
        {
          "id": "stealth",
          "classification": "ACTIVE"
        },
        {
          "id": "chain-buff",
          "classification": "ACTIVE"
        }
      ],
      "art": "https://tcgplayer-cdn.tcgplayer.com/product/488475_in_1000x1000.jpg",
      "printings": 4
    },
    {
      "id": "prowl-red",
      "name": "Prowl",
      "text": "**Stealth**\n\nThe next attack with **stealth** you play this combat chain gains +1{p}.",
      "cost": 0,
      "power": 3,
      "pitch": 1,
      "classes": [
        "Assassin"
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
        "Crackni",
        "Nuu",
        "Slippy",
        "Uzuri"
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
        "stealth": true,
        "prowl": true
      },
      "mechanics": [
        "stealth",
        "chain-buff"
      ],
      "abilities": [
        {
          "id": "stealth",
          "classification": "ACTIVE"
        },
        {
          "id": "chain-buff",
          "classification": "ACTIVE"
        }
      ],
      "art": "https://tcgplayer-cdn.tcgplayer.com/product/488471_in_1000x1000.jpg",
      "printings": 4
    },
    {
      "id": "prowl-yellow",
      "name": "Prowl",
      "text": "**Stealth**\n\nThe next attack with **stealth** you play this combat chain gains +1{p}.",
      "cost": 0,
      "power": 2,
      "pitch": 2,
      "classes": [
        "Assassin"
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
        "Crackni",
        "Nuu",
        "Slippy",
        "Uzuri"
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
        "stealth": true,
        "prowl": true
      },
      "mechanics": [
        "stealth",
        "chain-buff"
      ],
      "abilities": [
        {
          "id": "stealth",
          "classification": "ACTIVE"
        },
        {
          "id": "chain-buff",
          "classification": "ACTIVE"
        }
      ],
      "art": "https://tcgplayer-cdn.tcgplayer.com/product/488473_in_1000x1000.jpg",
      "printings": 3
    },
    {
      "id": "puffin",
      "name": "Puffin",
      "text": "**Action** - {t}, destroy a Gold you control: Create a Golden Cog token.\n\nThe second time you crank each turn, draw a card.",
      "cost": null,
      "power": null,
      "pitch": null,
      "classes": [
        "Mechanologist",
        "Pirate"
      ],
      "talents": [],
      "types": [
        "Hero"
      ],
      "subtypes": [
        "Young"
      ],
      "legalHeroes": [
        "Puffin"
      ],
      "legalFormats": [
        "Blitz",
        "Clash",
        "Draft",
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
          "id": "named-abilities",
          "classification": "ACTIVE"
        }
      ],
      "art": "https://tcgplayer-cdn.tcgplayer.com/product/638041_in_1000x1000.jpg",
      "printings": 3
    },
    {
      "id": "redwood-hammer",
      "name": "Redwood Hammer",
      "text": "**Once per Turn Action** - {r}{r}{r}: **Attack**\n\nIf an Earth card was pitched to attack with this, the attack gets +1{p}.",
      "cost": null,
      "power": 3,
      "pitch": null,
      "classes": [
        "Guardian"
      ],
      "talents": [
        "Earth"
      ],
      "types": [
        "Weapon"
      ],
      "subtypes": [
        "1H",
        "Hammer"
      ],
      "legalHeroes": [
        "Jarl",
        "Oldhim",
        "Starvo",
        "Terra"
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
          "id": "named-abilities",
          "classification": "ACTIVE"
        }
      ],
      "art": "https://tcgplayer-cdn.tcgplayer.com/product/561916_in_1000x1000.jpg",
      "printings": 2
    },
    {
      "id": "riled-up-blue",
      "name": "Riled Up",
      "text": "If you've discarded a card with 6 or more {p} this turn, this gets +1{p}.",
      "cost": 3,
      "power": 5,
      "pitch": 3,
      "classes": [
        "Brute"
      ],
      "talents": [],
      "types": [
        "Action"
      ],
      "subtypes": [
        "Attack"
      ],
      "legalHeroes": [
        "Kayo",
        "Levia",
        "RKO",
        "Rhinar",
        "Tuffnut"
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
      "effects": {
        "discardPower": true
      },
      "mechanics": [
        "discard",
        "zone-power"
      ],
      "abilities": [
        {
          "id": "discard",
          "classification": "ACTIVE"
        },
        {
          "id": "zone-power",
          "classification": "ACTIVE"
        }
      ],
      "art": "https://tcgplayer-cdn.tcgplayer.com/product/549273_in_1000x1000.jpg",
      "printings": 6
    },
    {
      "id": "riled-up-red",
      "name": "Riled Up",
      "text": "If you've discarded a card with 6 or more {p} this turn, this gets +1{p}.",
      "cost": 3,
      "power": 7,
      "pitch": 1,
      "classes": [
        "Brute"
      ],
      "talents": [],
      "types": [
        "Action"
      ],
      "subtypes": [
        "Attack"
      ],
      "legalHeroes": [
        "Kayo",
        "Levia",
        "RKO",
        "Rhinar",
        "Tuffnut"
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
      "effects": {
        "discardPower": true
      },
      "mechanics": [
        "discard",
        "zone-power"
      ],
      "abilities": [
        {
          "id": "discard",
          "classification": "ACTIVE"
        },
        {
          "id": "zone-power",
          "classification": "ACTIVE"
        }
      ],
      "art": "https://tcgplayer-cdn.tcgplayer.com/product/271260_in_1000x1000.jpg",
      "printings": 5
    },
    {
      "id": "riled-up-yellow",
      "name": "Riled Up",
      "text": "If you've discarded a card with 6 or more {p} this turn, this gets +1{p}.",
      "cost": 3,
      "power": 6,
      "pitch": 2,
      "classes": [
        "Brute"
      ],
      "talents": [],
      "types": [
        "Action"
      ],
      "subtypes": [
        "Attack"
      ],
      "legalHeroes": [
        "Kayo",
        "Levia",
        "RKO",
        "Rhinar",
        "Tuffnut"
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
      "effects": {
        "discardPower": true
      },
      "mechanics": [
        "discard",
        "zone-power"
      ],
      "abilities": [
        {
          "id": "discard",
          "classification": "ACTIVE"
        },
        {
          "id": "zone-power",
          "classification": "ACTIVE"
        }
      ],
      "art": "https://tcgplayer-cdn.tcgplayer.com/product/271264_in_1000x1000.jpg",
      "printings": 5
    },
    {
      "id": "spiders-bite",
      "name": "Spider's Bite",
      "text": "**Once per Turn Action** - {r}{r}: **Attack**. **Go again**\n\n**Piercing 1**\n\nWhen this hits a hero, the next time they defend with 1 or more attack action cards this turn, those cards have -1{d} while defending.",
      "cost": null,
      "power": 1,
      "pitch": null,
      "classes": [
        "Assassin"
      ],
      "talents": [],
      "types": [
        "Weapon"
      ],
      "subtypes": [
        "1H",
        "Dagger"
      ],
      "legalHeroes": [
        "Arakni",
        "Crackni",
        "Nuu",
        "Slippy",
        "Uzuri"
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
          "id": "named-abilities",
          "classification": "ACTIVE"
        },
        {
          "id": "opponent-defense-effects",
          "classification": "NEUTRALIZED"
        }
      ],
      "art": "https://tcgplayer-cdn.tcgplayer.com/product/617890_in_1000x1000.jpg",
      "printings": 11
    },
    {
      "id": "terra",
      "name": "Terra",
      "text": "At the beginning of each end phase, if there is an Earth card in your pitch zone, you may pay {r}. If you do, create a Might token.\n\n**Essence of Earth**",
      "cost": null,
      "power": null,
      "pitch": null,
      "classes": [
        "Guardian"
      ],
      "talents": [
        "Earth",
        "Elemental"
      ],
      "types": [
        "Hero"
      ],
      "subtypes": [
        "Young"
      ],
      "legalHeroes": [
        "Terra"
      ],
      "legalFormats": [
        "Blitz",
        "Clash",
        "Open",
        "Silver Age",
        "Ultimate Pit Fight"
      ],
      "status": "SUPPORTED",
      "effects": {},
      "mechanics": [],
      "abilities": [
        {
          "id": "named-abilities",
          "classification": "ASSUMED"
        }
      ],
      "art": "https://tcgplayer-cdn.tcgplayer.com/product/561915_in_1000x1000.jpg",
      "printings": 2
    },
    {
      "id": "uzuri",
      "name": "Uzuri",
      "text": "**Once per Turn Attack Reaction** - Banish a card from your hand face down: Turn the card banished this way face up. If it's an attack action card with cost 2 or less, put target attacking card with **stealth** from the active chain link on the bottom of its owner's deck, then put the banished card onto the active chain link as the attacking card.",
      "cost": null,
      "power": null,
      "pitch": null,
      "classes": [
        "Assassin"
      ],
      "talents": [],
      "types": [
        "Hero"
      ],
      "subtypes": [
        "Young"
      ],
      "legalHeroes": [
        "Uzuri"
      ],
      "legalFormats": [
        "Blitz",
        "Clash",
        "Draft",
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
          "id": "named-abilities",
          "classification": "ACTIVE"
        }
      ],
      "art": "https://tcgplayer-cdn.tcgplayer.com/product/501738_in_1000x1000.jpg",
      "printings": 4
    }
  ]
};

export default catalog;
