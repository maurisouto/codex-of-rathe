// Ported catalog snapshot; values and classifications match the frozen research oracle.
import type { CatalogCard } from "../types";

const catalog: CatalogCard[] = [
  {
    "id": "infect-red",
    "name": "Infect",
    "text": "**Stealth**\n\nWhen this hits a hero, create a Bloodrot Pox token under their control.",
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
      "bloodrot": true
    },
    "mechanics": [
      "stealth",
      "bloodrot-on-hit"
    ],
    "abilities": [
      {
        "id": "stealth",
        "classification": "ACTIVE"
      },
      {
        "id": "on-hit-opponent-token",
        "classification": "ACTIVE"
      }
    ],
    "art": "https://tcgplayer-cdn.tcgplayer.com/product/676520_in_1000x1000.jpg"
  },
  {
    "id": "infect-yellow",
    "name": "Infect",
    "text": "**Stealth**\n\nWhen this hits a hero, create a Bloodrot Pox token under their control.",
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
      "bloodrot": true
    },
    "mechanics": [
      "stealth",
      "bloodrot-on-hit"
    ],
    "abilities": [
      {
        "id": "stealth",
        "classification": "ACTIVE"
      },
      {
        "id": "on-hit-opponent-token",
        "classification": "ACTIVE"
      }
    ],
    "art": "https://tcgplayer-cdn.tcgplayer.com/product/487174_in_1000x1000.jpg"
  },
  {
    "id": "infect-blue",
    "name": "Infect",
    "text": "**Stealth**\n\nWhen this hits a hero, create a Bloodrot Pox token under their control.",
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
      "bloodrot": true
    },
    "mechanics": [
      "stealth",
      "bloodrot-on-hit"
    ],
    "abilities": [
      {
        "id": "stealth",
        "classification": "ACTIVE"
      },
      {
        "id": "on-hit-opponent-token",
        "classification": "ACTIVE"
      }
    ],
    "art": "https://tcgplayer-cdn.tcgplayer.com/product/487175_in_1000x1000.jpg"
  },
  {
    "id": "bloodrot-pox",
    "name": "Bloodrot Pox",
    "text": "At the beginning of your end phase, destroy Bloodrot Pox, then it deals 2 damage to you unless you pay {r}{r}{r}.",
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
    "mechanics": [
      "bloodrot-valuation"
    ],
    "abilities": [
      {
        "id": "opponent-end-phase-no-payment",
        "classification": "ASSUMED"
      }
    ],
    "art": "https://tcgplayer-cdn.tcgplayer.com/product/565624_in_1000x1000.jpg"
  }
];

export default catalog;
