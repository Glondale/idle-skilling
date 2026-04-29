import type { ActionDefinition } from '../../../core/types'

type MiningTier = {
  key: string
  name: string
  itemId: string
  startLevel: number
  endLevel: number
  baseXp: number
  baseDurationMs: number
  minQty: number
  maxQty: number
}

const miningTiers: MiningTier[] = [
  {
    key: 'copper',
    name: 'Copper',
    itemId: 'mining:item/copper-ore',
    startLevel: 1,
    endLevel: 1,
    baseXp: 14,
    baseDurationMs: 1700,
    minQty: 1,
    maxQty: 2,
  },
  {
    key: 'tin',
    name: 'Tin',
    itemId: 'mining:item/tin-ore',
    startLevel: 10,
    endLevel: 10,
    baseXp: 18,
    baseDurationMs: 1800,
    minQty: 1,
    maxQty: 2,
  },
  {
    key: 'iron',
    name: 'Iron',
    itemId: 'mining:item/iron-ore',
    startLevel: 20,
    endLevel: 20,
    baseXp: 24,
    baseDurationMs: 2000,
    minQty: 1,
    maxQty: 2,
  },
  {
    key: 'coal',
    name: 'Coal',
    itemId: 'mining:item/coal',
    startLevel: 30,
    endLevel: 30,
    baseXp: 30,
    baseDurationMs: 2250,
    minQty: 1,
    maxQty: 2,
  },
  {
    key: 'silver',
    name: 'Silver',
    itemId: 'mining:item/silver-ore',
    startLevel: 40,
    endLevel: 40,
    baseXp: 38,
    baseDurationMs: 2450,
    minQty: 1,
    maxQty: 2,
  },
  {
    key: 'gold',
    name: 'Gold',
    itemId: 'mining:item/gold-ore',
    startLevel: 50,
    endLevel: 50,
    baseXp: 48,
    baseDurationMs: 2650,
    minQty: 1,
    maxQty: 2,
  },
  {
    key: 'mithril',
    name: 'Mithril',
    itemId: 'mining:item/mithril-ore',
    startLevel: 60,
    endLevel: 60,
    baseXp: 60,
    baseDurationMs: 2900,
    minQty: 1,
    maxQty: 3,
  },
  {
    key: 'adamant',
    name: 'Adamant',
    itemId: 'mining:item/adamant-ore',
    startLevel: 70,
    endLevel: 70,
    baseXp: 74,
    baseDurationMs: 3200,
    minQty: 1,
    maxQty: 3,
  },
  {
    key: 'aether',
    name: 'Aether',
    itemId: 'mining:item/aether-ore',
    startLevel: 80,
    endLevel: 80,
    baseXp: 90,
    baseDurationMs: 3450,
    minQty: 1,
    maxQty: 3,
  },
  {
    key: 'starsilver',
    name: 'Starsilver',
    itemId: 'mining:item/starsilver-ore',
    startLevel: 90,
    endLevel: 90,
    baseXp: 108,
    baseDurationMs: 3700,
    minQty: 1,
    maxQty: 3,
  },
  {
    key: 'dragonsteel',
    name: 'Dragonsteel',
    itemId: 'mining:item/dragonsteel-ore',
    startLevel: 96,
    endLevel: 96,
    baseXp: 130,
    baseDurationMs: 4100,
    minQty: 1,
    maxQty: 3,
  },
]

const miningLevelActions: ActionDefinition[] = miningTiers.map((tier) => {
  const level = tier.startLevel
  return {
    id: `mining:action/mine-${tier.key}`,
    skillId: 'mining:skill/core',
    name: `Mine ${tier.name} Vein`,
    description: `Extract ${tier.name.toLowerCase()} ore from qualified deposits.`,
    durationMs: tier.baseDurationMs,
    requirements: [{ type: 'skill-level', skillId: 'mining:skill/core', level }],
    rewards: {
      xp: tier.baseXp,
      items: [
        {
          itemId: tier.itemId,
          minQty: tier.minQty,
          maxQty: tier.maxQty,
          chance: 1,
        },
      ],
    },
  }
})

