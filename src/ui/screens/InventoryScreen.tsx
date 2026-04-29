import { useMemo, useState } from 'react'
import { getEffectiveStats } from '../../core/state/gameState'
import type { EquipmentSlot, PlayerState, RuntimeRegistries } from '../../core/types'
import ItemStatsBlock from '../components/ItemStatsBlock'
import Panel from '../components/Panel'

interface InventoryScreenProps {
  state: PlayerState
  registries: RuntimeRegistries
  onEquip: (itemId: string) => void
  onUnequip: (slot: EquipmentSlot) => void
}

type InventoryTab = 'items' | 'equipment' | 'stats'

const equipmentSlots: EquipmentSlot[] = ['weapon', 'shield', 'head', 'body', 'legs', 'tool']

const InventoryScreen = ({ state, registries, onEquip, onUnequip }: InventoryScreenProps) => {
  const [selectedTab, setSelectedTab] = useState<InventoryTab>('items')
  const stacks = Object.entries(state.inventory)
    .filter(([, quantity]) => quantity > 0)
    .map(([itemId, quantity]) => ({
      item: registries.inventoryRegistry.itemsById.get(itemId),
      quantity,
      itemId,
    }))
  const effectiveStats = useMemo(
    () => getEffectiveStats(state, registries),
    [registries, state],
  )
  const equippedItems = equipmentSlots.map((slot) => {
    const itemId = state.equippedBySlot[slot]
    return {
      slot,
      itemId,
      item: itemId ? registries.inventoryRegistry.itemsById.get(itemId) : undefined,
    }
  })
  const skillPowerLines = registries.skillRegistry.skills.map((skill) => ({
    skill,
    power: effectiveStats.skillPowerBySkill[skill.id] ?? 0,
    efficiency: effectiveStats.skillEfficiencyBySkill[skill.id] ?? 0,
  }))

  return (
    <Panel title="Inventory" subtitle="Stacks are resolved from item IDs through InventoryRegistry">
      <div className="tab-row">
        <button
          type="button"
          className={selectedTab === 'items' ? 'active' : ''}
          onClick={() => setSelectedTab('items')}
        >
          Items ({stacks.length})
        </button>
        <button
          type="button"
          className={selectedTab === 'equipment' ? 'active' : ''}
          onClick={() => setSelectedTab('equipment')}
        >
          Equipment
        </button>
        <button
          type="button"
          className={selectedTab === 'stats' ? 'active' : ''}
          onClick={() => setSelectedTab('stats')}
        >
          Stats
        </button>
      </div>

      {selectedTab === 'items' ? (
        stacks.length === 0 ? (
          <p className="empty-state">Inventory is empty. Run actions to collect resources.</p>
        ) : (
          <ul className="list-grid">
            {stacks.map(({ item, quantity, itemId }) => (
              <li key={itemId}>
                <strong>{item?.name ?? itemId}</strong>
                <span>{quantity}</span>
                <p>{item?.description ?? 'Unknown item definition'}</p>
                <ItemStatsBlock item={item} />
                {item?.equipment ? (
                  <button type="button" onClick={() => onEquip(itemId)}>
                    Equip
                  </button>
                ) : null}
              </li>
            ))}
          </ul>
        )
      ) : null}

      {selectedTab === 'equipment' ? (
        <ul className="list-grid">
          {equippedItems.map(({ slot, item, itemId }) => (
            <li key={slot}>
              <strong>{slot[0].toUpperCase() + slot.slice(1)}</strong>
              {item ? (
                <>
                  <p>{item.name}</p>
                  <p>{item.description}</p>
                  <ItemStatsBlock item={item} />
                  <button type="button" onClick={() => onUnequip(slot)}>
                    Unequip
                  </button>
                </>
              ) : (
                <p className="empty-state">Nothing equipped.</p>
              )}
              {itemId ? <p>Item ID: {itemId}</p> : null}
            </li>
          ))}
        </ul>
      ) : null}

      {selectedTab === 'stats' ? (
        <div className="card-grid">
          <article className="info-card">
            <h3>Combat + Skill Stats</h3>
            <p>Attack {effectiveStats.attack}</p>
            <p>Defense {effectiveStats.defense}</p>
            {skillPowerLines.map(({ skill, power, efficiency }) => (
              <p key={skill.id}>
                {skill.name} Power {power} | {skill.name} Efficiency {efficiency}
              </p>
            ))}
          </article>
          <article className="info-card">
            <h3>Primary Attributes</h3>
            <p>Strength {effectiveStats.strength}</p>
            <p>Perception {effectiveStats.perception}</p>
            <p>Endurance {effectiveStats.endurance}</p>
            <p>Charisma {effectiveStats.charisma}</p>
            <p>Intelligence {effectiveStats.intelligence}</p>
            <p>Agility {effectiveStats.agility}</p>
            <p>Luck {effectiveStats.luck}</p>
          </article>
          <article className="info-card">
            <h3>Stat Notes</h3>
            <p>Skill speed formula uses base time reduced by Agility and Skill Efficiency.</p>
            <p>Skill Power, Strength, Luck, and Mining Power now increase skilling resource yields.</p>
            <p>Combat uses Strength/Agility/Perception for offense and Endurance/Defense for survival.</p>
            <p>Intelligence increases combat XP scaling, while Luck and Charisma increase loot scaling.</p>
            <p>Equipped slots: {equippedItems.filter(({ item }) => item !== undefined).length} / {equipmentSlots.length}</p>
          </article>
        </div>
      ) : null}
    </Panel>
  )
}

export default InventoryScreen
