# Storm Commander · Game completion checklist

Assessment of local master at `0f0a7a1` on 2026-12-15. Start with **one Pirate escape story that can be finished on a phone**. The decisive playtest question is “What did you do differently in the second battle because of what happened in the first?”

## Where the game stands

| Area | Working today | Missing link |
| --- | --- | --- |
| Player journey | Rotating faction art → Pirate introduction → commander radio → battle → result → Next Mission | Both outcomes generate another independent raid. There is no run, ending or resume. |
| Tactics | 5×5, 6×6 and 7×7 boards, six role definitions, hybrid Pawn movement, target, survival, extraction and capture-value goals | One enemy faction per generated battle. No authored sequence, deployment from reserves or powered boss. |
| Opposition | Standard, Commander Styles and Adaptive, local difficulty and adaptive progress, opening balance checks | No story-specific opponents or policy for retries and campaign difficulty. |
| Presentation | Eight commanders, faction ships, movement hints, briefing chatter, radio, sound effects, animated combat and reduced motion | No persistent cast arc, story debrief or accessible roster in the current menu. |
| Delivery | React/Vite web game, Capacitor iPhone and iPad wrapper, recorded TestFlight upload of 1.01 (15) | Confirm testing and public release status. Unity contains an earlier chess prototype. |

**Earlier direction** comes from Dela’s messages linked below. Priorities, proposed story events, implementation details and acceptance checks are recommendations. No complete approved campaign script surfaced.

## P0 · First playable Story Mode

See [Chapter 1 · The Last Ferry](docs/story/the-last-ferry.md) for the proposed script, deployments, carryover rules and verified example moves. The checklist below tracks the work through playable acceptance.

### 1. Write the Pirate escape

- [ ] **Earlier direction** · Keep the player with the Pirates. Alternate short anime-style comms scenes with fast tactical battles. Give enemies reasons to fight each other. Keep faction identity in characters, presentation and behavior for now.
- [ ] Write a one-page story outline. Why are the Pirates running? What did they take? Why do even the Rebels want them stopped? Where is safety, and what does getting there cost? Resolve who the player commands as and whether the README’s Fenris Scry clone premise belongs in this story.
- [ ] Give Prank Sumatra and Captain Lilith Haraway distinct goals and voices. Choose a recurring rival. Record each speaker’s ID, portrait, motive, knowledge and change by the ending. Check the [eight profiles](ReactSource/src/storm-commander/heroes/heroProfiles.js) against the [design deck](Inspo/RebelFutureDesignDeck.pdf), pages 30–37.
- [ ] Write one opening, two interludes, win and loss responses, and a closing transmission. Include a callback to a specific ship saved or lost. Make each scene skippable and keep the objective available after skipping.

**Proposed three-battle test chapter** · Reuse existing objectives to find out whether the story works before building a map.

| Beat | Tactical setup | Consequence to show |
| --- | --- | --- |
| Steal | On a 5×5 board, intercept a marked RoboCorp courier. Teach movement and diagonal Pawn capture. | Recover a ship. The crew discovers the cargo contains a jump route. |
| Fight | Survive a Rebel interception on 6×6 while the route decodes. | Deploy the recovered ship or hold it in reserve. Record the survivors. |
| Run | Reach a marked edge square through an Imperial blockade on 7×7. | Show who escaped, what was lost and a closing message. Offer replay or return to title. |

### 2. Connect the existing encounters

- [ ] Keep Quick Play and its fast rematch loop available. Add New Story and, when a save exists, Continue. Preserve the full-screen title tap, prevent accidental double taps and keep debug chess hidden.
- [ ] Define portable chapter data with stable IDs, speakers, lines, allowed fleet, enemy commander, board size, objective, placement rules, next beat and outcome text. Reject missing references and unreachable endings in tests.
- [ ] Add a run controller outside React rendering. Track briefing → deployment → battle → debrief → next beat or ending. Give the [generator](ReactSource/src/storm-commander/encounter/generateRandomEncounter.js) explicit story inputs and reproducible layouts. Keep random defaults intact.
- [ ] Pass the chosen commander through radio, portrait, tactics and debrief. Replace generic taunts where they contradict the scene. Ensure the AI waits during every dialogue and decision.
- [ ] Extend the [result dialog](ReactSource/src/storm-commander/components/StormCommanderEncounterPage.jsx) with losses, gains, next objective and a route home. Define what happens on defeat. For the first test, retry from the pre-battle snapshot or end the run. Never award loot or adaptive credit twice.

### 3. Give the fleet a memory

- [ ] **Earlier direction** · Carry an armada across missions. Give ships persistent IDs, track deployed ships and reserves, remove destroyed ships, and let players gain ships. Start with the existing values of 1 for Pawns, 2 for Bishops, Knights and Rooks, and 4 for Queens.
- [ ] Offer a suggested deployment with tap-to-swap reserves and a visible value limit. Make the first battle playable immediately. Decide which ships survive extraction and whether captured ships join automatically or through a reward choice.
- [ ] Define a depleted-fleet rule. Test a lone Pawn, no reserves, total destruction, a fleet over budget and an objective the remaining ships cannot reach. Every state must offer a playable next step or an explicit ending.
- [ ] Save a versioned local run after decisions and settled moves. Include the actual board, turn, objective counters, commander, difficulty, fleet, story flags and applied rewards. Keep settings independent. Handle missing storage, interrupted writes, old saves and deliberate restart.
- [ ] Test closing the app during radio, after a capture, during the enemy turn and on the reward screen. Reopen to the same logical state without repeating enemy moves or losing ships twice.

**Chapter acceptance** · On a phone, a new player can finish all three battles, explain the pursuit, recognize a consequence, quit and resume, recover from defeat and see an ending. Quick Play still starts a fresh raid on either outcome.

