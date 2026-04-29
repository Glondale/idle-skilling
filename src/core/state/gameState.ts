import { levelFromXp } from '../progression/levels'
import {
  calculateEffectiveStats,
  calculateSkillDropChance,
  calculateSkillDropQuantity,
  resolveCombat,
} from '../calculations'
import { calculateActionDurationMs } from '../timing'
import type {
  ActiveTask,
  ActionDefinition,
  EquipmentSlot,
  ItemDefinition,
  PlayerState,
  Requirement,
  RuntimeRegistries,
  SkillRegistry,
} from '../types'

const MAX_LOG_LINES = 30

const pushLog = (log: string[], message: string): string[] => {
  const next = [`${new Date().toLocaleTimeString()}: ${message}`, ...log]
  return next.slice(0, MAX_LOG_LINES)
}

const rollDrop = (minQty: number, maxQty: number): number => {
  if (maxQty <= minQty) {
    return minQty
  }
  return Math.floor(Math.random() * (maxQty - minQty + 1)) + minQty
}

const scaleQuantity = (quantity: number, multiplier: number): number => {
  if (quantity <= 0 || multiplier <= 0) {
    return 0
  }

  const scaled = quantity * multiplier
  const whole = Math.floor(scaled)
  const fraction = scaled - whole
  const extra = Math.random() < fraction ? 1 : 0
  return Math.max(1, whole + extra)
}

const remainingMs = (task: ActiveTask): number => Math.max(0, task.completesAt - Date.now())

const requirementMet = (
  state: PlayerState,
  requirement: Requirement,
): boolean => {
  switch (requirement.type) {
    case 'item':
      return (state.inventory[requirement.itemId] ?? 0) >= requirement.quantity
    case 'skill-level': {
      const xp = state.xpBySkill[requirement.skillId] ?? 0
      return levelFromXp(xp) >= requirement.level
    }
    default:
      return false
  }
}

const requirementsMet = (
  state: PlayerState,
  requirements: Requirement[] | undefined,
  _skillRegistry: SkillRegistry,
): boolean => {
  if (!requirements || requirements.length === 0) {
    return true
  }
  return requirements.every((requirement) => requirementMet(state, requirement))
}

const addXp = (state: PlayerState, skillId: string, xpDelta: number): PlayerState => ({
  ...state,
  xpBySkill: {
    ...state.xpBySkill,
    [skillId]: (state.xpBySkill[skillId] ?? 0) + Math.max(0, xpDelta),
  },
})

const addItem = (state: PlayerState, itemId: string, qty: number): PlayerState => {
  if (qty <= 0) {
    return state
  }

  return {
    ...state,
    inventory: {
      ...state.inventory,
      [itemId]: (state.inventory[itemId] ?? 0) + qty,
    },
  }
}

const setEquippedItem = (
  state: PlayerState,
  slot: EquipmentSlot,
  itemId: string | null,
): PlayerState => {
  const equippedBySlot = { ...state.equippedBySlot }
  if (itemId === null) {
    delete equippedBySlot[slot]
  } else {
    equippedBySlot[slot] = itemId
  }

  return {
    ...state,
    equippedBySlot,
  }
}

const removeItem = (state: PlayerState, itemId: string, qty: number): PlayerState => {
  if (qty <= 0) {
    return state
  }

  const nextQty = Math.max(0, (state.inventory[itemId] ?? 0) - qty)
  return {
    ...state,
    inventory: {
      ...state.inventory,
      [itemId]: nextQty,
    },
  }
}

const consumeItemRequirements = (
  state: PlayerState,
  requirements: Requirement[] | undefined,
): PlayerState => {
  if (!requirements || requirements.length === 0) {
    return state
  }

  let next = state
  for (const requirement of requirements) {
    if (requirement.type === 'item') {
      next = removeItem(next, requirement.itemId, requirement.quantity)
    }
  }

  return next
}

export const createInitialPlayerState = (
  registries: RuntimeRegistries,
): PlayerState => {
  const xpBySkill: Record<string, number> = {}
  const skillPowerBySkill: Record<string, number> = {}
  const skillEfficiencyBySkill: Record<string, number> = {}
  for (const skill of registries.skillRegistry.skills) {
    xpBySkill[skill.id] = 0
    skillPowerBySkill[skill.id] = 0
    skillEfficiencyBySkill[skill.id] = 0
  }

  return {
    xpBySkill,
    inventory: {},
    equippedBySlot: {},
    baseAttributes: {
      strength: 10,
      perception: 10,
      endurance: 10,
      charisma: 10,
      intelligence: 10,
      agility: 10,
      luck: 10,
    },
    skillPowerBySkill,
    skillEfficiencyBySkill,
    activityLog: ['System ready. Build your first skill loop.'],
    timingModifiers: {
      actionSpeedMultiplier: 1,
    },
    activeTask: null,
    repeatActionById: {},
  }
}

