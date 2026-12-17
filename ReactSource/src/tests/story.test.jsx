import { afterEach, expect, it } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import App from '../App'
import { advanceScene, available, cost, dialogue, missions, newRun, settle } from '../storm-commander/story/chapter'
import { loadRun, saveRun } from '../storm-commander/story/save'
import { applyEncounterMove } from '../storm-commander/objectives/encounterObjectives'
import { getAllLegalEncounterMoves } from '../storm-commander/tactics/encounterMovement'

const launch = run => advanceScene({ ...run, phase: 'opening' }, { mode: 'standard', level: 0 })
function play(run, moves) {
  for (const step of moves.split(' ')) {
    const b = run.battle
    const label = s => String.fromCharCode(65 + s.x) + (b.board.height - s.y)
    const move = getAllLegalEncounterMoves(b, b.currentFaction).find(m => label(m.from) + label(m.to) === step)
    expect(move, step).toBeDefined()
    run = settle(run, applyEncounterMove(b, move))
    saveRun(run)
    expect(loadRun()).toEqual(run)
  }
  return run
}
afterEach(() => localStorage.clear())

it('resumes legacy saves with current piece labels and the same position', () => {
  const run = launch(newRun())
  const pawn = run.battle.pieces.find(piece => piece.id === 'pip')
  pawn.name = 'Pip'
  run.battle.intro = 'Tap Pip at B2'
  saveRun(run)
  const restored = loadRun()
  expect(restored.battle.intro).toContain('Pawn at B2')
  expect(restored.battle.pieces.find(piece => piece.id === 'pip')).toMatchObject({
    name: 'Pawn 1', square: { x: 1, y: 3 },
  })
})

it('rejects missing or displaced story objectives before resuming', () => {
  const finale = launch({ ...newRun(), index: 2 })
  for (const extractionSquare of [null, { x: 0, y: 0 }]) {
    saveRun({ ...finale, battle: { ...finale.battle, objective: { ...finale.battle.objective, extractionSquare } } })
    expect(loadRun()).toBeNull()
  }
  const first = launch(newRun())
  first.battle.objective = { ...first.battle.objective, targetPieceId: 'pip' }
  saveRun(first)
  expect(loadRun()).toBeNull()
})

it('identifies G7 for touch and screen readers and preserves the rescued roster across replay', () => {
  const run = launch({ ...newRun(), index: 2, fleet: ['pip'], active: ['pip', 'loan'] })
  run.battle.pieces = run.battle.pieces.filter(p => p.id !== 'pip')
  run.battle.pieces.find(p => p.id === 'loan').square = { x: 6, y: 1 }
  saveRun(run)
  const app = render(<App />)
  fireEvent.click(screen.getByText('Continue Story'))
  expect(screen.queryByLabelText(/^G7 .*extraction/)).toHaveTextContent('G7')
  app.unmount()
  const win = play(run, 'G6G7')
  expect(win.fleet).toEqual([])
  render(<App />)
  fireEvent.click(screen.getByText('Continue Story'))
  fireEvent.click(screen.getByText('Skip scene'))
  expect(screen.getByText(/Borrowed Pawn opened/)).toBeVisible()
  fireEvent.click(screen.getByText('Replay chapter'))
  expect(loadRun()).toEqual(newRun())
  expect(JSON.parse(localStorage.getItem('storm-ferry-v1-completed'))).toMatchObject({ fleet: [], lead: 'loan' })
})

it('reports blockade destruction without inventing a ship at the beacon', () => {
  const run = launch({ ...newRun(), index: 2, fleet: ['bell'], active: ['bell'] })
  run.battle.pieces = run.battle.pieces.filter(p => ['bell', 'bF7'].includes(p.id))
  const win = play(run, 'F1F7')
  expect(dialogue(win)[0][1]).toMatch(/Lane’s clear/)
  expect(advanceScene(win).phase).toBe('complete')
})

it('rejects broken board checkpoints instead of offering a crashing Continue button', () => {
  const run = launch(newRun())
  run.battle.pieces[0].square = null
  saveRun(run)
  expect(loadRun()).toBeNull()
})

it('counts Rebel replies and fails if the fourth destroys the last deployed ship', () => {
  const run = launch({ ...newRun(), index: 1, active: ['pip'], fleet: ['pip', 'bell'] })
  const b = run.battle
  b.currentFaction = 'rebel'
  b.objective = { ...b.objective, turnsElapsed: 3 }
  b.pieces.find(p => p.id === 'nD6').square = { x: 2, y: 2 }
  saveRun(run)
  render(<App />)
  fireEvent.click(screen.getByText('Continue Story'))
  expect(screen.queryByRole('progressbar', { name: /signal/i })).toHaveAttribute('aria-valuenow', '3')
  const loss = play(run, 'C4B2')
  expect(loss.phase).toBe('lost')
  expect(loss.fleet).toEqual(['pip', 'bell'])
})

it('acknowledges early clearance and a surviving deployed courier', () => {
  const run = launch({ ...newRun(), index: 1, active: ['bell'], fleet: ['pip', 'bell'] })
  run.battle.pieces = run.battle.pieces.filter(p => ['bell', 'bA6'].includes(p.id))
  const win = play(run, 'A1A6')
  expect(win.phase).toBe('after')
  expect(dialogue(loadRun())[0][1]).toMatch(/early/i)
  expect(dialogue(win).at(-1)[1]).toMatch(/dent/)
})

