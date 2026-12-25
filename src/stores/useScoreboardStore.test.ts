import { afterAll, beforeEach, expect, it, vi } from "vitest";
import { difficulties } from "../constants/game.constants";
import type { GameStatistic } from "../types/game.types";

// Install storage before Zustand creates the persisted store.
const data = new Map<string, string>();
vi.stubGlobal("localStorage", {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => data.set(key, value),
    removeItem: (key: string) => data.delete(key),
});
const { useScoreboardStore } = await import("./useScoreboardStore");
const store = useScoreboardStore.getState;
afterAll(() => vi.unstubAllGlobals());
beforeEach(() => store().clearScoreboard());

const win: GameStatistic = {
    difficulty: difficulties[0], minMoves: 7, movesCount: 7,
    timePassed: 21, timeRemaining: null, efficiency: 100, isGameWon: true,
};
const loss = { ...win, isGameWon: false, timeRemaining: 0, efficiency: 0 };

it("appends results to the right player in chronological order", () => {
    store().addRecord(win, "Ana");
    const first = store().scoreboard;
    store().addRecord(loss, "Max");
    store().addRecord(loss, "Ana");
    expect(first[0].gameStats).toEqual([win]);
    expect(store().scoreboard).toEqual([
        { nickname: "Ana", gameStats: [win, loss] },
        { nickname: "Max", gameStats: [loss] },
    ]);
});

it("persists recorded scores and keeps the scoreboard empty after clearing", async () => {
    store().addRecord(win, "Ana");
    expect(JSON.parse(data.get("scoreboard")!).state.scoreboard).toEqual(store().scoreboard);
    store().clearScoreboard();
    await useScoreboardStore.persist.rehydrate();
    expect(store().scoreboard).toEqual([]);
});
