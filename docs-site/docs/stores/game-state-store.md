# useGameStateStore

`src/stores/useGameStateStore.ts` keeps one in-memory `GameState`. Reloading starts a fresh board. Saved settings and completed results have separate stores.

| Action | Effect |
| --- | --- |
| `resetGame(difficulty)` | Creates the initial stack, clears selection and resets the counter and outcome |
| `selectTower(id)` | Selects a source tower or clears it with `null` |
| `moveDisk(from, to)` | Applies a legal move and returns the new state, or `null` when rejected |
| `setGameLost()` | Ends an unfinished game and clears selection, or returns `null` if already finished |

Subscribe to the smallest value a component needs.

```ts
const movesCount = useGameStateStore(state => state.gameState.movesCount);
```

See [Rules and scoring](../game.md) for transitions and win detection.
