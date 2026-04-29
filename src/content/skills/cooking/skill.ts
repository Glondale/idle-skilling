import type { SkillDefinition } from '../../../core/types'

const cookingSkill: SkillDefinition = {
  id: 'cooking:skill/core',
  name: 'Cooking',
  description: 'A shell skill that tracks food preparation recipes sourced from gathering skills.',
  kind: 'crafting',
  items: [],
  creatures: [],
  actions: [],
}

export default cookingSkill
