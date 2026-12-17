import { STORM_COMMANDER_PIECE_VALUES as values } from '../tactics/encounterConstants'
import { getAllLegalEncounterMoves } from '../tactics/encounterMovement'
import { advanceEncounterTurn, evaluateEncounterStatus } from '../objectives/encounterObjectives'

export const ships = {
  odds: ['Rook', 'r'], switch: ['Knight', 'n'], pip: ['Pawn 1', 'p'],
  wick: ['Pawn 2', 'p'], bell: ['Captured Rook', 'r'], loan: ['Borrowed Pawn', 'p'],
}

export const missions = [
  {
    title: 'Grand Theft Transit', size: 5, cap: 6, enemy: 'robocorp', commander: 'fenris-scry',
    slots: { odds: 'A1', switch: 'D1', pip: 'B2', wick: 'D2' },
    opposition: ['rC5', 'nE5', 'pC3', 'pB4'],
    objective: { type: 'destroyTarget', targetPieceId: 'rC5', text: 'Take the marked courier. Follow the mark if it moves.' },
    hint: 'Tap the Pawn at B2. Step to B3 or capture diagonally on C3.',
    defeat: 'Missed the last jump. I’ll get us another approach.',
    opening: [
      ['Engineer', 'We’ve got fuel for one jump. Anyone got the money to buy one?'],
      ['Captain', 'Blue courier. The marked Rook has the jump clearance. Take out its drive.'],
      ['Corporate', 'I know that voice. Commander, repeat your last transmission.'],
    ],
  },
  {
    title: 'Four Rings', size: 6, cap: 5, enemy: 'rebel', commander: 'thalia-mott',
    slots: { odds: 'A1', switch: 'D1', pip: 'B2', wick: 'E2', bell: 'F1' },
    opposition: ['bA6', 'nD6', 'pC5', 'pE5'],
    objective: { type: 'surviveTurns', turnsRequired: 4, turnsElapsed: 0, text: 'Keep one ship alive through four enemy turns.' },
    hint: 'Ships in reserve stay safe. A fresh Rook can break the blockade ahead.',
    defeat: 'Signal’s gone. Ferry, stay dark.',
    opening: [
      ['Engineer', 'Four rings and I can peel the tracker off the clearance.'],
      ['Rebel', 'You get one more ring. Then I put a hole in every dish you’ve got.'],
      ['Captain', 'Buy him four, Commander. Keep somebody flying.'],
    ],
  },
  {
    title: 'One Fare, Thirty-Six Riders', size: 7, cap: 8, enemy: 'imperial', commander: 'admiral-bishop-john-trace',
    slots: { bell: 'F1', odds: 'A1', switch: 'C1', pip: 'B2', wick: 'E2', loan: 'E1' },
    opposition: ['rD7', 'bF7', 'nB6', 'pE5'],
    objective: { type: 'escapeToSquare', extractionSquare: { x: 6, y: 0 }, text: 'Reach G7 with any ship to pull the ferry through.' },
    hint: 'One ship opens the wake for everyone. Destroying the blockade also clears the lane.',
    defeat: 'Close the gate.',
    opening: [
      ['Admiral', 'Clearance covers one vessel. Separate from the ferry and you may proceed.'],
      ['Captain', 'How many ships can they see on radar?'],
      ['Engineer', 'One very long one. Get anybody to G7 and I’ll light the tow.'],
    ],
  },
]

export function dialogue(run) {
  if (run.phase === 'opening') return missions[run.index].opening
  if (run.index === 0) return [
    ['Engineer', 'One slightly used courier. Listen to this. It plays a little tune when you turn the key.'],
    ['Ferry', 'Thirty-six passengers aboard. We’re still waiting for the all-clear.'],
    ['Captain', 'Play that again.'],
    ['Rebel', 'Pirates, kill that transmitter! Every time it rings, the Imperium gets a fix on my ferry.'],
    ['Engineer', 'Clearance copied to the tender. The captured Rook is ours. Deploy it now or save it for the blockade.'],
  ]
  if (run.index === 1) return [
    ['Engineer', run.earlyClear
      ? 'No jamming left. Cracked it early. Thirty-six names, Captain. They’ve even billed the kids.'
      : 'Tracker’s off. Thirty-six names on this thing, Captain. They’ve even billed the kids.'],
    ['Rebel', 'You’ve got a clean pass. We’ve got a slow boat. What’s your price?'],
    ['Captain', 'Fall in behind us. Keep your lights off.'],
    ['Engineer', !run.fleet.includes('bell') ? 'Saved the tune before we lost her. I can play it through any ship we’ve got.'
      : run.active.includes('bell') ? 'The captured Rook made it. One more dent to fix.'
        : 'Dust covers off the captured Rook. Ready to deploy.'],
  ]
  return [
    ['Engineer', run.lead ? ships[run.lead][0] + ' lit the beacon. We’re through. Counting hulls now.' : 'Lane’s clear. Counting hulls now.'],
    ['Captain', 'Count the passengers first.'],
    ['Engineer', 'Thirty-six. I counted twice.'],
    ['Engineer', run.fleet.includes('pip') ? 'They’re waving from the ferry. Our Pawn is flashing its lights back.' : 'They saw us lose the Pawn. The ferry just dipped its lights in salute.'],
    ['Corporate', 'There you are. I knew I’d recognize my own voice.'],
  ]
}

