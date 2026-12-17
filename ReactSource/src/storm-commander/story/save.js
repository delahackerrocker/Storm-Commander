import { dialogue, formation, missions, ships } from './chapter'
import { isInsideEncounterBoard } from '../tactics/encounterMovement'

const key = 'storm-ferry-v1'
const phases = ['opening', 'deploy', 'battle', 'after', 'lost', 'blocked', 'complete']

export function loadRun() {
  try {
    const run = JSON.parse(window.localStorage.getItem(key))
    if (!Number.isInteger(run?.index) || !missions[run.index] || !phases.includes(run.phase)) return null
    if (['opening', 'after'].includes(run.phase) && (!Number.isInteger(run.line) || !dialogue(run)[run.line])) return null
    for (const ids of [run.fleet, run.active, run.casualties, run.lost]) {
      if (!Array.isArray(ids) || !ids.every(id => Object.hasOwn(ships, id))) return null
    }
    if (run.lead && !Object.hasOwn(ships, run.lead)) return null
    if (run.phase === 'battle') {
      const b = run.battle
      const m = missions[run.index]
      if (!b?.story || b.status !== 'active' || !Array.isArray(b.pieces) || !b.pieces.length ||
        b.board?.width !== m.size || b.board.height !== m.size || b.objective?.type !== m.objective.type ||
        b.turnOrder?.[0] !== 'pirate' || b.turnOrder[1] !== m.enemy || !b.turnOrder.includes(b.currentFaction)) return null
      const { extractionSquare, targetPieceId, turnsRequired } = m.objective
      if (extractionSquare && (b.objective.extractionSquare?.x !== extractionSquare.x ||
        b.objective.extractionSquare?.y !== extractionSquare.y)) return null
      if (targetPieceId && (b.objective.targetPieceId !== targetPieceId ||
        !b.pieces.some(p => p.id === targetPieceId))) return null
      if (turnsRequired && (!Number.isInteger(b.objective.turnsElapsed) ||
        b.objective.turnsElapsed < 0 || b.objective.turnsElapsed >= turnsRequired ||
        b.objective.turnsRequired !== turnsRequired)) return null
      const roster = formation(run)
      const occupied = new Set()
      for (const { id, faction, type, square } of b.pieces) {
        if (!Number.isInteger(square?.x) || !Number.isInteger(square.y) || !isInsideEncounterBoard(b.board, square) ||
          !roster.some(p => p.id === id && p.type === type && p.faction === faction)) return null
        occupied.add(square.y * m.size + square.x)
      }
      if (occupied.size !== b.pieces.length || new Set(b.pieces.map(p => p.id)).size !== b.pieces.length) return null
      // Refresh display copy in older saves without changing IDs, positions or the next turn.
      b.intro = m.hint
      b.objective.text = m.objective.text
      for (const piece of b.pieces) {
        if (piece.faction === 'pirate') piece.name = ships[piece.id][0]
      }
    }
    return run
  } catch { return null }
}

export function saveRun(run) {
  try {
    if (run?.phase === 'complete') window.localStorage.setItem(key + '-completed', JSON.stringify(run))
    if (run) window.localStorage.setItem(key, JSON.stringify(run))
    else window.localStorage.removeItem(key)
    return true
  } catch { return false }
}
