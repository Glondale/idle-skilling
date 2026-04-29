import type { SkillDefinition } from '../types'

/**
 * Removes actions and items that cannot be satisfied or obtained due to missing skills.
 * This allows skill modules to be deleted without crashing the game.
 *
 * Action pruning rules:
 *  1. Action grants XP to a skill that isn't installed → drop
 *  2. Action requires a skill-level gate for a skill that isn't installed → drop
 *  3. Action requires an item that isn't registered (owned by a missing skill) → drop
 *
 * Item pruning (runs after action pruning):
 *  4. Item is not rewarded by any surviving action and not dropped by any creature → drop
 */
export const pruneSkillContent = (skills: SkillDefinition[]): SkillDefinition[] => {
  const skillIds = new Set(skills.map((s) => s.id))
  const itemIds = new Set(skills.flatMap((s) => s.items.map((i) => i.id)))

  // Pass 1: prune actions
  const afterActionPrune = skills.map((skill) => {
    const prunedActions = skill.actions.filter((action) => {
      if (action.xpSkillId && !skillIds.has(action.xpSkillId)) return false

      if (action.requirements) {
        for (const req of action.requirements) {
          if (req.type === 'skill-level' && !skillIds.has(req.skillId)) return false
          if (req.type === 'item' && !itemIds.has(req.itemId)) return false
        }
      }

      return true
    })

    if (prunedActions.length === skill.actions.length) return skill
    return { ...skill, actions: prunedActions }
  })

  // Pass 2: build set of obtainable item IDs (rewarded by a surviving action or creature drop)
  const obtainableItemIds = new Set<string>()

  for (const skill of afterActionPrune) {
    for (const action of skill.actions) {
      for (const drop of action.rewards.items ?? []) {
        obtainableItemIds.add(drop.itemId)
      }
    }
    for (const creature of skill.creatures) {
      for (const drop of creature.dropTable) {
        obtainableItemIds.add(drop.itemId)
      }
    }
  }

  // Pass 3: prune items that can never be obtained
  return afterActionPrune.map((skill) => {
    const prunedItems = skill.items.filter((item) => obtainableItemIds.has(item.id))
    if (prunedItems.length === skill.items.length) return skill
    return { ...skill, items: prunedItems }
  })
}
