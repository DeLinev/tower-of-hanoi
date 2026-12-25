export const loadGamePage = () => import("./GamePage");

// Start fetching the game and its textures while the player sets up a round.
// Browsers cache the module, so the route can use the same import on navigation.
export function scheduleGamePreload() {
    const { connection } = navigator as Navigator & { connection?: { saveData?: boolean } };
    if (connection?.saveData) return;

    const preload = () => {
        // A speculative load should not disrupt the setup form.
        void loadGamePage().catch(() => {});
    };
    if (window.requestIdleCallback) {
        const id = window.requestIdleCallback(preload, { timeout: 1200 });
        return () => window.cancelIdleCallback(id);
    }
    const id = window.setTimeout(preload, 250);
    return () => window.clearTimeout(id);
}
