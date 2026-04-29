import type { ActionDefinition } from '../../../core/types'

type WoodTier = {
  key: string
  name: string
  level: number
  gatherXp: number
  gatherDurationMs: number
  minQty: number
  maxQty: number
  craftingLevel: number
  fletchingLevel: number
}

const woodTiers: WoodTier[] = [
  {
    key: 'oak',
    name: 'Oak',
    level: 1,
    gatherXp: 12,
    gatherDurationMs: 1700,
    minQty: 1,
    maxQty: 2,
    craftingLevel: 1,
    fletchingLevel: 1,
  },
  {
    key: 'willow',
    name: 'Willow',
    level: 10,
    gatherXp: 18,
    gatherDurationMs: 1850,
    minQty: 1,
    maxQty: 2,
    craftingLevel: 10,
    fletchingLevel: 10,
  },
  {
    key: 'maple',
    name: 'Maple',
    level: 20,
    gatherXp: 24,
    gatherDurationMs: 2050,
    minQty: 1,
    maxQty: 2,
    craftingLevel: 20,
    fletchingLevel: 20,
  },
  {
    key: 'cedar',
    name: 'Cedar',
    level: 30,
    gatherXp: 30,
    gatherDurationMs: 2250,
    minQty: 1,
    maxQty: 2,
    craftingLevel: 30,
    fletchingLevel: 30,
  },
  {
    key: 'teak',
    name: 'Teak',
    level: 40,
    gatherXp: 38,
    gatherDurationMs: 2450,
    minQty: 1,
    maxQty: 2,
    craftingLevel: 40,
    fletchingLevel: 40,
  },
  {
    key: 'mahogany',
    name: 'Mahogany',
    level: 50,
    gatherXp: 48,
    gatherDurationMs: 2700,
    minQty: 1,
    maxQty: 3,
    craftingLevel: 50,
    fletchingLevel: 50,
  },
  {
    key: 'yew',
    name: 'Yew',
    level: 60,
    gatherXp: 60,
    gatherDurationMs: 2950,
    minQty: 1,
    maxQty: 3,
    craftingLevel: 60,
    fletchingLevel: 60,
  },
  {
    key: 'elder',
    name: 'Elder',
    level: 70,
    gatherXp: 74,
    gatherDurationMs: 3200,
    minQty: 1,
    maxQty: 3,
    craftingLevel: 70,
    fletchingLevel: 70,
  },
  {
    key: 'ironwood',
    name: 'Ironwood',
    level: 80,
    gatherXp: 90,
    gatherDurationMs: 3500,
    minQty: 1,
    maxQty: 3,
    craftingLevel: 80,
    fletchingLevel: 80,
  },
  {
    key: 'bloodwood',
    name: 'Bloodwood',
    level: 90,
    gatherXp: 108,
    gatherDurationMs: 3800,
    minQty: 1,
    maxQty: 3,
    craftingLevel: 90,
    fletchingLevel: 90,
  },
  {
    key: 'worldroot',
    name: 'Worldroot',
    level: 96,
    gatherXp: 128,
    gatherDurationMs: 4200,
    minQty: 1,
    maxQty: 3,
    craftingLevel: 96,
    fletchingLevel: 96,
  },
]

const smithingMetalByWoodTier: ReadonlyArray<string> = [
  'copper',
  'tin',
  'iron',
  'silver',
  'gold',
  'mithril',
  'adamant',
  'aether',
  'starsilver',
  'dragonsteel',
  'dragonsteel',
]

const woodcuttingGatherActions: ActionDefinition[] = woodTiers.map((tier) => ({
  id: `woodcutting:action/chop-${tier.key}`,
  skillId: 'woodcutting:skill/core',
  name: `Chop ${tier.name} Tree`,
  description: `Harvest ${tier.name.toLowerCase()} logs from mature stands.`,
  durationMs: tier.gatherDurationMs,
  requirements: [{ type: 'skill-level', skillId: 'woodcutting:skill/core', level: tier.level }],
  rewards: {
    xp: tier.gatherXp,
    items: [
      {
        itemId: `woodcutting:item/${tier.key}-log`,
        minQty: tier.minQty,
        maxQty: tier.maxQty,
        chance: 1,
      },
    ],
  },
}))

