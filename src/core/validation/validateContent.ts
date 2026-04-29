import { assertIdOwnedBySkill, parseNamespacedId } from '../ids'
import type { SkillDefinition } from '../types'

const pushIf = (errors: string[], condition: boolean, message: string): void => {
  if (condition) {
    errors.push(message)
  }
}

export const validateContent = (skills: SkillDefinition[]): void => {
  const errors: string[] = []
  const skillIds = new Set(skills.map((skill) => skill.id))
  const itemIds = new Set<string>()
  const creatureIds = new Set<string>()
  const actionIds = new Set<string>()

  for (const skill of skills) {
    const allIds = [
      skill.id,
      ...skill.items.map((entry) => entry.id),
      ...skill.creatures.map((entry) => entry.id),
      ...skill.actions.map((entry) => entry.id),
    ]

    for (const id of allIds) {
      const parsed = parseNamespacedId(id)
      pushIf(
        errors,
        parsed === null,
        `Invalid ID format for ${id}. Expected skill:type/localId.`,
      )
    }

    for (const item of skill.items) {
      pushIf(
        errors,
        item.skillId !== skill.id,
        `Item ${item.id} has skillId ${item.skillId} but is inside ${skill.id}.`,
      )
      pushIf(
        errors,
        !assertIdOwnedBySkill(skill.id, item.id),
        `Item ${item.id} is not namespaced to ${skill.id}.`,
      )
      pushIf(errors, itemIds.has(item.id), `Duplicate item ID: ${item.id}`)
      itemIds.add(item.id)
    }

    for (const creature of skill.creatures) {
      pushIf(
        errors,
        creature.skillId !== skill.id,
        `Creature ${creature.id} has skillId ${creature.skillId} but is inside ${skill.id}.`,
      )
      pushIf(
        errors,
        !assertIdOwnedBySkill(skill.id, creature.id),
        `Creature ${creature.id} is not namespaced to ${skill.id}.`,
      )
      pushIf(errors, creatureIds.has(creature.id), `Duplicate creature ID: ${creature.id}`)
      creatureIds.add(creature.id)
    }

    for (const action of skill.actions) {
      pushIf(
        errors,
        action.skillId !== skill.id,
        `Action ${action.id} has skillId ${action.skillId} but is inside ${skill.id}.`,
      )
      pushIf(
        errors,
        !assertIdOwnedBySkill(skill.id, action.id),
        `Action ${action.id} is not namespaced to ${skill.id}.`,
      )
      pushIf(errors, actionIds.has(action.id), `Duplicate action ID: ${action.id}`)
      pushIf(
        errors,
        !!action.xpSkillId && !skillIds.has(action.xpSkillId),
        `Action ${action.id} grants xp to unknown skill ${action.xpSkillId}.`,
      )
      actionIds.add(action.id)
    }
  }

  for (const skill of skills) {
    for (const action of skill.actions) {
      for (const drop of action.rewards.items ?? []) {
        pushIf(
          errors,
          !itemIds.has(drop.itemId),
          `Action ${action.id} rewards unknown item ${drop.itemId}.`,
        )
      }

      if (action.combat) {
        pushIf(
          errors,
          !creatureIds.has(action.combat.creatureId),
          `Action ${action.id} references unknown creature ${action.combat.creatureId}.`,
        )
      }
    }

    for (const creature of skill.creatures) {
      for (const drop of creature.dropTable) {
        pushIf(
          errors,
          !itemIds.has(drop.itemId),
          `Creature ${creature.id} drops unknown item ${drop.itemId}.`,
        )
      }
    }
  }

  if (errors.length > 0) {
    throw new Error(['Content validation failed:', ...errors].join('\n- '))
  }
}
