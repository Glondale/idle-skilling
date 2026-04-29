export const MAX_LEVEL = 99

const buildXpTable = (): number[] => {
  const table = new Array<number>(MAX_LEVEL + 1).fill(0)
  let points = 0

  table[1] = 0
  for (let level = 2; level <= MAX_LEVEL; level += 1) {
    const n = level - 1
    points += Math.floor(n + 300 * Math.pow(2, n / 7))
    table[level] = Math.floor(points / 4)
  }

  return table
}

const XP_TABLE = buildXpTable()

export const levelFromXp = (xp: number): number => {
  const safeXp = Math.max(0, xp)

  for (let level = MAX_LEVEL; level >= 1; level -= 1) {
    if (safeXp >= XP_TABLE[level]) {
      return level
    }
  }

  return 1
}

export const xpForLevel = (level: number): number => {
  const clampedLevel = Math.min(MAX_LEVEL, Math.max(1, Math.floor(level)))
  return XP_TABLE[clampedLevel]
}
