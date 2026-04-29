import { levelFromXp } from '../../core/progression/levels'
import type { SkillKind, PlayerState, RuntimeRegistries } from '../../core/types'
import Panel from '../components/Panel'

interface SkillsScreenProps {
  state: PlayerState
  registries: RuntimeRegistries
}

const CATEGORY_ORDER: SkillKind[] = ['crafting', 'gathering', 'combat', 'utility']
const CATEGORY_LABELS: Record<SkillKind, string> = {
  crafting: 'Crafting',
  gathering: 'Gathering',
  combat: 'Combat',
  utility: 'Other',
}

const SkillsScreen = ({ state, registries }: SkillsScreenProps) => {
  const skillsByKind = registries.skillRegistry.skills.reduce<Partial<Record<SkillKind, typeof registries.skillRegistry.skills>>>(
    (acc, skill) => {
      ;(acc[skill.kind] ??= []).push(skill)
      return acc
    },
    {},
  )

  return (
    <Panel
      title="Skills"
      subtitle="Skill list is auto-discovered from skill modules in src/content/skills"
    >
      {CATEGORY_ORDER.map((kind) => {
        const skills = skillsByKind[kind]
        if (!skills || skills.length === 0) return null

        return (
          <section key={kind}>
            <h2>{CATEGORY_LABELS[kind]}</h2>
            <div className="card-grid">
              {skills.map((skill) => {
                const xp = state.xpBySkill[skill.id] ?? 0
                const level = levelFromXp(xp)

                return (
                  <article key={skill.id} className="info-card">
                    <h3>{skill.name}</h3>
                    <p>{skill.description}</p>
                    <dl>
                      <dt>Level</dt>
                      <dd>{level}</dd>
                      <dt>XP</dt>
                      <dd>{xp}</dd>
                    </dl>
                  </article>
                )
              })}
            </div>
          </section>
        )
      })}
    </Panel>
  )
}

export default SkillsScreen
