// Design-review fixtures only. No production condition evaluation, solver or persistence.
export type Pitch = 1 | 2 | 3 | null;
export type VariantRef = { cardId: string; pitch: Pitch };
export type PrototypeVariant = { pitch: Pitch; cost: number | null; defense: number | null; attack: number | null; fullImageUrl: string; artUrl: string; sourceImageUrl: string; printingIdentifier: string; set: string; cardIdentifier: string };
export type PrototypeCard = { id: string; name: string; classes: string[]; types: string[]; subtypes: string[]; variants: PrototypeVariant[] };
export type FixtureCondition = { label: string; shortLabel: string; attribute: 'class' | 'pitch' | 'cost' | 'defense'; expected: string; matchingVariants: VariantRef[] };
export type FixtureCell = VariantRef & { row: number; column: number; allowed: VariantRef[]; candidateCount: number };
export type FixtureBoard = { size: 3 | 4 | 5; rows: FixtureCondition[]; columns: FixtureCondition[]; cells: FixtureCell[] };

export const CARDS: PrototypeCard[] = [
  {
    "id": "three-of-a-kind",
    "name": "Three of a Kind",
    "classes": [
      "Ranger"
    ],
    "types": [
      "Action"
    ],
    "subtypes": [
      "Non-Attack"
    ],
    "variants": [
      {
        "pitch": 1,
        "cost": 1,
        "defense": 2,
        "attack": null,
        "fullImageUrl": "/design/three-of-a-kind/cards/three-of-a-kind-red.jpg",
        "artUrl": "/design/three-of-a-kind/cards/three-of-a-kind-red.jpg",
        "sourceImageUrl": "https://product-images.tcgplayer.com/fit-in/870x870/271141.jpg",
        "printingIdentifier": "1HP232",
        "set": "History Pack 1",
        "cardIdentifier": "three-of-a-kind-red"
      }
    ]
  },
  {
    "id": "amplifying-arrow",
    "name": "Amplifying Arrow",
    "classes": [
      "Ranger"
    ],
    "types": [
      "Action"
    ],
    "subtypes": [
      "Arrow",
      "Attack"
    ],
    "variants": [
      {
        "pitch": 2,
        "cost": 0,
        "defense": 3,
        "attack": 2,
        "fullImageUrl": "/design/three-of-a-kind/cards/amplifying-arrow-yellow.jpg",
        "artUrl": "/design/three-of-a-kind/cards/amplifying-arrow-yellow.jpg",
        "sourceImageUrl": "https://product-images.tcgplayer.com/fit-in/870x870/488492.jpg",
        "printingIdentifier": "OUT100",
        "set": "Outsiders",
        "cardIdentifier": "amplifying-arrow-yellow"
      }
    ]
  },
  {
    "id": "blizzard-bolt",
    "name": "Blizzard Bolt",
    "classes": [
      "Ranger"
    ],
    "types": [
      "Action"
    ],
    "subtypes": [
      "Arrow",
      "Attack"
    ],
    "variants": [
      {
        "pitch": 1,
        "cost": 1,
        "defense": 3,
        "attack": 5,
        "fullImageUrl": "/design/three-of-a-kind/cards/blizzard-bolt-red.jpg",
        "artUrl": "/design/three-of-a-kind/cards/blizzard-bolt-red.jpg",
        "sourceImageUrl": "https://product-images.tcgplayer.com/fit-in/870x870/248454.jpg",
        "printingIdentifier": "ELE044",
        "set": "Tales of Aria",
        "cardIdentifier": "blizzard-bolt-red"
      },
      {
        "pitch": 2,
        "cost": 1,
        "defense": 3,
        "attack": 4,
        "fullImageUrl": "/design/three-of-a-kind/cards/blizzard-bolt-yellow.jpg",
        "artUrl": "/design/three-of-a-kind/cards/blizzard-bolt-yellow.jpg",
        "sourceImageUrl": "https://product-images.tcgplayer.com/fit-in/870x870/248456.jpg",
        "printingIdentifier": "ELE045",
        "set": "Tales of Aria",
        "cardIdentifier": "blizzard-bolt-yellow"
      },
      {
        "pitch": 3,
        "cost": 1,
        "defense": 3,
        "attack": 3,
        "fullImageUrl": "/design/three-of-a-kind/cards/blizzard-bolt-blue.jpg",
        "artUrl": "/design/three-of-a-kind/cards/blizzard-bolt-blue.jpg",
        "sourceImageUrl": "https://product-images.tcgplayer.com/fit-in/870x870/248457.jpg",
        "printingIdentifier": "ELE046",
        "set": "Tales of Aria",
        "cardIdentifier": "blizzard-bolt-blue"
      }
    ]
  },
  {
    "id": "bolt-n-shot",
    "name": "Bolt'n' Shot",
    "classes": [
      "Ranger"
    ],
    "types": [
      "Action"
    ],
    "subtypes": [
      "Arrow",
      "Attack"
    ],
    "variants": [
      {
        "pitch": 1,
        "cost": 0,
        "defense": 3,
        "attack": 4,
        "fullImageUrl": "/design/three-of-a-kind/cards/boltn-shot-red.jpg",
        "artUrl": "/design/three-of-a-kind/cards/boltn-shot-red.jpg",
        "sourceImageUrl": "https://product-images.tcgplayer.com/fit-in/870x870/676549.jpg",
        "printingIdentifier": "SAZ010",
        "set": "Azalea Silver Age Deck",
        "cardIdentifier": "boltn-shot-red"
      },
      {
        "pitch": 2,
        "cost": 0,
        "defense": 3,
        "attack": 3,
        "fullImageUrl": "/design/three-of-a-kind/cards/boltn-shot-yellow.jpg",
        "artUrl": "/design/three-of-a-kind/cards/boltn-shot-yellow.jpg",
        "sourceImageUrl": "https://product-images.tcgplayer.com/fit-in/870x870/248496.jpg",
        "printingIdentifier": "ELE217",
        "set": "Tales of Aria",
        "cardIdentifier": "boltn-shot-yellow"
      },
      {
        "pitch": 3,
        "cost": 0,
        "defense": 3,
        "attack": 2,
        "fullImageUrl": "/design/three-of-a-kind/cards/boltn-shot-blue.jpg",
        "artUrl": "/design/three-of-a-kind/cards/boltn-shot-blue.jpg",
        "sourceImageUrl": "https://product-images.tcgplayer.com/fit-in/870x870/248498.jpg",
        "printingIdentifier": "ELE218",
        "set": "Tales of Aria",
        "cardIdentifier": "boltn-shot-blue"
      }
    ]
  },
  {
    "id": "remorseless",
    "name": "Remorseless",
    "classes": [
      "Ranger"
    ],
    "types": [
      "Action"
    ],
    "subtypes": [
      "Arrow",
      "Attack"
    ],
    "variants": [
      {
        "pitch": 1,
        "cost": 1,
        "defense": 3,
        "attack": 5,
        "fullImageUrl": "/design/three-of-a-kind/cards/remorseless-red.jpg",
        "artUrl": "/design/three-of-a-kind/cards/remorseless-red.jpg",
        "sourceImageUrl": "https://product-images.tcgplayer.com/fit-in/870x870/271128.jpg",
        "printingIdentifier": "1HP230",
        "set": "History Pack 1",
        "cardIdentifier": "remorseless-red"
      }
    ]
  },
  {
    "id": "biting-blade",
    "name": "Biting Blade",
    "classes": [
      "Warrior"
    ],
    "types": [
      "Attack Reaction"
    ],
    "subtypes": [],
    "variants": [
      {
        "pitch": 1,
        "cost": 2,
        "defense": 3,
        "attack": null,
        "fullImageUrl": "/design/three-of-a-kind/cards/biting-blade-red.jpg",
        "artUrl": "/design/three-of-a-kind/cards/biting-blade-red.jpg",
        "sourceImageUrl": "https://product-images.tcgplayer.com/fit-in/870x870/225184.jpg",
        "printingIdentifier": "WTR135",
        "set": "Welcome to Rathe",
        "cardIdentifier": "biting-blade-red"
      },
      {
        "pitch": 2,
        "cost": 2,
        "defense": 3,
        "attack": null,
        "fullImageUrl": "/design/three-of-a-kind/cards/biting-blade-yellow.jpg",
        "artUrl": "/design/three-of-a-kind/cards/biting-blade-yellow.jpg",
        "sourceImageUrl": "https://product-images.tcgplayer.com/fit-in/870x870/225185.jpg",
        "printingIdentifier": "WTR136",
        "set": "Welcome to Rathe",
        "cardIdentifier": "biting-blade-yellow"
      },
      {
        "pitch": 3,
        "cost": 2,
        "defense": 3,
        "attack": null,
        "fullImageUrl": "/design/three-of-a-kind/cards/biting-blade-blue.jpg",
        "artUrl": "/design/three-of-a-kind/cards/biting-blade-blue.jpg",
        "sourceImageUrl": "https://product-images.tcgplayer.com/fit-in/870x870/225187.jpg",
        "printingIdentifier": "WTR137",
        "set": "Welcome to Rathe",
        "cardIdentifier": "biting-blade-blue"
      }
    ]
  },
  {
    "id": "blade-runner",
    "name": "Blade Runner",
    "classes": [
      "Warrior"
    ],
    "types": [
      "Attack Reaction"
    ],
    "subtypes": [],
    "variants": [
      {
        "pitch": 1,
        "cost": 1,
        "defense": 3,
        "attack": null,
        "fullImageUrl": "/design/three-of-a-kind/cards/blade-runner-red.jpg",
        "artUrl": "/design/three-of-a-kind/cards/blade-runner-red.jpg",
        "sourceImageUrl": "https://product-images.tcgplayer.com/fit-in/870x870/261378.jpg",
        "printingIdentifier": "EVR060",
        "set": "Everfest",
        "cardIdentifier": "blade-runner-red"
      },
      {
        "pitch": 2,
        "cost": 1,
        "defense": 3,
        "attack": null,
        "fullImageUrl": "/design/three-of-a-kind/cards/blade-runner-yellow.jpg",
        "artUrl": "/design/three-of-a-kind/cards/blade-runner-yellow.jpg",
        "sourceImageUrl": "https://product-images.tcgplayer.com/fit-in/870x870/261379.jpg",
        "printingIdentifier": "EVR061",
        "set": "Everfest",
        "cardIdentifier": "blade-runner-yellow"
      },
      {
        "pitch": 3,
        "cost": 1,
        "defense": 3,
        "attack": null,
        "fullImageUrl": "/design/three-of-a-kind/cards/blade-runner-blue.jpg",
        "artUrl": "/design/three-of-a-kind/cards/blade-runner-blue.jpg",
        "sourceImageUrl": "https://product-images.tcgplayer.com/fit-in/870x870/261380.jpg",
        "printingIdentifier": "EVR062",
        "set": "Everfest",
        "cardIdentifier": "blade-runner-blue"
      }
    ]
  },
  {
    "id": "blessing-of-steel",
    "name": "Blessing of Steel",
    "classes": [
      "Warrior"
    ],
    "types": [
      "Action"
    ],
    "subtypes": [
      "Aura",
      "Non-Attack"
    ],
    "variants": [
      {
        "pitch": 1,
        "cost": 1,
        "defense": 3,
        "attack": null,
        "fullImageUrl": "/design/three-of-a-kind/cards/blessing-of-steel-red.jpg",
        "artUrl": "/design/three-of-a-kind/cards/blessing-of-steel-red.jpg",
        "sourceImageUrl": "https://product-images.tcgplayer.com/fit-in/870x870/453217.jpg",
        "printingIdentifier": "DYN073",
        "set": "Dynasty",
        "cardIdentifier": "blessing-of-steel-red"
      },
      {
        "pitch": 2,
        "cost": 1,
        "defense": 3,
        "attack": null,
        "fullImageUrl": "/design/three-of-a-kind/cards/blessing-of-steel-yellow.jpg",
        "artUrl": "/design/three-of-a-kind/cards/blessing-of-steel-yellow.jpg",
        "sourceImageUrl": "https://product-images.tcgplayer.com/fit-in/870x870/453220.jpg",
        "printingIdentifier": "DYN074",
        "set": "Dynasty",
        "cardIdentifier": "blessing-of-steel-yellow"
      },
      {
        "pitch": 3,
        "cost": 1,
        "defense": 3,
        "attack": null,
        "fullImageUrl": "/design/three-of-a-kind/cards/blessing-of-steel-blue.jpg",
        "artUrl": "/design/three-of-a-kind/cards/blessing-of-steel-blue.jpg",
        "sourceImageUrl": "https://product-images.tcgplayer.com/fit-in/870x870/453221.jpg",
        "printingIdentifier": "DYN075",
        "set": "Dynasty",
        "cardIdentifier": "blessing-of-steel-blue"
      }
    ]
  },
  {
    "id": "bolt-of-courage",
    "name": "Bolt of Courage",
    "classes": [
      "Warrior"
    ],
    "types": [
      "Action"
    ],
    "subtypes": [
      "Attack"
    ],
    "variants": [
      {
        "pitch": 1,
        "cost": 0,
        "defense": 3,
        "attack": 3,
        "fullImageUrl": "/design/three-of-a-kind/cards/bolt-of-courage-red.jpg",
        "artUrl": "/design/three-of-a-kind/cards/bolt-of-courage-red.jpg",
        "sourceImageUrl": "https://product-images.tcgplayer.com/fit-in/870x870/557945.jpg",
        "printingIdentifier": "ASB008",
        "set": "Armory Deck: Boltyn",
        "cardIdentifier": "bolt-of-courage-red"
      },
      {
        "pitch": 2,
        "cost": 0,
        "defense": 3,
        "attack": 2,
        "fullImageUrl": "/design/three-of-a-kind/cards/bolt-of-courage-yellow.jpg",
        "artUrl": "/design/three-of-a-kind/cards/bolt-of-courage-yellow.jpg",
        "sourceImageUrl": "https://product-images.tcgplayer.com/fit-in/870x870/557952.jpg",
        "printingIdentifier": "ASB021",
        "set": "Armory Deck: Boltyn",
        "cardIdentifier": "bolt-of-courage-yellow"
      },
      {
        "pitch": 3,
        "cost": 0,
        "defense": 3,
        "attack": 1,
        "fullImageUrl": "/design/three-of-a-kind/cards/bolt-of-courage-blue.jpg",
        "artUrl": "/design/three-of-a-kind/cards/bolt-of-courage-blue.jpg",
        "sourceImageUrl": "https://product-images.tcgplayer.com/fit-in/870x870/237746.jpg",
        "printingIdentifier": "MON044",
        "set": "Monarch",
        "cardIdentifier": "bolt-of-courage-blue"
      }
    ]
  },
  {
    "id": "battlefield-blitz",
    "name": "Battlefield Blitz",
    "classes": [
      "Warrior"
    ],
    "types": [
      "Action"
    ],
    "subtypes": [
      "Attack"
    ],
    "variants": [
      {
        "pitch": 1,
        "cost": 1,
        "defense": 3,
        "attack": 5,
        "fullImageUrl": "/design/three-of-a-kind/cards/battlefield-blitz-red.jpg",
        "artUrl": "/design/three-of-a-kind/cards/battlefield-blitz-red.jpg",
        "sourceImageUrl": "https://product-images.tcgplayer.com/fit-in/870x870/237736.jpg",
        "printingIdentifier": "MON036",
        "set": "Monarch",
        "cardIdentifier": "battlefield-blitz-red"
      },
      {
        "pitch": 2,
        "cost": 1,
        "defense": 3,
        "attack": 4,
        "fullImageUrl": "/design/three-of-a-kind/cards/battlefield-blitz-yellow.jpg",
        "artUrl": "/design/three-of-a-kind/cards/battlefield-blitz-yellow.jpg",
        "sourceImageUrl": "https://product-images.tcgplayer.com/fit-in/870x870/557954.jpg",
        "printingIdentifier": "ASB019",
        "set": "Armory Deck: Boltyn",
        "cardIdentifier": "battlefield-blitz-yellow"
      },
      {
        "pitch": 3,
        "cost": 1,
        "defense": 3,
        "attack": 3,
        "fullImageUrl": "/design/three-of-a-kind/cards/battlefield-blitz-blue.jpg",
        "artUrl": "/design/three-of-a-kind/cards/battlefield-blitz-blue.jpg",
        "sourceImageUrl": "https://product-images.tcgplayer.com/fit-in/870x870/237739.jpg",
        "printingIdentifier": "MON038",
        "set": "Monarch",
        "cardIdentifier": "battlefield-blitz-blue"
      }
    ]
  },
  {
    "id": "crippling-crush",
    "name": "Crippling Crush",
    "classes": [
      "Guardian"
    ],
    "types": [
      "Action"
    ],
    "subtypes": [
      "Attack"
    ],
    "variants": [
      {
        "pitch": 1,
        "cost": 7,
        "defense": 3,
        "attack": 11,
        "fullImageUrl": "/design/three-of-a-kind/cards/crippling-crush-red.jpg",
        "artUrl": "/design/three-of-a-kind/cards/crippling-crush-red.jpg",
        "sourceImageUrl": "https://product-images.tcgplayer.com/fit-in/870x870/271306.jpg",
        "printingIdentifier": "1HP050",
        "set": "History Pack 1",
        "cardIdentifier": "crippling-crush-red"
      }
    ]
  },
  {
    "id": "buckling-blow",
    "name": "Buckling Blow",
    "classes": [
      "Guardian"
    ],
    "types": [
      "Action"
    ],
    "subtypes": [
      "Attack"
    ],
    "variants": [
      {
        "pitch": 1,
        "cost": 4,
        "defense": 3,
        "attack": 8,
        "fullImageUrl": "/design/three-of-a-kind/cards/buckling-blow-red.jpg",
        "artUrl": "/design/three-of-a-kind/cards/buckling-blow-red.jpg",
        "sourceImageUrl": "https://product-images.tcgplayer.com/fit-in/870x870/676714.jpg",
        "printingIdentifier": "SBR014",
        "set": "Bravo Silver Age Deck",
        "cardIdentifier": "buckling-blow-red"
      },
      {
        "pitch": 2,
        "cost": 4,
        "defense": 3,
        "attack": 7,
        "fullImageUrl": "/design/three-of-a-kind/cards/buckling-blow-yellow.jpg",
        "artUrl": "/design/three-of-a-kind/cards/buckling-blow-yellow.jpg",
        "sourceImageUrl": "https://product-images.tcgplayer.com/fit-in/870x870/647378.jpg",
        "printingIdentifier": "MPG053",
        "set": "Mastery Pack: Guardian",
        "cardIdentifier": "buckling-blow-yellow"
      },
      {
        "pitch": 3,
        "cost": 4,
        "defense": 3,
        "attack": 6,
        "fullImageUrl": "/design/three-of-a-kind/cards/buckling-blow-blue.jpg",
        "artUrl": "/design/three-of-a-kind/cards/buckling-blow-blue.jpg",
        "sourceImageUrl": "https://product-images.tcgplayer.com/fit-in/870x870/676715.jpg",
        "printingIdentifier": "SBR024",
        "set": "Bravo Silver Age Deck",
        "cardIdentifier": "buckling-blow-blue"
      }
    ]
  },
  {
    "id": "cartilage-crush",
    "name": "Cartilage Crush",
    "classes": [
      "Guardian"
    ],
    "types": [
      "Action"
    ],
    "subtypes": [
      "Attack"
    ],
    "variants": [
      {
        "pitch": 1,
        "cost": 3,
        "defense": 3,
        "attack": 7,
        "fullImageUrl": "/design/three-of-a-kind/cards/cartilage-crush-red.jpg",
        "artUrl": "/design/three-of-a-kind/cards/cartilage-crush-red.jpg",
        "sourceImageUrl": "https://product-images.tcgplayer.com/fit-in/870x870/676718.jpg",
        "printingIdentifier": "SBR015",
        "set": "Bravo Silver Age Deck",
        "cardIdentifier": "cartilage-crush-red"
      },
      {
        "pitch": 2,
        "cost": 3,
        "defense": 3,
        "attack": 6,
        "fullImageUrl": "/design/three-of-a-kind/cards/cartilage-crush-yellow.jpg",
        "artUrl": "/design/three-of-a-kind/cards/cartilage-crush-yellow.jpg",
        "sourceImageUrl": "https://product-images.tcgplayer.com/fit-in/870x870/647384.jpg",
        "printingIdentifier": "MPG056",
        "set": "Mastery Pack: Guardian",
        "cardIdentifier": "cartilage-crush-yellow"
      },
      {
        "pitch": 3,
        "cost": 3,
        "defense": 3,
        "attack": 5,
        "fullImageUrl": "/design/three-of-a-kind/cards/cartilage-crush-blue.jpg",
        "artUrl": "/design/three-of-a-kind/cards/cartilage-crush-blue.jpg",
        "sourceImageUrl": "https://product-images.tcgplayer.com/fit-in/870x870/647385.jpg",
        "printingIdentifier": "MPG057",
        "set": "Mastery Pack: Guardian",
        "cardIdentifier": "cartilage-crush-blue"
      }
    ]
  },
  {
    "id": "distant-rumbling",
    "name": "Distant Rumbling",
    "classes": [
      "Guardian"
    ],
    "types": [
      "Action"
    ],
    "subtypes": [
      "Aura",
      "Non-Attack"
    ],
    "variants": [
      {
        "pitch": 1,
        "cost": 0,
        "defense": 3,
        "attack": null,
        "fullImageUrl": "/design/three-of-a-kind/cards/distant-rumbling-red.jpg",
        "artUrl": "/design/three-of-a-kind/cards/distant-rumbling-red.jpg",
        "sourceImageUrl": "https://product-images.tcgplayer.com/fit-in/870x870/676268.jpg",
        "printingIdentifier": "PEN023",
        "set": "Compendium Of Rathe",
        "cardIdentifier": "distant-rumbling-red"
      },
      {
        "pitch": 2,
        "cost": 0,
        "defense": 3,
        "attack": null,
        "fullImageUrl": "/design/three-of-a-kind/cards/distant-rumbling-yellow.jpg",
        "artUrl": "/design/three-of-a-kind/cards/distant-rumbling-yellow.jpg",
        "sourceImageUrl": "https://product-images.tcgplayer.com/fit-in/870x870/676269.jpg",
        "printingIdentifier": "PEN024",
        "set": "Compendium Of Rathe",
        "cardIdentifier": "distant-rumbling-yellow"
      },
      {
        "pitch": 3,
        "cost": 0,
        "defense": 3,
        "attack": null,
        "fullImageUrl": "/design/three-of-a-kind/cards/distant-rumbling-blue.jpg",
        "artUrl": "/design/three-of-a-kind/cards/distant-rumbling-blue.jpg",
        "sourceImageUrl": "https://product-images.tcgplayer.com/fit-in/870x870/676270.jpg",
        "printingIdentifier": "PEN025",
        "set": "Compendium Of Rathe",
        "cardIdentifier": "distant-rumbling-blue"
      }
    ]
  },
  {
    "id": "blessing-of-deliverance",
    "name": "Blessing of Deliverance",
    "classes": [
      "Guardian"
    ],
    "types": [
      "Action"
    ],
    "subtypes": [
      "Aura",
      "Non-Attack"
    ],
    "variants": [
      {
        "pitch": 1,
        "cost": 2,
        "defense": 3,
        "attack": null,
        "fullImageUrl": "/design/three-of-a-kind/cards/blessing-of-deliverance-red.jpg",
        "artUrl": "/design/three-of-a-kind/cards/blessing-of-deliverance-red.jpg",
        "sourceImageUrl": "https://product-images.tcgplayer.com/fit-in/870x870/271282.jpg",
        "printingIdentifier": "1HP061",
        "set": "History Pack 1",
        "cardIdentifier": "blessing-of-deliverance-red"
      },
      {
        "pitch": 2,
        "cost": 2,
        "defense": 3,
        "attack": null,
        "fullImageUrl": "/design/three-of-a-kind/cards/blessing-of-deliverance-yellow.jpg",
        "artUrl": "/design/three-of-a-kind/cards/blessing-of-deliverance-yellow.jpg",
        "sourceImageUrl": "https://product-images.tcgplayer.com/fit-in/870x870/271278.jpg",
        "printingIdentifier": "1HP062",
        "set": "History Pack 1",
        "cardIdentifier": "blessing-of-deliverance-yellow"
      },
      {
        "pitch": 3,
        "cost": 2,
        "defense": 3,
        "attack": null,
        "fullImageUrl": "/design/three-of-a-kind/cards/blessing-of-deliverance-blue.jpg",
        "artUrl": "/design/three-of-a-kind/cards/blessing-of-deliverance-blue.jpg",
        "sourceImageUrl": "https://product-images.tcgplayer.com/fit-in/870x870/271276.jpg",
        "printingIdentifier": "1HP063",
        "set": "History Pack 1",
        "cardIdentifier": "blessing-of-deliverance-blue"
      }
    ]
  },
  {
    "id": "ancestral-empowerment",
    "name": "Ancestral Empowerment",
    "classes": [
      "Ninja"
    ],
    "types": [
      "Attack Reaction"
    ],
    "subtypes": [],
    "variants": [
      {
        "pitch": 1,
        "cost": 0,
        "defense": 3,
        "attack": null,
        "fullImageUrl": "/design/three-of-a-kind/cards/ancestral-empowerment-red.jpg",
        "artUrl": "/design/three-of-a-kind/cards/ancestral-empowerment-red.jpg",
        "sourceImageUrl": "https://product-images.tcgplayer.com/fit-in/870x870/270981.jpg",
        "printingIdentifier": "1HP103",
        "set": "History Pack 1",
        "cardIdentifier": "ancestral-empowerment-red"
      }
    ]
  },
  {
    "id": "blackout-kick",
    "name": "Blackout Kick",
    "classes": [
      "Ninja"
    ],
    "types": [
      "Action"
    ],
    "subtypes": [
      "Attack"
    ],
    "variants": [
      {
        "pitch": 1,
        "cost": 1,
        "defense": 3,
        "attack": 4,
        "fullImageUrl": "/design/three-of-a-kind/cards/blackout-kick-red.jpg",
        "artUrl": "/design/three-of-a-kind/cards/blackout-kick-red.jpg",
        "sourceImageUrl": "https://product-images.tcgplayer.com/fit-in/870x870/270984.jpg",
        "printingIdentifier": "1HP104",
        "set": "History Pack 1",
        "cardIdentifier": "blackout-kick-red"
      },
      {
        "pitch": 2,
        "cost": 1,
        "defense": 3,
        "attack": 3,
        "fullImageUrl": "/design/three-of-a-kind/cards/blackout-kick-yellow.jpg",
        "artUrl": "/design/three-of-a-kind/cards/blackout-kick-yellow.jpg",
        "sourceImageUrl": "https://product-images.tcgplayer.com/fit-in/870x870/270987.jpg",
        "printingIdentifier": "1HP105",
        "set": "History Pack 1",
        "cardIdentifier": "blackout-kick-yellow"
      },
      {
        "pitch": 3,
        "cost": 1,
        "defense": 3,
        "attack": 2,
        "fullImageUrl": "/design/three-of-a-kind/cards/blackout-kick-blue.jpg",
        "artUrl": "/design/three-of-a-kind/cards/blackout-kick-blue.jpg",
        "sourceImageUrl": "https://product-images.tcgplayer.com/fit-in/870x870/270988.jpg",
        "printingIdentifier": "1HP106",
        "set": "History Pack 1",
        "cardIdentifier": "blackout-kick-blue"
      }
    ]
  },
  {
    "id": "whelming-gustwave",
    "name": "Whelming Gustwave",
    "classes": [
      "Ninja"
    ],
    "types": [
      "Action"
    ],
    "subtypes": [
      "Attack"
    ],
    "variants": [
      {
        "pitch": 1,
        "cost": 0,
        "defense": 3,
        "attack": 3,
        "fullImageUrl": "/design/three-of-a-kind/cards/whelming-gustwave-red.jpg",
        "artUrl": "/design/three-of-a-kind/cards/whelming-gustwave-red.jpg",
        "sourceImageUrl": "https://product-images.tcgplayer.com/fit-in/870x870/489211.jpg",
        "printingIdentifier": "KAT009",
        "set": "Katsu Blitz Deck",
        "cardIdentifier": "whelming-gustwave-red"
      },
      {
        "pitch": 2,
        "cost": 0,
        "defense": 3,
        "attack": 2,
        "fullImageUrl": "/design/three-of-a-kind/cards/whelming-gustwave-yellow.jpg",
        "artUrl": "/design/three-of-a-kind/cards/whelming-gustwave-yellow.jpg",
        "sourceImageUrl": "https://product-images.tcgplayer.com/fit-in/870x870/271073.jpg",
        "printingIdentifier": "1HP132",
        "set": "History Pack 1",
        "cardIdentifier": "whelming-gustwave-yellow"
      },
      {
        "pitch": 3,
        "cost": 0,
        "defense": 3,
        "attack": 1,
        "fullImageUrl": "/design/three-of-a-kind/cards/whelming-gustwave-blue.jpg",
        "artUrl": "/design/three-of-a-kind/cards/whelming-gustwave-blue.jpg",
        "sourceImageUrl": "https://product-images.tcgplayer.com/fit-in/870x870/489228.jpg",
        "printingIdentifier": "KAT023",
        "set": "Katsu Blitz Deck",
        "cardIdentifier": "whelming-gustwave-blue"
      }
    ]
  },
  {
    "id": "flic-flak",
    "name": "Flic Flak",
    "classes": [
      "Ninja"
    ],
    "types": [
      "Defense Reaction"
    ],
    "subtypes": [],
    "variants": [
      {
        "pitch": 1,
        "cost": 0,
        "defense": 4,
        "attack": null,
        "fullImageUrl": "/design/three-of-a-kind/cards/flic-flak-red.jpg",
        "artUrl": "/design/three-of-a-kind/cards/flic-flak-red.jpg",
        "sourceImageUrl": "https://product-images.tcgplayer.com/fit-in/870x870/271012.jpg",
        "printingIdentifier": "1HP113",
        "set": "History Pack 1",
        "cardIdentifier": "flic-flak-red"
      },
      {
        "pitch": 2,
        "cost": 0,
        "defense": 3,
        "attack": null,
        "fullImageUrl": "/design/three-of-a-kind/cards/flic-flak-yellow.jpg",
        "artUrl": "/design/three-of-a-kind/cards/flic-flak-yellow.jpg",
        "sourceImageUrl": "https://product-images.tcgplayer.com/fit-in/870x870/271015.jpg",
        "printingIdentifier": "1HP114",
        "set": "History Pack 1",
        "cardIdentifier": "flic-flak-yellow"
      },
      {
        "pitch": 3,
        "cost": 0,
        "defense": 2,
        "attack": null,
        "fullImageUrl": "/design/three-of-a-kind/cards/flic-flak-blue.jpg",
        "artUrl": "/design/three-of-a-kind/cards/flic-flak-blue.jpg",
        "sourceImageUrl": "https://product-images.tcgplayer.com/fit-in/870x870/271018.jpg",
        "printingIdentifier": "1HP115",
        "set": "History Pack 1",
        "cardIdentifier": "flic-flak-blue"
      }
    ]
  },
  {
    "id": "fluster-fist",
    "name": "Fluster Fist",
    "classes": [
      "Ninja"
    ],
    "types": [
      "Action"
    ],
    "subtypes": [
      "Attack"
    ],
    "variants": [
      {
        "pitch": 1,
        "cost": 0,
        "defense": 3,
        "attack": 4,
        "fullImageUrl": "/design/three-of-a-kind/cards/fluster-fist-red.jpg",
        "artUrl": "/design/three-of-a-kind/cards/fluster-fist-red.jpg",
        "sourceImageUrl": "https://product-images.tcgplayer.com/fit-in/870x870/489213.jpg",
        "printingIdentifier": "KAT011",
        "set": "Katsu Blitz Deck",
        "cardIdentifier": "fluster-fist-red"
      },
      {
        "pitch": 2,
        "cost": 0,
        "defense": 3,
        "attack": 3,
        "fullImageUrl": "/design/three-of-a-kind/cards/fluster-fist-yellow.jpg",
        "artUrl": "/design/three-of-a-kind/cards/fluster-fist-yellow.jpg",
        "sourceImageUrl": "https://product-images.tcgplayer.com/fit-in/870x870/225130.jpg",
        "printingIdentifier": "WTR087",
        "set": "Welcome to Rathe",
        "cardIdentifier": "fluster-fist-yellow"
      },
      {
        "pitch": 3,
        "cost": 0,
        "defense": 3,
        "attack": 2,
        "fullImageUrl": "/design/three-of-a-kind/cards/fluster-fist-blue.jpg",
        "artUrl": "/design/three-of-a-kind/cards/fluster-fist-blue.jpg",
        "sourceImageUrl": "https://product-images.tcgplayer.com/fit-in/870x870/225132.jpg",
        "printingIdentifier": "WTR088",
        "set": "Welcome to Rathe",
        "cardIdentifier": "fluster-fist-blue"
      }
    ]
  },
  {
    "id": "snatch",
    "name": "Snatch",
    "classes": [
      "Generic"
    ],
    "types": [
      "Action"
    ],
    "subtypes": [
      "Attack"
    ],
    "variants": [
      {
        "pitch": 1,
        "cost": 0,
        "defense": 2,
        "attack": 4,
        "fullImageUrl": "/design/three-of-a-kind/cards/snatch-red.jpg",
        "artUrl": "/design/three-of-a-kind/cards/snatch-red.jpg",
        "sourceImageUrl": "https://product-images.tcgplayer.com/fit-in/870x870/557938.jpg",
        "printingIdentifier": "ASB012",
        "set": "Armory Deck: Boltyn",
        "cardIdentifier": "snatch-red"
      },
      {
        "pitch": 2,
        "cost": 0,
        "defense": 2,
        "attack": 3,
        "fullImageUrl": "/design/three-of-a-kind/cards/snatch-yellow.jpg",
        "artUrl": "/design/three-of-a-kind/cards/snatch-yellow.jpg",
        "sourceImageUrl": "https://product-images.tcgplayer.com/fit-in/870x870/271017.jpg",
        "printingIdentifier": "1HP372",
        "set": "History Pack 1",
        "cardIdentifier": "snatch-yellow"
      },
      {
        "pitch": 3,
        "cost": 0,
        "defense": 2,
        "attack": 2,
        "fullImageUrl": "/design/three-of-a-kind/cards/snatch-blue.jpg",
        "artUrl": "/design/three-of-a-kind/cards/snatch-blue.jpg",
        "sourceImageUrl": "https://product-images.tcgplayer.com/fit-in/870x870/271019.jpg",
        "printingIdentifier": "1HP373",
        "set": "History Pack 1",
        "cardIdentifier": "snatch-blue"
      }
    ]
  },
  {
    "id": "art-of-war",
    "name": "Art of War",
    "classes": [
      "Generic"
    ],
    "types": [
      "Instant"
    ],
    "subtypes": [],
    "variants": [
      {
        "pitch": 2,
        "cost": 1,
        "defense": null,
        "attack": null,
        "fullImageUrl": "/design/three-of-a-kind/cards/art-of-war-yellow.jpg",
        "artUrl": "/design/three-of-a-kind/cards/art-of-war-yellow.jpg",
        "sourceImageUrl": "https://product-images.tcgplayer.com/fit-in/870x870/270993.jpg",
        "printingIdentifier": "1HP366",
        "set": "History Pack 1",
        "cardIdentifier": "art-of-war-yellow"
      }
    ]
  },
  {
    "id": "scar-for-a-scar",
    "name": "Scar for a Scar",
    "classes": [
      "Generic"
    ],
    "types": [
      "Action"
    ],
    "subtypes": [
      "Attack"
    ],
    "variants": [
      {
        "pitch": 1,
        "cost": 0,
        "defense": 2,
        "attack": 4,
        "fullImageUrl": "/design/three-of-a-kind/cards/scar-for-a-scar-red.jpg",
        "artUrl": "/design/three-of-a-kind/cards/scar-for-a-scar-red.jpg",
        "sourceImageUrl": "https://product-images.tcgplayer.com/fit-in/870x870/676665.jpg",
        "printingIdentifier": "SFA024",
        "set": "Fai Silver Age Deck",
        "cardIdentifier": "scar-for-a-scar-red"
      },
      {
        "pitch": 2,
        "cost": 0,
        "defense": 2,
        "attack": 3,
        "fullImageUrl": "/design/three-of-a-kind/cards/scar-for-a-scar-yellow.jpg",
        "artUrl": "/design/three-of-a-kind/cards/scar-for-a-scar-yellow.jpg",
        "sourceImageUrl": "https://product-images.tcgplayer.com/fit-in/870x870/275636.jpg",
        "printingIdentifier": "UPR210",
        "set": "Uprising",
        "cardIdentifier": "scar-for-a-scar-yellow"
      },
      {
        "pitch": 3,
        "cost": 0,
        "defense": 2,
        "attack": 2,
        "fullImageUrl": "/design/three-of-a-kind/cards/scar-for-a-scar-blue.jpg",
        "artUrl": "/design/three-of-a-kind/cards/scar-for-a-scar-blue.jpg",
        "sourceImageUrl": "https://product-images.tcgplayer.com/fit-in/870x870/275639.jpg",
        "printingIdentifier": "UPR211",
        "set": "Uprising",
        "cardIdentifier": "scar-for-a-scar-blue"
      }
    ]
  },
  {
    "id": "ravenous-rabble",
    "name": "Ravenous Rabble",
    "classes": [
      "Generic"
    ],
    "types": [
      "Action"
    ],
    "subtypes": [
      "Attack"
    ],
    "variants": [
      {
        "pitch": 1,
        "cost": 0,
        "defense": 2,
        "attack": 5,
        "fullImageUrl": "/design/three-of-a-kind/cards/ravenous-rabble-red.jpg",
        "artUrl": "/design/three-of-a-kind/cards/ravenous-rabble-red.jpg",
        "sourceImageUrl": "https://product-images.tcgplayer.com/fit-in/870x870/676558.jpg",
        "printingIdentifier": "SAZ019",
        "set": "Azalea Silver Age Deck",
        "cardIdentifier": "ravenous-rabble-red"
      },
      {
        "pitch": 2,
        "cost": 0,
        "defense": 2,
        "attack": 4,
        "fullImageUrl": "/design/three-of-a-kind/cards/ravenous-rabble-yellow.jpg",
        "artUrl": "/design/three-of-a-kind/cards/ravenous-rabble-yellow.jpg",
        "sourceImageUrl": "https://product-images.tcgplayer.com/fit-in/870x870/488500.jpg",
        "printingIdentifier": "OUT214",
        "set": "Outsiders",
        "cardIdentifier": "ravenous-rabble-yellow"
      },
      {
        "pitch": 3,
        "cost": 0,
        "defense": 2,
        "attack": 3,
        "fullImageUrl": "/design/three-of-a-kind/cards/ravenous-rabble-blue.jpg",
        "artUrl": "/design/three-of-a-kind/cards/ravenous-rabble-blue.jpg",
        "sourceImageUrl": "https://product-images.tcgplayer.com/fit-in/870x870/488501.jpg",
        "printingIdentifier": "OUT215",
        "set": "Outsiders",
        "cardIdentifier": "ravenous-rabble-blue"
      }
    ]
  },
  {
    "id": "command-and-conquer",
    "name": "Command and Conquer",
    "classes": [
      "Generic"
    ],
    "types": [
      "Action"
    ],
    "subtypes": [
      "Attack"
    ],
    "variants": [
      {
        "pitch": 1,
        "cost": 2,
        "defense": 3,
        "attack": 6,
        "fullImageUrl": "/design/three-of-a-kind/cards/command-and-conquer-red.jpg",
        "artUrl": "/design/three-of-a-kind/cards/command-and-conquer-red.jpg",
        "sourceImageUrl": "https://product-images.tcgplayer.com/fit-in/870x870/675375.jpg",
        "printingIdentifier": "PEN319",
        "set": "Compendium Of Rathe",
        "cardIdentifier": "command-and-conquer-red"
      }
    ]
  },
  {
    "id": "fyendal-s-spring-tunic",
    "name": "Fyendal's Spring Tunic",
    "classes": [
      "Generic"
    ],
    "types": [
      "Equipment"
    ],
    "subtypes": [
      "Chest"
    ],
    "variants": [
      {
        "pitch": null,
        "cost": null,
        "defense": 1,
        "attack": null,
        "fullImageUrl": "/design/three-of-a-kind/cards/fyendals-spring-tunic.jpg",
        "artUrl": "/design/three-of-a-kind/cards/fyendals-spring-tunic.jpg",
        "sourceImageUrl": "https://product-images.tcgplayer.com/fit-in/870x870/675372.jpg",
        "printingIdentifier": "PEN311",
        "set": "Compendium Of Rathe",
        "cardIdentifier": "fyendals-spring-tunic"
      }
    ]
  },
  {
    "id": "enlightened-strike",
    "name": "Enlightened Strike",
    "classes": [
      "Generic"
    ],
    "types": [
      "Action"
    ],
    "subtypes": [
      "Attack"
    ],
    "variants": [
      {
        "pitch": 1,
        "cost": 0,
        "defense": 3,
        "attack": 5,
        "fullImageUrl": "/design/three-of-a-kind/cards/enlightened-strike-red.jpg",
        "artUrl": "/design/three-of-a-kind/cards/enlightened-strike-red.jpg",
        "sourceImageUrl": "https://product-images.tcgplayer.com/fit-in/870x870/675376.jpg",
        "printingIdentifier": "PEN320",
        "set": "Compendium Of Rathe",
        "cardIdentifier": "enlightened-strike-red"
      }
    ]
  },
  {
    "id": "steelblade-supremacy",
    "name": "Steelblade Supremacy",
    "classes": [
      "Warrior"
    ],
    "types": [
      "Action"
    ],
    "subtypes": [
      "Non-Attack"
    ],
    "variants": [
      {
        "pitch": 1,
        "cost": 1,
        "defense": 3,
        "attack": null,
        "fullImageUrl": "/design/three-of-a-kind/cards/steelblade-supremacy-red.jpg",
        "artUrl": "/design/three-of-a-kind/cards/steelblade-supremacy-red.jpg",
        "sourceImageUrl": "https://product-images.tcgplayer.com/fit-in/870x870/271153.jpg",
        "printingIdentifier": "1HP152",
        "set": "History Pack 1",
        "cardIdentifier": "steelblade-supremacy-red"
      }
    ]
  }
];

