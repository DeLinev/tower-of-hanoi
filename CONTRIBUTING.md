# Contributing to Tower of Hanoi

Start with [local setup](README.md#run-locally). Create a branch from an up-to-date `main` and keep the pull request focused on one change. Include the relevant issue, what changed, and how you checked it. For visible changes, include a screenshot and check both light and dark themes.

## Before opening a pull request

```sh
npm ci
npm run lint -- --max-warnings=0
npm run test:coverage
npm run build
npx playwright install --only-shell chromium
npm run test:stories
npm run test:startup
npm run test:mobile
```

On Linux, add `--with-deps` to the Playwright install command if browser libraries are missing. The unit tests do not require a browser. To run one file, use `npm test -- src/game/rules.test.ts`.

## Where to make changes

- **Puzzle behavior** belongs in `src/game/`. Add a regression test beside the changed module. Check both legal and rejected moves, including the previous board snapshot.
- **State and storage** live in `src/stores/`. Keep persisted data readable after changes, and isolate test data from browser storage.
- **UI components** live in `src/components/`. Add or update a `.stories.tsx` example for new states. Use `npm run storybook` to inspect it.
- **3D textures** are served as WebP. If you change the originals in `assets/source-textures/`, run `node scripts/encode-textures.mjs` with FFmpeg installed and commit the generated files in `public/textures/`.
- **Documentation** lives in `docs-site/docs/`. The site has its own lockfile. Run `npm --prefix docs-site ci` followed by `npm --prefix docs-site run build`.

## Check gameplay

For input, timer or rendering changes, run `npm run preview` after building.

1. Start a three-disk game with the time limit off. Pause and resume.
2. Press the number keys in these pairs, letting each disk land before the next move.
   `1→3`, `1→2`, `3→2`, `1→3`, `2→1`, `2→3`, `1→3`.
3. Check for seven moves, 100% efficiency and one new win for the nickname.
4. Play again. Drag a disk, try placing a larger one on top of it, and verify the rejected move leaves the counter unchanged.
5. Start a short countdown and let it expire without moving. Verify one loss appears on the scoreboard after reloading.

For touch changes, also try a physical phone in portrait and landscape. Drag a disk, then add a second finger and pinch. Confirm the disk returns to its source, the camera zooms, and **Reset view** restores all three towers.

Use a temporary browser profile when testing **Clear Scoreboard**, which removes every player's local history.
