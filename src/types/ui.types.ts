import type { ComponentType, ReactNode } from "react"
import type { Disk, GameStatistic, Tower } from "./game.types"

export type CardProps = {
    children: ReactNode,
    Icon?: ComponentType<{ className?: string }>,
    title?: string
}

export type InfoRowProps = {
    label: string;
    value: ReactNode;
}

export type StatCardProps = {
    value: string | number;
    label: string;
    color: 'orange' | 'indigo' | 'green' | 'blue' | 'red';
}

export type ResultsPageProps = {
    gameStatistic: GameStatistic,
    onPlayAgain: () => void,
}

export type GameControlsProps = {
    isLoading?: boolean,
    timePassed: number,
    timeRemaining: number | null,
    isTimerRunning: boolean,
    onReset: () => void;
    onPause: () => void;
    onResume: () => void;
    className?: string;
}

export type HanoiGameProps = {
    onReady: () => void;
    onTowerSelect: (towerId: number) => void;
    onDiskDrop: (fromTowerId: number, toTowerId: number) => boolean;
    canDropOnTower: (fromTowerId: number, toTowerId: number) => boolean;
    isGameActive: boolean;
}

export type Tower3dProps = {
    tower: Tower;
    position: [number, number, number];
    onClick: () => void;
    isSelected: boolean;
}

export type DiskComponentProps = {
    disk: Disk;
    towerId: number;
    isTopDisk: boolean;
    isGameActive: boolean;
}

export type Disk3dComponentProps = DiskComponentProps & {
    targetPosition: [number, number, number];
    towerPositions: [number, number, number][];
    onDiskDrop: (fromTowerId: number, toTowerId: number) => boolean;
    canDropOnTower: (fromTowerId: number, toTowerId: number) => boolean;
    getDropTargetY: (towerId: number) => number;
}