import type { ItemDefinition } from '../../../core/types'

const smithingMetals = [
  { key: 'copper', name: 'Copper', tier: 1 },
  { key: 'tin', name: 'Tin', tier: 2 },
  { key: 'iron', name: 'Iron', tier: 3 },
  { key: 'silver', name: 'Silver', tier: 4 },
  { key: 'gold', name: 'Gold', tier: 5 },
  { key: 'mithril', name: 'Mithril', tier: 6 },
  { key: 'adamant', name: 'Adamant', tier: 7 },
  { key: 'aether', name: 'Aether', tier: 8 },
  { key: 'starsilver', name: 'Starsilver', tier: 9 },
  { key: 'dragonsteel', name: 'Dragonsteel', tier: 10 },
] as const

export const miningItems: ItemDefinition[] = [
  {
    id: 'mining:item/copper-ore',
    skillId: 'mining:skill/core',
    name: 'Copper Ore',
    description: 'A common ore used by early smithing recipes.',
    category: 'resource',
  },
  {
    id: 'mining:item/tin-ore',
    skillId: 'mining:skill/core',
    name: 'Tin Ore',
    description: 'Soft ore used in entry-level alloying.',
    category: 'resource',
  },
  {
    id: 'mining:item/iron-ore',
    skillId: 'mining:skill/core',
    name: 'Iron Ore',
    description: 'A dense ore with stronger utility in upgrades.',
    category: 'resource',
  },
  {
    id: 'mining:item/coal',
    skillId: 'mining:skill/core',
    name: 'Coal',
    description: 'A carbon-rich fuel needed for tougher smelting loops.',
    category: 'resource',
  },
  {
    id: 'mining:item/silver-ore',
    skillId: 'mining:skill/core',
    name: 'Silver Ore',
    description: 'Reflective ore used in refined utility crafts.',
    category: 'resource',
  },
  {
    id: 'mining:item/gold-ore',
    skillId: 'mining:skill/core',
    name: 'Gold Ore',
    description: 'Precious ore used in high-value crafting paths.',
    category: 'resource',
  },
  {
    id: 'mining:item/mithril-ore',
    skillId: 'mining:skill/core',
    name: 'Mithril Ore',
    description: 'Light, resilient ore from deeper mountain seams.',
    category: 'resource',
  },
  {
    id: 'mining:item/adamant-ore',
    skillId: 'mining:skill/core',
    name: 'Adamant Ore',
    description: 'Heavy ore used for advanced smithing and tooling.',
    category: 'resource',
  },
  {
    id: 'mining:item/aether-ore',
    skillId: 'mining:skill/core',
    name: 'Aether Ore',
    description: 'Unstable ore that hums with latent energy.',
    category: 'resource',
  },
  {
    id: 'mining:item/starsilver-ore',
    skillId: 'mining:skill/core',
    name: 'Starsilver Ore',
    description: 'Rare lunar ore found in very deep fractures.',
    category: 'resource',
  },
  {
    id: 'mining:item/dragonsteel-ore',
    skillId: 'mining:skill/core',
    name: 'Dragonsteel Ore',
    description: 'Mythic ore only recoverable from unstable core veins.',
    category: 'resource',
  },
  ...smithingMetals.map<ItemDefinition>((metal) => ({
    id: `mining:item/${metal.key}-bar`,
    skillId: 'mining:skill/core',
    name: `${metal.name} Bar`,
    description: `${metal.name} refined into a smithing-ready bar.`,
    category: 'material',
  })),
  ...smithingMetals.map<ItemDefinition>((metal) => ({
    id: `mining:item/${metal.key}-sword`,
    skillId: 'mining:skill/core',
    name: `${metal.name} Sword`,
    description: `A ${metal.name.toLowerCase()} sword forged for combat training.`,
    category: 'equipment',
    equipment: {
      slot: 'weapon',
      stats: {
        attack: 2 + metal.tier * 3,
      },
    },
  })),
  ...smithingMetals.map<ItemDefinition>((metal) => ({
    id: `mining:item/${metal.key}-helm`,
    skillId: 'mining:skill/core',
    name: `${metal.name} Helm`,
    description: `A ${metal.name.toLowerCase()} helm built to protect the wearer.`,
    category: 'equipment',
    equipment: {
      slot: 'head',
      stats: {
        defense: 1 + metal.tier * 2,
      },
    },
  })),
  ...smithingMetals.map<ItemDefinition>((metal) => ({
    id: `mining:item/${metal.key}-cuirass`,
    skillId: 'mining:skill/core',
    name: `${metal.name} Cuirass`,
    description: `A sturdy ${metal.name.toLowerCase()} chestpiece for front-line defense.`,
    category: 'equipment',
    equipment: {
      slot: 'body',
      stats: {
        defense: 3 + metal.tier * 4,
      },
    },
  })),
  ...smithingMetals.map<ItemDefinition>((metal) => ({
    id: `mining:item/${metal.key}-greaves`,
    skillId: 'mining:skill/core',
    name: `${metal.name} Greaves`,
    description: `Leg armor forged from ${metal.name.toLowerCase()} plating.`,
    category: 'equipment',
    equipment: {
      slot: 'legs',
      stats: {
        defense: 2 + metal.tier * 3,
      },
    },
  })),
  ...smithingMetals.map<ItemDefinition>((metal) => ({
    id: `mining:item/${metal.key}-shield`,
    skillId: 'mining:skill/core',
    name: `${metal.name} Shield`,
    description: `A defensive ${metal.name.toLowerCase()} shield for impact absorption.`,
    category: 'equipment',
    equipment: {
      slot: 'shield',
      stats: {
        defense: 2 + metal.tier * 3,
      },
    },
  })),
  ...smithingMetals.map<ItemDefinition>((metal) => ({
    id: `mining:item/${metal.key}-pickaxe`,
    skillId: 'mining:skill/core',
    name: `${metal.name} Pickaxe`,
    description: `A ${metal.name.toLowerCase()} pickaxe balanced for sustained mining work.`,
    category: 'equipment',
    equipment: {
      slot: 'tool',
      stats: {
        attack: 1 + metal.tier,
        miningPower: metal.tier,
        miningEfficiency: Math.max(1, Math.floor(metal.tier / 2)),
      },
    },
  })),
  ...smithingMetals.map<ItemDefinition>((metal) => ({
    id: `mining:item/${metal.key}-rivets`,
    skillId: 'mining:skill/core',
    name: `${metal.name} Rivets`,
    description: `Small ${metal.name.toLowerCase()} fasteners used in advanced assembly recipes.`,
    category: 'material',
  })),
]