export const BOARDS: Record<3 | 4 | 5, FixtureBoard> = {
  "3": {
    "size": 3,
    "rows": [
      {
        "label": "Class: Ranger",
        "shortLabel": "Ranger",
        "attribute": "class",
        "expected": "Ranger",
        "matchingVariants": [
          {
            "cardId": "three-of-a-kind",
            "pitch": 1
          },
          {
            "cardId": "amplifying-arrow",
            "pitch": 2
          },
          {
            "cardId": "blizzard-bolt",
            "pitch": 1
          },
          {
            "cardId": "blizzard-bolt",
            "pitch": 2
          },
          {
            "cardId": "blizzard-bolt",
            "pitch": 3
          },
          {
            "cardId": "bolt-n-shot",
            "pitch": 1
          },
          {
            "cardId": "bolt-n-shot",
            "pitch": 2
          },
          {
            "cardId": "bolt-n-shot",
            "pitch": 3
          },
          {
            "cardId": "remorseless",
            "pitch": 1
          }
        ]
      },
      {
        "label": "Class: Warrior",
        "shortLabel": "Warrior",
        "attribute": "class",
        "expected": "Warrior",
        "matchingVariants": [
          {
            "cardId": "biting-blade",
            "pitch": 1
          },
          {
            "cardId": "biting-blade",
            "pitch": 2
          },
          {
            "cardId": "biting-blade",
            "pitch": 3
          },
          {
            "cardId": "blade-runner",
            "pitch": 1
          },
          {
            "cardId": "blade-runner",
            "pitch": 2
          },
          {
            "cardId": "blade-runner",
            "pitch": 3
          },
          {
            "cardId": "blessing-of-steel",
            "pitch": 1
          },
          {
            "cardId": "blessing-of-steel",
            "pitch": 2
          },
          {
            "cardId": "blessing-of-steel",
            "pitch": 3
          },
          {
            "cardId": "bolt-of-courage",
            "pitch": 1
          },
          {
            "cardId": "bolt-of-courage",
            "pitch": 2
          },
          {
            "cardId": "bolt-of-courage",
            "pitch": 3
          },
          {
            "cardId": "battlefield-blitz",
            "pitch": 1
          },
          {
            "cardId": "battlefield-blitz",
            "pitch": 2
          },
          {
            "cardId": "battlefield-blitz",
            "pitch": 3
          },
          {
            "cardId": "steelblade-supremacy",
            "pitch": 1
          }
        ]
      },
      {
        "label": "Generic card",
        "shortLabel": "Generic",
        "attribute": "class",
        "expected": "Generic",
        "matchingVariants": [
          {
            "cardId": "snatch",
            "pitch": 1
          },
          {
            "cardId": "snatch",
            "pitch": 2
          },
          {
            "cardId": "snatch",
            "pitch": 3
          },
          {
            "cardId": "art-of-war",
            "pitch": 2
          },
          {
            "cardId": "scar-for-a-scar",
            "pitch": 1
          },
          {
            "cardId": "scar-for-a-scar",
            "pitch": 2
          },
          {
            "cardId": "scar-for-a-scar",
            "pitch": 3
          },
          {
            "cardId": "ravenous-rabble",
            "pitch": 1
          },
          {
            "cardId": "ravenous-rabble",
            "pitch": 2
          },
          {
            "cardId": "ravenous-rabble",
            "pitch": 3
          },
          {
            "cardId": "command-and-conquer",
            "pitch": 1
          },
          {
            "cardId": "fyendal-s-spring-tunic",
            "pitch": null
          },
          {
            "cardId": "enlightened-strike",
            "pitch": 1
          }
        ]
      }
    ],
    "columns": [
      {
        "label": "Pitch 1 · red",
        "shortLabel": "Pitch 1",
        "attribute": "pitch",
        "expected": "1",
        "matchingVariants": [
          {
            "cardId": "three-of-a-kind",
            "pitch": 1
          },
          {
            "cardId": "blizzard-bolt",
            "pitch": 1
          },
          {
            "cardId": "bolt-n-shot",
            "pitch": 1
          },
          {
            "cardId": "remorseless",
            "pitch": 1
          },
          {
            "cardId": "biting-blade",
            "pitch": 1
          },
          {
            "cardId": "blade-runner",
            "pitch": 1
          },
          {
            "cardId": "blessing-of-steel",
            "pitch": 1
          },
          {
            "cardId": "bolt-of-courage",
            "pitch": 1
          },
          {
            "cardId": "battlefield-blitz",
            "pitch": 1
          },
          {
            "cardId": "crippling-crush",
            "pitch": 1
          },
          {
            "cardId": "buckling-blow",
            "pitch": 1
          },
          {
            "cardId": "cartilage-crush",
            "pitch": 1
          },
          {
            "cardId": "distant-rumbling",
            "pitch": 1
          },
          {
            "cardId": "blessing-of-deliverance",
            "pitch": 1
          },
          {
            "cardId": "ancestral-empowerment",
            "pitch": 1
          },
          {
            "cardId": "blackout-kick",
            "pitch": 1
          },
          {
            "cardId": "whelming-gustwave",
            "pitch": 1
          },
          {
            "cardId": "flic-flak",
            "pitch": 1
          },
          {
            "cardId": "fluster-fist",
            "pitch": 1
          },
          {
            "cardId": "snatch",
            "pitch": 1
          },
          {
            "cardId": "scar-for-a-scar",
            "pitch": 1
          },
          {
            "cardId": "ravenous-rabble",
            "pitch": 1
          },
          {
            "cardId": "command-and-conquer",
            "pitch": 1
          },
          {
            "cardId": "enlightened-strike",
            "pitch": 1
          },
          {
            "cardId": "steelblade-supremacy",
            "pitch": 1
          }
        ]
      },
      {
        "label": "Pitch 2 · yellow",
        "shortLabel": "Pitch 2",
        "attribute": "pitch",
        "expected": "2",
        "matchingVariants": [
          {
            "cardId": "amplifying-arrow",
            "pitch": 2
          },
          {
            "cardId": "blizzard-bolt",
            "pitch": 2
          },
          {
            "cardId": "bolt-n-shot",
            "pitch": 2
          },
          {
            "cardId": "biting-blade",
            "pitch": 2
          },
          {
            "cardId": "blade-runner",
            "pitch": 2
          },
          {
            "cardId": "blessing-of-steel",
            "pitch": 2
          },
          {
            "cardId": "bolt-of-courage",
            "pitch": 2
          },
          {
            "cardId": "battlefield-blitz",
            "pitch": 2
          },
          {
            "cardId": "buckling-blow",
            "pitch": 2
          },
          {
            "cardId": "cartilage-crush",
            "pitch": 2
          },
          {
            "cardId": "distant-rumbling",
            "pitch": 2
          },
          {
            "cardId": "blessing-of-deliverance",
            "pitch": 2
          },
          {
            "cardId": "blackout-kick",
            "pitch": 2
          },
          {
            "cardId": "whelming-gustwave",
            "pitch": 2
          },
          {
            "cardId": "flic-flak",
            "pitch": 2
          },
          {
            "cardId": "fluster-fist",
            "pitch": 2
          },
          {
            "cardId": "snatch",
            "pitch": 2
          },
          {
            "cardId": "art-of-war",
            "pitch": 2
          },
          {
            "cardId": "scar-for-a-scar",
            "pitch": 2
          },
          {
            "cardId": "ravenous-rabble",
            "pitch": 2
          }
        ]
      },
      {
        "label": "Pitch 3 · blue",
        "shortLabel": "Pitch 3",
        "attribute": "pitch",
        "expected": "3",
        "matchingVariants": [
          {
            "cardId": "blizzard-bolt",
            "pitch": 3
          },
          {
            "cardId": "bolt-n-shot",
            "pitch": 3
          },
          {
            "cardId": "biting-blade",
            "pitch": 3
          },
          {
            "cardId": "blade-runner",
            "pitch": 3
          },
          {
            "cardId": "blessing-of-steel",
            "pitch": 3
          },
          {
            "cardId": "bolt-of-courage",
            "pitch": 3
          },
          {
            "cardId": "battlefield-blitz",
            "pitch": 3
          },
          {
            "cardId": "buckling-blow",
            "pitch": 3
          },
          {
            "cardId": "cartilage-crush",
            "pitch": 3
          },
          {
            "cardId": "distant-rumbling",
            "pitch": 3
          },
          {
            "cardId": "blessing-of-deliverance",
            "pitch": 3
          },
          {
            "cardId": "blackout-kick",
            "pitch": 3
          },
          {
            "cardId": "whelming-gustwave",
            "pitch": 3
          },
          {
            "cardId": "flic-flak",
            "pitch": 3
          },
          {
            "cardId": "fluster-fist",
            "pitch": 3
          },
          {
            "cardId": "snatch",
            "pitch": 3
          },
          {
            "cardId": "scar-for-a-scar",
            "pitch": 3
          },
          {
            "cardId": "ravenous-rabble",
            "pitch": 3
          }
        ]
      }
    ],
    "cells": [
      {
        "row": 0,
        "column": 0,
        "cardId": "three-of-a-kind",
        "pitch": 1,
        "allowed": [
          {
            "cardId": "three-of-a-kind",
            "pitch": 1
          },
          {
            "cardId": "blizzard-bolt",
            "pitch": 1
          },
          {
            "cardId": "bolt-n-shot",
            "pitch": 1
          },
          {
            "cardId": "remorseless",
            "pitch": 1
          }
        ],
        "candidateCount": 4
      },
      {
        "row": 0,
        "column": 1,
        "cardId": "amplifying-arrow",
        "pitch": 2,
        "allowed": [
          {
            "cardId": "amplifying-arrow",
            "pitch": 2
          },
          {
            "cardId": "blizzard-bolt",
            "pitch": 2
          },
          {
            "cardId": "bolt-n-shot",
            "pitch": 2
          }
        ],
        "candidateCount": 3
      },
      {
        "row": 0,
        "column": 2,
        "cardId": "blizzard-bolt",
        "pitch": 3,
        "allowed": [
          {
            "cardId": "blizzard-bolt",
            "pitch": 3
          },
          {
            "cardId": "bolt-n-shot",
            "pitch": 3
          }
        ],
        "candidateCount": 2
      },
      {
        "row": 1,
        "column": 0,
        "cardId": "biting-blade",
        "pitch": 1,
        "allowed": [
          {
            "cardId": "biting-blade",
            "pitch": 1
          },
          {
            "cardId": "blade-runner",
            "pitch": 1
          },
          {
            "cardId": "blessing-of-steel",
            "pitch": 1
          },
          {
            "cardId": "bolt-of-courage",
            "pitch": 1
          },
          {
            "cardId": "battlefield-blitz",
            "pitch": 1
          },
          {
            "cardId": "steelblade-supremacy",
            "pitch": 1
          }
        ],
        "candidateCount": 6
      },
      {
        "row": 1,
        "column": 1,
        "cardId": "blade-runner",
        "pitch": 2,
        "allowed": [
          {
            "cardId": "biting-blade",
            "pitch": 2
          },
          {
            "cardId": "blade-runner",
            "pitch": 2
          },
          {
            "cardId": "blessing-of-steel",
            "pitch": 2
          },
          {
            "cardId": "bolt-of-courage",
            "pitch": 2
          },
          {
            "cardId": "battlefield-blitz",
            "pitch": 2
          }
        ],
        "candidateCount": 5
      },
      {
        "row": 1,
        "column": 2,
        "cardId": "blessing-of-steel",
        "pitch": 3,
        "allowed": [
          {
            "cardId": "biting-blade",
            "pitch": 3
          },
          {
            "cardId": "blade-runner",
            "pitch": 3
          },
          {
            "cardId": "blessing-of-steel",
            "pitch": 3
          },
          {
            "cardId": "bolt-of-courage",
            "pitch": 3
          },
          {
            "cardId": "battlefield-blitz",
            "pitch": 3
          }
        ],
        "candidateCount": 5
      },
      {
        "row": 2,
        "column": 0,
        "cardId": "snatch",
        "pitch": 1,
        "allowed": [
          {
            "cardId": "snatch",
            "pitch": 1
          },
          {
            "cardId": "scar-for-a-scar",
            "pitch": 1
          },
          {
            "cardId": "ravenous-rabble",
            "pitch": 1
          },
          {
            "cardId": "command-and-conquer",
            "pitch": 1
          },
          {
            "cardId": "enlightened-strike",
            "pitch": 1
          }
        ],
        "candidateCount": 5
      },
      {
        "row": 2,
        "column": 1,
        "cardId": "art-of-war",
        "pitch": 2,
        "allowed": [
          {
            "cardId": "snatch",
            "pitch": 2
          },
          {
            "cardId": "art-of-war",
            "pitch": 2
          },
          {
            "cardId": "scar-for-a-scar",
            "pitch": 2
          },
          {
            "cardId": "ravenous-rabble",
            "pitch": 2
          }
        ],
        "candidateCount": 4
      },
      {
        "row": 2,
        "column": 2,
        "cardId": "scar-for-a-scar",
        "pitch": 3,
        "allowed": [
          {
            "cardId": "snatch",
            "pitch": 3
          },
          {
            "cardId": "scar-for-a-scar",
            "pitch": 3
          },
          {
            "cardId": "ravenous-rabble",
            "pitch": 3
          }
        ],
        "candidateCount": 3
      }
    ]
  },
  "4": {
    "size": 4,
    "rows": [
      {
        "label": "Class: Ranger",
        "shortLabel": "Ranger",
        "attribute": "class",
        "expected": "Ranger",
        "matchingVariants": [
          {
            "cardId": "three-of-a-kind",
            "pitch": 1
          },
          {
            "cardId": "amplifying-arrow",
            "pitch": 2
          },
          {
            "cardId": "blizzard-bolt",
            "pitch": 1
          },
          {
            "cardId": "blizzard-bolt",
            "pitch": 2
          },
          {
            "cardId": "blizzard-bolt",
            "pitch": 3
          },
          {
            "cardId": "bolt-n-shot",
            "pitch": 1
          },
          {
            "cardId": "bolt-n-shot",
            "pitch": 2
          },
          {
            "cardId": "bolt-n-shot",
            "pitch": 3
          },
          {
            "cardId": "remorseless",
            "pitch": 1
          }
        ]
      },
      {
        "label": "Class: Warrior",
        "shortLabel": "Warrior",
        "attribute": "class",
        "expected": "Warrior",
        "matchingVariants": [
          {
            "cardId": "biting-blade",
            "pitch": 1
          },
          {
            "cardId": "biting-blade",
            "pitch": 2
          },
          {
            "cardId": "biting-blade",
            "pitch": 3
          },
          {
            "cardId": "blade-runner",
            "pitch": 1
          },
          {
            "cardId": "blade-runner",
            "pitch": 2
          },
          {
            "cardId": "blade-runner",
            "pitch": 3
          },
          {
            "cardId": "blessing-of-steel",
            "pitch": 1
          },
          {
            "cardId": "blessing-of-steel",
            "pitch": 2
          },
          {
            "cardId": "blessing-of-steel",
            "pitch": 3
          },
          {
            "cardId": "bolt-of-courage",
            "pitch": 1
          },
          {
            "cardId": "bolt-of-courage",
            "pitch": 2
          },
          {
            "cardId": "bolt-of-courage",
            "pitch": 3
          },
          {
            "cardId": "battlefield-blitz",
            "pitch": 1
          },
          {
            "cardId": "battlefield-blitz",
            "pitch": 2
          },
          {
            "cardId": "battlefield-blitz",
            "pitch": 3
          },
          {
            "cardId": "steelblade-supremacy",
            "pitch": 1
          }
        ]
      },
      {
        "label": "Class: Ninja",
        "shortLabel": "Ninja",
        "attribute": "class",
        "expected": "Ninja",
        "matchingVariants": [
          {
            "cardId": "ancestral-empowerment",
            "pitch": 1
          },
          {
            "cardId": "blackout-kick",
            "pitch": 1
          },
          {
            "cardId": "blackout-kick",
            "pitch": 2
          },
          {
            "cardId": "blackout-kick",
            "pitch": 3
          },
          {
            "cardId": "whelming-gustwave",
            "pitch": 1
          },
          {
            "cardId": "whelming-gustwave",
            "pitch": 2
          },
          {
            "cardId": "whelming-gustwave",
            "pitch": 3
          },
          {
            "cardId": "flic-flak",
            "pitch": 1
          },
          {
            "cardId": "flic-flak",
            "pitch": 2
          },
          {
            "cardId": "flic-flak",
            "pitch": 3
          },
          {
            "cardId": "fluster-fist",
            "pitch": 1
          },
          {
            "cardId": "fluster-fist",
            "pitch": 2
          },
          {
            "cardId": "fluster-fist",
            "pitch": 3
          }
        ]
      },
      {
        "label": "Generic card",
        "shortLabel": "Generic",
        "attribute": "class",
        "expected": "Generic",
        "matchingVariants": [
          {
            "cardId": "snatch",
            "pitch": 1
          },
          {
            "cardId": "snatch",
            "pitch": 2
          },
          {
            "cardId": "snatch",
            "pitch": 3
          },
          {
            "cardId": "art-of-war",
            "pitch": 2
          },
          {
            "cardId": "scar-for-a-scar",
            "pitch": 1
          },
          {
            "cardId": "scar-for-a-scar",
            "pitch": 2
          },
          {
            "cardId": "scar-for-a-scar",
            "pitch": 3
          },
          {
            "cardId": "ravenous-rabble",
            "pitch": 1
          },
          {
            "cardId": "ravenous-rabble",
            "pitch": 2
          },
          {
            "cardId": "ravenous-rabble",
            "pitch": 3
          },
          {
            "cardId": "command-and-conquer",
            "pitch": 1
          },
          {
            "cardId": "fyendal-s-spring-tunic",
            "pitch": null
          },
          {
            "cardId": "enlightened-strike",
            "pitch": 1
          }
        ]
      }
    ],
    "columns": [
      {
        "label": "Pitch 1 · red",
        "shortLabel": "Pitch 1",
        "attribute": "pitch",
        "expected": "1",
        "matchingVariants": [
          {
            "cardId": "three-of-a-kind",
            "pitch": 1
          },
          {
            "cardId": "blizzard-bolt",
            "pitch": 1
          },
          {
            "cardId": "bolt-n-shot",
            "pitch": 1
          },
          {
            "cardId": "remorseless",
            "pitch": 1
          },
          {
            "cardId": "biting-blade",
            "pitch": 1
          },
          {
            "cardId": "blade-runner",
            "pitch": 1
          },
          {
            "cardId": "blessing-of-steel",
            "pitch": 1
          },
          {
            "cardId": "bolt-of-courage",
            "pitch": 1
          },
          {
            "cardId": "battlefield-blitz",
            "pitch": 1
          },
          {
            "cardId": "crippling-crush",
            "pitch": 1
          },
          {
            "cardId": "buckling-blow",
            "pitch": 1
          },
          {
            "cardId": "cartilage-crush",
            "pitch": 1
          },
          {
            "cardId": "distant-rumbling",
            "pitch": 1
          },
          {
            "cardId": "blessing-of-deliverance",
            "pitch": 1
          },
          {
            "cardId": "ancestral-empowerment",
            "pitch": 1
          },
          {
            "cardId": "blackout-kick",
            "pitch": 1
          },
          {
            "cardId": "whelming-gustwave",
            "pitch": 1
          },
          {
            "cardId": "flic-flak",
            "pitch": 1
          },
          {
            "cardId": "fluster-fist",
            "pitch": 1
          },
          {
            "cardId": "snatch",
            "pitch": 1
          },
          {
            "cardId": "scar-for-a-scar",
            "pitch": 1
          },
          {
            "cardId": "ravenous-rabble",
            "pitch": 1
          },
          {
            "cardId": "command-and-conquer",
            "pitch": 1
          },
          {
            "cardId": "enlightened-strike",
            "pitch": 1
          },
          {
            "cardId": "steelblade-supremacy",
            "pitch": 1
          }
        ]
      },
      {
        "label": "Pitch 2 · yellow",
        "shortLabel": "Pitch 2",
        "attribute": "pitch",
        "expected": "2",
        "matchingVariants": [
          {
            "cardId": "amplifying-arrow",
            "pitch": 2
          },
          {
            "cardId": "blizzard-bolt",
            "pitch": 2
          },
          {
            "cardId": "bolt-n-shot",
            "pitch": 2
          },
          {
            "cardId": "biting-blade",
            "pitch": 2
          },
          {
            "cardId": "blade-runner",
            "pitch": 2
          },
          {
            "cardId": "blessing-of-steel",
            "pitch": 2
          },
          {
            "cardId": "bolt-of-courage",
            "pitch": 2
          },
          {
            "cardId": "battlefield-blitz",
            "pitch": 2
          },
          {
            "cardId": "buckling-blow",
            "pitch": 2
          },
          {
            "cardId": "cartilage-crush",
            "pitch": 2
          },
          {
            "cardId": "distant-rumbling",
            "pitch": 2
          },
          {
            "cardId": "blessing-of-deliverance",
            "pitch": 2
          },
          {
            "cardId": "blackout-kick",
            "pitch": 2
          },
          {
            "cardId": "whelming-gustwave",
            "pitch": 2
          },
          {
            "cardId": "flic-flak",
            "pitch": 2
          },
          {
            "cardId": "fluster-fist",
            "pitch": 2
          },
          {
            "cardId": "snatch",
            "pitch": 2
          },
          {
            "cardId": "art-of-war",
            "pitch": 2
          },
          {
            "cardId": "scar-for-a-scar",
            "pitch": 2
          },
          {
            "cardId": "ravenous-rabble",
            "pitch": 2
          }
        ]
      },
      {
        "label": "Pitch 3 · blue",
        "shortLabel": "Pitch 3",
        "attribute": "pitch",
        "expected": "3",
        "matchingVariants": [
          {
            "cardId": "blizzard-bolt",
            "pitch": 3
          },
          {
            "cardId": "bolt-n-shot",
            "pitch": 3
          },
          {
            "cardId": "biting-blade",
            "pitch": 3
          },
          {
            "cardId": "blade-runner",
            "pitch": 3
          },
          {
            "cardId": "blessing-of-steel",
            "pitch": 3
          },
          {
            "cardId": "bolt-of-courage",
            "pitch": 3
          },
          {
            "cardId": "battlefield-blitz",
            "pitch": 3
          },
          {
            "cardId": "buckling-blow",
            "pitch": 3
          },
          {
            "cardId": "cartilage-crush",
            "pitch": 3
          },
          {
            "cardId": "distant-rumbling",
            "pitch": 3
          },
          {
            "cardId": "blessing-of-deliverance",
            "pitch": 3
          },
          {
            "cardId": "blackout-kick",
            "pitch": 3
          },
          {
            "cardId": "whelming-gustwave",
            "pitch": 3
          },
          {
            "cardId": "flic-flak",
            "pitch": 3
          },
          {
            "cardId": "fluster-fist",
            "pitch": 3
          },
          {
            "cardId": "snatch",
            "pitch": 3
          },
          {
            "cardId": "scar-for-a-scar",
            "pitch": 3
          },
          {
            "cardId": "ravenous-rabble",
            "pitch": 3
          }
        ]
      },
      {
        "label": "Resource cost equals 0",
        "shortLabel": "Cost 0",
        "attribute": "cost",
        "expected": "0",
        "matchingVariants": [
          {
            "cardId": "amplifying-arrow",
            "pitch": 2
          },
          {
            "cardId": "bolt-n-shot",
            "pitch": 1
          },
          {
            "cardId": "bolt-n-shot",
            "pitch": 2
          },
          {
            "cardId": "bolt-n-shot",
            "pitch": 3
          },
          {
            "cardId": "bolt-of-courage",
            "pitch": 1
          },
          {
            "cardId": "bolt-of-courage",
            "pitch": 2
          },
          {
            "cardId": "bolt-of-courage",
            "pitch": 3
          },
          {
            "cardId": "distant-rumbling",
            "pitch": 1
          },
          {
            "cardId": "distant-rumbling",
            "pitch": 2
          },
          {
            "cardId": "distant-rumbling",
            "pitch": 3
          },
          {
            "cardId": "ancestral-empowerment",
            "pitch": 1
          },
          {
            "cardId": "whelming-gustwave",
            "pitch": 1
          },
          {
            "cardId": "whelming-gustwave",
            "pitch": 2
          },
          {
            "cardId": "whelming-gustwave",
            "pitch": 3
          },
          {
            "cardId": "flic-flak",
            "pitch": 1
          },
          {
            "cardId": "flic-flak",
            "pitch": 2
          },
          {
            "cardId": "flic-flak",
            "pitch": 3
          },
          {
            "cardId": "fluster-fist",
            "pitch": 1
          },
          {
            "cardId": "fluster-fist",
            "pitch": 2
          },
          {
            "cardId": "fluster-fist",
            "pitch": 3
          },
          {
            "cardId": "snatch",
            "pitch": 1
          },
          {
            "cardId": "snatch",
            "pitch": 2
          },
          {
            "cardId": "snatch",
            "pitch": 3
          },
          {
            "cardId": "scar-for-a-scar",
            "pitch": 1
          },
          {
            "cardId": "scar-for-a-scar",
            "pitch": 2
          },
          {
            "cardId": "scar-for-a-scar",
            "pitch": 3
          },
          {
            "cardId": "ravenous-rabble",
            "pitch": 1
          },
          {
            "cardId": "ravenous-rabble",
            "pitch": 2
          },
          {
            "cardId": "ravenous-rabble",
            "pitch": 3
          },
          {
            "cardId": "enlightened-strike",
            "pitch": 1
          }
        ]
      }
    ],
    "cells": [
      {
        "row": 0,
        "column": 0,
        "cardId": "three-of-a-kind",
        "pitch": 1,
        "allowed": [
          {
            "cardId": "three-of-a-kind",
            "pitch": 1
          },
          {
            "cardId": "blizzard-bolt",
            "pitch": 1
          },
          {
            "cardId": "bolt-n-shot",
            "pitch": 1
          },
          {
            "cardId": "remorseless",
            "pitch": 1
          }
        ],
        "candidateCount": 4
      },
      {
        "row": 0,
        "column": 1,
        "cardId": "amplifying-arrow",
        "pitch": 2,
        "allowed": [
          {
            "cardId": "amplifying-arrow",
            "pitch": 2
          },
          {
            "cardId": "blizzard-bolt",
            "pitch": 2
          },
          {
            "cardId": "bolt-n-shot",
            "pitch": 2
          }
        ],
        "candidateCount": 3
      },
      {
        "row": 0,
        "column": 2,
        "cardId": "blizzard-bolt",
        "pitch": 3,
        "allowed": [
          {
            "cardId": "blizzard-bolt",
            "pitch": 3
          },
          {
            "cardId": "bolt-n-shot",
            "pitch": 3
          }
        ],
        "candidateCount": 2
      },
      {
        "row": 0,
        "column": 3,
        "cardId": "bolt-n-shot",
        "pitch": 1,
        "allowed": [
          {
            "cardId": "amplifying-arrow",
            "pitch": 2
          },
          {
            "cardId": "bolt-n-shot",
            "pitch": 1
          },
          {
            "cardId": "bolt-n-shot",
            "pitch": 2
          },
          {
            "cardId": "bolt-n-shot",
            "pitch": 3
          }
        ],
        "candidateCount": 2
      },
      {
        "row": 1,
        "column": 0,
        "cardId": "biting-blade",
        "pitch": 1,
        "allowed": [
          {
            "cardId": "biting-blade",
            "pitch": 1
          },
          {
            "cardId": "blade-runner",
            "pitch": 1
          },
          {
            "cardId": "blessing-of-steel",
            "pitch": 1
          },
          {
            "cardId": "bolt-of-courage",
            "pitch": 1
          },
          {
            "cardId": "battlefield-blitz",
            "pitch": 1
          },
          {
            "cardId": "steelblade-supremacy",
            "pitch": 1
          }
        ],
        "candidateCount": 6
      },
      {
        "row": 1,
        "column": 1,
        "cardId": "blade-runner",
        "pitch": 2,
        "allowed": [
          {
            "cardId": "biting-blade",
            "pitch": 2
          },
          {
            "cardId": "blade-runner",
            "pitch": 2
          },
          {
            "cardId": "blessing-of-steel",
            "pitch": 2
          },
          {
            "cardId": "bolt-of-courage",
            "pitch": 2
          },
          {
            "cardId": "battlefield-blitz",
            "pitch": 2
          }
        ],
        "candidateCount": 5
      },
      {
        "row": 1,
        "column": 2,
        "cardId": "blessing-of-steel",
        "pitch": 3,
        "allowed": [
          {
            "cardId": "biting-blade",
            "pitch": 3
          },
          {
            "cardId": "blade-runner",
            "pitch": 3
          },
          {
            "cardId": "blessing-of-steel",
            "pitch": 3
          },
          {
            "cardId": "bolt-of-courage",
            "pitch": 3
          },
          {
            "cardId": "battlefield-blitz",
            "pitch": 3
          }
        ],
        "candidateCount": 5
      },
      {
        "row": 1,
        "column": 3,
        "cardId": "bolt-of-courage",
        "pitch": 1,
        "allowed": [
          {
            "cardId": "bolt-of-courage",
            "pitch": 1
          },
          {
            "cardId": "bolt-of-courage",
            "pitch": 2
          },
          {
            "cardId": "bolt-of-courage",
            "pitch": 3
          }
        ],
        "candidateCount": 1
      },
      {
        "row": 2,
        "column": 0,
        "cardId": "ancestral-empowerment",
        "pitch": 1,
        "allowed": [
          {
            "cardId": "ancestral-empowerment",
            "pitch": 1
          },
          {
            "cardId": "blackout-kick",
            "pitch": 1
          },
          {
            "cardId": "whelming-gustwave",
            "pitch": 1
          },
          {
            "cardId": "flic-flak",
            "pitch": 1
          },
          {
            "cardId": "fluster-fist",
            "pitch": 1
          }
        ],
        "candidateCount": 5
      },
      {
        "row": 2,
        "column": 1,
        "cardId": "blackout-kick",
        "pitch": 2,
        "allowed": [
          {
            "cardId": "blackout-kick",
            "pitch": 2
          },
          {
            "cardId": "whelming-gustwave",
            "pitch": 2
          },
          {
            "cardId": "flic-flak",
            "pitch": 2
          },
          {
            "cardId": "fluster-fist",
            "pitch": 2
          }
        ],
        "candidateCount": 4
      },
      {
        "row": 2,
        "column": 2,
        "cardId": "whelming-gustwave",
        "pitch": 3,
        "allowed": [
          {
            "cardId": "blackout-kick",
            "pitch": 3
          },
          {
            "cardId": "whelming-gustwave",
            "pitch": 3
          },
          {
            "cardId": "flic-flak",
            "pitch": 3
          },
          {
            "cardId": "fluster-fist",
            "pitch": 3
          }
        ],
        "candidateCount": 4
      },
      {
        "row": 2,
        "column": 3,
        "cardId": "flic-flak",
        "pitch": 1,
        "allowed": [
          {
            "cardId": "ancestral-empowerment",
            "pitch": 1
          },
          {
            "cardId": "whelming-gustwave",
            "pitch": 1
          },
          {
            "cardId": "whelming-gustwave",
            "pitch": 2
          },
          {
            "cardId": "whelming-gustwave",
            "pitch": 3
          },
          {
            "cardId": "flic-flak",
            "pitch": 1
          },
          {
            "cardId": "flic-flak",
            "pitch": 2
          },
          {
            "cardId": "flic-flak",
            "pitch": 3
          },
          {
            "cardId": "fluster-fist",
            "pitch": 1
          },
          {
            "cardId": "fluster-fist",
            "pitch": 2
          },
          {
            "cardId": "fluster-fist",
            "pitch": 3
          }
        ],
        "candidateCount": 4
      },
      {
        "row": 3,
        "column": 0,
        "cardId": "snatch",
        "pitch": 1,
        "allowed": [
          {
            "cardId": "snatch",
            "pitch": 1
          },
          {
            "cardId": "scar-for-a-scar",
            "pitch": 1
          },
          {
            "cardId": "ravenous-rabble",
            "pitch": 1
          },
          {
            "cardId": "command-and-conquer",
            "pitch": 1
          },
          {
            "cardId": "enlightened-strike",
            "pitch": 1
          }
        ],
        "candidateCount": 5
      },
      {
        "row": 3,
        "column": 1,
        "cardId": "art-of-war",
        "pitch": 2,
        "allowed": [
          {
            "cardId": "snatch",
            "pitch": 2
          },
          {
            "cardId": "art-of-war",
            "pitch": 2
          },
          {
            "cardId": "scar-for-a-scar",
            "pitch": 2
          },
          {
            "cardId": "ravenous-rabble",
            "pitch": 2
          }
        ],
        "candidateCount": 4
      },
      {
        "row": 3,
        "column": 2,
        "cardId": "scar-for-a-scar",
        "pitch": 3,
        "allowed": [
          {
            "cardId": "snatch",
            "pitch": 3
          },
          {
            "cardId": "scar-for-a-scar",
            "pitch": 3
          },
          {
            "cardId": "ravenous-rabble",
            "pitch": 3
          }
        ],
        "candidateCount": 3
      },
      {
        "row": 3,
        "column": 3,
        "cardId": "ravenous-rabble",
        "pitch": 1,
        "allowed": [
          {
            "cardId": "snatch",
            "pitch": 1
          },
          {
            "cardId": "snatch",
            "pitch": 2
          },
          {
            "cardId": "snatch",
            "pitch": 3
          },
          {
            "cardId": "scar-for-a-scar",
            "pitch": 1
          },
          {
            "cardId": "scar-for-a-scar",
            "pitch": 2
          },
          {
            "cardId": "scar-for-a-scar",
            "pitch": 3
          },
          {
            "cardId": "ravenous-rabble",
            "pitch": 1
          },
          {
            "cardId": "ravenous-rabble",
            "pitch": 2
          },
          {
            "cardId": "ravenous-rabble",
            "pitch": 3
          },
          {
            "cardId": "enlightened-strike",
            "pitch": 1
          }
        ],
        "candidateCount": 4
      }
    ]
  },
  "5": {
    "size": 5,
    "rows": [
      {
        "label": "Class: Ranger",
        "shortLabel": "Ranger",
        "attribute": "class",
        "expected": "Ranger",
        "matchingVariants": [
          {
            "cardId": "three-of-a-kind",
            "pitch": 1
          },
          {
            "cardId": "amplifying-arrow",
            "pitch": 2
          },
          {
            "cardId": "blizzard-bolt",
            "pitch": 1
          },
          {
            "cardId": "blizzard-bolt",
            "pitch": 2
          },
          {
            "cardId": "blizzard-bolt",
            "pitch": 3
          },
          {
            "cardId": "bolt-n-shot",
            "pitch": 1
          },
          {
            "cardId": "bolt-n-shot",
            "pitch": 2
          },
          {
            "cardId": "bolt-n-shot",
            "pitch": 3
          },
          {
            "cardId": "remorseless",
            "pitch": 1
          }
        ]
      },
      {
        "label": "Class: Warrior",
        "shortLabel": "Warrior",
        "attribute": "class",
        "expected": "Warrior",
        "matchingVariants": [
          {
            "cardId": "biting-blade",
            "pitch": 1
          },
          {
            "cardId": "biting-blade",
            "pitch": 2
          },
          {
            "cardId": "biting-blade",
            "pitch": 3
          },
          {
            "cardId": "blade-runner",
            "pitch": 1
          },
          {
            "cardId": "blade-runner",
            "pitch": 2
          },
          {
            "cardId": "blade-runner",
            "pitch": 3
          },
          {
            "cardId": "blessing-of-steel",
            "pitch": 1
          },
          {
            "cardId": "blessing-of-steel",
            "pitch": 2
          },
          {
            "cardId": "blessing-of-steel",
            "pitch": 3
          },
          {
            "cardId": "bolt-of-courage",
            "pitch": 1
          },
          {
            "cardId": "bolt-of-courage",
            "pitch": 2
          },
          {
            "cardId": "bolt-of-courage",
            "pitch": 3
          },
          {
            "cardId": "battlefield-blitz",
            "pitch": 1
          },
          {
            "cardId": "battlefield-blitz",
            "pitch": 2
          },
          {
            "cardId": "battlefield-blitz",
            "pitch": 3
          },
          {
            "cardId": "steelblade-supremacy",
            "pitch": 1
          }
        ]
      },
      {
        "label": "Class: Guardian",
        "shortLabel": "Guardian",
        "attribute": "class",
        "expected": "Guardian",
        "matchingVariants": [
          {
            "cardId": "crippling-crush",
            "pitch": 1
          },
          {
            "cardId": "buckling-blow",
            "pitch": 1
          },
          {
            "cardId": "buckling-blow",
            "pitch": 2
          },
          {
            "cardId": "buckling-blow",
            "pitch": 3
          },
          {
            "cardId": "cartilage-crush",
            "pitch": 1
          },
          {
            "cardId": "cartilage-crush",
            "pitch": 2
          },
          {
            "cardId": "cartilage-crush",
            "pitch": 3
          },
          {
            "cardId": "distant-rumbling",
            "pitch": 1
          },
          {
            "cardId": "distant-rumbling",
            "pitch": 2
          },
          {
            "cardId": "distant-rumbling",
            "pitch": 3
          },
          {
            "cardId": "blessing-of-deliverance",
            "pitch": 1
          },
          {
            "cardId": "blessing-of-deliverance",
            "pitch": 2
          },
          {
            "cardId": "blessing-of-deliverance",
            "pitch": 3
          }
        ]
      },
      {
        "label": "Class: Ninja",
        "shortLabel": "Ninja",
        "attribute": "class",
        "expected": "Ninja",
        "matchingVariants": [
          {
            "cardId": "ancestral-empowerment",
            "pitch": 1
          },
          {
            "cardId": "blackout-kick",
            "pitch": 1
          },
          {
            "cardId": "blackout-kick",
            "pitch": 2
          },
          {
            "cardId": "blackout-kick",
            "pitch": 3
          },
          {
            "cardId": "whelming-gustwave",
            "pitch": 1
          },
          {
            "cardId": "whelming-gustwave",
            "pitch": 2
          },
          {
            "cardId": "whelming-gustwave",
            "pitch": 3
          },
          {
            "cardId": "flic-flak",
            "pitch": 1
          },
          {
            "cardId": "flic-flak",
            "pitch": 2
          },
          {
            "cardId": "flic-flak",
            "pitch": 3
          },
          {
            "cardId": "fluster-fist",
            "pitch": 1
          },
          {
            "cardId": "fluster-fist",
            "pitch": 2
          },
          {
            "cardId": "fluster-fist",
            "pitch": 3
          }
        ]
      },
      {
        "label": "Generic card",
        "shortLabel": "Generic",
        "attribute": "class",
        "expected": "Generic",
        "matchingVariants": [
          {
            "cardId": "snatch",
            "pitch": 1
          },
          {
            "cardId": "snatch",
            "pitch": 2
          },
          {
            "cardId": "snatch",
            "pitch": 3
          },
          {
            "cardId": "art-of-war",
            "pitch": 2
          },
          {
            "cardId": "scar-for-a-scar",
            "pitch": 1
          },
          {
            "cardId": "scar-for-a-scar",
            "pitch": 2
          },
          {
            "cardId": "scar-for-a-scar",
            "pitch": 3
          },
          {
            "cardId": "ravenous-rabble",
            "pitch": 1
          },
          {
            "cardId": "ravenous-rabble",
            "pitch": 2
          },
          {
            "cardId": "ravenous-rabble",
            "pitch": 3
          },
          {
            "cardId": "command-and-conquer",
            "pitch": 1
          },
          {
            "cardId": "fyendal-s-spring-tunic",
            "pitch": null
          },
          {
            "cardId": "enlightened-strike",
            "pitch": 1
          }
        ]
      }
    ],
    "columns": [
      {
        "label": "Pitch 1 · red",
        "shortLabel": "Pitch 1",
        "attribute": "pitch",
        "expected": "1",
        "matchingVariants": [
          {
            "cardId": "three-of-a-kind",
            "pitch": 1
          },
          {
            "cardId": "blizzard-bolt",
            "pitch": 1
          },
          {
            "cardId": "bolt-n-shot",
            "pitch": 1
          },
          {
            "cardId": "remorseless",
            "pitch": 1
          },
          {
            "cardId": "biting-blade",
            "pitch": 1
          },
          {
            "cardId": "blade-runner",
            "pitch": 1
          },
          {
            "cardId": "blessing-of-steel",
            "pitch": 1
          },
          {
            "cardId": "bolt-of-courage",
            "pitch": 1
          },
          {
            "cardId": "battlefield-blitz",
            "pitch": 1
          },
          {
            "cardId": "crippling-crush",
            "pitch": 1
          },
          {
            "cardId": "buckling-blow",
            "pitch": 1
          },
          {
            "cardId": "cartilage-crush",
            "pitch": 1
          },
          {
            "cardId": "distant-rumbling",
            "pitch": 1
          },
          {
            "cardId": "blessing-of-deliverance",
            "pitch": 1
          },
          {
            "cardId": "ancestral-empowerment",
            "pitch": 1
          },
          {
            "cardId": "blackout-kick",
            "pitch": 1
          },
          {
            "cardId": "whelming-gustwave",
            "pitch": 1
          },
          {
            "cardId": "flic-flak",
            "pitch": 1
          },
          {
            "cardId": "fluster-fist",
            "pitch": 1
          },
          {
            "cardId": "snatch",
            "pitch": 1
          },
          {
            "cardId": "scar-for-a-scar",
            "pitch": 1
          },
          {
            "cardId": "ravenous-rabble",
            "pitch": 1
          },
          {
            "cardId": "command-and-conquer",
            "pitch": 1
          },
          {
            "cardId": "enlightened-strike",
            "pitch": 1
          },
          {
            "cardId": "steelblade-supremacy",
            "pitch": 1
          }
        ]
      },
      {
        "label": "Pitch 2 · yellow",
        "shortLabel": "Pitch 2",
        "attribute": "pitch",
        "expected": "2",
        "matchingVariants": [
          {
            "cardId": "amplifying-arrow",
            "pitch": 2
          },
          {
            "cardId": "blizzard-bolt",
            "pitch": 2
          },
          {
            "cardId": "bolt-n-shot",
            "pitch": 2
          },
          {
            "cardId": "biting-blade",
            "pitch": 2
          },
          {
            "cardId": "blade-runner",
            "pitch": 2
          },
          {
            "cardId": "blessing-of-steel",
            "pitch": 2
          },
          {
            "cardId": "bolt-of-courage",
            "pitch": 2
          },
          {
            "cardId": "battlefield-blitz",
            "pitch": 2
          },
          {
            "cardId": "buckling-blow",
            "pitch": 2
          },
          {
            "cardId": "cartilage-crush",
            "pitch": 2
          },
          {
            "cardId": "distant-rumbling",
            "pitch": 2
          },
          {
            "cardId": "blessing-of-deliverance",
            "pitch": 2
          },
          {
            "cardId": "blackout-kick",
            "pitch": 2
          },
          {
            "cardId": "whelming-gustwave",
            "pitch": 2
          },
          {
            "cardId": "flic-flak",
            "pitch": 2
          },
          {
            "cardId": "fluster-fist",
            "pitch": 2
          },
          {
            "cardId": "snatch",
            "pitch": 2
          },
          {
            "cardId": "art-of-war",
            "pitch": 2
          },
          {
            "cardId": "scar-for-a-scar",
            "pitch": 2
          },
          {
            "cardId": "ravenous-rabble",
            "pitch": 2
          }
        ]
      },
      {
        "label": "Pitch 3 · blue",
        "shortLabel": "Pitch 3",
        "attribute": "pitch",
        "expected": "3",
        "matchingVariants": [
          {
            "cardId": "blizzard-bolt",
            "pitch": 3
          },
          {
            "cardId": "bolt-n-shot",
            "pitch": 3
          },
          {
            "cardId": "biting-blade",
            "pitch": 3
          },
          {
            "cardId": "blade-runner",
            "pitch": 3
          },
          {
            "cardId": "blessing-of-steel",
            "pitch": 3
          },
          {
            "cardId": "bolt-of-courage",
            "pitch": 3
          },
          {
            "cardId": "battlefield-blitz",
            "pitch": 3
          },
          {
            "cardId": "buckling-blow",
            "pitch": 3
          },
          {
            "cardId": "cartilage-crush",
            "pitch": 3
          },
          {
            "cardId": "distant-rumbling",
            "pitch": 3
          },
          {
            "cardId": "blessing-of-deliverance",
            "pitch": 3
          },
          {
            "cardId": "blackout-kick",
            "pitch": 3
          },
          {
            "cardId": "whelming-gustwave",
            "pitch": 3
          },
          {
            "cardId": "flic-flak",
            "pitch": 3
          },
          {
            "cardId": "fluster-fist",
            "pitch": 3
          },
          {
            "cardId": "snatch",
            "pitch": 3
          },
          {
            "cardId": "scar-for-a-scar",
            "pitch": 3
          },
          {
            "cardId": "ravenous-rabble",
            "pitch": 3
          }
        ]
      },
      {
        "label": "Resource cost equals 0",
        "shortLabel": "Cost 0",
        "attribute": "cost",
        "expected": "0",
        "matchingVariants": [
          {
            "cardId": "amplifying-arrow",
            "pitch": 2
          },
          {
            "cardId": "bolt-n-shot",
            "pitch": 1
          },
          {
            "cardId": "bolt-n-shot",
            "pitch": 2
          },
          {
            "cardId": "bolt-n-shot",
            "pitch": 3
          },
          {
            "cardId": "bolt-of-courage",
            "pitch": 1
          },
          {
            "cardId": "bolt-of-courage",
            "pitch": 2
          },
          {
            "cardId": "bolt-of-courage",
            "pitch": 3
          },
          {
            "cardId": "distant-rumbling",
            "pitch": 1
          },
          {
            "cardId": "distant-rumbling",
            "pitch": 2
          },
          {
            "cardId": "distant-rumbling",
            "pitch": 3
          },
          {
            "cardId": "ancestral-empowerment",
            "pitch": 1
          },
          {
            "cardId": "whelming-gustwave",
            "pitch": 1
          },
          {
            "cardId": "whelming-gustwave",
            "pitch": 2
          },
          {
            "cardId": "whelming-gustwave",
            "pitch": 3
          },
          {
            "cardId": "flic-flak",
            "pitch": 1
          },
          {
            "cardId": "flic-flak",
            "pitch": 2
          },
          {
            "cardId": "flic-flak",
            "pitch": 3
          },
          {
            "cardId": "fluster-fist",
            "pitch": 1
          },
          {
            "cardId": "fluster-fist",
            "pitch": 2
          },
          {
            "cardId": "fluster-fist",
            "pitch": 3
          },
          {
            "cardId": "snatch",
            "pitch": 1
          },
          {
            "cardId": "snatch",
            "pitch": 2
          },
          {
            "cardId": "snatch",
            "pitch": 3
          },
          {
            "cardId": "scar-for-a-scar",
            "pitch": 1
          },
          {
            "cardId": "scar-for-a-scar",
            "pitch": 2
          },
          {
            "cardId": "scar-for-a-scar",
            "pitch": 3
          },
          {
            "cardId": "ravenous-rabble",
            "pitch": 1
          },
          {
            "cardId": "ravenous-rabble",
            "pitch": 2
          },
          {
            "cardId": "ravenous-rabble",
            "pitch": 3
          },
          {
            "cardId": "enlightened-strike",
            "pitch": 1
          }
        ]
      },
      {
        "label": "Defense equals 3",
        "shortLabel": "Defense 3",
        "attribute": "defense",
        "expected": "3",
        "matchingVariants": [
          {
            "cardId": "amplifying-arrow",
            "pitch": 2
          },
          {
            "cardId": "blizzard-bolt",
            "pitch": 1
          },
          {
            "cardId": "blizzard-bolt",
            "pitch": 2
          },
          {
            "cardId": "blizzard-bolt",
            "pitch": 3
          },
          {
            "cardId": "bolt-n-shot",
            "pitch": 1
          },
          {
            "cardId": "bolt-n-shot",
            "pitch": 2
          },
          {
            "cardId": "bolt-n-shot",
            "pitch": 3
          },
          {
            "cardId": "remorseless",
            "pitch": 1
          },
          {
            "cardId": "biting-blade",
            "pitch": 1
          },
          {
            "cardId": "biting-blade",
            "pitch": 2
          },
          {
            "cardId": "biting-blade",
            "pitch": 3
          },
          {
            "cardId": "blade-runner",
            "pitch": 1
          },
          {
            "cardId": "blade-runner",
            "pitch": 2
          },
          {
            "cardId": "blade-runner",
            "pitch": 3
          },
          {
            "cardId": "blessing-of-steel",
            "pitch": 1
          },
          {
            "cardId": "blessing-of-steel",
            "pitch": 2
          },
          {
            "cardId": "blessing-of-steel",
            "pitch": 3
          },
          {
            "cardId": "bolt-of-courage",
            "pitch": 1
          },
          {
            "cardId": "bolt-of-courage",
            "pitch": 2
          },
          {
            "cardId": "bolt-of-courage",
            "pitch": 3
          },
          {
            "cardId": "battlefield-blitz",
            "pitch": 1
          },
          {
            "cardId": "battlefield-blitz",
            "pitch": 2
          },
          {
            "cardId": "battlefield-blitz",
            "pitch": 3
          },
          {
            "cardId": "crippling-crush",
            "pitch": 1
          },
          {
            "cardId": "buckling-blow",
            "pitch": 1
          },
          {
            "cardId": "buckling-blow",
            "pitch": 2
          },
          {
            "cardId": "buckling-blow",
            "pitch": 3
          },
          {
            "cardId": "cartilage-crush",
            "pitch": 1
          },
          {
            "cardId": "cartilage-crush",
            "pitch": 2
          },
          {
            "cardId": "cartilage-crush",
            "pitch": 3
          },
          {
            "cardId": "distant-rumbling",
            "pitch": 1
          },
          {
            "cardId": "distant-rumbling",
            "pitch": 2
          },
          {
            "cardId": "distant-rumbling",
            "pitch": 3
          },
          {
            "cardId": "blessing-of-deliverance",
            "pitch": 1
          },
          {
            "cardId": "blessing-of-deliverance",
            "pitch": 2
          },
          {
            "cardId": "blessing-of-deliverance",
            "pitch": 3
          },
          {
            "cardId": "ancestral-empowerment",
            "pitch": 1
          },
          {
            "cardId": "blackout-kick",
            "pitch": 1
          },
          {
            "cardId": "blackout-kick",
            "pitch": 2
          },
          {
            "cardId": "blackout-kick",
            "pitch": 3
          },
          {
            "cardId": "whelming-gustwave",
            "pitch": 1
          },
          {
            "cardId": "whelming-gustwave",
            "pitch": 2
          },
          {
            "cardId": "whelming-gustwave",
            "pitch": 3
          },
          {
            "cardId": "flic-flak",
            "pitch": 2
          },
          {
            "cardId": "fluster-fist",
            "pitch": 1
          },
          {
            "cardId": "fluster-fist",
            "pitch": 2
          },
          {
            "cardId": "fluster-fist",
            "pitch": 3
          },
          {
            "cardId": "command-and-conquer",
            "pitch": 1
          },
          {
            "cardId": "enlightened-strike",
            "pitch": 1
          },
          {
            "cardId": "steelblade-supremacy",
            "pitch": 1
          }
        ]
      }
    ],
    "cells": [
      {
        "row": 0,
        "column": 0,
        "cardId": "three-of-a-kind",
        "pitch": 1,
        "allowed": [
          {
            "cardId": "three-of-a-kind",
            "pitch": 1
          },
          {
            "cardId": "blizzard-bolt",
            "pitch": 1
          },
          {
            "cardId": "bolt-n-shot",
            "pitch": 1
          },
          {
            "cardId": "remorseless",
            "pitch": 1
          }
        ],
        "candidateCount": 4
      },
      {
        "row": 0,
        "column": 1,
        "cardId": "amplifying-arrow",
        "pitch": 2,
        "allowed": [
          {
            "cardId": "amplifying-arrow",
            "pitch": 2
          },
          {
            "cardId": "blizzard-bolt",
            "pitch": 2
          },
          {
            "cardId": "bolt-n-shot",
            "pitch": 2
          }
        ],
        "candidateCount": 3
      },
      {
        "row": 0,
        "column": 2,
        "cardId": "blizzard-bolt",
        "pitch": 3,
        "allowed": [
          {
            "cardId": "blizzard-bolt",
            "pitch": 3
          },
          {
            "cardId": "bolt-n-shot",
            "pitch": 3
          }
        ],
        "candidateCount": 2
      },
      {
        "row": 0,
        "column": 3,
        "cardId": "bolt-n-shot",
        "pitch": 1,
        "allowed": [
          {
            "cardId": "amplifying-arrow",
            "pitch": 2
          },
          {
            "cardId": "bolt-n-shot",
            "pitch": 1
          },
          {
            "cardId": "bolt-n-shot",
            "pitch": 2
          },
          {
            "cardId": "bolt-n-shot",
            "pitch": 3
          }
        ],
        "candidateCount": 2
      },
      {
        "row": 0,
        "column": 4,
        "cardId": "remorseless",
        "pitch": 1,
        "allowed": [
          {
            "cardId": "amplifying-arrow",
            "pitch": 2
          },
          {
            "cardId": "blizzard-bolt",
            "pitch": 1
          },
          {
            "cardId": "blizzard-bolt",
            "pitch": 2
          },
          {
            "cardId": "blizzard-bolt",
            "pitch": 3
          },
          {
            "cardId": "bolt-n-shot",
            "pitch": 1
          },
          {
            "cardId": "bolt-n-shot",
            "pitch": 2
          },
          {
            "cardId": "bolt-n-shot",
            "pitch": 3
          },
          {
            "cardId": "remorseless",
            "pitch": 1
          }
        ],
        "candidateCount": 4
      },
      {
        "row": 1,
        "column": 0,
        "cardId": "biting-blade",
        "pitch": 1,
        "allowed": [
          {
            "cardId": "biting-blade",
            "pitch": 1
          },
          {
            "cardId": "blade-runner",
            "pitch": 1
          },
          {
            "cardId": "blessing-of-steel",
            "pitch": 1
          },
          {
            "cardId": "bolt-of-courage",
            "pitch": 1
          },
          {
            "cardId": "battlefield-blitz",
            "pitch": 1
          },
          {
            "cardId": "steelblade-supremacy",
            "pitch": 1
          }
        ],
        "candidateCount": 6
      },
      {
        "row": 1,
        "column": 1,
        "cardId": "blade-runner",
        "pitch": 2,
        "allowed": [
          {
            "cardId": "biting-blade",
            "pitch": 2
          },
          {
            "cardId": "blade-runner",
            "pitch": 2
          },
          {
            "cardId": "blessing-of-steel",
            "pitch": 2
          },
          {
            "cardId": "bolt-of-courage",
            "pitch": 2
          },
          {
            "cardId": "battlefield-blitz",
            "pitch": 2
          }
        ],
        "candidateCount": 5
      },
      {
        "row": 1,
        "column": 2,
        "cardId": "blessing-of-steel",
        "pitch": 3,
        "allowed": [
          {
            "cardId": "biting-blade",
            "pitch": 3
          },
          {
            "cardId": "blade-runner",
            "pitch": 3
          },
          {
            "cardId": "blessing-of-steel",
            "pitch": 3
          },
          {
            "cardId": "bolt-of-courage",
            "pitch": 3
          },
          {
            "cardId": "battlefield-blitz",
            "pitch": 3
          }
        ],
        "candidateCount": 5
      },
      {
        "row": 1,
        "column": 3,
        "cardId": "bolt-of-courage",
        "pitch": 1,
        "allowed": [
          {
            "cardId": "bolt-of-courage",
            "pitch": 1
          },
          {
            "cardId": "bolt-of-courage",
            "pitch": 2
          },
          {
            "cardId": "bolt-of-courage",
            "pitch": 3
          }
        ],
        "candidateCount": 1
      },
      {
        "row": 1,
        "column": 4,
        "cardId": "battlefield-blitz",
        "pitch": 1,
        "allowed": [
          {
            "cardId": "biting-blade",
            "pitch": 1
          },
          {
            "cardId": "biting-blade",
            "pitch": 2
          },
          {
            "cardId": "biting-blade",
            "pitch": 3
          },
          {
            "cardId": "blade-runner",
            "pitch": 1
          },
          {
            "cardId": "blade-runner",
            "pitch": 2
          },
          {
            "cardId": "blade-runner",
            "pitch": 3
          },
          {
            "cardId": "blessing-of-steel",
            "pitch": 1
          },
          {
            "cardId": "blessing-of-steel",
            "pitch": 2
          },
          {
            "cardId": "blessing-of-steel",
            "pitch": 3
          },
          {
            "cardId": "bolt-of-courage",
            "pitch": 1
          },
          {
            "cardId": "bolt-of-courage",
            "pitch": 2
          },
          {
            "cardId": "bolt-of-courage",
            "pitch": 3
          },
          {
            "cardId": "battlefield-blitz",
            "pitch": 1
          },
          {
            "cardId": "battlefield-blitz",
            "pitch": 2
          },
          {
            "cardId": "battlefield-blitz",
            "pitch": 3
          },
          {
            "cardId": "steelblade-supremacy",
            "pitch": 1
          }
        ],
        "candidateCount": 6
      },
      {
        "row": 2,
        "column": 0,
        "cardId": "crippling-crush",
        "pitch": 1,
        "allowed": [
          {
            "cardId": "crippling-crush",
            "pitch": 1
          },
          {
            "cardId": "buckling-blow",
            "pitch": 1
          },
          {
            "cardId": "cartilage-crush",
            "pitch": 1
          },
          {
            "cardId": "distant-rumbling",
            "pitch": 1
          },
          {
            "cardId": "blessing-of-deliverance",
            "pitch": 1
          }
        ],
        "candidateCount": 5
      },
      {
        "row": 2,
        "column": 1,
        "cardId": "buckling-blow",
        "pitch": 2,
        "allowed": [
          {
            "cardId": "buckling-blow",
            "pitch": 2
          },
          {
            "cardId": "cartilage-crush",
            "pitch": 2
          },
          {
            "cardId": "distant-rumbling",
            "pitch": 2
          },
          {
            "cardId": "blessing-of-deliverance",
            "pitch": 2
          }
        ],
        "candidateCount": 4
      },
      {
        "row": 2,
        "column": 2,
        "cardId": "cartilage-crush",
        "pitch": 3,
        "allowed": [
          {
            "cardId": "buckling-blow",
            "pitch": 3
          },
          {
            "cardId": "cartilage-crush",
            "pitch": 3
          },
          {
            "cardId": "distant-rumbling",
            "pitch": 3
          },
          {
            "cardId": "blessing-of-deliverance",
            "pitch": 3
          }
        ],
        "candidateCount": 4
      },
      {
        "row": 2,
        "column": 3,
        "cardId": "distant-rumbling",
        "pitch": 1,
        "allowed": [
          {
            "cardId": "distant-rumbling",
            "pitch": 1
          },
          {
            "cardId": "distant-rumbling",
            "pitch": 2
          },
          {
            "cardId": "distant-rumbling",
            "pitch": 3
          }
        ],
        "candidateCount": 1
      },
      {
        "row": 2,
        "column": 4,
        "cardId": "blessing-of-deliverance",
        "pitch": 1,
        "allowed": [
          {
            "cardId": "crippling-crush",
            "pitch": 1
          },
          {
            "cardId": "buckling-blow",
            "pitch": 1
          },
          {
            "cardId": "buckling-blow",
            "pitch": 2
          },
          {
            "cardId": "buckling-blow",
            "pitch": 3
          },
          {
            "cardId": "cartilage-crush",
            "pitch": 1
          },
          {
            "cardId": "cartilage-crush",
            "pitch": 2
          },
          {
            "cardId": "cartilage-crush",
            "pitch": 3
          },
          {
            "cardId": "distant-rumbling",
            "pitch": 1
          },
          {
            "cardId": "distant-rumbling",
            "pitch": 2
          },
          {
            "cardId": "distant-rumbling",
            "pitch": 3
          },
          {
            "cardId": "blessing-of-deliverance",
            "pitch": 1
          },
          {
            "cardId": "blessing-of-deliverance",
            "pitch": 2
          },
          {
            "cardId": "blessing-of-deliverance",
            "pitch": 3
          }
        ],
        "candidateCount": 5
      },
      {
        "row": 3,
        "column": 0,
        "cardId": "ancestral-empowerment",
        "pitch": 1,
        "allowed": [
          {
            "cardId": "ancestral-empowerment",
            "pitch": 1
          },
          {
            "cardId": "blackout-kick",
            "pitch": 1
          },
          {
            "cardId": "whelming-gustwave",
            "pitch": 1
          },
          {
            "cardId": "flic-flak",
            "pitch": 1
          },
          {
            "cardId": "fluster-fist",
            "pitch": 1
          }
        ],
        "candidateCount": 5
      },
      {
        "row": 3,
        "column": 1,
        "cardId": "blackout-kick",
        "pitch": 2,
        "allowed": [
          {
            "cardId": "blackout-kick",
            "pitch": 2
          },
          {
            "cardId": "whelming-gustwave",
            "pitch": 2
          },
          {
            "cardId": "flic-flak",
            "pitch": 2
          },
          {
            "cardId": "fluster-fist",
            "pitch": 2
          }
        ],
        "candidateCount": 4
      },
      {
        "row": 3,
        "column": 2,
        "cardId": "whelming-gustwave",
        "pitch": 3,
        "allowed": [
          {
            "cardId": "blackout-kick",
            "pitch": 3
          },
          {
            "cardId": "whelming-gustwave",
            "pitch": 3
          },
          {
            "cardId": "flic-flak",
            "pitch": 3
          },
          {
            "cardId": "fluster-fist",
            "pitch": 3
          }
        ],
        "candidateCount": 4
      },
      {
        "row": 3,
        "column": 3,
        "cardId": "flic-flak",
        "pitch": 1,
        "allowed": [
          {
            "cardId": "ancestral-empowerment",
            "pitch": 1
          },
          {
            "cardId": "whelming-gustwave",
            "pitch": 1
          },
          {
            "cardId": "whelming-gustwave",
            "pitch": 2
          },
          {
            "cardId": "whelming-gustwave",
            "pitch": 3
          },
          {
            "cardId": "flic-flak",
            "pitch": 1
          },
          {
            "cardId": "flic-flak",
            "pitch": 2
          },
          {
            "cardId": "flic-flak",
            "pitch": 3
          },
          {
            "cardId": "fluster-fist",
            "pitch": 1
          },
          {
            "cardId": "fluster-fist",
            "pitch": 2
          },
          {
            "cardId": "fluster-fist",
            "pitch": 3
          }
        ],
        "candidateCount": 4
      },
      {
        "row": 3,
        "column": 4,
        "cardId": "fluster-fist",
        "pitch": 1,
        "allowed": [
          {
            "cardId": "ancestral-empowerment",
            "pitch": 1
          },
          {
            "cardId": "blackout-kick",
            "pitch": 1
          },
          {
            "cardId": "blackout-kick",
            "pitch": 2
          },
          {
            "cardId": "blackout-kick",
            "pitch": 3
          },
          {
            "cardId": "whelming-gustwave",
            "pitch": 1
          },
          {
            "cardId": "whelming-gustwave",
            "pitch": 2
          },
          {
            "cardId": "whelming-gustwave",
            "pitch": 3
          },
          {
            "cardId": "flic-flak",
            "pitch": 2
          },
          {
            "cardId": "fluster-fist",
            "pitch": 1
          },
          {
            "cardId": "fluster-fist",
            "pitch": 2
          },
          {
            "cardId": "fluster-fist",
            "pitch": 3
          }
        ],
        "candidateCount": 5
      },
      {
        "row": 4,
        "column": 0,
        "cardId": "snatch",
        "pitch": 1,
        "allowed": [
          {
            "cardId": "snatch",
            "pitch": 1
          },
          {
            "cardId": "scar-for-a-scar",
            "pitch": 1
          },
          {
            "cardId": "ravenous-rabble",
            "pitch": 1
          },
          {
            "cardId": "command-and-conquer",
            "pitch": 1
          },
          {
            "cardId": "enlightened-strike",
            "pitch": 1
          }
        ],
        "candidateCount": 5
      },
      {
        "row": 4,
        "column": 1,
        "cardId": "art-of-war",
        "pitch": 2,
        "allowed": [
          {
            "cardId": "snatch",
            "pitch": 2
          },
          {
            "cardId": "art-of-war",
            "pitch": 2
          },
          {
            "cardId": "scar-for-a-scar",
            "pitch": 2
          },
          {
            "cardId": "ravenous-rabble",
            "pitch": 2
          }
        ],
        "candidateCount": 4
      },
      {
        "row": 4,
        "column": 2,
        "cardId": "scar-for-a-scar",
        "pitch": 3,
        "allowed": [
          {
            "cardId": "snatch",
            "pitch": 3
          },
          {
            "cardId": "scar-for-a-scar",
            "pitch": 3
          },
          {
            "cardId": "ravenous-rabble",
            "pitch": 3
          }
        ],
        "candidateCount": 3
      },
      {
        "row": 4,
        "column": 3,
        "cardId": "ravenous-rabble",
        "pitch": 1,
        "allowed": [
          {
            "cardId": "snatch",
            "pitch": 1
          },
          {
            "cardId": "snatch",
            "pitch": 2
          },
          {
            "cardId": "snatch",
            "pitch": 3
          },
          {
            "cardId": "scar-for-a-scar",
            "pitch": 1
          },
          {
            "cardId": "scar-for-a-scar",
            "pitch": 2
          },
          {
            "cardId": "scar-for-a-scar",
            "pitch": 3
          },
          {
            "cardId": "ravenous-rabble",
            "pitch": 1
          },
          {
            "cardId": "ravenous-rabble",
            "pitch": 2
          },
          {
            "cardId": "ravenous-rabble",
            "pitch": 3
          },
          {
            "cardId": "enlightened-strike",
            "pitch": 1
          }
        ],
        "candidateCount": 4
      },
      {
        "row": 4,
        "column": 4,
        "cardId": "command-and-conquer",
        "pitch": 1,
        "allowed": [
          {
            "cardId": "command-and-conquer",
            "pitch": 1
          },
          {
            "cardId": "enlightened-strike",
            "pitch": 1
          }
        ],
        "candidateCount": 2
      }
    ]
  }
};

