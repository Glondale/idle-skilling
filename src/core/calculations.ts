import type { ActionDefinition, CreatureDefinition, PlayerState, RuntimeRegistries } from './types'

const MINING_SKILL_ID = 'mining:skill/core'
const WOODCUTTING_SKILL_ID = 'woodcutting:skill/core'

const clamp = (value: number, min: number, max: number): number =>
  Math.min(max, Math.max(min, value))

const clampDuration = (durationMs: number): number => Math.max(300, Math.round(durationMs))

const stochasticRound = (
  value: number,
  random: () => number,
): number => {
  if (value <= 0) {
    return 0
  }

  const base = Math.floor(value)
  const fraction = value - base
  return base + (random() < fraction ? 1 : 0)
}

const getActionRequiredLevel = (action: ActionDefinition): number => {
  const requirement = action.requirements?.find(
    (entry) => entry.type === 'skill-level' && entry.skillId === action.skillId,
  )

  if (!requirement || requirement.type !== 'skill-level') {
    return 1
  }

  return Math.max(1, requirement.level)
}

export interface EffectiveStats {
  strength: number
  perception: number
  endurance: number
  charisma: number
  intelligence: number
  agility: number
  luck: number
  skillPowerBySkill: Record<string, number>
  skillEfficiencyBySkill: Record<string, number>
  attack: number
  defense: number
}

export const calculateEffectiveStats = (
  state: PlayerState,
  registries: RuntimeRegistries,
): EffectiveStats => {
  const totals: EffectiveStats = {
    strength: state.baseAttributes.strength,
    perception: state.baseAttributes.perception,
    endurance: state.baseAttributes.endurance,
    charisma: state.baseAttributes.charisma,
    intelligence: state.baseAttributes.intelligence,
    agility: state.baseAttributes.agility,
    luck: state.baseAttributes.luck,
    skillPowerBySkill: { ...state.skillPowerBySkill },
    skillEfficiencyBySkill: { ...state.skillEfficiencyBySkill },
    attack: 0,
    defense: 0,
  }

  for (const itemId of Object.values(state.equippedBySlot)) {
    if (!itemId) {
      continue
    }

    const item = registries.inventoryRegistry.itemsById.get(itemId)
    if (!item?.equipment) {
      continue
    }

    const stats = item.equipment.stats
    totals.attack += stats.attack ?? 0
    totals.defense += stats.defense ?? 0
    if (stats.miningPower) {
      totals.skillPowerBySkill[MINING_SKILL_ID] =
        (totals.skillPowerBySkill[MINING_SKILL_ID] ?? 0) + stats.miningPower
    }
    if (stats.miningEfficiency) {
      totals.skillEfficiencyBySkill[MINING_SKILL_ID] =
        (totals.skillEfficiencyBySkill[MINING_SKILL_ID] ?? 0) + stats.miningEfficiency
    }
    if (stats.woodcuttingPower) {
      totals.skillPowerBySkill[WOODCUTTING_SKILL_ID] =
        (totals.skillPowerBySkill[WOODCUTTING_SKILL_ID] ?? 0) + stats.woodcuttingPower
    }
    if (stats.woodcuttingEfficiency) {
      totals.skillEfficiencyBySkill[WOODCUTTING_SKILL_ID] =
        (totals.skillEfficiencyBySkill[WOODCUTTING_SKILL_ID] ?? 0) + stats.woodcuttingEfficiency
    }
    totals.strength += stats.strength ?? 0
    totals.perception += stats.perception ?? 0
    totals.endurance += stats.endurance ?? 0
    totals.charisma += stats.charisma ?? 0
    totals.intelligence += stats.intelligence ?? 0
    totals.agility += stats.agility ?? 0
    totals.luck += stats.luck ?? 0
  }

  return totals
}

const getActionSkillId = (action: ActionDefinition): string => action.xpSkillId ?? action.skillId

const getSkillPower = (stats: EffectiveStats, skillId: string): number =>
  stats.skillPowerBySkill[skillId] ?? 0

const getSkillEfficiency = (stats: EffectiveStats, skillId: string): number =>
  stats.skillEfficiencyBySkill[skillId] ?? 0

