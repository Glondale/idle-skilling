export type SkillKind = 'gathering' | 'combat' | 'crafting' | 'utility'

export type ItemCategory = 'resource' | 'equipment' | 'currency' | 'material'

export type EquipmentSlot = 'weapon' | 'shield' | 'head' | 'body' | 'legs' | 'tool'

export interface PrimaryAttributes {
  strength: number
  perception: number
  endurance: number
  charisma: number
  intelligence: number
  agility: number
  luck: number
}

export type Requirement =
  | { type: 'skill-level'; skillId: string; level: number }
  | { type: 'item'; itemId: string; quantity: number }

export interface ItemDefinition {
  id: string
  skillId: string
  name: string
  description: string
  category: ItemCategory
  equipment?: {
    slot: EquipmentSlot
    stats: {
      attack?: number
      defense?: number
      miningPower?: number
      miningEfficiency?: number
      woodcuttingPower?: number
      woodcuttingEfficiency?: number
      strength?: number
      perception?: number
      endurance?: number
      charisma?: number
      intelligence?: number
      agility?: number
      luck?: number
    }
    scriptId?: string
  }
}

export interface DropDefinition {
  itemId: string
  minQty: number
  maxQty: number
  chance: number
}

export interface CreatureDefinition {
  id: string
  skillId: string
  name: string
  maxHp: number
  attack: number
  defense: number
  xpReward: number
  dropTable: DropDefinition[]
}

export interface ActionReward {
  xp: number
  items?: DropDefinition[]
}

export interface ActionDefinition {
  id: string
  skillId: string
  xpSkillId?: string
  menuGroup?: string
  name: string
  description: string
  durationMs: number
  requirements?: Requirement[]
  rewards: ActionReward
  combat?: {
    creatureId: string
  }
}

export interface SkillDefinition {
  id: string
  name: string
  description: string
  kind: SkillKind
  items: ItemDefinition[]
  creatures: CreatureDefinition[]
  actions: ActionDefinition[]
}

export interface SkillRegistry {
  skills: SkillDefinition[]
  skillsById: Map<string, SkillDefinition>
  itemsById: Map<string, ItemDefinition>
  creaturesById: Map<string, CreatureDefinition>
  actionsById: Map<string, ActionDefinition>
}

export interface InventoryRegistry {
  itemsById: Map<string, ItemDefinition>
  allItems: ItemDefinition[]
}

export interface CombatRegistry {
  creaturesById: Map<string, CreatureDefinition>
  combatActions: ActionDefinition[]
}

export interface TimingModifiers {
  actionSpeedMultiplier: number
}

export type ActiveTask =
  {
      type: 'action'
      targetId: string
      label: string
      startedAt: number
      completesAt: number
    }

export interface PlayerState {
  xpBySkill: Record<string, number>
  inventory: Record<string, number>
  equippedBySlot: Partial<Record<EquipmentSlot, string>>
  baseAttributes: PrimaryAttributes
  skillPowerBySkill: Record<string, number>
  skillEfficiencyBySkill: Record<string, number>
  activityLog: string[]
  timingModifiers: TimingModifiers
  activeTask: ActiveTask | null
  repeatActionById: Record<string, boolean>
}

export interface RuntimeRegistries {
  skillRegistry: SkillRegistry
  inventoryRegistry: InventoryRegistry
  combatRegistry: CombatRegistry
}
