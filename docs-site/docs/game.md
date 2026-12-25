# Rules and scoring

The functions in `src/game/` work on plain TypeScript data. They have no dependency on React, browser storage or WebGL.

## Board transitions

`createGame(difficulty)` places all disks on tower 0 in descending size order. Tower IDs 0, 1 and 2 match the array indices. The final element of a disk array is the top disk.

`canMove(state, from, to)` checks the round status and tower IDs before comparing the two top disks. `applyMove` returns the original state for rejected moves. A legal move replaces the affected towers, clears selection, increments the move counter and checks whether the last tower holds all disks.

```ts
const initial = createGame(difficulties[0]);
const next = applyMove(initial, 0, 2);
const rejected = applyMove(next, 0, 2);
// rejected === next because the destination has the smaller disk.
```

## Results

`gameResult` records the clock and calculates the minimum move count with `getMinMoves`. On a win, efficiency is the minimum divided by actual moves, rounded to a whole percentage. Losses receive zero, including timeouts before the first move.

`summarizeGames` calculates totals from the entire player history and returns up to five recent games, newest first. It preserves the original order of the stored history.

Run `npm test -- src/game` to exercise both modules.
