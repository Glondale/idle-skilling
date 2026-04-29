import type { ItemDefinition } from '../../core/types'

interface ItemStatsBlockProps {
  item: ItemDefinition | undefined
}

const ItemStatsBlock = ({ item }: ItemStatsBlockProps) => {
  const equipment = item?.equipment
  if (!equipment) {
    return null
  }

  const statParts: string[] = []
  if (equipment.stats.attack) {
    statParts.push(`ATK +${equipment.stats.attack}`)
  }
  if (equipment.stats.defense) {
    statParts.push(`DEF +${equipment.stats.defense}`)
  }
  if (equipment.stats.miningPower) {
    statParts.push(`Mining Power +${equipment.stats.miningPower}`)
  }
  if (equipment.stats.miningEfficiency) {
    statParts.push(`Mining Efficiency +${equipment.stats.miningEfficiency}`)
  }
  if (equipment.stats.strength) {
    statParts.push(`STR +${equipment.stats.strength}`)
  }
  if (equipment.stats.perception) {
    statParts.push(`PER +${equipment.stats.perception}`)
  }
  if (equipment.stats.endurance) {
    statParts.push(`END +${equipment.stats.endurance}`)
  }
  if (equipment.stats.charisma) {
    statParts.push(`CHA +${equipment.stats.charisma}`)
  }
  if (equipment.stats.intelligence) {
    statParts.push(`INT +${equipment.stats.intelligence}`)
  }
  if (equipment.stats.agility) {
    statParts.push(`AGI +${equipment.stats.agility}`)
  }
  if (equipment.stats.luck) {
    statParts.push(`LCK +${equipment.stats.luck}`)
  }

  return (
    <>
      <p>Slot: {equipment.slot}</p>
      {statParts.length > 0 ? <p>Stats: {statParts.join(' | ')}</p> : null}
      {equipment.scriptId ? <p>Script: {equipment.scriptId}</p> : null}
    </>
  )
}

export default ItemStatsBlock
