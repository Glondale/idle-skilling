import { describe, expect, it } from 'vitest'
import {
  calculateSkillCycleDurationMs,
  calculateSkillDropQuantity,
  resolveCombat,
} from './calculations'
import { createRuntimeRegistries } from './runtime'
import { createInitialPlayerState } from './state/gameState'
import type { ActionDefinition, CreatureDefinition } from './types'

const testAction: ActionDefinition = {
  id: 'mining:action/test-node',
  skillId: 'mining:skill/core',
  name: 'Test Node',
  description: 'Used for math validation only.',
  durationMs: 1000,
  rewards: {
    xp: 1,
  },
}

const testCreature: CreatureDefinition = {
  id: 'combat:creature/test',
  skillId: 'combat:skill/core',
  name: 'Test Creature',
  maxHp: 20,
  attack: 8,
  defense: 8,
  xpReward: 10,
  dropTable: [],
}

describe('calculations', () => {
  it('reduces cycle duration with agility and skill efficiency', () => {
    const registries = createRuntimeRegistries()
    const baseState = createInitialPlayerState(registries)
    const boostedState = {
      ...baseState,
      baseAttributes: {
        ...baseState.baseAttributes,
        agility: 30,
      },
      skillEfficiencyBySkill: {
        ...baseState.skillEfficiencyBySkill,
        'mining:skill/core': 4,
      },
    }

    const baselineDuration = calculateSkillCycleDurationMs(testAction, baseState, registries)
    const boostedDuration = calculateSkillCycleDurationMs(testAction, boostedState, registries)

    expect(boostedDuration).toBeLessThan(baselineDuration)
  })

  it('increases skilling quantity with skill power and primary stats', () => {
    const registries = createRuntimeRegistries()
    const baseState = createInitialPlayerState(registries)
    const boostedState = {
      ...baseState,
      baseAttributes: {
        ...baseState.baseAttributes,
        strength: 60,
        luck: 40,
      },
      skillPowerBySkill: {
        ...baseState.skillPowerBySkill,
        'mining:skill/core': 80,
      },
    }

    const baseQty = calculateSkillDropQuantity(2, testAction, baseState, registries, () => 0)
    const boostedQty = calculateSkillDropQuantity(2, testAction, boostedState, registries, () => 0)

    expect(boostedQty).toBeGreaterThan(baseQty)
  })

  it('improves combat win chance for stronger stats', () => {
    const registries = createRuntimeRegistries()
    const baseState = createInitialPlayerState(registries)
    const strongState = {
      ...baseState,
      baseAttributes: {
        ...baseState.baseAttributes,
        strength: 70,
        endurance: 70,
        agility: 50,
        luck: 40,
        perception: 45,
        intelligence: 35,
      },
      skillPowerBySkill: {
        ...baseState.skillPowerBySkill,
        'combat:skill/core': 20,
      },
    }

    const weakResult = resolveCombat(testCreature, baseState, registries, () => 0.5)
    const strongResult = resolveCombat(testCreature, strongState, registries, () => 0.5)

    expect(strongResult.victoryChance).toBeGreaterThan(weakResult.victoryChance)
    expect(strongResult.xpMultiplier).toBeGreaterThan(weakResult.xpMultiplier)
  })
})
