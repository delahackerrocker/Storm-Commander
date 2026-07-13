# Storm Commander Start Screen Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a cinematic title screen whose primary Start action enters Random Encounter immediately while removing player-facing chess prototype controls.

**Architecture:** Keep the existing state-based page shell and gameplay pages. Narrow `StartPage` to two callbacks, restyle only the global start-screen surface, and retain direct internal debug routes in `App` for development compatibility. Tests will describe the player-facing menu and one-action encounter transition.

**Tech Stack:** React 19, Vite, Vitest, Testing Library, CSS

## Global Constraints

- Use the supplied Glave Gunner and Rebel Future decks as the visual foundation.
- Activating `Start` opens the existing Random Encounter route directly.
- Basic Chess and Storm Chess Drill have no visible start-screen controls.
- Keep Characters as a visually subordinate secondary action.
- Do not add gameplay rules, routing libraries, remote assets, or new dependencies.
- Respect `prefers-reduced-motion` and narrow mobile viewports.

---

### Task 1: Lock the player-facing navigation contract

**Files:**
- Modify: `ReactSource/src/tests/chessPrototypeSmoke.test.jsx`
- Modify: `ReactSource/src/tests/randomEncounterLoop.test.jsx`
- Modify: `ReactSource/src/tests/stormCommanderEncounterUi.test.jsx`
- Modify: `ReactSource/src/tests/iosDeviceViewportSmoke.test.jsx`

**Interfaces:**
- Consumes: `App` and semantic buttons rendered by `StartPage`.
- Produces: assertions that the visible controls are exactly `Start` and `Characters`, and that `Start` opens the encounter.

- [ ] **Step 1: Write the failing assertions**

Replace menu expectations and encounter-launch selectors with:

```jsx
expect(screen.getByRole('button', { name: /^Start$/ })).toBeInTheDocument()
expect(screen.getByRole('button', { name: /^Characters$/ })).toBeInTheDocument()
expect(screen.queryByRole('button', { name: /^Storm Chess Drill$/ })).not.toBeInTheDocument()
expect(screen.queryByRole('button', { name: /^Basic Chess$/ })).not.toBeInTheDocument()
await user.click(screen.getByRole('button', { name: /^Start$/ }))
```

Remove viewport smoke steps that navigate to hidden prototype pages; keep Start, Back, and Characters coverage.

- [ ] **Step 2: Verify the focused tests fail**

Run: `npm.cmd run test -- --run src/tests/chessPrototypeSmoke.test.jsx src/tests/randomEncounterLoop.test.jsx src/tests/stormCommanderEncounterUi.test.jsx src/tests/iosDeviceViewportSmoke.test.jsx`

Expected: FAIL because the current menu still exposes Random Encounter, Storm Chess Drill, and Basic Chess.

- [ ] **Step 3: Commit after implementation passes**

Stage these tests together with the Task 2 implementation so no commit records a deliberately failing suite.

### Task 2: Implement the cinematic start surface

**Files:**
- Modify: `ReactSource/src/pages/StartPage.jsx`
- Modify: `ReactSource/src/App.jsx`
- Modify: `ReactSource/src/styles.css`

**Interfaces:**
- Consumes: `heroImageUrl`, `onStart: () => void`, and `onOpenCharacters: () => void`.
- Produces: `StartPage({ onStart, onOpenCharacters })` with semantic Start and Characters buttons.

- [ ] **Step 1: Simplify the component contract and markup**

Implement the component with this semantic structure:

```jsx
export function StartPage({ onStart, onOpenCharacters }) {
  return (
    <main className="start-page" aria-label="Start menu" style={{ '--start-hero-image': `url(${heroImageUrl})` }}>
      <div className="start-page-grain" aria-hidden="true" />
      <section className="start-menu" aria-labelledby="start-menu-title">
        <p className="start-menu-kicker">Rebel command // signal acquired</p>
        <h1 id="start-menu-title"><span>Storm</span><span>Commander</span></h1>
        <p className="start-menu-tagline">Take the line. Break the formation.</p>
        <div className="menu-stack">
          <button type="button" className="menu-button menu-button-primary" onClick={onStart}><span>Start</span><span aria-hidden="true">01</span></button>
          <button type="button" className="menu-button-secondary" onClick={onOpenCharacters}>Characters</button>
        </div>
      </section>
      <p className="start-page-build" aria-hidden="true">SC // FIELD BUILD</p>
    </main>
  )
}
```

- [ ] **Step 2: Connect Start to the existing core loop**

Pass `onStart={() => openPage(PAGES.randomEncounter)}` and remove the unused chess callbacks from the `StartPage` invocation. Retain the internal page cases in `App`.

- [ ] **Step 3: Apply the reference-derived styling**

Replace the current `.start-*` rules with scoped title-screen tokens and rules for charcoal overlays, orange linework, condensed uppercase type, grain, asymmetric technical framing, a sharp primary button, a secondary text action, responsive composition, focus-visible states, and `@media (prefers-reduced-motion: reduce)`.

- [ ] **Step 4: Run focused tests**

Run: `npm.cmd run test -- --run src/tests/chessPrototypeSmoke.test.jsx src/tests/randomEncounterLoop.test.jsx src/tests/stormCommanderEncounterUi.test.jsx src/tests/iosDeviceViewportSmoke.test.jsx`

Expected: PASS.

- [ ] **Step 5: Commit the player-facing change**

```bash
git add ReactSource/src/pages/StartPage.jsx ReactSource/src/App.jsx ReactSource/src/styles.css ReactSource/src/tests/chessPrototypeSmoke.test.jsx ReactSource/src/tests/randomEncounterLoop.test.jsx ReactSource/src/tests/stormCommanderEncounterUi.test.jsx ReactSource/src/tests/iosDeviceViewportSmoke.test.jsx
git commit -m "Add cinematic Storm Commander start screen"
```

### Task 3: Preserve prototype test access and verify the release build

**Files:**
- Modify only if required: `ReactSource/src/tests/separateVariantStyles.test.jsx`
- Modify only if required: `ReactSource/src/tests/stormCommanderVariant.test.jsx`

**Interfaces:**
- Consumes: directly imported `StormCommanderPage` where tests need prototype chess views.
- Produces: legacy chess-view coverage that no longer depends on visible player-menu buttons.

- [ ] **Step 1: Run the full suite**

Run: `npm.cmd run test -- --run`

Expected: any failures are limited to legacy tests attempting to click removed menu controls.

- [ ] **Step 2: Decouple legacy tests from the player menu if necessary**

Render `StormCommanderPage` directly in tests for chess-drill presentation, passing the same props formerly selected through the menu:

```jsx
render(<StormCommanderPage allowChessDrill />)
```

For Basic Chess presentation coverage:

```jsx
render(<StormCommanderPage allowChessDrill={false} chessTitle="Basic Chess" />)
```

- [ ] **Step 3: Run the full suite again**

Run: `npm.cmd run test -- --run`

Expected: PASS with zero failed tests.

- [ ] **Step 4: Build production assets**

Run: `npm.cmd run build`

Expected: Vite completes successfully and writes `ReactSource/dist/`.

- [ ] **Step 5: Review responsive output**

Inspect the start screen at desktop and mobile sizes. Confirm the hero remains visible, title and controls do not clip, focus styling is legible, and the primary action enters Random Encounter in one click.

