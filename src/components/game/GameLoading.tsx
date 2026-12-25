import { Layout } from "../layout/Layout";
import "./GameLoading.css";

export function GamePageSkeleton() {
    return (
        <Layout game>
            <div role="status" className="contents">
                <span className="sr-only">Loading game</span>
                <div aria-hidden="true" className="game-controls">
                    <div className="game-stats flex gap-6">
                        {["w-12", "w-24"].map(width => (
                            <div key={width} className="flex h-14 flex-col items-center justify-center gap-3">
                                <div className="game-shimmer h-3 w-12 rounded" />
                                <div className={`game-shimmer h-6 rounded ${width}`} />
                            </div>
                        ))}
                    </div>
                    <div className="game-actions flex gap-2">
                        <div className="game-shimmer h-9 w-17 rounded-lg" />
                        <div className="game-shimmer h-9 w-19 rounded-lg" />
                        <div className="game-shimmer h-9 w-15 rounded-lg" />
                    </div>
                </div>
                <div className="game-stage grid place-items-center">
                    <BoardSkeleton />
                </div>
            </div>
        </Layout>
    );
}

export function BoardLoader() {
    return (
        <div role="status" className="absolute inset-0 grid place-items-center bg-gray-50 dark:bg-[#1F1F1F]">
            <span className="sr-only">Preparing the 3D board</span>
            <BoardSkeleton />
        </div>
    );
}

function BoardSkeleton() {
    return (
        <div aria-hidden="true" className="w-4/5 max-w-5xl">
            <div className="flex justify-around">
                {[0, 1, 2].map(id => (
                    <div key={id} className="game-shimmer h-[clamp(4rem,14vw,10rem)] w-[3%] rounded-t-full" />
                ))}
            </div>
            <div className="game-shimmer h-5 rounded-lg" />
        </div>
    );
}