export const calculateSkillCycleDurationMs = (
  action: ActionDefinition,
  state: PlayerState,
  registries: RuntimeRegistries,
): number => {
  const requiredLevel = getActionRequiredLevel(action)
  const tierScale = 0.9 + requiredLevel * 0.03
  const baseDurationMs = action.durationMs * tierScale

  const stats = calculateEffectiveStats(state, registries)
  const actionSkillId = getActionSkillId(action)
  const skillEfficiency = getSkillEfficiency(stats, actionSkillId)
  const agilityReduction = stats.agility / 100
  const efficiencyReduction = skillEfficiency / 20
  const totalReduction = clamp(agilityReduction + efficiencyReduction, 0, 0.8)

  const timingMultiplier = Math.max(0.1, state.timingModifiers.actionSpeedMultiplier)
  return clampDuration((baseDurationMs * (1 - totalReduction)) / timingMultiplier)
}

export const calculateSkillDropChance = (
  baseChance: number,
  state: PlayerState,
  registries: RuntimeRegistries,
): number => {
  const stats = calculateEffectiveStats(state, registries)
  const bonusMultiplier = 1 + stats.perception / 500 + stats.luck / 1000
  return clamp(baseChance * bonusMultiplier, 0, 1)
}

export const calculateSkillDropQuantity = (
  baseQuantity: number,
  action: ActionDefinition,
  state: PlayerState,
  registries: RuntimeRegistries,
  random: () => number,
): number => {
  const stats = calculateEffectiveStats(state, registries)
  const actionSkillId = getActionSkillId(action)
  const skillPower = getSkillPower(stats, actionSkillId)

  const multiplier =
    1 +
    skillPower / 100 +
    stats.strength / 400 +
    stats.luck / 600

  const rolled = stochasticRound(baseQuantity * multiplier, random)
  return baseQuantity > 0 ? Math.max(1, rolled) : rolled
}

export interface CombatResolution {
  won: boolean
  victoryChance: number
  hitChance: number
  expectedDamageTaken: number
  xpMultiplier: number
  lootMultiplier: number
}

export const resolveCombat = (
  creature: CreatureDefinition,
  state: PlayerState,
  registries: RuntimeRegistries,
  random: () => number,
): CombatResolution => {
  const stats = calculateEffectiveStats(state, registries)

  const attackScore =
    stats.attack +
    stats.strength * 0.8 +
    stats.agility * 0.3 +
    stats.perception * 0.25
  const defenseScore =
    stats.defense +
    stats.endurance * 0.9 +
    stats.agility * 0.2 +
    stats.strength * 0.15

  const hitChance = clamp(
    attackScore / (attackScore + creature.defense + 10) + stats.luck / 1000,
    0.1,
    0.98,
  )
  const enemyHitChance = clamp(
    creature.attack / (creature.attack + defenseScore + 10),
    0.05,
    0.95,
  )

  const playerDamagePerHit = Math.max(1, 1 + stats.strength * 0.12 + stats.attack * 0.4)
  const enemyDamagePerHit = Math.max(1, 1 + creature.attack * 0.35 - defenseScore * 0.06)
  const roundsToDefeat = Math.max(1, Math.ceil(creature.maxHp / (playerDamagePerHit * hitChance)))
  const expectedDamageTaken = roundsToDefeat * enemyDamagePerHit * enemyHitChance

  const survivability = 1 + stats.endurance / 120 - expectedDamageTaken / 100
  const victoryChance = clamp(hitChance * survivability + stats.luck / 500, 0.1, 0.98)

  return {
    won: random() <= victoryChance,
    victoryChance,
    hitChance,
    expectedDamageTaken,
    xpMultiplier: clamp(
      0.75 + victoryChance * 0.5 + stats.intelligence / 250 + stats.perception / 400,
      0.5,
      2.5,
    ),
    lootMultiplier: clamp(
      0.7 +
        victoryChance * 0.6 +
        stats.perception / 220 +
        stats.luck / 180 +
        stats.charisma / 260,
      0.5,
      3,
    ),
  }
}
