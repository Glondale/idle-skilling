import type { InventoryRegistry, SkillRegistry } from '../types'

export const buildInventoryRegistry = (
  skillRegistry: SkillRegistry,
): InventoryRegistry => ({
  itemsById: skillRegistry.itemsById,
  allItems: Array.from(skillRegistry.itemsById.values()),
})