const smithingMetals = [
  { key: 'copper', name: 'Copper', level: 1, smeltXp: 18, forgeXp: 30 },
  { key: 'tin', name: 'Tin', level: 10, smeltXp: 22, forgeXp: 36 },
  { key: 'iron', name: 'Iron', level: 20, smeltXp: 28, forgeXp: 44 },
  { key: 'silver', name: 'Silver', level: 40, smeltXp: 40, forgeXp: 58 },
  { key: 'gold', name: 'Gold', level: 50, smeltXp: 50, forgeXp: 70 },
  { key: 'mithril', name: 'Mithril', level: 60, smeltXp: 64, forgeXp: 86 },
  { key: 'adamant', name: 'Adamant', level: 70, smeltXp: 80, forgeXp: 104 },
  { key: 'aether', name: 'Aether', level: 80, smeltXp: 98, forgeXp: 126 },
  { key: 'starsilver', name: 'Starsilver', level: 90, smeltXp: 118, forgeXp: 152 },
  { key: 'dragonsteel', name: 'Dragonsteel', level: 96, smeltXp: 140, forgeXp: 182 },
] as const

const smithingRecipeActions: ActionDefinition[] = smithingMetals.flatMap((metal) => {
  const smeltRequirements: ActionDefinition['requirements'] = [
    { type: 'item', itemId: `mining:item/${metal.key}-ore`, quantity: 1 },
    { type: 'skill-level', skillId: 'smithing:skill/core', level: metal.level },
  ]

  if (metal.level >= 60) {
    smeltRequirements.push({ type: 'item', itemId: 'mining:item/coal', quantity: 1 })
  }

  return [
    {
      id: `mining:action/smelt-${metal.key}-bar`,
      skillId: 'mining:skill/core',
      xpSkillId: 'smithing:skill/core',
      menuGroup: 'bars',
      name: `Smelt ${metal.name} Bar`,
      description: `Refine ${metal.name.toLowerCase()} ore into smithing bars.`,
      durationMs: 2100 + metal.level * 12,
      requirements: smeltRequirements,
      rewards: {
        xp: metal.smeltXp,
        items: [{ itemId: `mining:item/${metal.key}-bar`, minQty: 1, maxQty: 1, chance: 1 }],
      },
    },
    {
      id: `mining:action/forge-${metal.key}-sword`,
      skillId: 'mining:skill/core',
      xpSkillId: 'smithing:skill/core',
      menuGroup: 'weapons',
      name: `Forge ${metal.name} Sword`,
      description: `Hammer ${metal.name.toLowerCase()} bars into a sword.`,
      durationMs: 3200 + metal.level * 14,
      requirements: [
        { type: 'item', itemId: `mining:item/${metal.key}-bar`, quantity: 2 },
        { type: 'skill-level', skillId: 'smithing:skill/core', level: Math.min(99, metal.level + 2) },
      ],
      rewards: {
        xp: metal.forgeXp,
        items: [{ itemId: `mining:item/${metal.key}-sword`, minQty: 1, maxQty: 1, chance: 1 }],
      },
    },
    {
      id: `mining:action/forge-${metal.key}-helm`,
      skillId: 'mining:skill/core',
      xpSkillId: 'smithing:skill/core',
      menuGroup: 'armor',
      name: `Forge ${metal.name} Helm`,
      description: `Shape ${metal.name.toLowerCase()} bars into a protective helm.`,
      durationMs: 2800 + metal.level * 10,
      requirements: [
        { type: 'item', itemId: `mining:item/${metal.key}-bar`, quantity: 2 },
        { type: 'skill-level', skillId: 'smithing:skill/core', level: metal.level },
      ],
      rewards: {
        xp: Math.round(metal.forgeXp * 0.7),
        items: [{ itemId: `mining:item/${metal.key}-helm`, minQty: 1, maxQty: 1, chance: 1 }],
      },
    },
    {
      id: `mining:action/forge-${metal.key}-cuirass`,
      skillId: 'mining:skill/core',
      xpSkillId: 'smithing:skill/core',
      menuGroup: 'armor',
      name: `Forge ${metal.name} Cuirass`,
      description: `Hammer ${metal.name.toLowerCase()} bars into a reinforced chestpiece.`,
      durationMs: 4200 + metal.level * 14,
      requirements: [
        { type: 'item', itemId: `mining:item/${metal.key}-bar`, quantity: 5 },
        { type: 'skill-level', skillId: 'smithing:skill/core', level: Math.min(99, metal.level + 3) },
      ],
      rewards: {
        xp: Math.round(metal.forgeXp * 1.35),
        items: [{ itemId: `mining:item/${metal.key}-cuirass`, minQty: 1, maxQty: 1, chance: 1 }],
      },
    },
    {
      id: `mining:action/forge-${metal.key}-greaves`,
      skillId: 'mining:skill/core',
      xpSkillId: 'smithing:skill/core',
      menuGroup: 'armor',
      name: `Forge ${metal.name} Greaves`,
      description: `Form ${metal.name.toLowerCase()} bars into plated greaves.`,
      durationMs: 3500 + metal.level * 12,
      requirements: [
        { type: 'item', itemId: `mining:item/${metal.key}-bar`, quantity: 3 },
        { type: 'skill-level', skillId: 'smithing:skill/core', level: Math.min(99, metal.level + 2) },
      ],
      rewards: {
        xp: Math.round(metal.forgeXp * 0.95),
        items: [{ itemId: `mining:item/${metal.key}-greaves`, minQty: 1, maxQty: 1, chance: 1 }],
      },
    },
    {
      id: `mining:action/forge-${metal.key}-shield`,
      skillId: 'mining:skill/core',
      xpSkillId: 'smithing:skill/core',
      menuGroup: 'armor',
      name: `Forge ${metal.name} Shield`,
      description: `Rivet ${metal.name.toLowerCase()} bars into a sturdy shield.`,
      durationMs: 3300 + metal.level * 11,
      requirements: [
        { type: 'item', itemId: `mining:item/${metal.key}-bar`, quantity: 3 },
        { type: 'skill-level', skillId: 'smithing:skill/core', level: Math.min(99, metal.level + 1) },
      ],
      rewards: {
        xp: Math.round(metal.forgeXp * 0.9),
        items: [{ itemId: `mining:item/${metal.key}-shield`, minQty: 1, maxQty: 1, chance: 1 }],
      },
    },
    {
      id: `mining:action/forge-${metal.key}-pickaxe`,
      skillId: 'mining:skill/core',
      xpSkillId: 'smithing:skill/core',
      menuGroup: 'other',
      name: `Forge ${metal.name} Pickaxe`,
      description: `Craft a ${metal.name.toLowerCase()} pickaxe for tougher stonework.`,
      durationMs: 3900 + metal.level * 13,
      requirements: [
        { type: 'item', itemId: `mining:item/${metal.key}-bar`, quantity: 4 },
        { type: 'skill-level', skillId: 'smithing:skill/core', level: Math.min(99, metal.level + 4) },
      ],
      rewards: {
        xp: Math.round(metal.forgeXp * 1.1),
        items: [{ itemId: `mining:item/${metal.key}-pickaxe`, minQty: 1, maxQty: 1, chance: 1 }],
      },
    },
    {
      id: `mining:action/craft-${metal.key}-rivets`,
      skillId: 'mining:skill/core',
      xpSkillId: 'smithing:skill/core',
      menuGroup: 'other',
      name: `Craft ${metal.name} Rivets`,
      description: `Stamp small ${metal.name.toLowerCase()} rivets for assembly work.`,
      durationMs: 1700 + metal.level * 8,
      requirements: [
        { type: 'item', itemId: `mining:item/${metal.key}-bar`, quantity: 1 },
        { type: 'skill-level', skillId: 'smithing:skill/core', level: metal.level },
      ],
      rewards: {
        xp: Math.round(metal.smeltXp * 0.8),
        items: [{ itemId: `mining:item/${metal.key}-rivets`, minQty: 4, maxQty: 6, chance: 1 }],
      },
    },
  ]
})

export const miningActions: ActionDefinition[] = [...miningLevelActions, ...smithingRecipeActions]
