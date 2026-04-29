import type { SkillDefinition } from '../../../core/types'
import { woodcuttingActions } from './actions'
import { woodcuttingItems } from './items'

const woodcuttingSkill: SkillDefinition = {
  id: 'woodcutting:skill/core',
  name: 'Woodcutting',
  description: 'Harvest logs from trees to support future crafting and firemaking loops.',
  kind: 'gathering',
  items: woodcuttingItems,
  creatures: [],
  actions: woodcuttingActions,
}

export default woodcuttingSkill
