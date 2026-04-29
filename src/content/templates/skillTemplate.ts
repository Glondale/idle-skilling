import type { SkillDefinition } from '../../core/types'

const templateSkill: SkillDefinition = {
  id: 'your-skill:skill/core',
  name: 'Your Skill Name',
  description: 'Short skill summary.',
  kind: 'gathering',
  items: [
    {
      id: 'your-skill:item/example-item',
      skillId: 'your-skill:skill/core',
      name: 'Example Item',
      description: 'Describe what this item does.',
      category: 'resource',
    },
  ],
  creatures: [],
  actions: [
    {
      id: 'your-skill:action/example-action',
      skillId: 'your-skill:skill/core',
      name: 'Example Action',
      description: 'Describe what the action does.',
      durationMs: 2000,
      rewards: {
        xp: 10,
        items: [
          {
            itemId: 'your-skill:item/example-item',
            minQty: 1,
            maxQty: 1,
            chance: 1,
          },
        ],
      },
    },
  ],
}

export default templateSkill