it('teaches the first capture without locking other moves and follows a moving target', () => {
  saveRun(launch(newRun()))
  const view = render(<App />)
  fireEvent.click(screen.getByText('Continue Story'))
  fireEvent.click(screen.getByLabelText(/^B2 Pirate/))
  expect(screen.queryByText(/B3.*C3/)).toBeTruthy()
  expect(screen.getByLabelText(/^C3 .*capture destination/)).toBeEnabled()
  fireEvent.click(screen.getByLabelText(/^A1 Pirate/))
  expect(screen.getByLabelText(/^A2 .*legal destination/)).toBeEnabled()
  view.unmount()
  play(launch(newRun()), 'B2C3 C5D5')
  render(<App />)
  fireEvent.click(screen.getByText('Continue Story'))
  expect(screen.getByLabelText(/^D5 .*marked courier/)).toBeTruthy()
  expect(screen.getByText(/courier.*D5/i)).toBeTruthy()
})

it('plays the full chapter through cold resumes and keeps the reserved courier', () => {
  const one = play(launch(newRun()), 'B2C3 E5C4 C3B4 C4D2 A1A5 D2B1 A5C5')
  expect(one.fleet).toEqual(['odds', 'switch', 'pip', 'bell'])
  const deployment = advanceScene(one)
  expect(deployment.active).toEqual(['odds', 'switch', 'pip'])
  const two = play(launch(deployment), 'B2B3 C5C4 B3C4 D6B5 D1B2 B5C3 A1B1 C3B1')
  expect(two.fleet).toEqual(['switch', 'pip', 'bell'])
  expect(dialogue(two).at(-1)[1]).toMatch(/dust covers/i)
  const three = play(launch(advanceScene(two)), 'F1F5 B6C4 F5E5 D7D5 E5G5 C4B2 G5G7')
  expect(advanceScene(three)).toMatchObject({ phase: 'complete', lead: 'bell', lost: ['wick', 'odds', 'pip'], fleet: ['switch', 'bell'] })
})

it('restores deployed ships on retry, and returns a loan after a solo extraction', () => {
  const run = launch({ ...newRun(), index: 2, fleet: ['pip'], active: ['pip', 'loan'] })
  expect(available(run)).toEqual(run.active)
  const lost = settle(run, { ...run.battle, status: 'lost', pieces: [] })
  expect(launch(lost).battle).toEqual(run.battle)
  const loan = run.battle.pieces.find(p => p.id === 'loan')
  const win = settle(run, { status: 'won', pieces: [{ ...loan, square: { x: 6, y: 0 } }] })
  expect(win).toMatchObject({ fleet: [], lost: ['pip'], lead: 'loan' })
})

it('gives every valid formation unique squares and legal opening moves', () => {
  for (const index of [1, 2]) {
    const ids = Object.keys(missions[index].slots)
    for (let mask = 1; mask < 2 ** ids.length; mask++) {
      const active = ids.filter((_, i) => mask & (1 << i))
      const fleet = active.filter(id => id !== 'loan')
      if (!fleet.length || (active.includes('loan') && fleet.length !== 1) || cost(active) > missions[index].cap) continue
      const { battle } = launch({ ...newRun(), index, active, fleet })
      expect(new Set(battle.pieces.map(p => JSON.stringify(p.square))).size).toBe(battle.pieces.length)
      expect(getAllLegalEncounterMoves(battle, 'pirate').length).toBeGreaterThan(0)
    }
  }
})

it('continues a transmission, launches and restores the battle', () => {
  const click = text => fireEvent.click(screen.getByText(text))
  const app = render(<App />)
  click('Story Mode')
  click('Next transmission')
  click('‹ Title')
  click('Continue Story')
  expect(screen.getByText(/Blue courier/)).toBeTruthy()
  click('Skip scene')
  expect(screen.getByRole('grid')).toBeTruthy()
  app.unmount()
  render(<App />)
  click('Continue Story')
  expect(screen.getByRole('grid')).toBeTruthy()
})

it('swaps the two rooks, blocks an over-budget fleet and keeps the reserve after a loss', () => {
  const first = launch(newRun())
  const deployment = advanceScene(settle(first, { ...first.battle, status: 'won' }))
  saveRun(deployment)
  render(<App />)
  fireEvent.click(screen.getByText('Continue Story'))
  fireEvent.click(screen.getByText('Captured Rook'))
  expect(loadRun().active).toEqual(['switch', 'pip', 'bell'])
  fireEvent.click(screen.getByText('Pawn 2'))
  expect(screen.getByText('Over budget').disabled).toBe(true)
  fireEvent.click(screen.getByText('Pawn 2'))
  fireEvent.click(screen.getByText('Confirm fleet'))
  fireEvent.click(screen.getByText('Skip scene'))
  const second = loadRun()
  const won = settle(second, { status: 'won', pieces: second.battle.pieces.filter(p => p.id !== 'bell') })
  expect(won.fleet).toEqual(['odds', 'switch', 'pip', 'wick'])
  expect(dialogue(won).at(-1)[1]).toMatch(/lost her/)
})
