# Tower of Hanoi

[![CI](https://github.com/DeLinev/HanoiTower/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/DeLinev/HanoiTower/actions/workflows/ci.yml)
[![License MIT](https://img.shields.io/badge/license-MIT-blue)](LICENSE)

Move the stack from the left peg to the right peg in as few moves as possible. Pick up one top disk at a time. A larger disk can never rest on a smaller one.

![A six-disk game in progress with four disks on the left and two on the right](docs-site/static/img/game.png)

Play with **3–10 disks** on a 3D board. Race a countdown or use the stopwatch, then compare your results with other players on the same browser. The minimum is **2ⁿ − 1 moves**. A three-disk win in seven moves earns 100% efficiency.

## Run locally

Use Node.js 24, npm and a browser with WebGL 2. No API keys or backend are needed.

```sh
git clone https://github.com/DeLinev/HanoiTower.git
cd HanoiTower
npm ci
npm run dev
```

Open the URL printed by Vite, usually [localhost:5173](http://localhost:5173). Enter a nickname and choose the disk count. Turn off the time limit for a first game.

## Controls

On a touchscreen, tap a tower and then its destination, or drag a stack to move its top disk. Tap the source again to cancel. Green rings mark legal destinations and red rings mark blocked ones.

Drag the background to orbit. Pinch to zoom or slide two fingers together to pan. Adding a second finger cancels a disk drag. Use **Reset view** to recenter the board without clearing your moves.

### Mouse and keyboard

| Action | Mouse | Keyboard |
| --- | --- | --- |
| Move a disk | Drag the top disk or click the source and destination pegs | Press `1`, `2` or `3` for the source, then the destination |
| Select and place | Click a peg | Focus with `←` / `→`, then press `Enter` or `Space` |
| Cancel selection | Click the selected peg | `Esc` |
| Orbit | Middle drag | `W` `A` `S` `D` |
| Pan | Right drag | `Q` / `E` horizontally, `Z` / `X` vertically |
| Zoom | Scroll | `+` / `-` |
| Reset camera | | `Home` or `R` |

The gear opens theme, volume, cookie preferences and audio credits. Settings and results are saved in this browser. Select a nickname on the scoreboard to see the player's win rate and five most recent games.

<details>
<summary>Game setup and settings</summary>

![Game setup with nickname, disk count and timer controls](docs-site/static/img/setup.png)
![Settings dialog in dark mode](docs-site/static/img/settings.png)

</details>

## Development

| Command | Purpose |
| --- | --- |
| `npm test` | Run the Vitest unit tests in Node |
| `npm run test:watch` | Rerun affected tests while editing |
| `npm run test:coverage` | Report coverage of exercised modules and write `coverage/index.html` |
| `npm run lint` | Run ESLint |
| `npm run typecheck` | Check the app and build configurations with TypeScript |
| `npm run build` | Type-check and bundle the app into `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm run storybook` | Explore components on port 6006 |
| `npm run test:mobile` | Check phone layouts and touch controls in Chromium after `npm run build` |
| `npm run test:startup` | Check both loading stages and the first move in Chromium after `npm run build` |
| `npm run test:stories` | Run the Storybook tests in headless Chromium |
| `npm run build-storybook` | Export the component library to `storybook-static/` |

Before the first browser test, run `npx playwright install --only-shell chromium`. The [CI workflow](.github/workflows/ci.yml) checks pull requests and pushes to `main`. See [Contributing](CONTRIBUTING.md) for the local checks and a gameplay walkthrough.

## Code guide

- [Puzzle rules](src/game/rules.ts) and [scoring](src/game/statistics.ts) are pure TypeScript. Their tests live beside them.
- [useGame](src/hooks/useGame.ts) connects the clock, input and sounds to the [Zustand stores](src/stores).
- [GamePage](src/pages/GamePage.tsx) renders the [React Three Fiber scene](src/components/game3d). The setup page preloads the game during idle time unless data saving is enabled. Textures and sound effects are served from [public](public).
- [App](src/App.tsx) defines the React Router routes. Shared controls use [Tailwind CSS](src/index.css).

For the Docusaurus site, run `npm --prefix docs-site ci` and `npm --prefix docs-site start`. See the [architecture overview](docs-site/docs/architecture.md) or the [original project walkthrough](https://drive.google.com/file/d/1hXxXg-AyRt6k49LJHp8_t7HqJXnfQ2-n/view?usp=sharing).

## License and privacy

Created by **Denys Linevych**. The source code is available under the [MIT license](LICENSE). See the [privacy policy](PRIVACY_POLICY.md), [third-party notices](THIRD_PARTY_NOTICES.md) and [dependency license report](LICENSE_REPORT.md).
