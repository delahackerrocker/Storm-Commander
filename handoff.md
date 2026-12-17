# Storm Commander · Mac handoff for TestFlight

Build **The Last Ferry** from game commit `1bd38f2064dd8e8fcd3eeeadded0d3ce45176cca`. The handoff commit adds instructions only. The web deployment is separate. This file is not evidence of a TestFlight upload.

## Verify the destination first

- Use **Steven de la Torre’s personal Apple Developer / App Store Connect account**, signed in on the Mac. Select the provider that owns the existing **Storm Commander** app, bundle ID `digital.practitioner.stormcommander`. The project specifies team `NEXHZYSZBB`. Verify the account and team match before signing. Stop on a mismatch, missing access or an unfamiliar app. Do not create another app, switch teams, or store credentials in Git.
- The project and last recorded upload are **1.01 (15)**. Check the app’s TestFlight builds, including processing uploads. Use **1.01 (16)** only if 15 is still the latest and the train is open. Otherwise use the next unused higher build number for that version. If a new marketing version is needed, ask Dela first.

## Build on macOS

Start in a clean Storm-Commander checkout with the release branch fetched. Use the installed Xcode distribution toolchain and Node 22.12+ with npm. Run from the repository root, stopping on any failure.

```sh
git fetch origin
git status --short
# Stop if there are local changes. Pin the tested game source.
git switch -c codex/testflight-last-ferry 1bd38f2064dd8e8fcd3eeeadded0d3ce45176cca
npm --prefix ReactSource ci
npm --prefix ReactSource run test
npm --prefix ReactSource run lint
npm --prefix iOS_Source ci
cd iOS_Source
npm run ios:sync
diff -qr dist ios/App/App/public
npm run ios:open
```

Expect 171 passing tests. Sync builds the relative-path mobile bundle before copying it to Capacitor. Investigate any missing or changed web files. Capacitor-only generated files can be extra. **Do not copy ReactSource/dist** into the wrapper. Its URLs require the live site.

1. In Xcode select the App scheme and App target. Confirm automatic signing, team, bundle ID, version and the unused Build value in both Debug and Release. Preserve iPhone and iPad support. Save the build-number change on the local release branch.
2. Test on iPhone and iPad in both orientations, including an offline cold launch. Check Quick Play, Story Mode, Pip’s diagonal capture, the four Rebel replies, reserve swaps, retry, background/resume, G7 rescue and replay. If possible test upgrading build 15 without deleting local data. Stop on a blank screen, missing art or lost checkpoint.
3. Select a generic iOS device and Product → Archive. In Organizer inspect the archive’s version, build, team and bundle ID. Validate it, then Distribute App → App Store Connect → Upload. Keep the verified build number. Do not reuse the old .tmp export or submit for public App Store review.
4. In App Store Connect → Storm Commander → TestFlight, wait for processing. Resolve compliance prompts only from verified app information. Confirm the build is available to the existing personal internal tester, adding the build only to the intended existing personal group if required. Do not invite others or start external testing.
5. Record source commit, actual version/build, archive location, upload time, Apple processing status and installation result. Report pending processing or blockers separately from a successful install.

**What to test** — Play three linked missions. Capture Toll Bell, keep a ship in reserve, then pull 36 passengers through the blockade. Close and reopen during a battle to check Continue Story.

Apple references: [Upload builds](https://developer.apple.com/help/app-store-connect/manage-builds/upload-builds/) · [Internal testing](https://developer.apple.com/help/app-store-connect/test-a-beta-version/add-internal-testers/)