## P1 · Make the campaign worth replaying

- [ ] **Earlier direction** · Reserve Kings for bosses with powers. Make the exclusion explicit in ordinary generation and test it. The current budget pattern lists a King after 15 points of other ships, so it cannot fit under today’s 16-point maximum.
- [ ] Adapt one difficult real chess position into a boss encounter. Record provenance, original FEN and intended tactic. The [library](ReactSource/src/chess/scenarios/curatedScenarios.json) has 12 manual seeds. Resolve the 8×8 versus 5–7 board mismatch, altered Pawn rules and absence of checkmate. Verify a winning line under actual Storm rules. Retain chess.js as a separate reference.
- [ ] Prototype one visibly telegraphed King power with clear counterplay. Check the AI, highlights, save/load, objective and defeat rules together. Make the first boss a chapter finale once the standalone fight works.
- [ ] Build a second path through the chapter with one meaningful choice, such as rescuing a ship or taking a shorter route. Carry the outcome into dialogue and deployment. Add a route map only when it helps players choose.
- [ ] **Earlier direction** · Test a train-robbery-style pursuit with an evasive prize. Then prototype three factions before four. Resolve who gets credit if a rival destroys the target, how capture quotas stay attainable, how turns skip eliminated sides and which opponent appears in comms. AI currently evaluates an immediate Pirate reply.
- [ ] Reconcile the [radio brief](_Tasks_/20260519_Storm_Commander_Radio_Call_In_UI_Task.md) with the newer two-commander opening. Try a skippable, rank-ordered crew check-in in the tutorial, synchronized with ship highlights. Add contextual selection lines for no target, danger and a favorable capture. Avoid promising safety when replies exist.
- [ ] Finish the open character-sheet request for all eight commanders. Decide whether it covers art, layout or both. Use the [approved masters](output/commander-art-v1/) and preserve the original full-body variants. Test readable profiles on a small phone and decide how story players discover them.
- [ ] Expand the outline into chapters with a distinct encounter, reveal and consequence for each rival. Track unresolved threads and test every ending. Decide what survives a failed run before adding permanent unlocks.

## P1 · Mobile quality and release

- [ ] Teach select, move, capture, enemy threats and each objective through play. Test with someone unfamiliar with chess. Check that the movement icon and Pawn exception are understood without coaching.
- [ ] Exercise blocked player turns, repeated positions, impossible extraction, last-ship captures and simultaneous win conditions. Specify pass, draw or retreat where needed. Preserve the existing enemy-elimination win unless a mission explicitly overrides it.
- [ ] Record mission duration, first-turn wins, abandonments, losses by objective and fleet strength at each chapter boundary in playtests. Compare all difficulty modes. Verify repeated retries cannot distort Adaptive.
- [ ] Check small and large iPhones and iPad in both orientations. Rotate mid-dialogue, test notches, text scaling, high contrast, non-color cues, screen-reader labels, reduced motion, mute persistence and interruption recovery. Keep controls usable one-handed.
- [ ] Profile cold launch, memory, frame pacing, battery and heat on a physical phone. The local web build totals about 64 MiB across 92 files. Measure actual startup transfers separately. Review unused legacy art and defer nonessential portraits.
- [ ] Run tests, lint and web build, then preview under `/storm_commander/`. Also build and sync the Capacitor bundle, test offline launch and upgrade from build 15, and verify a signed archive on macOS. Check tester feedback and outstanding crashes before release.
- [ ] Confirm App Store Connect distribution status, screenshots, support and privacy information, age rating, credits and art/audio rights. Update the release checklist with the tested commit, bundle version, validation and rollback steps.
- [ ] Update [project context](PROJECT_CONTEXT.md), [root README](README.md) and historical alpha notes to distinguish current behavior from old plans. Review tracked TestFlight exports under `.tmp/` for archival and repository cleanup. Local master is three commits ahead of the cached remote reference. Reconcile before the next release.

## Later experiments and decisions

- [ ] Test surviving Pawns earning a promotion between missions. Separately test armored ships, displacement after a hit, and moons or planets blocking sight. These were exploratory ideas. Keep only changes that leave moves easy to predict on a phone.
- [ ] Reassess Unity after the chapter playtest. Keep story data, saves and rule fixtures portable. Compare a native port against the working React/Capacitor build before committing to a rewrite.

## Evidence and scope

Reviewed the available Codex project history (nine tasks, including archived matches where available), the six chats in the matching ChatGPT project and related history titles. The strongest design sources were [Chess-Inspired Space Combat](https://chatgpt.com/c/69964aaa-f7a0-8329-9684-a1e693814eaa), [Project Plan Creation](https://chatgpt.com/c/6a0d0298-99b8-8325-aeba-f95ee942da73), [In-Game Radio UX](https://chatgpt.com/c/6a0d2168-15ec-8330-a9b8-d8f3d99de3a6), [Codex app activity review](https://chatgpt.com/c/6a13669c-61c0-8325-ae02-fb8348a6099e) and [Chess Game Setup Task](https://chatgpt.com/c/69f3f8a9-a1c4-8329-b2fe-e4fba288d61d). Chats outside accessible history or with unrelated titles may be missing.

Cross-checked [task briefs](_Tasks_/), [worklog](WORKLOG_SO_FAR.md), [current navigation](ReactSource/src/App.jsx), [gameplay source](ReactSource/src/storm-commander/), [React instructions](ReactSource/README.md), [iOS wrapper](iOS_Source/README.md) and [Unity assets](UnitySource/Assets/). Local verification passed 159 tests in 27 files, ESLint and the Vite production build. Live deployment, physical-device behavior and Apple processing were not independently verified in this assessment.