const woodcuttingRecipeActions: ActionDefinition[] = woodTiers.flatMap((tier, index) => {
  const smithingMetalKey = smithingMetalByWoodTier[index] ?? 'dragonsteel'

  return [
    {
    id: `woodcutting:action/saw-${tier.key}-plank`,
    skillId: 'woodcutting:skill/core',
    xpSkillId: 'crafting:skill/core',
    name: `Saw ${tier.name} Plank`,
    description: `Process ${tier.name.toLowerCase()} logs into construction planks.`,
    durationMs: 1900 + tier.craftingLevel * 11,
    requirements: [
      { type: 'item', itemId: `woodcutting:item/${tier.key}-log`, quantity: 1 },
      { type: 'skill-level', skillId: 'crafting:skill/core', level: tier.craftingLevel },
    ],
    rewards: {
      xp: 12 + tier.craftingLevel,
      items: [{ itemId: `woodcutting:item/${tier.key}-plank`, minQty: 1, maxQty: 1, chance: 1 }],
    },
  },
    {
    id: `woodcutting:action/carve-${tier.key}-tool-handle`,
    skillId: 'woodcutting:skill/core',
    xpSkillId: 'crafting:skill/core',
    name: `Carve ${tier.name} Tool Handle`,
    description: `Carve dense ${tier.name.toLowerCase()} grips for advanced tools.`,
    durationMs: 2100 + tier.craftingLevel * 12,
    requirements: [
      { type: 'item', itemId: `woodcutting:item/${tier.key}-plank`, quantity: 1 },
      { type: 'skill-level', skillId: 'crafting:skill/core', level: tier.craftingLevel },
    ],
    rewards: {
      xp: 16 + Math.round(tier.craftingLevel * 1.2),
      items: [
        {
          itemId: `woodcutting:item/${tier.key}-tool-handle`,
          minQty: 1,
          maxQty: 1,
          chance: 1,
        },
      ],
    },
  },
    {
    id: `woodcutting:action/carve-${tier.key}-shortbow`,
    skillId: 'woodcutting:skill/core',
    xpSkillId: 'fletching:skill/core',
    name: `Carve ${tier.name} Shortbow`,
    description: `Shape ${tier.name.toLowerCase()} planks into a shortbow frame.`,
    durationMs: 2500 + tier.fletchingLevel * 13,
    requirements: [
      { type: 'item', itemId: `woodcutting:item/${tier.key}-plank`, quantity: 2 },
      { type: 'skill-level', skillId: 'fletching:skill/core', level: tier.fletchingLevel },
    ],
    rewards: {
      xp: 24 + Math.round(tier.fletchingLevel * 1.45),
      items: [{ itemId: `woodcutting:item/${tier.key}-shortbow`, minQty: 1, maxQty: 1, chance: 1 }],
    },
  },
    {
    id: `woodcutting:action/carve-${tier.key}-longbow`,
    skillId: 'woodcutting:skill/core',
    xpSkillId: 'fletching:skill/core',
    name: `Carve ${tier.name} Longbow`,
    description: `Craft a powerful longbow from seasoned ${tier.name.toLowerCase()} wood.`,
    durationMs: 3300 + tier.fletchingLevel * 15,
    requirements: [
      { type: 'item', itemId: `woodcutting:item/${tier.key}-plank`, quantity: 3 },
      {
        type: 'skill-level',
        skillId: 'fletching:skill/core',
        level: Math.min(99, tier.fletchingLevel + 3),
      },
    ],
    rewards: {
      xp: 36 + Math.round(tier.fletchingLevel * 1.7),
      items: [{ itemId: `woodcutting:item/${tier.key}-longbow`, minQty: 1, maxQty: 1, chance: 1 }],
    },
  },
    {
    id: `woodcutting:action/shape-${tier.key}-staff`,
    skillId: 'woodcutting:skill/core',
    xpSkillId: 'crafting:skill/core',
    name: `Shape ${tier.name} Staff`,
    description: `Shape ${tier.name.toLowerCase()} timber into a balanced staff body.`,
    durationMs: 3000 + tier.craftingLevel * 14,
    requirements: [
      { type: 'item', itemId: `woodcutting:item/${tier.key}-plank`, quantity: 2 },
      { type: 'skill-level', skillId: 'crafting:skill/core', level: tier.craftingLevel },
    ],
    rewards: {
      xp: 30 + Math.round(tier.craftingLevel * 1.55),
      items: [{ itemId: `woodcutting:item/${tier.key}-staff`, minQty: 1, maxQty: 1, chance: 1 }],
    },
  },
    {
    id: `woodcutting:action/build-${tier.key}-shield`,
    skillId: 'woodcutting:skill/core',
    xpSkillId: 'crafting:skill/core',
    name: `Build ${tier.name} Wooden Shield`,
    description: `Laminate planks and braces into a defensive wooden shield.`,
    durationMs: 3100 + tier.craftingLevel * 13,
    requirements: [
      { type: 'item', itemId: `woodcutting:item/${tier.key}-plank`, quantity: 3 },
      {
        type: 'skill-level',
        skillId: 'crafting:skill/core',
        level: Math.min(99, tier.craftingLevel + 2),
      },
    ],
    rewards: {
      xp: 32 + Math.round(tier.craftingLevel * 1.6),
      items: [{ itemId: `woodcutting:item/${tier.key}-shield`, minQty: 1, maxQty: 1, chance: 1 }],
    },
  },
    {
    id: `woodcutting:action/assemble-${tier.key}-hatchet`,
    skillId: 'woodcutting:skill/core',
    xpSkillId: 'smithing:skill/core',
    menuGroup: 'other',
    name: `Assemble ${tier.name} Hatchet`,
    description: `Assemble a durable woodcutting hatchet from carved components and smith-forged metal.`,
    durationMs: 3400 + tier.craftingLevel * 14,
    requirements: [
      { type: 'item', itemId: `woodcutting:item/${tier.key}-plank`, quantity: 2 },
      { type: 'item', itemId: `woodcutting:item/${tier.key}-tool-handle`, quantity: 1 },
      { type: 'item', itemId: `mining:item/${smithingMetalKey}-bar`, quantity: 1 },
      {
        type: 'skill-level',
        skillId: 'smithing:skill/core',
        level: Math.min(99, tier.craftingLevel + 3),
      },
    ],
    rewards: {
      xp: 40 + Math.round(tier.craftingLevel * 1.8),
      items: [{ itemId: `woodcutting:item/${tier.key}-hatchet`, minQty: 1, maxQty: 1, chance: 1 }],
    },
  },
  ]
})

export const woodcuttingActions: ActionDefinition[] = [
  ...woodcuttingGatherActions,
  ...woodcuttingRecipeActions,
]