export const getEquippedItemBySlot = (
  state: PlayerState,
  slot: EquipmentSlot,
  registries: RuntimeRegistries,
): ItemDefinition | undefined => {
  const itemId = state.equippedBySlot[slot]
  return itemId ? registries.inventoryRegistry.itemsById.get(itemId) : undefined
}

export const getEquipmentStats = (
  state: PlayerState,
  registries: RuntimeRegistries,
): { attack: number; defense: number; miningPower: number } => {
  const totals = calculateEffectiveStats(state, registries)
  return {
    attack: totals.attack,
    defense: totals.defense,
    miningPower: totals.skillPowerBySkill['mining:skill/core'] ?? 0,
  }
}

export const getEffectiveStats = (
  state: PlayerState,
  registries: RuntimeRegistries,
) => calculateEffectiveStats(state, registries)

export const equipItem = (
  state: PlayerState,
  registries: RuntimeRegistries,
  itemId: string,
): PlayerState => {
  const item = registries.inventoryRegistry.itemsById.get(itemId)
  if (!item?.equipment) {
    return {
      ...state,
      activityLog: pushLog(state.activityLog, `Item ${item?.name ?? itemId} cannot be equipped.`),
    }
  }

  if ((state.inventory[itemId] ?? 0) <= 0) {
    return {
      ...state,
      activityLog: pushLog(state.activityLog, `You do not have ${item.name} available to equip.`),
    }
  }

  const slot = item.equipment.slot
  const currentlyEquippedId = state.equippedBySlot[slot]
  if (currentlyEquippedId === itemId) {
    return {
      ...state,
      activityLog: pushLog(state.activityLog, `${item.name} is already equipped.`),
    }
  }

  let next = removeItem(state, itemId, 1)
  if (currentlyEquippedId) {
    next = addItem(next, currentlyEquippedId, 1)
  }

  next = setEquippedItem(next, slot, itemId)
  return {
    ...next,
    activityLog: pushLog(next.activityLog, `Equipped ${item.name}.`),
  }
}

export const unequipItem = (
  state: PlayerState,
  registries: RuntimeRegistries,
  slot: EquipmentSlot,
): PlayerState => {
  const itemId = state.equippedBySlot[slot]
  if (!itemId) {
    return {
      ...state,
      activityLog: pushLog(state.activityLog, `Nothing is equipped in ${slot}.`),
    }
  }

  const item = registries.inventoryRegistry.itemsById.get(itemId)
  let next = addItem(state, itemId, 1)
  next = setEquippedItem(next, slot, null)

  return {
    ...next,
    activityLog: pushLog(next.activityLog, `Unequipped ${item?.name ?? itemId}.`),
  }
}

export const setActionRepeatEnabled = (
  state: PlayerState,
  actionId: string,
  enabled: boolean,
): PlayerState => ({
  ...state,
  repeatActionById: {
    ...state.repeatActionById,
    [actionId]: enabled,
  },
})

export const canRunAction = (
  state: PlayerState,
  action: ActionDefinition,
  registries: RuntimeRegistries,
): boolean => {
  return requirementsMet(state, action.requirements, registries.skillRegistry)
}

export const runAction = (
  state: PlayerState,
  registries: RuntimeRegistries,
  actionId: string,
): PlayerState => {
  const action = registries.skillRegistry.actionsById.get(actionId)
  if (!action) {
    return {
      ...state,
      activityLog: pushLog(state.activityLog, `Unknown action: ${actionId}`),
    }
  }

  if (!canRunAction(state, action, registries)) {
    return {
      ...state,
      activityLog: pushLog(state.activityLog, `Cannot start ${action.name}.`),
    }
  }

  const rewardResult = applyActionRewards(state, registries, action)
  return {
    ...rewardResult.state,
    activityLog: pushLog(rewardResult.state.activityLog, rewardResult.completionMessage),
  }
}

