import { beforeEach, describe, expect, it } from "vitest";
import { difficulties } from "../constants/game.constants";
import { canMoveDisk, checkWin } from "../game/rules";
import { useGameStateStore } from "./useGameStateStore";

const store = useGameStateStore.getState;
const novice = difficulties[0];

describe("game state", () => {
    beforeEach(() => store().resetGame(novice));

    it("stacks disks largest first and leaves two free towers", () => {
        expect(store().gameState.towers.map(t => t.disks.map(d => d.size)))
            .toEqual([[3, 2, 1], [], []]);
    });

    it("moves only the top disk, clears selection and preserves previous snapshots", () => {
        store().selectTower(0);
        const previous = store().gameState;
        store().moveDisk(0, 2);
        const next = store().gameState;
        expect(next.towers[2].disks).toEqual([previous.towers[0].disks[2]]);
        expect(next.towers[0].disks).toEqual(previous.towers[0].disks.slice(0, 2));
        expect(next).toMatchObject({ movesCount: 1, selectedTower: null });
        expect(previous.towers[0].disks).toHaveLength(3);
        expect(previous.selectedTower).toBe(0);
    });

    it("solves the three-disk puzzle in seven legal moves", () => {
        const moves = [[0, 2], [0, 1], [2, 1], [0, 2], [1, 0], [1, 2], [0, 2]];
        for (const [from, to] of moves) {
            const { towers } = store().gameState;
            expect(checkWin(towers, 3)).toBe(false);
            expect(canMoveDisk(towers[from], towers[to])).toBe(true);
            store().moveDisk(from, to);
        }
        expect(store().gameState.movesCount).toBe(7);
        expect(store().gameState.isGameWon).toBe(true);
        expect(store().moveDisk(2, 0)).toBeNull();
        expect(store().setGameLost()).toBeNull();
    });

    it.each([[0, 0], [1, 0], [-1, 2], [0, 3]])("ignores invalid move %i to %i", (from, to) => {
        const before = store().gameState;
        expect(store().moveDisk(from, to)).toBeNull();
        expect(store().gameState).toBe(before);
    });

    it("rejects larger disks on smaller ones and locks the board on timeout", () => {
        store().moveDisk(0, 2);
        expect(store().moveDisk(0, 2)).toBeNull();
        expect(store().gameState.movesCount).toBe(1);
        store().setGameLost();
        expect(store().setGameLost()).toBeNull();
        expect(store().moveDisk(2, 1)).toBeNull();
    });

    it("clears progress and loss on reset", () => {
        const initial = store().gameState;
        store().moveDisk(0, 2);
        store().selectTower(2);
        store().setGameLost();
        store().resetGame(novice);
        expect(store().gameState).toEqual(initial);
    });
});
