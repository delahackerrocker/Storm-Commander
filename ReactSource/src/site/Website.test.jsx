import { afterEach, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { Website } from './Website'

afterEach(() => {
  history.replaceState(null, '', '/')
  vi.restoreAllMocks()
})

it('cycles the fleet art and opens the linked GDD without losing the game entry', async () => {
  vi.spyOn(window, 'scrollTo').mockImplementation(() => {})
  render(<Website />)
  fireEvent.click(screen.getByRole('button', { name: 'Previous fleet' }))
  expect(screen.getByText(/Rebels/)).toBeVisible()
  fireEvent.click(screen.getByText('Read GDD'))
  expect(await screen.findByText('Document scope')).toBeVisible()
  fireEvent.click(screen.getByText('Next: Battle rules'))
  expect(await screen.findByRole('heading', { name: /02.*Battle rules/ })).toBeVisible()
  fireEvent.click(screen.getByText('Play Game'))
  expect(await screen.findByText('Story Mode')).toBeVisible()
  fireEvent.click(screen.getByText(/Website/))
  expect(await screen.findByText('Read GDD')).toBeVisible()
})

it('supports a direct chapter link', () => {
  history.replaceState(null, '', '/#design/5')
  render(<Website />)
  expect(screen.getByText(/01 · Grand Theft Transit/)).toBeVisible()
})
