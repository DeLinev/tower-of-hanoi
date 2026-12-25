import { create } from "zustand";
import { difficulties } from "../constants/game.constants";
import { applyMove, createGame } from "../game/rules";
import type { Difficulty, GameState } from "../types/game.types";

type GameStateStore = {
    gameState: GameState;
    resetGame: (difficulty: Difficulty) => void;
    selectTower: (towerId: number | null) => void;
    moveDisk: (from: number, to: number) => GameState | null;
    setGameLost: () => GameState | null;
};

export const useGameStateStore = create<GameStateStore>((set, get) => ({
    gameState: createGame(difficulties[1]),
    resetGame: difficulty => set({ gameState: createGame(difficulty) }),
    selectTower: selectedTower => set(({ gameState }) => ({
        gameState: { ...gameState, selectedTower },
    })),
    moveDisk: (from, to) => {
        const current = get().gameState;
        const next = applyMove(current, from, to);
        if (next === current) return null;
        set({ gameState: next });
        return next;
    },
    setGameLost: () => {
        const current = get().gameState;
        if (current.isGameWon || current.isGameLost) return null;
        const next = { ...current, isGameLost: true, selectedTower: null };
        set({ gameState: next });
        return next;
    },
}));
