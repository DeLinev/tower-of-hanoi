import { create } from "zustand";
import { persist } from "zustand/middleware";

const AUDIO_BASE_PATH = "/audio/";
const DROP_VARIANTS = 5;

type SoundName =
    | "diskPickUp"
    | "diskDrop"
    | "invalidMove"
    | "victory"
    | "timeUp";

const SOUND_FILES: Record<Exclude<SoundName, "diskDrop">, string> = {
    diskPickUp: "disk-pick-up-or-hover-follow.mp3",
    invalidMove: "invalid-move.mp3",
    victory: "victory.mp3",
    timeUp: "time-up.mp3",
};

type AudioState = {
    /** 0–100 volume level. 0 means muted. */
    volume: number;
    /** Convenience getter — true when volume === 0. */
    isMuted: boolean;
    setVolume: (volume: number) => void;
    toggleMute: () => void;
    /** Volume saved before muting, so unmuting restores it. */
    _volumeBeforeMute: number;
};

export const useAudioStore = create<AudioState>()(
    persist(
        (set, get) => ({
            volume: 80,
            isMuted: false,
            _volumeBeforeMute: 80,
            setVolume: (volume: number) =>
                set({
                    volume,
                    isMuted: volume === 0,
                    _volumeBeforeMute: volume > 0 ? volume : get()._volumeBeforeMute,
                }),
            toggleMute: () => {
                const { isMuted, volume, _volumeBeforeMute } = get();
                if (isMuted) {
                    // Restore previous volume (fall back to 80 if 0)
                    const restored = _volumeBeforeMute > 0 ? _volumeBeforeMute : 80;
                    set({ volume: restored, isMuted: false });
                } else {
                    set({ volume: 0, isMuted: true, _volumeBeforeMute: volume });
                }
            },
        }),
        {
            name: "audioSettings",
            // Persist only user-facing fields
            partialize: (s) => ({
                volume: s.volume,
                isMuted: s.isMuted,
                _volumeBeforeMute: s._volumeBeforeMute,
            }),
        },
    ),
);

const audioCache = new Map<string, HTMLAudioElement>();

function getAudio(filename: string): HTMLAudioElement {
    let audio = audioCache.get(filename);
    if (!audio) {
        audio = new Audio(AUDIO_BASE_PATH + filename);
        audioCache.set(filename, audio);
    }
    return audio;
}

function pickRandomDropFile(): string {
    const index = Math.floor(Math.random() * DROP_VARIANTS) + 1;
    return `disk-drop-${index}.mp3`;
}

export function playSound(name: SoundName) {
    const { isMuted, volume } = useAudioStore.getState();
    if (isMuted) return;

    const filename = name === "diskDrop"
        ? pickRandomDropFile()
        : SOUND_FILES[name];

    const audio = getAudio(filename);

    // Apply current volume (0–1 scale)
    audio.volume = volume / 100;

    // Restart the clip if it's already playing
    audio.currentTime = 0;
    audio.play().catch(() => {
        // Browser autoplay policy blocks playback before user interaction.
        // Silently swallow — the first user click/key "unlocks" the AudioContext.
    });
}

export function preloadAllSounds() {
    Object.values(SOUND_FILES).forEach((f) => getAudio(f));
    for (let i = 1; i <= DROP_VARIANTS; i++) {
        getAudio(`disk-drop-${i}.mp3`);
    }
}
