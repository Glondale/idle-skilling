import { resolveCombat } from '../../core/calculations'
import { canRunAction } from '../../core/state/gameState'
import { calculateActionDurationMs } from '../../core/timing'
import type { PlayerState, RuntimeRegistries } from '../../core/types'
import Panel from '../components/Panel'
import TaskProgress from '../components/TaskProgress'

interface CombatScreenProps {
  state: PlayerState
  registries: RuntimeRegistries
  onRunAction: (actionId: string) => void
  onSetRepeatAction: (actionId: string, enabled: boolean) => void
}

const CombatScreen = ({
  state,
  registries,
  onRunAction,
  onSetRepeatAction,
}: CombatScreenProps) => (
  <Panel
    title="Combat"
    subtitle="Combat shell is populated only from combat actions in skill content"
  >
    <ul className="list-grid">
      {registries.combatRegistry.combatActions.map((action) => {
        const creature = action.combat
          ? registries.combatRegistry.creaturesById.get(action.combat.creatureId)
          : undefined

        const available = canRunAction(state, action, registries)
        const isRunning = state.activeTask?.type === 'action' && state.activeTask.targetId === action.id
        const isBusy = state.activeTask !== null
        const durationMs = calculateActionDurationMs(action, state, registries)
        const combatPreview = creature
          ? resolveCombat(creature, state, registries, () => 0)
          : undefined
        const requirementLines = (action.requirements ?? []).flatMap((requirement) => {
          if (requirement.type === 'skill-level') {
            const requiredSkill = registries.skillRegistry.skillsById.get(requirement.skillId)
            const skillName = requiredSkill?.name ?? requirement.skillId
            return [`Level ${requirement.level} ${skillName}`]
          }

          if (requirement.type === 'item') {
            const requiredItem = registries.inventoryRegistry.itemsById.get(requirement.itemId)
            const itemName = requiredItem?.name ?? requirement.itemId
            return [`${requirement.quantity}x ${itemName}`]
          }

          return []
        })

        return (
          <li key={action.id}>
            <strong>{action.name}</strong>
            <p>{action.description}</p>
            <p>Action time: {Math.ceil(durationMs / 1000)}s</p>
            {requirementLines.length > 0 ? <p>Requirements: {requirementLines.join(' | ')}</p> : null}
            {creature ? (
              <p>
                Target: {creature.name} | Stats {creature.attack}/{creature.defense} | XP bonus{' '}
                {creature.xpReward}
              </p>
            ) : null}
            {combatPreview ? (
              <p>
                Win chance {Math.round(combatPreview.victoryChance * 100)}% | Hit chance {Math.round(combatPreview.hitChance * 100)}% | Expected damage taken {combatPreview.expectedDamageTaken.toFixed(1)}
              </p>
            ) : null}
            {combatPreview ? (
              <p>
                Reward scaling: XP x{combatPreview.xpMultiplier.toFixed(2)} | Loot x{combatPreview.lootMultiplier.toFixed(2)}
              </p>
            ) : null}

            <label className="repeat-toggle">
              <input
                type="checkbox"
                checked={state.repeatActionById[action.id] ?? false}
                onChange={(event) => onSetRepeatAction(action.id, event.target.checked)}
              />
              Repeat action
            </label>

            {isRunning && state.activeTask ? <TaskProgress task={state.activeTask} /> : null}

            <button type="button" disabled={!available || isBusy} onClick={() => onRunAction(action.id)}>
              {isRunning ? 'Running...' : 'Engage'}
            </button>
          </li>
        )
      })}
    </ul>
  </Panel>
)

export default CombatScreen
