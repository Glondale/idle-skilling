import { useEffect, useMemo, useState } from 'react'
import { createRuntimeRegistries } from './core/runtime'
import { levelFromXp } from './core/progression/levels'
import { migrateSave } from './core/save/migrations'
import { CURRENT_SAVE_VERSION, type SaveFile } from './core/save/saveSchema'
import {
  completeReadyTask,
  createInitialPlayerState,
  equipItem,
  setActionRepeatEnabled,
  startAction,
  unequipItem,
} from './core/state/gameState'
import type { PlayerState, SkillKind } from './core/types'
import CombatScreen from './ui/screens/CombatScreen'
import InventoryScreen from './ui/screens/InventoryScreen'
import Panel from './ui/components/Panel'
import SkillPlayScreen from './ui/screens/SkillPlayScreen'

type MenuKey = 'overview' | 'inventory' | 'combat'
type Selection =
  | { type: 'menu'; key: MenuKey }
  | { type: 'skill'; skillId: string }

const SAVE_KEY = 'idle-skilling-save'

const menuEntries: { key: MenuKey; label: string }[] = [
  { key: 'overview', label: 'Overview' },
  { key: 'inventory', label: 'Inventory' },
  { key: 'combat', label: 'Combat' },
]

const SKILL_CATEGORY_ORDER: SkillKind[] = ['crafting', 'gathering', 'combat', 'utility']
const SKILL_CATEGORY_LABELS: Record<SkillKind, string> = {
  crafting: 'Crafting Skills',
  gathering: 'Gathering Skills',
  combat: 'Combat Skills',
  utility: 'Other Skills',
}

