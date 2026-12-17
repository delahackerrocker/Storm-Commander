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
  expect(dialogue(two).at(-1)[1]).toMatch(/dust covers/)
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
  fireEvent.click(screen.getByText('Toll Bell'))
  expect(loadRun().active).toEqual(['switch', 'pip', 'bell'])
  fireEvent.click(screen.getByText('Wick'))
  expect(screen.getByText('Over budget').disabled).toBe(true)
  fireEvent.click(screen.getByText('Wick'))
  fireEvent.click(screen.getByText('Confirm fleet'))
  fireEvent.click(screen.getByText('Skip scene'))
  const second = loadRun()
  const won = settle(second, { status: 'won', pieces: second.battle.pieces.filter(p => p.id !== 'bell') })
  expect(won.fleet).toEqual(['odds', 'switch', 'pip', 'wick'])
  expect(dialogue(won).at(-1)[1]).toMatch(/lost her/)
})
