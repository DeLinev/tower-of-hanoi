import { expect, it } from "vitest";
import { difficulties } from "../constants/game.constants";
import { createGame } from "./rules";
import { gameResult, summarizeGames } from "./statistics";

const initial = createGame(difficulties[0]);
const won = { ...initial, isGameWon: true, movesCount: 7 };
const lost = { ...initial, isGameLost: true };

it("rounds efficiency relative to the optimal solution", () => {
    expect(gameResult(won, 15, null)).toMatchObject({ minMoves: 7, efficiency: 100 });
    expect(gameResult({ ...won, movesCount: 9 }, 28, 12)).toMatchObject({
        efficiency: 78, timePassed: 28, timeRemaining: 12,
    });
});

it("gives a finite score when time expires before the first move", () => {
    expect(gameResult(lost, 30, 0)).toMatchObject({ efficiency: 0, isGameWon: false });
});

it("summarizes all games while showing only the latest five, newest first", () => {
    const history = [won, lost, won, won, lost, won].map((game, i) => gameResult(game, i, null));
    const summary = summarizeGames(history);
    expect(summary).toMatchObject({ totalGames: 6, gamesWon: 4, gamesLost: 2, winRate: "66.7" });
    expect(summary.recentGames.map(game => game.timePassed)).toEqual([5, 4, 3, 2, 1]);
    expect(history[0].timePassed).toBe(0);
});

it("handles empty histories", () => {
    expect(summarizeGames([])).toEqual({
        totalGames: 0, gamesWon: 0, gamesLost: 0, winRate: "0", recentGames: [],
    });
});
