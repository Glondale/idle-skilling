import type { PlayerState } from '../types'

export const CURRENT_SAVE_VERSION = 2

export interface SaveFile {
  version: number
  player: PlayerState
}
