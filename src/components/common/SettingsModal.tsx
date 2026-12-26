import { useEffect, useRef } from "react";
import { XMarkIcon, Cog6ToothIcon, SpeakerWaveIcon, SpeakerXMarkIcon, CakeIcon } from "@heroicons/react/24/outline";
import { useThemeStore, type Theme } from "../../stores/useThemeStore";
import { useAudioStore } from "../../stores/useAudioStore";
import { useGameSettingsStore } from "../../stores/useGameSettingsStore";
import { supportsVibration } from "../../utils/vibration";
import { showPreferences } from "vanilla-cookieconsent";

const AUDIO_CREDITS = [
    {
        sound: "Disk pick up / hover",
        title: "Whoosh — Magic disappear",
        author: "Sadiquecat",
        url: "https://freesound.org/s/802472/",
        license: "CC0",
    },
    {
        sound: "Disk drop (5 variants)",
        title: "Chess Pieces Move (Close)",
        author: "JJTaynos",
        url: "https://freesound.org/s/733927/",
        license: "CC0",
    },
    {
        sound: "Invalid move",
        title: "Tree Hit and Scrape",
        author: "andersmmg",
        url: "https://freesound.org/s/516321/",
        license: "BY 4.0",
    },
    {
        sound: "Victory",
        title: "Glockenspiel bell orchestral positive UI",
        author: "ryusa",
        url: "https://freesound.org/s/531139/",
        license: "BY 4.0",
    },
    {
        sound: "Time up",
        title: "Chess Pieces Drop",
        author: "IENBA",
        url: "https://freesound.org/s/755250/",
        license: "CC0",
    },
];

interface SettingsModalProps {
    onClose: () => void;
}

