import { describe, expect, it } from "vitest";
import type { Tower } from "../types/game.types";
import { canMoveDisk, canSelectTower, checkWin, getMinMoves } from "./useGameValidation";

function tower(id: number, ...sizes: number[]): Tower {
    return { id, disks: sizes.map(size => ({ id: size, size })) };
}

describe("Tower of Hanoi rules", () => {
    it("selects only occupied towers", () => {
        expect(canSelectTower(tower(0))).toBe(false);
        expect(canSelectTower(tower(0, 2))).toBe(true);
    });

    it.each([
        { from: [], to: [], legal: false },
        { from: [], to: [3], legal: false },
        { from: [3, 2], to: [], legal: true },
        { from: [3, 1], to: [2], legal: true },
        { from: [2], to: [3, 1], legal: false },
        { from: [2], to: [2], legal: false },
    ])("moving from $from onto $to is legal: $legal", ({ from, to, legal }) => {
        expect(canMoveDisk(tower(0, ...from), tower(1, ...to))).toBe(legal);
    });

    it("requires all disks on the last tower", () => {
        expect(checkWin([], 3)).toBe(false);
        expect(checkWin([tower(0), tower(1, 3, 2, 1), tower(2)], 3)).toBe(false);
        expect(checkWin([tower(0, 1), tower(1), tower(2, 3, 2)], 3)).toBe(false);
        expect(checkWin([tower(0), tower(1), tower(2, 3, 2, 1)], 3)).toBe(true);
    });

    it.each([[3, 7], [4, 15], [5, 31], [10, 1023]])(
        "computes the minimum for %i disks as %i moves",
        (disks, expected) => expect(getMinMoves(disks)).toBe(expected),
    );
});
