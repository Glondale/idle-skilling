import type { SkillDefinition } from '../../../core/types'
import { miningActions } from './actions'
import { miningItems } from './items'

const miningSkill: SkillDefinition = {
  id: 'mining:skill/core',
  name: 'Mining',
  description: 'Extract ores from rich stone deposits around the frontier.',
  kind: 'gathering',
  items: miningItems,
  creatures: [],
  actions: miningActions,
}

export default miningSkill
