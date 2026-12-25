import { Layout } from "../components/layout/Layout";
import { BoardLoader } from "../components/game/GameLoading";
import { GameControls } from "../components/game/GameControls";
import { useGame } from "../hooks/useGame";
import { useState } from "react";
import Portal from "../components/common/Portal";
import type { GameStatistic } from "../types/game.types";
import { ResultsPage } from "./ResultsPage";
import useLocalStorage from "../hooks/useLocalStorage";
import { useGameSettingsStore } from "../stores/useGameSettingsStore";
import { useScoreboardStore } from "../stores/useScoreboardStore";
import { Scene } from "../components/game3d/Scene";

export default function GamePage() {
    const { difficulty } = useGameSettingsStore();
    const { addRecord } = useScoreboardStore();
    const [currentPlayer] = useLocalStorage<string>("currentPlayer", "Player1");

    const [boardReady, setBoardReady] = useState(false);
    const [gameStats, setGameStats] = useState<GameStatistic | null>(null);

    const handleGameComplete = (result: GameStatistic) => {
        setGameStats(result);
        addRecord(result, currentPlayer);
    };

    const handlePlayAgain = () => {
        resetGame();
        setGameStats(null);
    }

    const {
        timePassed,
        timeRemaining,
        isTimerRunning,
        isGameActive,
        handleTowerSelect,
        handleDiskDrop,
        canDropOnTower,
        resetGame,
        pauseGame,
        resumeGame,
    } = useGame(difficulty, handleGameComplete, false);

    function handleBoardReady() {
        setBoardReady(true);
        resumeGame();
    }

    return (
        <Layout>
            <GameControls
                isLoading={!boardReady}
                timePassed={timePassed}
                timeRemaining={timeRemaining}
                isTimerRunning={isTimerRunning}
                onReset={resetGame}
                onPause={pauseGame}
                onResume={resumeGame}
            />

            <div className="relative min-h-0 flex-1">
                <Scene
                    onReady={handleBoardReady}
                    onTowerSelect={handleTowerSelect}
                    onDiskDrop={handleDiskDrop}
                    canDropOnTower={canDropOnTower}
                    isGameActive={isGameActive}
                />
                {!boardReady && <BoardLoader />}
            </div>

            {gameStats &&
                <Portal>
                    <ResultsPage
                        gameStatistic={gameStats}
                        onPlayAgain={handlePlayAgain}
                    />
                </Portal>
            }
        </Layout>
    )
}