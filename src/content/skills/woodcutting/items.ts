import type { ItemDefinition } from '../../../core/types'

const woodTiers = [
  { key: 'oak', name: 'Oak', tier: 1 },
  { key: 'willow', name: 'Willow', tier: 2 },
  { key: 'maple', name: 'Maple', tier: 3 },
  { key: 'cedar', name: 'Cedar', tier: 4 },
  { key: 'teak', name: 'Teak', tier: 5 },
  { key: 'mahogany', name: 'Mahogany', tier: 6 },
  { key: 'yew', name: 'Yew', tier: 7 },
  { key: 'elder', name: 'Elder', tier: 8 },
  { key: 'ironwood', name: 'Ironwood', tier: 9 },
  { key: 'bloodwood', name: 'Bloodwood', tier: 10 },
  { key: 'worldroot', name: 'Worldroot', tier: 11 },
] as const

export const woodcuttingItems: ItemDefinition[] = [
  ...woodTiers.map<ItemDefinition>((wood) => ({
    id: `woodcutting:item/${wood.key}-log`,
    skillId: 'woodcutting:skill/core',
    name: `${wood.name} Log`,
    description: `${wood.name} timber harvested from mature tree stands.`,
    category: 'resource',
  })),
  ...woodTiers.map<ItemDefinition>((wood) => ({
    id: `woodcutting:item/${wood.key}-plank`,
    skillId: 'woodcutting:skill/core',
    name: `${wood.name} Plank`,
    description: `${wood.name} planks prepared for crafting and fletching work.`,
    category: 'material',
  })),
  ...woodTiers.map<ItemDefinition>((wood) => ({
    id: `woodcutting:item/${wood.key}-tool-handle`,
    skillId: 'woodcutting:skill/core',
    name: `${wood.name} Tool Handle`,
    description: `A reinforced ${wood.name.toLowerCase()} handle for advanced tool assembly.`,
    category: 'material',
  })),
  ...woodTiers.map<ItemDefinition>((wood) => ({
    id: `woodcutting:item/${wood.key}-shortbow`,
    skillId: 'woodcutting:skill/core',
    name: `${wood.name} Shortbow`,
    description: `A quick-draw shortbow carved from ${wood.name.toLowerCase()} wood.`,
    category: 'equipment',
    equipment: {
      slot: 'weapon',
      stats: {
        attack: 1 + wood.tier * 2,
        agility: Math.floor(wood.tier / 3),
      },
    },
  })),
  ...woodTiers.map<ItemDefinition>((wood) => ({
    id: `woodcutting:item/${wood.key}-longbow`,
    skillId: 'woodcutting:skill/core',
    name: `${wood.name} Longbow`,
    description: `A powerful longbow with higher draw strength and longer range.`,
    category: 'equipment',
    equipment: {
      slot: 'weapon',
      stats: {
        attack: 2 + wood.tier * 3,
        perception: 1 + Math.floor(wood.tier / 2),
      },
    },
  })),
  ...woodTiers.map<ItemDefinition>((wood) => ({
    id: `woodcutting:item/${wood.key}-staff`,
    skillId: 'woodcutting:skill/core',
    name: `${wood.name} Staff`,
    description: `A balanced ${wood.name.toLowerCase()} staff used as a focus weapon.`,
    category: 'equipment',
    equipment: {
      slot: 'weapon',
      stats: {
        attack: 1 + wood.tier * 2,
        intelligence: 1 + Math.floor(wood.tier / 2),
      },
    },
  })),
  ...woodTiers.map<ItemDefinition>((wood) => ({
    id: `woodcutting:item/${wood.key}-shield`,
    skillId: 'woodcutting:skill/core',
    name: `${wood.name} Wooden Shield`,
    description: `A layered ${wood.name.toLowerCase()} shield designed to absorb impacts.`,
    category: 'equipment',
    equipment: {
      slot: 'shield',
      stats: {
        defense: 1 + wood.tier * 2,
        endurance: Math.floor(wood.tier / 2),
      },
    },
  })),
  ...woodTiers.map<ItemDefinition>((wood) => ({
    id: `woodcutting:item/${wood.key}-hatchet`,
    skillId: 'woodcutting:skill/core',
    name: `${wood.name} Hatchet`,
    description: `A chopping tool with a ${wood.name.toLowerCase()} grip built for sustained cutting.`,
    category: 'equipment',
    equipment: {
      slot: 'tool',
      stats: {
        woodcuttingPower: wood.tier,
        woodcuttingEfficiency: Math.max(1, Math.floor(wood.tier / 2)),
      },
    },
  })),
]
