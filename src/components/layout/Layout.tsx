import type { ReactNode } from "react";
import { useState, useEffect, useRef } from "react";
import Logo from "../../assets/logo.svg"
import { QuestionMarkCircleIcon, Cog6ToothIcon } from "@heroicons/react/24/outline";
import { Link } from "react-router-dom";
import { TouchHelp } from "../common/TouchHelp";
import { ControlsHint } from "../common/ControlsHint";
import { SettingsModal } from "../common/SettingsModal";
import { preloadAllSounds } from "../../stores/useAudioStore";

export function Layout({ children, game = false }: { children: ReactNode; game?: boolean }) {
    const [showHelp, setShowHelp] = useState(false);
    const [showTooltip, setShowTooltip] = useState(false);
    const [showSettings, setShowSettings] = useState(false);

    const preloaded = useRef(false);
    useEffect(() => {
        const handler = () => {
            if (preloaded.current) return;
            preloaded.current = true;
            preloadAllSounds();
            window.removeEventListener("click", handler);
            window.removeEventListener("keydown", handler);
        };
        window.addEventListener("click", handler);
        window.addEventListener("keydown", handler);
        return () => {
            window.removeEventListener("click", handler);
            window.removeEventListener("keydown", handler);
        };
    }, []);

    return (
        <>
            <div className={`app-shell ${game ? "game-shell" : ""} flex flex-col bg-gray-50 dark:bg-[#1F1F1F] text-gray-900 dark:text-white`}>
                <header className="site-header shrink-0 relative z-10 flex items-center justify-center p-3 border-b border-gray-200 dark:border-gray-700 bg-white dark:bg-[#141414] backdrop-blur-sm">
                    <Link to="/" aria-label="Tower of Hanoi home" className="brand flex items-center gap-2">
                        <img src={Logo} alt="Hanoi Tower Logo" className="w-8 h-8" />
                        <h1 className="text-2xl font-bold text-gray-800 dark:text-gray-200">Tower of Hanoi</h1>
                    </Link>
                    <div className="header-actions absolute right-3 flex gap-2 items-center">
                        <button className="touch-help" aria-label="How to play" onClick={() => setShowHelp(true)}>
                            <QuestionMarkCircleIcon />
                        </button>
                        {/* Rules tooltip */}
                        <div className="desktop-help relative">
                            <button
                                aria-label="Show game rules"
                                onMouseEnter={() => setShowTooltip(true)}
                                onMouseLeave={() => setShowTooltip(false)}
                                onFocus={() => setShowTooltip(true)}
                                onBlur={() => setShowTooltip(false)}
                                className="flex items-center"
                            >
                                <QuestionMarkCircleIcon
                                    className="text-gray-500 dark:text-gray-300 hover:text-gray-700 dark:hover:text-gray-100 transition-colors w-8 h-8"
                                />
                            </button>
                            {showTooltip && (
                                <div className="absolute right-0 top-12 w-80 p-4 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 rounded-lg shadow-xl z-40">
                                    <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-2">Tower of Hanoi Rules</h3>
                                    <div className="text-sm text-gray-600 dark:text-gray-300 space-y-2">
                                        <p><strong>Objective:</strong> Move all disks from the first rod to the third rod.</p>
                                        <p><strong>Rules:</strong></p>
                                        <ul className="list-disc pl-4 space-y-1">
                                            <li>Only one disk can be moved at a time</li>
                                            <li>Each move consists of taking the upper disk from one of the stacks and placing it on top of another stack</li>
                                            <li>No disk may be placed on top of a disk that is smaller than it</li>
                                        </ul>
                                        <p className="italic">Try to solve it in the minimum number of moves: 2ⁿ - 1 (where n is the number of disks)</p>
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Controls hint */}
                        <div className="desktop-help flex"><ControlsHint /></div>

                        <button
                            onClick={() => setShowSettings(true)}
                            title="Settings"
                            aria-label="Open settings"
                            className="flex items-center"
                        >
                            <Cog6ToothIcon
                                className="text-gray-500 dark:text-gray-300 hover:text-gray-700 dark:hover:text-gray-100 transition-colors w-8 h-8 cursor-pointer"
                            />
                        </button>
                    </div>
                </header>

                <main className="flex-1 flex flex-col">
                    {children}
                </main>
            </div>

            {showHelp && <TouchHelp onClose={() => setShowHelp(false)} />}
            {/* Settings modal rendered outside the column layout to sit above everything */}
            {showSettings && (
                <SettingsModal onClose={() => setShowSettings(false)} />
            )}
        </>
    )
}