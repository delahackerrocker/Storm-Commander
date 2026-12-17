# Storm Commander · Implementation checklist

Updated 2026-12-17 against master `7019d73` and [GDD chapters 7–10](ReactSource/src/site/design.js). Checked items describe delivered work. Unchecked items are proposed in implementation order, not commitments to ship every experiment.

**Next playtest:** Ask a first-time player to finish The Last Ferry on a phone without coaching. Ask what they deployed differently because of the previous battle. Use the answer to prioritize fixes before adding a second route.

## Completed

- [x] **Mobile entry and Quick Play.** The title artwork starts Quick Play. Story Mode and Continue Story are separate choices. Standard chess and debug controls are hidden. A win or loss can lead directly to another independent encounter.
- [x] **Battle rules.** Generated 5×5 to 7×7 boards, four-directional Pawn movement with diagonal captures, target, survival, extraction and capture quotas. Eliminating the opposing fleet also wins. Standard, Commander Styles and Adaptive are available.
- [x] **Battle presentation.** Faction ships and portraits, radio briefings, movement diagrams, selection and last-move markers, combat animation, sound and reduced motion. The game and GDD use piece types instead of personal names.
- [x] **[The Last Ferry](ReactSource/src/storm-commander/story/chapter.js).** Skippable scenes connect three fixed battles. Capture the RoboCorp Rook on 5×5, survive four Rebel replies on 6×6, then reach G7 or clear the Imperial blockade on 7×7. Dialogue reflects the recovered Rook’s fate. Both endings report the outcome and allow replay.
- [x] **Armada carryover.** Survivors and reserves persist. The first mission awards one Rook. Tap to change formations under the 5- and 8-point limits. A depleted fleet can borrow a Pawn for the finale. Defeat restores the pre-battle fleet on retry.
- [x] **[Local checkpoints](ReactSource/src/storm-commander/story/save.js).** Resume dialogue and battles, reject damaged positions and retain older saves with current labels. [Story tests](ReactSource/src/tests/story.test.jsx) cover cold resumes, legal formations, retries, both endings and replay.
- [x] **[Live site](https://practitioner.digital/storm_commander/).** Four fleet illustrations, game launcher, How to Play and ten GDD chapters. Verified the chapter selector and game entry at 320 px. The site is accessible by link without a password; the page and asset responses request no indexing.
- [x] **Web verification.** 174 tests across 29 files, lint and production build passed at the baseline above. Live mobile-width checks included launching and resuming Story Mode.
- [x] **Mac release work.** Dela confirmed the Mac finished its current [handoff](handoff.md). The handoff targets `1bd38f2`, before the website and label changes. Its suggested build number is not a release record. Do not repeat the upload just to fill in the log.

## P0 · Validate the current chapter on phones

Do this before changing campaign rules. Use the existing build where possible.

- [ ] **Record the Mac result.** Capture actual source revision, version/build, archive, Apple processing and internal installation result from the Mac’s report. Note any difference from the current web game.
- [ ] **Run the first-play test.** Observe selection, Pawn move versus capture, target tracking, reserve swaps and G7. Record time per mission, early wins, losses, abandonment and fleet strength at each transition. Compare difficulty modes. Confirm story retries do not change Quick Play Adaptive progress.
- [ ] **Test interruptions on device.** On small and large iPhones and iPad, rotate and background during radio, deployment, capture, enemy reply and reward. Resume with the correct actor, no repeated reward or move, and the same formation. Check offline launch, upgrade, missing storage and interrupted writes.
- [ ] **Check accessibility and performance.** Test one-handed controls, cutouts, large text, screen-reader labels, non-color cues, mute and reduced motion. Measure cold start, initial downloads, memory, frame pacing, battery and heat. Defer unused portraits if measurements justify it.
- [ ] **Close battle edge cases.** Add reproducible cases for repeated positions, blocked sides, unreachable exits and simultaneous outcomes. Preserve last-ship defeat and enemy elimination. Define retry, pass or draw where no result is possible.

**Pass when:** a new player can finish, resume after an interruption and explain one fleet consequence. Record any blocking failures before proceeding.

## P1 · Make turns readable and add one campaign choice

### 1. Teach the board · [GDD 9](https://practitioner.digital/storm_commander/#design/9)

- [ ] Introduce threats and each objective on the first relevant turn. Pair text with board markers. Preserve selection, dialogue and turn across rotation. Verify the cue still works muted and without color.
- [ ] After the briefing in early missions, check in deployed pieces in order: Queen, Rook, Bishop, Knight, Pawn. Vary short lines by role. Highlight the speaker, portrait, type and move icon together. Exclude reserves. Normal completion and skip must clear the highlight and start the same player turn without an AI move.
- [ ] On selection, distinguish no legal capture from no legal move. Preview a specific capture on a copy of the board and check immediate replies. Test a piece with both risky and favorable destinations; never label every move safe.
- [ ] Finish the eight faction sheets using the [original artwork](output/commander-art-v1/). Preserve full-body originals. Add a title-screen roster with role labels, portraits, movement and capture examples. Match in-battle inspection. Back must leave the checkpoint intact.

### 2. Carry the armada across a route choice · [GDD 7](https://practitioner.digital/storm_commander/#design/7)

- [ ] Extend chapter data with route IDs, scene transitions, rewards and endings. Validate references and prove every branch reaches an ending. Keep the fixed first chapter playable and Quick Play independent.
- [ ] Extend checkpoints before adding routes. Store route, chapter, actual board, next actor, dialogue, fleet and pending versus applied rewards. Migrate existing saves. Reload before and after claiming a ship and retry after defeat: the reward must apply exactly once.
- [ ] Build one rescue versus direct-route choice. Preview the extra fight and potential reinforcement. Rejoin at the same blockade with different dialogue and rosters. A rescued Rook adds 2 points to the fleet, never to the deployment cap. Test swapping out two Pawns, reserving the Rook and reaching the finale with a depleted fleet.
- [ ] Mix authored scenes with generated encounters. Pass faction, objective, size and budget to the [generator](ReactSource/src/storm-commander/encounter/generateRandomEncounter.js). Check immediate wins, attainable quotas and viable deployments. Reload the same encounter without rerolling.
- [ ] Write the next chapter around one rival’s motive, reveal and fleet consequence. Resolve the closing transmission and reconcile the old README premise. Keep a speaker/portrait reference and test each ending. Add a map only if players need it to compare routes.

**Pass when:** both paths reach the same later mission with the expected fleet and dialogue after a cold restart. A player can explain the cost of choosing the rescue.

## P2 · Add mission types · [GDD 8](https://practitioner.digital/storm_commander/#design/8)

### 3. Pursuit and escort AI

- [ ] Separate mission priorities from search difficulty. On the same board, test an aggressive opponent taking a trade and an escort declining it to keep the courier protected.
- [ ] Mark the courier and exit. Let the opponent advance, evade or block. Interception wins; courier escape loses even with Pirates alive. Test both endings, blocked routes, resume and ordinary target missions before adding pursuit to a route.

### 4. King boss

- [ ] Explicitly exclude Kings from ordinary generation across all budgets. Select a difficult chess database position and record source, FEN and intended tactic. Keep standard chess as a reference; demonstrate a winning line on the smaller board under Storm Pawn and victory rules.
- [ ] Choose one power and define its timing and counter. Show affected squares and activation turn before resolution. Test legal counterplay, AI evaluation, defeat and restoring a pending warning without firing twice. Promote the standalone encounter to a chapter finale only after those checks pass. Armor is separate.

## P3 · Multi-fleet encounters · [GDD 8](https://practitioner.digital/storm_commander/#design/8)

- [ ] Specify who must take a target versus merely prevent escape. Define survival rounds, rival captures, unreachable quotas and victory after elimination. Write expected outcomes before changing turn order.
- [ ] Start with Pirates and two hostile computer fleets. Show order, acting faction and matching radio panel. Each remaining fleet moves once per round. Skip eliminated fleets, consider rival replies in AI decisions and resume correctly between enemy turns.
- [ ] Add a fourth fleet only after three-sided missions pass those cases. Recheck phone readability, turn duration, save compatibility and two-fleet regressions.

## P4 · Optional experiments · [GDD 10](https://practitioner.digital/storm_commander/#design/10)

Test independently. Keep the existing rules unless a playtest supports a change.

- [ ] **Promotion.** Offer a surviving deployed Pawn a between-mission upgrade. Test declining and changing to a 2-point Knight when already at budget. Decide what survives a failed run before adding permanent unlocks.
- [ ] **Armor.** Compare an attacker staying put with displacement to a free neighboring square. Specify a surrounded defender’s outcome. Preview both final squares before committing.
- [ ] **Visibility.** Test moons obscuring sight separately from blocking movement. Combine allied sight lines and decide how hidden collisions resolve. Preview only known threats; neither hints nor radio should disclose hidden ships or promise safety.
- [ ] **Platform direction.** After device testing, compare React/Capacitor performance with the cost of a Unity port. Preserve portable chapter data, saves and rule fixtures.

## Release and maintenance

- [ ] For each playable milestone, update affected GDD sections and tests. Run `npm.cmd run test`, `npm.cmd run lint` and `npm.cmd run build` in ReactSource. Preview under `/storm_commander/`; check game launch, resume, GDD navigation and no-index headers after deployment.
- [ ] Before the next native release, update the handoff revision and expected test count. Build the separate Capacitor bundle, check offline launch and upgrades, review crashes and tester feedback, and record archive validation and rollback steps.
- [ ] Before public distribution, verify screenshots, support and privacy information, age rating, credits and art/audio rights. Internal testing does not establish public release readiness.
- [ ] Refresh [project context](PROJECT_CONTEXT.md), [README](README.md) and historical alpha notes. Review tracked TestFlight exports under `.tmp/` for archival before cleanup.

## Design sources

Reviewed the available Codex project history (nine tasks, including archived matches where available), the six chats in the matching ChatGPT project and related history titles. The strongest design sources were [Chess-Inspired Space Combat](https://chatgpt.com/c/69964aaa-f7a0-8329-9684-a1e693814eaa), [Project Plan Creation](https://chatgpt.com/c/6a0d0298-99b8-8325-aeba-f95ee942da73), [In-Game Radio UX](https://chatgpt.com/c/6a0d2168-15ec-8330-a9b8-d8f3d99de3a6), [Codex app activity review](https://chatgpt.com/c/6a13669c-61c0-8325-ae02-fb8348a6099e) and [Chess Game Setup Task](https://chatgpt.com/c/69f3f8a9-a1c4-8329-b2fe-e4fba288d61d). Chats outside accessible history or with unrelated titles may be missing. See also the [chapter outline](docs/story/the-last-ferry.md), [radio brief](_Tasks_/20260519_Storm_Commander_Radio_Call_In_UI_Task.md) and [worklog](WORKLOG_SO_FAR.md). The current GDD supersedes earlier naming and menu proposals.
