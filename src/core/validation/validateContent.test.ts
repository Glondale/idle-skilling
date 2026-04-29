import { describe, expect, it } from 'vitest'
import { validateContent } from './validateContent'
import type { SkillDefinition } from '../types'

const baseSkill: SkillDefinition = {
  id: 'alchemy:skill/core',
  name: 'Alchemy',
  description: 'Mix reagents into useful compounds.',
  kind: 'crafting',
  items: [
    {
      id: 'alchemy:item/reagent',
      skillId: 'alchemy:skill/core',
      name: 'Reagent',
      description: 'A starter material.',
      category: 'material',
    },
  ],
  creatures: [],
  actions: [
    {
      id: 'alchemy:action/brew',
      skillId: 'alchemy:skill/core',
      name: 'Brew Tonic',
      description: 'A simple recipe for testing.',
      durationMs: 1000,
      rewards: {
        xp: 12,
        items: [{ itemId: 'alchemy:item/reagent', minQty: 1, maxQty: 1, chance: 1 }],
      },
    },
  ],
}

describe('validateContent', () => {
  it('passes valid content', () => {
    expect(() => validateContent([baseSkill])).not.toThrow()
  })

  it('fails unknown xp skill references', () => {
    const broken: SkillDefinition = {
      ...baseSkill,
      actions: [
        {
          ...baseSkill.actions[0],
          xpSkillId: 'blacksmithing:skill/core',
        },
      ],
    }

    expect(() => validateContent([broken])).toThrow(/unknown skill/i)
  })

  it('fails unknown action reward item references', () => {
    const broken: SkillDefinition = {
      ...baseSkill,
      actions: [
        {
          ...baseSkill.actions[0],
          rewards: {
            xp: 5,
            items: [
              {
                itemId: 'alchemy:item/does-not-exist',
                minQty: 1,
                maxQty: 1,
                chance: 1,
              },
            ],
          },
        },
      ],
    }

    expect(() => validateContent([broken])).toThrow(/unknown item/i)
  })
})
