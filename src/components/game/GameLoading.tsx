import { Card } from "../common/Card";
import { Layout } from "../layout/Layout";
import "./GameLoading.css";

export function GamePageSkeleton() {
    return (
        <Layout>
            <div role="status" className="flex flex-1 flex-col">
                <span className="sr-only">Loading game</span>
                <div aria-hidden="true">
                    <Card>
                        <div className="flex flex-col items-center justify-between gap-y-5 md:flex-row">
                            <div className="flex gap-6">
                                {["w-12", "w-24"].map(width => (
                                    <div key={width} className="flex h-14 flex-col items-center justify-center gap-3">
                                        <div className="game-shimmer h-3 w-12 rounded" />
                                        <div className={`game-shimmer h-6 rounded ${width}`} />
                                    </div>
                                ))}
                            </div>
                            <div className="flex gap-2">
                                <div className="game-shimmer h-9 w-17 rounded-lg" />
                                <div className="game-shimmer h-9 w-19 rounded-lg" />
                                <div className="game-shimmer h-9 w-15 rounded-lg" />
                            </div>
                        </div>
                    </Card>
                </div>
                <div aria-hidden="true" className="grid flex-1 place-items-center">
                    <div className="w-4/5 max-w-5xl">
                        <div className="flex justify-around">
                            {[0, 1, 2].map(id => (
                                <div key={id} className="game-shimmer h-[clamp(4rem,14vw,10rem)] w-[3%] rounded-t-full" />
                            ))}
                        </div>
                        <div className="game-shimmer h-5 rounded-lg" />
                    </div>
                </div>
            </div>
        </Layout>
    );
}

export function BoardLoader() {
    return (
        <div role="status" className="absolute inset-0 grid place-items-center bg-gray-50 dark:bg-[#1F1F1F]">
            <span className="sr-only">Preparing the 3D board</span>
            <svg aria-hidden="true" viewBox="0 0 160 84" className="w-36 text-gray-300 dark:text-gray-600">
                <g fill="currentColor">
                    {[30, 80, 130].map(x => (
                        <rect key={x} x={x - 3} y="25" width="6" height="50" rx="3" />
                    ))}
                    <rect x="2" y="73" width="156" height="7" rx="3.5" />
                </g>
                <rect x="5" y="61" width="50" height="11" rx="5" fill="#60a5fa" />
                <rect x="10" y="49" width="40" height="11" rx="5" fill="#34d399" />
                <rect className="loading-disk" x="15" y="37" width="30" height="11" rx="5" fill="#fb923c" />
            </svg>
        </div>
    );
}