export function SettingsModal({ onClose }: SettingsModalProps) {
    const { theme, setTheme } = useThemeStore();
    const { volume, isMuted, setVolume, toggleMute } = useAudioStore();
    const { vibrationEnabled, setVibrationEnabled } = useGameSettingsStore();
    const canVibrate = supportsVibration();
    const modalRef = useRef<HTMLDivElement>(null);

    // Close on Escape key
    useEffect(() => {
        const handleKey = (e: KeyboardEvent) => {
            if (e.key === "Escape") onClose();
        };
        window.addEventListener("keydown", handleKey);
        return () => window.removeEventListener("keydown", handleKey);
    }, [onClose]);

    // Trap focus inside modal
    useEffect(() => {
        const el = modalRef.current;
        if (el) {
            const focusable = el.querySelectorAll<HTMLElement>(
                'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
            );
            focusable[0]?.focus();
        }
    }, []);

    const VolumeIcon = isMuted ? SpeakerXMarkIcon : SpeakerWaveIcon;

    // Build the slider background gradient to show fill
    const sliderGradient = `linear-gradient(to right, #3b82f6 ${volume}%, #d1d5db ${volume}%)`;

    return (
        /* Backdrop */
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
            onClick={onClose}
        >
            {/* Modal panel */}
            <div
                ref={modalRef}
                role="dialog"
                aria-modal="true"
                aria-labelledby="settings-title"
                className="relative w-full max-w-md bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 rounded-2xl shadow-2xl p-4 sm:p-6 flex flex-col gap-6 max-h-[90dvh] overflow-y-auto"
                onClick={(e) => e.stopPropagation()}
            >
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <Cog6ToothIcon className="w-6 h-6 text-gray-500 dark:text-gray-400" />
                        <h2 id="settings-title" className="text-xl font-bold text-gray-900 dark:text-white">
                            Settings
                        </h2>
                    </div>
                    <button
                        onClick={onClose}
                        className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors rounded-lg p-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        aria-label="Close settings"
                    >
                        <XMarkIcon className="w-6 h-6" />
                    </button>
                </div>

                {/* ── Section: Theme ───────────────────────────────────────── */}
                <section aria-labelledby="settings-theme-heading">
                    <SectionHeading id="settings-theme-heading" emoji="🎨" label="Theme" />
                    <div className="mt-3">
                        <label htmlFor="theme-select" className="block text-sm text-gray-600 dark:text-gray-400 mb-1.5">
                            Colour scheme
                        </label>
                        <select
                            id="theme-select"
                            value={theme}
                            onChange={(e) => setTheme(e.target.value as Theme)}
                            className="w-full px-3 py-2 rounded-lg bg-gray-100 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
                        >
                            <option value="light">☀️ Light</option>
                            <option value="dark">🌙 Dark</option>
                            <option value="system">💻 System (follow OS)</option>
                        </select>
                    </div>
                </section>

                <Divider />

                {/* ── Section: Audio ───────────────────────────────────────── */}
                <section aria-labelledby="settings-audio-heading">
                    <SectionHeading id="settings-audio-heading" emoji="🔊" label="Audio" />
                    <div className="mt-3 flex flex-col gap-4">
                        {/* Volume slider row */}
                        <div>
                            <div className="flex items-center justify-between mb-2">
                                <label htmlFor="volume-slider" className="text-sm text-gray-600 dark:text-gray-400">
                                    Volume
                                </label>
                                <span className="text-sm font-semibold text-gray-800 dark:text-gray-200 tabular-nums w-10 text-right">
                                    {volume}%
                                </span>
                            </div>
                            <div className="flex items-center gap-3">
                                {/* Mute toggle button */}
                                <button
                                    onClick={toggleMute}
                                    aria-label={isMuted ? "Unmute audio" : "Mute audio"}
                                    className="flex-shrink-0 p-3 text-gray-500 dark:text-gray-400 hover:text-blue-500 dark:hover:text-blue-400 transition-colors"
                                >
                                    <VolumeIcon className="w-5 h-5" />
                                </button>
                                {/* Slider */}
                                <input
                                    id="volume-slider"
                                    type="range"
                                    min={0}
                                    max={100}
                                    step={1}
                                    value={volume}
                                    onChange={(e) => setVolume(Number(e.target.value))}
                                    style={{ background: sliderGradient }}
                                    className="flex-1 min-w-0"
                                    aria-valuemin={0}
                                    aria-valuemax={100}
                                    aria-valuenow={volume}
                                    aria-valuetext={`${volume}%`}
                                />
                            </div>
                            {isMuted && (
                                <p className="mt-1.5 text-xs text-amber-600 dark:text-amber-400">
                                    Audio is muted. Click the speaker icon or increase volume to unmute.
                                </p>
                            )}
                        </div>
                    </div>
                </section>

                <Divider />

                <section aria-labelledby="settings-vibration-heading">
                    <div className="flex items-center justify-between gap-3">
                        <SectionHeading id="settings-vibration-heading" emoji="📳" label="Vibration" />
                        <button
                            type="button"
                            role="switch"
                            aria-label="Vibration"
                            aria-describedby="vibration-description"
                            aria-checked={canVibrate && vibrationEnabled}
                            disabled={!canVibrate}
                            onClick={() => setVibrationEnabled(!vibrationEnabled)}
                            className="group flex h-11 w-11 shrink-0 items-center rounded-lg cursor-pointer focus-visible:outline-2 focus-visible:outline-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            <span className="w-full rounded-full bg-gray-400 p-0.5 group-aria-checked:bg-blue-600 dark:bg-gray-600 dark:group-aria-checked:bg-blue-500">
                                <span className="block size-5 rounded-full bg-white shadow-sm transition-transform group-aria-checked:translate-x-5 motion-reduce:transition-none" />
                            </span>
                        </button>
                    </div>
                    <p id="vibration-description" className="text-sm text-gray-500 dark:text-gray-400">
                        {canVibrate
                            ? "Feel a light pulse when you pick up or drop a disk and a longer one when the game ends."
                            : "Vibration is unavailable in this browser."}
                    </p>
                </section>

                <Divider />

                {/* ── Section: Cookie Preferences ──────────────────────────── */}
                <section aria-labelledby="settings-cookie-heading">
                    <SectionHeading id="settings-cookie-heading" emoji="🍪" label="Privacy & Cookies" />
                    <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                        Manage which cookies this site may use.
                    </p>
                    <button
                        onClick={() => {
                            onClose();
                            // Small delay so the modal closes before cookieconsent opens
                            setTimeout(() => showPreferences(), 150);
                        }}
                        className="mt-3 w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 border border-gray-200 dark:border-gray-600 text-sm font-medium text-gray-800 dark:text-gray-200 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                        <CakeIcon className="w-4 h-4" />
                        Manage Cookie Preferences
                    </button>
                </section>

                <Divider />

                {/* ── Section: Credits ─────────────────────────────────────── */}
                <section aria-labelledby="settings-credits-heading">
                    <SectionHeading id="settings-credits-heading" emoji="🎵" label="Audio Credits" />
                    <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                        Audio assets sourced from{" "}
                        <a
                            href="https://freesound.org"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-blue-500 hover:text-blue-400 underline"
                        >
                            Freesound.org
                        </a>
                    </p>
                    <div className="mt-3 space-y-2 max-h-52 overflow-y-auto pr-0.5">
                        {AUDIO_CREDITS.map((credit) => (
                            <div
                                key={credit.url}
                                className="bg-gray-50 dark:bg-gray-700/50 rounded-lg px-3 py-2.5"
                            >
                                <div className="flex items-start justify-between gap-2">
                                    <div>
                                        <span className="text-sm font-medium text-gray-800 dark:text-gray-200">
                                            {credit.sound}
                                        </span>
                                        <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                                            &ldquo;{credit.title}&rdquo; by{" "}
                                            <a
                                                href={credit.url}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="text-blue-500 hover:text-blue-400"
                                            >
                                                {credit.author}
                                            </a>
                                        </p>
                                    </div>
                                    <span className="text-[10px] font-mono text-gray-400 dark:text-gray-500 whitespace-nowrap mt-0.5">
                                        {credit.license}
                                    </span>
                                </div>
                            </div>
                        ))}
                    </div>
                </section>
            </div>
        </div>
    );
}

/* ── Sub-components ───────────────────────────────────────────────────────── */

function SectionHeading({ id, emoji, label }: { id: string; emoji: string; label: string }) {
    return (
        <h3 id={id} className="flex items-center gap-1.5 text-base font-semibold text-gray-800 dark:text-gray-100">
            <span>{emoji}</span>
            {label}
        </h3>
    );
}

function Divider() {
    return <hr className="border-gray-200 dark:border-gray-700" />;
}
