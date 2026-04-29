import type { CombatRegistry, SkillRegistry } from '../types'

export const buildCombatRegistry = (skillRegistry: SkillRegistry): CombatRegistry => {
  const combatActions = Array.from(skillRegistry.actionsById.values()).filter(
    (action) => action.combat !== undefined,
  )

  const creatureIds = new Set(combatActions.map((action) => action.combat?.creatureId))
  const creaturesById = new Map(
    Array.from(skillRegistry.creaturesById.entries()).filter(([id]) => creatureIds.has(id)),
  )

  return {
    creaturesById,
    combatActions,
  }
}
