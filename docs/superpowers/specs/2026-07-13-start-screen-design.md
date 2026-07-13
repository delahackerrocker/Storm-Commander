# Storm Commander Start Screen Design

## Goal

Replace the current multi-option prototype menu with a cinematic player-facing start screen. Pressing Start must enter the Random Encounter core game loop immediately. Basic Chess and Storm Chess Drill must not appear on the start screen.

## Visual Direction

Use the supplied Glave Gunner and Rebel Future reference decks as the visual foundation:

- charcoal-black and smoke-gray background values;
- burnt-orange signal color with restrained cool highlights;
- condensed, heavy display typography;
- technical linework, framing marks, grain, and atmospheric haze;
- asymmetric poster composition with the existing hero artwork carrying the right side;
- sharp, graphic controls rather than generic translucent cards.

The screen should feel like a confident game title treatment, not a developer menu.

## Start-Screen Structure

The screen contains:

1. A small operational-status eyebrow.
2. The Storm Commander title as the dominant element.
3. A short mission-oriented tagline.
4. One primary `Start` button.
5. One visually subordinate `Characters` text link.
6. Decorative technical marks that do not intercept input or obscure text.

The existing hero image remains the background focal art and is reframed with gradients and overlays for legibility.

## Navigation Behavior

- Activating `Start` opens the existing Random Encounter route directly.
- Activating `Characters` opens the existing character gallery.
- Basic Chess and Storm Chess Drill remain internal prototype routes for compatibility and development, but have no visible start-screen controls.
- Returning from an encounter or the character gallery restores the new start screen.

## Interaction and Accessibility

- The Start button is the strongest visual and focus target.
- All controls retain semantic button markup and visible keyboard focus.
- Entrance and hover motion are brief and decorative.
- `prefers-reduced-motion` disables nonessential animation.
- Layout remains legible at narrow mobile widths, with title and controls moving toward the lower portion of the screen while preserving the hero focal point.

## Implementation Boundaries

- Update `StartPage.jsx` to expose only Start and Characters.
- Update the start-screen portion of `styles.css` without changing encounter styling.
- Simplify the start-page props passed from `App.jsx`; do not remove internal chess routes.
- Update or add focused tests for the new labels, hidden prototype entries, and direct Start-to-encounter navigation.
- Do not add new gameplay rules, routing libraries, or remote assets.

## Verification

- Run the React test suite.
- Run the production build.
- Verify the start screen at desktop and mobile viewport sizes.
- Confirm Start enters Random Encounter in one action.
- Confirm Basic Chess and Storm Chess Drill are absent from the start screen.

