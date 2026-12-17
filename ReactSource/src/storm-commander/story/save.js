import { dialogue, missions, ships } from './chapter'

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
    if (run.phase === 'battle' && (!run.battle?.story || !run.battle.pieces?.length ||
      !run.battle.objective || run.battle.board?.width !== missions[run.index].size)) return null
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
