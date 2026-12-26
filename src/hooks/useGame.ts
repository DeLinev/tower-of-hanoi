import { useEffect, useRef } from "react";
import { canMove, canSelectTower } from "../game/rules";
import { gameResult } from "../game/statistics";
import { playSound } from "../stores/useAudioStore";
import { useGameStateStore } from "../stores/useGameStateStore";
import { vibrate } from "../utils/vibration";
import type { Difficulty, GameStatistic } from "../types/game.types";
import { useTimer } from "./useTimer";

export function useGame(
    difficulty: Difficulty,
    onGameComplete: (result: GameStatistic) => void,
    autoStart = true,
) {
    const { gameState, selectTower, moveDisk, setGameLost, resetGame } = useGameStateStore();
    const timeLimit = difficulty.isTimerOn ? difficulty.timeLimit : null;
    const timer = useTimer(autoStart, timeLimit, () => {
        const lost = setGameLost();
        if (!lost) return;
        vibrate("timeUp");
        playSound("timeUp");
        onGameComplete(gameResult(lost, timer.timePassed, 0));
    });

    useEffect(() => {
        resetGame(difficulty);
    }, [difficulty, resetGame]);

    const finished = gameState.isGameWon || gameState.isGameLost;
    const isGameActive = !finished && timer.isRunning;

    // Drops finish asynchronously. Use the current clock even if a second
    // ticked or the user paused during the animation.
    const clock = useRef(timer);
    clock.current = timer;

    function canDropOnTower(from: number, to: number) {
        return isGameActive && canMove(gameState, from, to);
    }

    function handleDiskDrop(from: number, to: number) {
        // An animation from the previous board can finish after a reset.
        if (!clock.current.isRunning || useGameStateStore.getState().gameState.towers !== gameState.towers) return false;
        const next = moveDisk(from, to);
        if (!next) return false;
        vibrate(next.isGameWon ? "winningDrop" : "disk");
        if (next.isGameWon) {
            timer.pause();
            playSound("victory");
            onGameComplete(gameResult(next, clock.current.timePassed, clock.current.timeRemaining));
        }
        return true;
    }

    function handleTowerSelect(id: number) {
        if (!isGameActive) return;
        const from = gameState.selectedTower;
        if (from === null) {
            if (canSelectTower(gameState.towers[id])) {
                selectTower(id);
                vibrate("disk");
            }
        } else if (canDropOnTower(from, id)) {
            handleDiskDrop(from, id);
        } else {
            selectTower(null);
        }
    }

    return {
        timePassed: timer.timePassed,
        timeRemaining: timer.timeRemaining,
        isTimerRunning: timer.isRunning,
        isGameActive,
        handleTowerSelect,
        handleDiskDrop,
        canDropOnTower,
        resetGame: () => {
            resetGame(difficulty);
            timer.restart();
        },
        pauseGame: timer.pause,
        resumeGame: () => {
            if (!finished) timer.start();
        },
    };
}
