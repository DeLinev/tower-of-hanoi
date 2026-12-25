import { Navigate, useParams } from "react-router-dom";
import { summarizeGames } from "../game/statistics";
import { Layout } from "../components/layout/Layout";
import { StatCard } from "../components/common/StatCard";
import StatRow from "../components/common/StatRow";
import { useScoreboardStore } from "../stores/useScoreboardStore";
import GoBackButton from "../components/common/GoBackButton";

export default function ScorePage() {
    const { scoreboard } = useScoreboardStore();
    const { nickname } = useParams();

    const userScore = scoreboard.find(entry => entry.nickname === nickname);
    if (!userScore) {
        return <Navigate to="/not-found" replace />;
    }

    const { totalGames, gamesWon, gamesLost, winRate, recentGames } = summarizeGames(userScore.gameStats);

    return (
        <Layout>
            <div className="max-w-6xl mx-auto p-3 sm:p-6 w-full">
                <div className="mb-8 relative">
                    <GoBackButton />
                    <h1 className="text-2xl break-words sm:text-4xl font-bold text-center mb-2 text-gray-900 dark:text-white">
                        {nickname}'s Statistics
                    </h1>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-2 sm:gap-4 mb-8">
                    <StatCard color="blue" label="Total Games" value={totalGames} />
                    <StatCard color="green" label="Games Won" value={gamesWon} />
                    <StatCard color="red" label="Games Lost" value={gamesLost} />
                    <StatCard color="indigo" label="Win Rate" value={`${winRate}%`} />
                </div>

                {recentGames.length > 0 && (
                    <div className="bg-white dark:bg-gray-800 rounded-lg p-3 sm:p-6 border border-gray-200 dark:border-gray-700">
                        <h2 className="text-xl font-bold mb-4 text-gray-900 dark:text-white">
                            Recent Games
                        </h2>
                        <div className="space-y-3">
                            {recentGames.map((game, index: number) => (
                                <StatRow key={index} game={game} />
                            ))}
                        </div>
                    </div>
                )}

                {totalGames === 0 && (
                    <div className="text-center py-12 text-gray-500 dark:text-gray-400">
                        <p className="text-xl">No games played yet.</p>
                        <p className="mt-2">Start playing to see your statistics!</p>
                    </div>
                )}
            </div>
        </Layout>
    );
}