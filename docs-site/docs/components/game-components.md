# Game components

## GameControls

`src/components/game/GameControls.tsx` displays the move counter and either elapsed or remaining time. The page supplies the clock values and callbacks for pause, resume and reset. Quit returns to the start page.

## Scene

`src/components/game3d/Scene.tsx` renders the board in a React Three Fiber canvas. It positions towers and disks from the current game state and generates reflections locally with Three.js. The game route is lazy-loaded.

| Component | Responsibility |
| --- | --- |
| `Base3d` | Wood-textured platform |
| `Tower3d` | Peg, focus indicator and tower selection |
| `Disk3d` | Disk geometry, pointer dragging and animated drops |
| `GameKeyboardControls` | Tower focus, lift, drop and cancellation |
| `KeyboardControls` | Orbit, pan and zoom |

The scene receives `onTowerSelect`, `onDiskDrop`, `canDropOnTower` and `isGameActive` from [useGame](../hooks/use-game.md). The renderer asks whether a move is allowed before animating the drop. The store validates it again on landing.

Geometry and shadow settings live in `src/constants/quality.constants.ts`. Textures come from `public/textures/` through `useSceneTextures.ts`.
