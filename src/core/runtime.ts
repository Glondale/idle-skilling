import { buildCombatRegistry } from './registry/buildCombatRegistry'
import { buildInventoryRegistry } from './registry/buildInventoryRegistry'
import { buildSkillRegistry } from './registry/buildSkillRegistry'
import { validateContent } from './validation/validateContent'
import type { RuntimeRegistries } from './types'

export const createRuntimeRegistries = (): RuntimeRegistries => {
  const skillRegistry = buildSkillRegistry()
  validateContent(skillRegistry.skills)

  const inventoryRegistry = buildInventoryRegistry(skillRegistry)
  const combatRegistry = buildCombatRegistry(skillRegistry)

  return {
    skillRegistry,
    inventoryRegistry,
    combatRegistry,
  }
}