export const FAILURE_EXAMPLES = [
  {
    "id": "one-condition",
    "boardSize": 5,
    "row": 0,
    "column": 4,
    "cardId": "three-of-a-kind",
    "pitch": 1,
    "conditions": [
      {
        "label": "Class: Ranger",
        "satisfied": true,
        "expected": "Ranger",
        "actual": "Ranger"
      },
      {
        "label": "Defense equals 3",
        "satisfied": false,
        "expected": "3",
        "actual": "2"
      }
    ],
    "penalty": 200
  },
  {
    "id": "both-conditions",
    "boardSize": 3,
    "row": 0,
    "column": 0,
    "cardId": "art-of-war",
    "pitch": 2,
    "conditions": [
      {
        "label": "Class: Ranger",
        "satisfied": false,
        "expected": "Ranger",
        "actual": "Generic"
      },
      {
        "label": "Pitch 1 · red",
        "satisfied": false,
        "expected": "1",
        "actual": "2"
      }
    ],
    "penalty": 200
  },
  {
    "id": "incorrect-pitch-replacement",
    "boardSize": 3,
    "row": 0,
    "column": 0,
    "cardId": "blizzard-bolt",
    "pitch": 2,
    "conditions": [
      {
        "label": "Class: Ranger",
        "satisfied": true,
        "expected": "Ranger",
        "actual": "Ranger"
      },
      {
        "label": "Pitch 1 · red",
        "satisfied": false,
        "expected": "1",
        "actual": "2"
      }
    ],
    "penalty": 200
  }
] as const;

export const DEADLOCK_SCRIPT = { boardSize: 5, row: 0, column: 0, placement: { cardId: "remorseless", pitch: 1 }, recoveryPlacement: { cardId: "three-of-a-kind", pitch: 1 }, status: "scripted-deadlock", note: "This is a scripted global-status transition for design review; it is not a claim that these conditions are globally unsolvable against the full catalog." } as const;
