import type { Difficulty, GameState, Tower } from "../types/game.types";

export function createGame(difficulty: Difficulty): GameState {
    const disks = Array.from({ length: difficulty.disks }, (_, id) => ({
        id, size: difficulty.disks - id,
    }));

    return {
        difficulty,
        towers: [{ id: 0, disks }, { id: 1, disks: [] }, { id: 2, disks: [] }],
        selectedTower: null,
        movesCount: 0,
        isGameWon: false,
        isGameLost: false,
    };
}

export function canSelectTower(tower: Tower | undefined) {
    return !!tower?.disks.length;
}

export function canMoveDisk(from: Tower | undefined, to: Tower | undefined) {
    const disk = from?.disks.at(-1);
    if (!disk || !to || from?.id === to.id) return false;

    const target = to.disks.at(-1);
    return !target || disk.size < target.size;
}

export function checkWin(towers: Tower[], diskCount: number) {
    return towers.at(-1)?.disks.length === diskCount;
}

export function canMove(state: GameState, from: number, to: number) {
    return !state.isGameWon && !state.isGameLost &&
        canMoveDisk(state.towers[from], state.towers[to]);
}

// Tower IDs are their fixed indices, ordered from left to right.
export function applyMove(state: GameState, from: number, to: number): GameState {
    if (!canMove(state, from, to)) return state;

    const disk = state.towers[from].disks.at(-1)!;
    const towers = state.towers.map(tower => {
        if (tower.id === from) return { ...tower, disks: tower.disks.slice(0, -1) };
        if (tower.id === to) return { ...tower, disks: [...tower.disks, disk] };
        return tower;
    });

    return {
        ...state,
        towers,
        movesCount: state.movesCount + 1,
        selectedTower: null,
        isGameWon: checkWin(towers, state.difficulty.disks),
    };
}

export function getMinMoves(disks: number) {
    return 2 ** disks - 1;
}
