import { Layout } from "../components/layout/Layout";
import { useNavigate } from "react-router-dom";
import { useScoreboardStore } from "../stores/useScoreboardStore";
import { Button } from "../components/common/Button";
import GoBackButton from "../components/common/GoBackButton";

export default function ScoreboardPage() {
    const { scoreboard, clearScoreboard } = useScoreboardStore();
    const navigate = useNavigate();

    const handleNicknameClick = (nickname: string) => {
        navigate(`/score/${nickname}`);
    };

    return (
        <Layout>
            <div className="max-w-4xl mx-auto p-3 sm:p-6 w-full">
                <div className="mb-8 relative">
                    <GoBackButton />
                    <h1 className="text-3xl font-bold text-center mb-8 text-gray-900 dark:text-white">
                        Scoreboard
                    </h1>
                </div>
                
                {scoreboard.length === 0 ? (
                    <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                        No players yet. Start playing to see scores!
                    </div>
                ) : (
                    <div className="overflow-x-auto shadow-md rounded-lg border border-gray-200 dark:border-gray-700">
                        <table className="score-table w-full border-collapse mb-0">
                            <thead className="bg-gray-100 dark:bg-gray-900">
                                <tr>
                                    <th className="px-6 py-4 text-left font-semibold text-sm uppercase tracking-wider text-gray-600 dark:text-gray-300">
                                        №
                                    </th>
                                    <th className="px-6 py-4 text-left font-semibold text-sm uppercase tracking-wider text-gray-600 dark:text-gray-300">
                                        Nickname
                                    </th>
                                    <th className="px-6 py-4 text-center font-semibold text-sm uppercase tracking-wider text-gray-600 dark:text-gray-300">
                                        Games Played
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                                {scoreboard.map((player, index) => (
                                    <tr
                                        key={player.nickname}
                                        className="hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors duration-150 cursor-pointer"
                                        onClick={() => handleNicknameClick(player.nickname)}
                                        tabIndex={0}
                                        role="button"
                                        onKeyDown={(e) => {
                                            if (e.key === 'Enter' || e.key === ' ') {
                                                e.preventDefault();
                                                handleNicknameClick(player.nickname);
                                            }
                                        }}
                                    >
                                        <td className="px-6 py-4 font-medium text-gray-700 dark:text-gray-300">
                                            #{index + 1}
                                        </td>
                                        <td className="px-6 py-4 font-semibold hover:underline text-gray-900 dark:text-white">
                                            {player.nickname}
                                        </td>
                                        <td className="px-6 py-4 text-center text-gray-700 dark:text-gray-300">
                                            {player.gameStats.length}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                        <div className="p-2 bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700">
                            <Button variant="primary" onClick={clearScoreboard} fullWidth>Clear Scoreboard</Button>
                        </div>
                    </div>
                )}
            </div>
        </Layout>
    )
}