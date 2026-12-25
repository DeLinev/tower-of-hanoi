import { useNavigate } from "react-router-dom";
import { formatTime } from "../../utils/format.utils";
import { Button } from "../common/Button";
import { useGameStateStore } from "../../stores/useGameStateStore";
import type { GameControlsProps } from "../../types/ui.types";

export function GameControls({
    timePassed, timeRemaining, isTimerRunning, isLoading = false,
    onReset, onPause, onResume, className,
}: GameControlsProps) {
    const navigate = useNavigate();
    const movesCount = useGameStateStore(state => state.gameState.movesCount);
    const pause = isLoading || isTimerRunning;

    return (
        <div className={`game-controls ${className ?? ""}`}>
            <div className="game-stats flex gap-6 text-center tabular-nums">
                <div>
                    <div className="text-sm text-gray-500 dark:text-gray-400">Moves</div>
                    <div className="text-2xl font-bold">{movesCount}</div>
                </div>
                <div>
                    <div className="text-sm text-gray-500 dark:text-gray-400">{timeRemaining == null ? "Time" : "Time Left"}</div>
                    <div className="text-2xl font-bold">{formatTime(timeRemaining ?? timePassed)}</div>
                </div>
            </div>
            <div className="game-actions flex gap-2">
                <Button variant="secondary" size="small" onClick={onReset} disabled={isLoading}>Reset</Button>
                <Button variant="secondary" size="small" onClick={pause ? onPause : onResume} disabled={isLoading}>
                    {pause ? "Pause" : "Resume"}
                </Button>
                <Button variant="secondary" size="small" onClick={() => navigate("/")}>Quit</Button>
            </div>
        </div>
    );
}
