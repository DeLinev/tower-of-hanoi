# useGame

`src/hooks/useGame.ts` coordinates the timer, game store and audio. Pass it a difficulty and a callback that accepts a `GameStatistic`.

## Input

`handleTowerSelect` selects an occupied tower, cancels a repeated selection or attempts a move. Drag and keyboard animations call `handleDiskDrop` on landing. `canDropOnTower` lets the scene preview legality without mutating the board.

The hook ignores drops from an earlier board after a reset. It checks the current clock when an animation finishes.

## Round lifecycle

The hook resets the store on mount and when the difficulty changes. `pauseGame` stops the clock, `resumeGame` restarts an unfinished game and `resetGame` starts a new round. The clock exposes `timePassed`, `timeRemaining` and `isTimerRunning`.

Victory pauses the clock. A timeout locks the board. In both cases the hook plays the corresponding sound and delivers the result to `GamePage`, which saves it and opens the results overlay.
