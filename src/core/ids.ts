export const createNamespacedId = (
  skillId: string,
  type: string,
  localId: string,
): string => `${skillId}:${type}/${localId}`

export const namespaceFromSkillId = (skillId: string): string => {
  const [namespace] = skillId.split(':')
  return namespace ?? ''
}

export const parseNamespacedId = (
  id: string,
): { skillId: string; type: string; localId: string } | null => {
  const skillSplit = id.split(':')
  if (skillSplit.length !== 2) {
    return null
  }

  const [skillId, rest] = skillSplit
  const typeSplit = rest.split('/')
  if (typeSplit.length !== 2) {
    return null
  }

  const [type, localId] = typeSplit
  if (!skillId || !type || !localId) {
    return null
  }

  return { skillId, type, localId }
}

export const assertIdOwnedBySkill = (skillId: string, id: string): boolean => {
  const parsed = parseNamespacedId(id)
  return parsed !== null && parsed.skillId === namespaceFromSkillId(skillId)
}
