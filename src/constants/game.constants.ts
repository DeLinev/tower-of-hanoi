import type { Difficulty } from "../types/game.types";

export const difficulties: Difficulty[] = [
    { value: 'novice', label: 'Novice', disks: 3, description: '3 disks - ideal for beginners', isTimerOn: true, timeLimit: null },
    { value: 'proficient', label: 'Proficient', disks: 4, description: '4 disks - classic version', isTimerOn: true, timeLimit: 120 },
    { value: 'expert', label: 'Expert', disks: 5, description: '5 disks - for experienced players', isTimerOn: true, timeLimit: 180 },
];

export function getDisk3dThickness(diskSize: number) {
    return diskSize * 0.2 + 1;
}