export const cost = ids => ids.reduce((sum, id) => sum + values[ships[id][1]], 0)

export function newRun() {
  const fleet = Object.keys(missions[0].slots)
  return { index: 0, phase: 'opening', line: 0, fleet, active: fleet, lost: [], casualties: [] }
}

export function available(run) {
  return run.index === 2 && run.fleet.length === 1 ? [...run.fleet, 'loan'] : run.fleet
}

export function slot(index, active, id) {
  if (index === 1 && id === 'bell' && !active.includes('odds')) return 'A1'
  if (index === 2 && id === 'odds' && !active.includes('bell')) return 'F1'
  return missions[index].slots[id]
}

export function formation(run) {
  const { size, enemy, opposition } = missions[run.index]
  const square = pos => ({ x: pos.charCodeAt(0) - 65, y: size - Number(pos[1]) })
  return [
    ...run.active.map(id => ({
      id, name: ships[id][0], type: ships[id][1], faction: 'pirate',
      square: square(slot(run.index, run.active, id)),
    })),
    ...opposition.map(id => ({ id, type: id[0], faction: enemy, square: square(id.slice(1)) })),
  ]
}

export function advanceScene(run, settings) {
  if (run.phase === 'opening') {
    const m = missions[run.index]
    const difficulty = run.difficulty ?? { mode: settings.mode, level: settings.level }
    return { ...run, phase: 'battle', difficulty, battle: {
      id: 'ferry-' + run.index, story: true, difficulty, enemyCommanderId: m.commander,
      board: { width: m.size, height: m.size }, pieces: formation(run),
      title: m.title, intro: m.hint, objective: m.objective, status: 'active',
      playerFaction: 'pirate', currentFaction: 'pirate', round: 1, capturedValueByPlayer: 0,
      turnOrder: ['pirate', m.enemy], factions: ['pirate', m.enemy],
    } }
  }
  if (run.index === 2) return { ...run, phase: 'complete' }
  const next = { ...run, index: run.index + 1, phase: 'deploy', line: 0, difficulty: null }
  const active = []
  const mission = missions[next.index]
  for (const id of Object.keys(mission.slots)) {
    if (available(next).includes(id) && cost([...active, id]) <= mission.cap) active.push(id)
  }
  return { ...next, active }
}

export function settle(run, battle) {
  if (run.phase !== 'battle') return run
  if (battle.status === 'active') {
    if (!getAllLegalEncounterMoves(battle, battle.currentFaction).length) {
      if (!getAllLegalEncounterMoves(battle, battle.currentFaction === 'pirate' ? battle.turnOrder[1] : 'pirate').length) {
        return { ...run, battle: null, phase: 'blocked' }
      }
      const passed = evaluateEncounterStatus(advanceEncounterTurn(battle))
      return settle(run, { ...passed, passed: battle.currentFaction })
    }
    return { ...run, battle }
  }
  if (battle.status === 'lost') return { ...run, phase: 'lost', battle: null }
  const casualties = run.active.filter(id => !battle.pieces.some(p => p.id === id))
  const fleet = run.fleet.filter(id => !casualties.includes(id))
  if (run.index === 0) fleet.push('bell')
  const lead = battle.pieces.find(p => p.faction === 'pirate' && p.square.x === 6 && p.square.y === 0)?.id
  const earlyClear = run.index === 1 && battle.objective?.turnsElapsed < missions[1].objective.turnsRequired
  return { ...run, phase: 'after', line: 0, battle: null, fleet, lead, earlyClear, casualties, lost: [...run.lost, ...casualties] }
}
