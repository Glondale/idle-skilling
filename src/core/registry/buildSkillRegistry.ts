import type {
  ActionDefinition,
  CreatureDefinition,
  ItemDefinition,
  SkillDefinition,
  SkillRegistry,
} from '../types'
import { pruneSkillContent } from './pruneSkillContent'

const skillModules = import.meta.glob<{
  default: SkillDefinition
}>('../../content/skills/**/skill.ts', { eager: true })

const setUnique = <T>(map: Map<string, T>, id: string, value: T, type: string): void => {
  if (map.has(id)) {
    throw new Error(`Duplicate ${type} ID found while building registry: ${id}`)
  }
  map.set(id, value)
}

export const buildSkillRegistry = (): SkillRegistry => {
  const skills = pruneSkillContent(Object.values(skillModules).map((module) => module.default))

  const skillsById = new Map<string, SkillDefinition>()
  const itemsById = new Map<string, ItemDefinition>()
  const creaturesById = new Map<string, CreatureDefinition>()
  const actionsById = new Map<string, ActionDefinition>()

  for (const skill of skills) {
    setUnique(skillsById, skill.id, skill, 'skill')

    for (const item of skill.items) {
      setUnique(itemsById, item.id, item, 'item')
    }

    for (const creature of skill.creatures) {
      setUnique(creaturesById, creature.id, creature, 'creature')
    }

    for (const action of skill.actions) {
      setUnique(actionsById, action.id, action, 'action')
    }
  }

  return {
    skills,
    skillsById,
    itemsById,
    creaturesById,
    actionsById,
  }
}