export const startAction = (
  state: PlayerState,
  registries: RuntimeRegistries,
  actionId: string,
): PlayerState => {
  const action = registries.skillRegistry.actionsById.get(actionId)
  if (!action) {
    return {
      ...state,
      activityLog: pushLog(state.activityLog, `Unknown action: ${actionId}`),
    }
  }

  if (state.activeTask) {
    return {
      ...state,
      activityLog: pushLog(
        state.activityLog,
        `Already busy with ${state.activeTask.label} (${Math.ceil(remainingMs(state.activeTask) / 1000)}s left).`,
      ),
    }
  }

  if (!canRunAction(state, action, registries)) {
    return {
      ...state,
      activityLog: pushLog(state.activityLog, `Cannot start ${action.name}.`),
    }
  }

  const now = Date.now()
  const durationMs = calculateActionDurationMs(action, state, registries)
  return {
    ...state,
    activeTask: {
      type: 'action',
      targetId: action.id,
      label: action.name,
      startedAt: now,
      completesAt: now + durationMs,
    },
    activityLog: pushLog(state.activityLog, `Started ${action.name} (${Math.ceil(durationMs / 1000)}s).`),
  }
}

const applyActionRewards = (
  state: PlayerState,
  registries: RuntimeRegistries,
  action: ActionDefinition,
): { state: PlayerState; completionMessage: string } => {
  const xpSkillId = action.xpSkillId ?? action.skillId
  let next = consumeItemRequirements(state, action.requirements)
  next = addXp(next, xpSkillId, action.rewards.xp)

  for (const drop of action.rewards.items ?? []) {
    const adjustedChance = calculateSkillDropChance(drop.chance, next, registries)
    if (Math.random() <= adjustedChance) {
      const rolledQty = rollDrop(drop.minQty, drop.maxQty)
      const adjustedQty = calculateSkillDropQuantity(
        rolledQty,
        action,
        next,
        registries,
        Math.random,
      )
      next = addItem(next, drop.itemId, adjustedQty)
    }
  }

  let completionMessage = `Completed ${action.name}.`

  if (action.combat) {
    const creature = registries.combatRegistry.creaturesById.get(action.combat.creatureId)
    if (creature) {
      const combatResult = resolveCombat(creature, next, registries, Math.random)

      if (combatResult.won) {
        const bonusXp = Math.max(1, Math.round(creature.xpReward * combatResult.xpMultiplier))
        next = addXp(next, xpSkillId, bonusXp)

        for (const drop of creature.dropTable) {
          const adjustedChance =
            calculateSkillDropChance(drop.chance, next, registries) * (0.75 + combatResult.victoryChance * 0.5)

          if (Math.random() <= Math.min(1, adjustedChance)) {
            const rolledQty = rollDrop(drop.minQty, drop.maxQty)
            const skillAdjustedQty = calculateSkillDropQuantity(
              rolledQty,
              action,
              next,
              registries,
              Math.random,
            )
            const finalQty = scaleQuantity(skillAdjustedQty, combatResult.lootMultiplier)
            next = addItem(next, drop.itemId, finalQty)
          }
        }

        completionMessage = `Completed ${action.name}. Won against ${creature.name} (${Math.round(combatResult.victoryChance * 100)}% win chance).`
      } else {
        const consolationXp = Math.max(1, Math.round(creature.xpReward * 0.2))
        next = addXp(next, xpSkillId, consolationXp)
        completionMessage = `Completed ${action.name}. Lost against ${creature.name} (${Math.round(combatResult.victoryChance * 100)}% win chance).`
      }
    }
  }

  return {
    state: next,
    completionMessage,
  }
}

export const completeReadyTask = (
  state: PlayerState,
  registries: RuntimeRegistries,
  now: number,
): PlayerState => {
  if (!state.activeTask || state.activeTask.completesAt > now) {
    return state
  }

  const action = registries.skillRegistry.actionsById.get(state.activeTask.targetId)
  if (!action) {
    return {
      ...state,
      activeTask: null,
      activityLog: pushLog(state.activityLog, `Action no longer exists.`),
    }
  }

  if (!canRunAction(state, action, registries)) {
    return {
      ...state,
      activeTask: null,
      activityLog: pushLog(state.activityLog, `Action ${action.name} failed due to changed requirements.`),
    }
  }

  const cleared = { ...state, activeTask: null }
  const rewarded = applyActionRewards(cleared, registries, action)
  let next: PlayerState = {
    ...rewarded.state,
    activityLog: pushLog(rewarded.state.activityLog, rewarded.completionMessage),
  }

  const shouldRepeat = next.repeatActionById[action.id] === true
  if (shouldRepeat && canRunAction(next, action, registries)) {
    const durationMs = calculateActionDurationMs(action, next, registries)
    next = {
      ...next,
      activeTask: {
        type: 'action',
        targetId: action.id,
        label: action.name,
        startedAt: now,
        completesAt: now + durationMs,
      },
      activityLog: pushLog(
        next.activityLog,
        `Repeating ${action.name} (${Math.ceil(durationMs / 1000)}s).`,
      ),
    }
  }

  return next
}