const App = () => {
  const registries = useMemo(() => createRuntimeRegistries(), [])
  const skillsByKind = useMemo(
    () =>
      registries.skillRegistry.skills.reduce<Partial<Record<SkillKind, typeof registries.skillRegistry.skills>>>(
        (acc, skill) => {
          ;(acc[skill.kind] ??= []).push(skill)
          return acc
        },
        {},
      ),
    [registries],
  )

  const [selection, setSelection] = useState<Selection>({ type: 'menu', key: 'overview' })
  const [, setRenderTick] = useState(0)
  const [state, setState] = useState<PlayerState>(() => {
    const fallback = createInitialPlayerState(registries)
    const raw = localStorage.getItem(SAVE_KEY)
    if (!raw) {
      return fallback
    }

    try {
      const save = migrateSave(JSON.parse(raw))
      const player = save.player
      // Strip inventory entries for items no longer in the registry (e.g. from deleted skills)
      const sanitizedInventory: Record<string, number> = {}
      for (const [itemId, qty] of Object.entries(player.inventory)) {
        if (registries.skillRegistry.itemsById.has(itemId)) {
          sanitizedInventory[itemId] = qty
        }
      }
      return { ...player, inventory: sanitizedInventory }
    } catch {
      return fallback
    }
  })

  useEffect(() => {
    const payload: SaveFile = {
      version: CURRENT_SAVE_VERSION,
      player: state,
    }

    localStorage.setItem(SAVE_KEY, JSON.stringify(payload))
  }, [state])

  useEffect(() => {
    const interval = window.setInterval(() => {
      const now = Date.now()
      setState((previous) => completeReadyTask(previous, registries, now))
      setRenderTick((value) => (value + 1) % 100000)
    }, 100)

    return () => window.clearInterval(interval)
  }, [registries])

  const miningXp = state.xpBySkill['mining:skill/core'] ?? 0
  const combatXp = state.xpBySkill['combat:skill/core'] ?? 0
  const totalXp = Object.values(state.xpBySkill).reduce((total, xp) => total + xp, 0)
  const coins = state.inventory['combat:item/coins'] ?? 0
  const hp = 100
  const mana = 60
  const activeTaskRemainingSeconds = state.activeTask
    ? Math.max(0, Math.ceil((state.activeTask.completesAt - Date.now()) / 1000))
    : 0

  const renderPlayArea = () => {
    if (selection.type === 'skill') {
      return (
        <SkillPlayScreen
          state={state}
          registries={registries}
          skillId={selection.skillId}
          onRunAction={(actionId) =>
            setState((previous) => startAction(previous, registries, actionId))
          }
          onSetRepeatAction={(actionId, enabled) =>
            setState((previous) => setActionRepeatEnabled(previous, actionId, enabled))
          }
        />
      )
    }

    if (selection.key === 'inventory') {
      return (
        <InventoryScreen
          state={state}
          registries={registries}
          onEquip={(itemId) => setState((previous) => equipItem(previous, registries, itemId))}
          onUnequip={(slot) =>
            setState((previous) => unequipItem(previous, registries, slot))
          }
        />
      )
    }

    if (selection.key === 'combat') {
      return (
        <CombatScreen
          state={state}
          registries={registries}
          onRunAction={(actionId) =>
            setState((previous) => startAction(previous, registries, actionId))
          }
          onSetRepeatAction={(actionId, enabled) =>
            setState((previous) => setActionRepeatEnabled(previous, actionId, enabled))
          }
        />
      )
    }

    return (
      <Panel title="Play Area" subtitle="Select a menu option or a skill from the left bar.">
        <div className="card-grid">
          <article className="info-card">
            <h3>Loaded Skills</h3>
            <p>{registries.skillRegistry.skills.length}</p>
          </article>
          <article className="info-card">
            <h3>Total XP</h3>
            <p>{totalXp}</p>
          </article>
        </div>
      </Panel>
    )
  }

  return (
    <div className="app-shell">
      <header className="top-bar">
        <div className="title-row">
          <h1>Idle Frontier</h1>
          <span className="subtitle">Topbar + leftbar layout with dynamic play area</span>
        </div>

        <div className="resource-row">
          <span className="resource-pill">HP {hp}/100</span>
          <span className="resource-pill">Mana {mana}/100</span>
          <span className="resource-pill">Coins {coins}</span>
          <span className="resource-pill">Mining Lv {levelFromXp(miningXp)}</span>
          <span className="resource-pill">Combat Lv {levelFromXp(combatXp)}</span>
          {state.activeTask ? (
            <span className="resource-pill task-pill">
              Task {state.activeTask.label} ({activeTaskRemainingSeconds}s)
            </span>
          ) : null}
        </div>
      </header>

      <div className="layout-body">
        <aside className="left-bar">
          <section className="left-group">
            <h2>Menu</h2>
            <div className="left-list">
              {menuEntries.map((entry) => {
                const active = selection.type === 'menu' && selection.key === entry.key
                return (
                  <button
                    key={entry.key}
                    type="button"
                    className={active ? 'active' : ''}
                    onClick={() => setSelection({ type: 'menu', key: entry.key })}
                  >
                    {entry.label}
                  </button>
                )
              })}
            </div>
          </section>

          <section className="left-group">
            <h2>Skills</h2>
            {SKILL_CATEGORY_ORDER.map((kind) => {
              const skills = skillsByKind[kind]
              if (!skills || skills.length === 0) {
                return null
              }

              return (
                <div key={kind} className="left-list">
                  <h3>{SKILL_CATEGORY_LABELS[kind]}</h3>
                  {skills.map((skill) => {
                    const active = selection.type === 'skill' && selection.skillId === skill.id
                    const skillXp = state.xpBySkill[skill.id] ?? 0
                    return (
                      <button
                        key={skill.id}
                        type="button"
                        className={active ? 'active' : ''}
                        onClick={() => setSelection({ type: 'skill', skillId: skill.id })}
                      >
                        {skill.name} Lv {levelFromXp(skillXp)}
                      </button>
                    )
                  })}
                </div>
              )
            })}
          </section>
        </aside>

        <main className="play-area">
          {renderPlayArea()}
          <section className="log-panel">
            <h3>Activity Log</h3>
            <ul>
              {state.activityLog.map((line, index) => (
                <li key={`${line}-${index}`}>{line}</li>
              ))}
            </ul>
          </section>
        </main>
      </div>
    </div>
  )
}

export default App
