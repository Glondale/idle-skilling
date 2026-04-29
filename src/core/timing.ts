import {
  calculateSkillCycleDurationMs,
} from './calculations'
import type { ActionDefinition, PlayerState, RuntimeRegistries } from './types'

export const calculateActionDurationMs = (
  action: ActionDefinition,
  state: PlayerState,
  registries: RuntimeRegistries,
): number => {
  return calculateSkillCycleDurationMs(action, state, registries)
}
