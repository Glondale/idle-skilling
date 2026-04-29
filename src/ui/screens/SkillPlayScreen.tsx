import { useEffect, useState } from 'react'
import { canRunAction } from '../../core/state/gameState'
import { calculateActionDurationMs } from '../../core/timing'
import { levelFromXp } from '../../core/progression/levels'
import type { PlayerState, RuntimeRegistries } from '../../core/types'
import ItemStatsBlock from '../components/ItemStatsBlock'
import Panel from '../components/Panel'
import TaskProgress from '../components/TaskProgress'

type ActionGroupTab = {
  id: string
  label: string
}

const shellActionTabs: Record<string, ActionGroupTab[]> = {
  'smithing:skill/core': [
    { id: 'bars', label: 'Bars' },
    { id: 'weapons', label: 'Weapons' },
    { id: 'armor', label: 'Armor' },
    { id: 'other', label: 'Other' },
  ],
}

interface SkillPlayScreenProps {
  state: PlayerState
  registries: RuntimeRegistries
  skillId: string
  onRunAction: (actionId: string) => void
  onSetRepeatAction: (actionId: string, enabled: boolean) => void
}

const SkillPlayScreen = ({
  state,
  registries,
  skillId,
  onRunAction,
  onSetRepeatAction,
}: SkillPlayScreenProps) => {
  const skill = registries.skillRegistry.skillsById.get(skillId)
  const [selectedGroupId, setSelectedGroupId] = useState<string | null>(null)

  if (!skill) {
    return (
      <Panel title="Skill" subtitle="Unknown skill selection.">
        <p className="empty-state">Selected skill does not exist in the current registry.</p>
      </Panel>
    )
  }

  const xp = state.xpBySkill[skill.id] ?? 0
  const level = levelFromXp(xp)
  const matchedActions = Array.from(registries.skillRegistry.actionsById.values()).filter(
    (action) => {
      const xpTargetMatches = (action.xpSkillId ?? action.skillId) === skill.id
      const hasSkillGateForSelectedSkill = (action.requirements ?? []).some(
        (requirement) =>
          requirement.type === 'skill-level' && requirement.skillId === skill.id,
      )

      return xpTargetMatches || hasSkillGateForSelectedSkill
    },
  )
  const actionTabs = skill.kind === 'crafting' ? shellActionTabs[skill.id] ?? [] : []
  const activeGroupId = selectedGroupId ?? actionTabs[0]?.id ?? null
  const visibleActions =
    actionTabs.length === 0 || activeGroupId === null
      ? matchedActions
      : matchedActions.filter((action) => (action.menuGroup ?? 'other') === activeGroupId)

  useEffect(() => {
    if (actionTabs.length === 0) {
      if (selectedGroupId !== null) {
        setSelectedGroupId(null)
      }
      return
    }

    const nextGroupId = actionTabs[0]?.id ?? null
    const groupStillValid = actionTabs.some((tab) => tab.id === selectedGroupId)

    if (!groupStillValid && nextGroupId !== selectedGroupId) {
      setSelectedGroupId(nextGroupId)
    }
  }, [actionTabs, selectedGroupId, skill.id])

  return (
    <Panel title={skill.name} subtitle={skill.description}>
      <div className="card-grid">
        <article className="info-card">
          <h3>Progress</h3>
          <p>Level {level}</p>
          <p>XP {xp}</p>
        </article>
        <article className="info-card">
          <h3>Actions</h3>
          <p>{visibleActions.length}</p>
        </article>
      </div>

      {actionTabs.length > 0 ? (
        <div className="tab-row">
          {actionTabs.map((tab) => {
            const count = matchedActions.filter((action) => (action.menuGroup ?? 'other') === tab.id).length
            const active = tab.id === activeGroupId

            return (
              <button
                key={tab.id}
                type="button"
                className={active ? 'active' : ''}
                onClick={() => setSelectedGroupId(tab.id)}
              >
                {tab.label} ({count})
              </button>
            )
          })}
        </div>
      ) : null}

      <ul className="list-grid">
        {visibleActions.length === 0 ? (
          <li>
            <strong>No actions in this group</strong>
            <p>Recipes for this tab have not been added yet.</p>
          </li>
        ) : null}
        {visibleActions.map((action) => {
          const available = canRunAction(state, action, registries)
          const isRunning =
            state.activeTask?.type === 'action' && state.activeTask.targetId === action.id
          const isBusy = state.activeTask !== null
          const durationMs = calculateActionDurationMs(action, state, registries)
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
          const requirementItems = (action.requirements ?? [])
            .filter((requirement) => requirement.type === 'item')
            .map((requirement) => ({
              requirement,
              item: registries.inventoryRegistry.itemsById.get(requirement.itemId),
            }))
          const rewardItems = (action.rewards.items ?? []).map((drop) => ({
            drop,
            item: registries.inventoryRegistry.itemsById.get(drop.itemId),
          }))

          return (
            <li key={action.id}>
              <strong>{action.name}</strong>
              <p>{action.description}</p>
              <p>Action time: {Math.ceil(durationMs / 1000)}s</p>
              {requirementLines.length > 0 ? (
                <p>Requirements: {requirementLines.join(' | ')}</p>
              ) : null}
              {requirementItems.length > 0 ? (
                <div>
                  {requirementItems.map(({ requirement, item }) => {
                    const itemName = item?.name ?? requirement.itemId

                    return (
                      <div key={requirement.itemId}>
                        <p>
                          Required item: {itemName} x{requirement.quantity}
                        </p>
                        <ItemStatsBlock item={item} />
                      </div>
                    )
                  })}
                </div>
              ) : null}

              {rewardItems.length > 0 ? (
                <div>
                  <p>Rewards:</p>
                  {rewardItems.map(({ drop, item }) => {
                    const rewardName = item?.name ?? drop.itemId
                    const qtyLabel =
                      drop.minQty === drop.maxQty
                        ? `${drop.minQty}`
                        : `${drop.minQty}-${drop.maxQty}`

                    return (
                      <div key={drop.itemId}>
                        <p>
                          {rewardName} x{qtyLabel}
                        </p>
                        <ItemStatsBlock item={item} />
                      </div>
                    )
                  })}
                </div>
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

              <button
                type="button"
                disabled={!available || isBusy}
                onClick={() => onRunAction(action.id)}
              >
                {isRunning ? 'Running...' : 'Start Action'}
              </button>
            </li>
          )
        })}
      </ul>
    </Panel>
  )
}

export default SkillPlayScreen
