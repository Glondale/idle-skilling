import { CURRENT_SAVE_VERSION, type SaveFile } from './saveSchema'

const defaultBaseAttributes = {
  strength: 10,
  perception: 10,
  endurance: 10,
  charisma: 10,
  intelligence: 10,
  agility: 10,
  luck: 10,
}

const defaultSkillProfile = {
  skillPower: 0,
  skillEfficiency: 0,
}

const defaultSkillPowerBySkill = {
  'mining:skill/core': 0,
}

const defaultSkillEfficiencyBySkill = {
  'mining:skill/core': 0,
}

const withPlayerDefaults = (candidate: Partial<SaveFile>): SaveFile => {
  const player = candidate.player
  if (!player?.xpBySkill || !player.inventory || !player.activityLog) {
    throw new Error('Invalid save payload.')
  }

  const legacySkillProfile = (
    player as unknown as {
      skillProfile?: { skillPower?: number; skillEfficiency?: number }
    }
  ).skillProfile

  return {
    version: CURRENT_SAVE_VERSION,
    player: {
      ...player,
      equippedBySlot: player.equippedBySlot ?? {},
      baseAttributes: player.baseAttributes ?? defaultBaseAttributes,
      skillPowerBySkill:
        player.skillPowerBySkill ?? {
          ...defaultSkillPowerBySkill,
          'mining:skill/core': legacySkillProfile?.skillPower ?? defaultSkillProfile.skillPower,
        },
      skillEfficiencyBySkill:
        player.skillEfficiencyBySkill ?? {
          ...defaultSkillEfficiencyBySkill,
          'mining:skill/core':
            legacySkillProfile?.skillEfficiency ?? defaultSkillProfile.skillEfficiency,
        },
      timingModifiers: player.timingModifiers ?? {
        actionSpeedMultiplier: 1,
      },
      activeTask: player.activeTask ?? null,
      repeatActionById: player.repeatActionById ?? {},
    },
  }
}

export const migrateSave = (raw: unknown): SaveFile => {
  if (!raw || typeof raw !== 'object') {
    throw new Error('Invalid save payload.')
  }

  const candidate = raw as Partial<SaveFile>

  if (candidate.player && candidate.version === CURRENT_SAVE_VERSION) {
    return withPlayerDefaults(candidate)
  }

  if (candidate.player && candidate.version === 1) {
    return withPlayerDefaults(candidate)
  }

  throw new Error(
    `Unsupported save version ${String(candidate.version)}. Add migration steps before loading.`,
  )
}
