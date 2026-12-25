import type { GameState, GameStatistic } from "../types/game.types";
import { getMinMoves } from "./rules";

export function gameResult(
    { difficulty, movesCount, isGameWon }: GameState,
    timePassed: number,
    timeRemaining: number | null,
): GameStatistic {
    const minMoves = getMinMoves(difficulty.disks);
    return {
        difficulty, movesCount, isGameWon, timePassed, timeRemaining, minMoves,
        efficiency: isGameWon && movesCount > 0 ? Math.round(100 * minMoves / movesCount) : 0,
    };
}

export function summarizeGames(games: GameStatistic[]) {
    const totalGames = games.length;
    const gamesWon = games.filter(game => game.isGameWon).length;

    return {
        totalGames,
        gamesWon,
        gamesLost: totalGames - gamesWon,
        winRate: totalGames ? (100 * gamesWon / totalGames).toFixed(1) : "0",
        recentGames: games.slice(-5).reverse(),
    };
}
