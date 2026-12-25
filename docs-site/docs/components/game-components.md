# Game components

## GameControls

`src/components/game/GameControls.tsx` displays the move counter and either elapsed or remaining time. The page supplies the clock values and callbacks for pause, resume and reset. Quit returns to the start page.

## Scene

`src/components/game3d/Scene.tsx` renders the board in a React Three Fiber canvas. It positions towers and disks from the current game state and generates reflections locally with Three.js. The setup page starts loading game code and textures during idle time when data saving is off. The controls appear as soon as the game code loads. The board keeps the same shimmering skeleton until its first frame is ready. The clock and input stay inactive until the first board frame has rendered.

| Component | Responsibility |
| --- | --- |
| `Base3d` | Wood-textured platform |
| `Tower3d` | Peg, focus indicator and tower selection |
| `Disk3d` | Disk geometry, pointer dragging and animated drops |
| `GameKeyboardControls` | Tower focus, lift, drop and cancellation |
| `TouchControls` | Touch selection, drag targets, orbit, pinch zoom and two-finger pan |
| `CameraFraming` | Fit the board on resize and restore the view without resetting the game |
| `KeyboardControls` | Orbit, pan and zoom |

The scene receives `onTowerSelect`, `onDiskDrop`, `canDropOnTower` and `isGameActive` from [useGame](../hooks/use-game.md). The renderer asks whether a move is allowed before animating the drop. The store validates it again on landing.

Touch input is handled on the canvas before mouse controls receive the event. A one-finger gesture keeps its original target until release. A second finger cancels the disk preview and switches to camera control.

Geometry and shadow settings live in `src/constants/quality.constants.ts`. Textures come from `public/textures/` through `useSceneTextures.ts`.
