import { useGameSettingsStore } from "../stores/useGameSettingsStore";

const LIGHT_MS = 15;
const MEDIUM_MS = 55;
const patterns = {
    disk: LIGHT_MS,
    // A second vibrate() call would interrupt the final drop.
    winningDrop: [LIGHT_MS, 65, MEDIUM_MS],
    timeUp: MEDIUM_MS,
};

export function supportsVibration() {
    return typeof navigator !== "undefined" && typeof navigator.vibrate === "function";
}

export function vibrate(event: keyof typeof patterns) {
    if (!useGameSettingsStore.getState().vibrationEnabled || !supportsVibration()) return;
    try {
        navigator.vibrate(patterns[event]);
    } catch {
        // A blocked device API must never interrupt a move or the game result.
    }
}
