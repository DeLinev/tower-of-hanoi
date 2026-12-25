import { Suspense, useMemo, useRef, useState, useCallback, useEffect } from "react";
import { useGameStateStore } from "../../stores/useGameStateStore";
import type { HanoiGameProps } from "../../types/ui.types";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, OrbitControls } from "@react-three/drei";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import { getDisk3dThickness } from "../../constants/game.constants";
import { QUALITY } from "../../constants/quality.constants";
import * as THREE from "three";
import Tower3d from "./Tower3d";
import Disk3d from "./Disk3d";
import Base3d from "./Base3d";
import { ViewfinderCircleIcon } from "@heroicons/react/24/outline";
import { TouchControls, type TouchDrag, type DropPreview } from "./TouchControls";
import { CameraFraming } from "./CameraFraming";
import { KeyboardControls } from "./KeyboardControls";
import { GameKeyboardControls } from "./GameKeyboardControls";

// Broad studio panels produce continuous highlights on curved surfaces.
// They are baked once into the reflection map and never drawn in the game.
function studioReflections(gl: THREE.WebGLRenderer) {
    const studio = new THREE.Scene();
    studio.background = new THREE.Color(0.22, 0.23, 0.25);
    const plane = new THREE.PlaneGeometry();

    function panel(position: THREE.Vector3Tuple, width: number, height: number, color: string, intensity: number) {
        const material = new THREE.MeshBasicMaterial({
            color: new THREE.Color(color).multiplyScalar(intensity),
        });
        const light = new THREE.Mesh(plane, material);
        light.position.set(...position);
        light.scale.set(width, height, 1);
        light.lookAt(0, 0, 0);
        studio.add(light);
        return material;
    }

    const panels = [
        panel([-5, 3, 4], 4, 9, "#fff1de", 5),
        panel([5, 1, 2], 1.5, 8, "#e1efff", 3),
        panel([-1, 7, -3], 9, 3, "#edf4ff", 3.5),
    ];
    const generator = new THREE.PMREMGenerator(gl);
    const target = generator.fromScene(studio, 0.04, 0.1, 100, { size: 128 });
    generator.dispose();
    plane.dispose();
    panels.forEach(material => material.dispose());
    return target;
}

function Lights() {
    const { gl, scene } = useThree();

    useEffect(() => {
        const target = studioReflections(gl);

        const previous = scene.environment;
        scene.environment = target.texture;
        return () => {
            scene.environment = previous;
            target.dispose();
        };
    }, [gl, scene]);

    return (
        <group>
            {/* A single shadow map spans all three towers, including lifted disks. */}
            <directionalLight
                position={[-30, 42, 22]}
                intensity={2.8}
                color="#fff0dc"
                castShadow
                shadow-mapSize-width={QUALITY.shadowMapSize}
                shadow-mapSize-height={QUALITY.shadowMapSize}
                shadow-bias={-0.0002}
                shadow-normalBias={0.035}
                shadow-radius={6}
                shadow-camera-near={1}
                shadow-camera-far={90}
                shadow-camera-left={-32}
                shadow-camera-right={32}
                shadow-camera-top={38}
                shadow-camera-bottom={-28}
            />
            <hemisphereLight args={["#e7efff", "#e0a27a", 0.55]} />
            <directionalLight position={[20, 12, -22]} intensity={0.5} color="#cde3ff" />
        </group>
    );
}

// Mounted inside the materials' Suspense boundary. R3F runs useFrame before
// drawing, so the second call is the first one with a completed board frame.
function FirstBoardFrame({ onReady }: Pick<HanoiGameProps, "onReady">) {
    const frames = useRef(0);
    useFrame(() => {
        if (frames.current < 2 && ++frames.current === 2) onReady();
    });
    return null;
}

export function Scene({ onReady, onTowerSelect, onDiskDrop, canDropOnTower, isGameActive }: HanoiGameProps) {
    const controlsRef = useRef<OrbitControlsImpl>(null);
    const gameState = useGameStateStore(s => s.gameState);

    const drag = useRef<TouchDrag | null>(null);
    // Input can arrive twice before React renders. Reserve the board synchronously
    // until the landing is reflected in the tower positions.
    const movingDisk = useRef<number | null>(null);
    const isDiskBusy = useCallback(() => movingDisk.current !== null || drag.current !== null, []);
    const [preview, setPreview] = useState<DropPreview | null>(null);
    const source = preview?.from ?? gameState.selectedTower;
    const [resetView, setResetView] = useState(0);
    const [focusedTower, setFocusedTower] = useState(0);
    const [isKeyboardMode, setIsKeyboardMode] = useState(false);

    useEffect(() => {
        const activateKeyboard = (e: KeyboardEvent) => {
            const tag = (e.target as HTMLElement)?.tagName;
            if (tag === "INPUT" || tag === "TEXTAREA") return;
            setIsKeyboardMode(true);
        };
        const deactivateKeyboard = () => setIsKeyboardMode(false);

        window.addEventListener("keydown", activateKeyboard);
        window.addEventListener("pointerdown", deactivateKeyboard, true);
        return () => {
            window.removeEventListener("keydown", activateKeyboard);
            window.removeEventListener("pointerdown", deactivateKeyboard, true);
        };
    }, []);

    const towerSpacing = 18;
    const centerIndex = (gameState.towers.length - 1) / 2;

    const towerPositions = useMemo(() => {
        return Array.from({ length: gameState.towers.length }, (_, i) =>
            [(i - centerIndex) * towerSpacing, 5, 0] as [number, number, number]
        );
    }, [gameState.towers.length, centerIndex, towerSpacing]);

    const allDiskData = useMemo(() => {
        const DISK_BASE_Y = 0.26;
        return gameState.towers.flatMap((tower) => {
            const towerPos = towerPositions[tower.id];
            let stackedHeight = 0;
            return tower.disks.map((disk, index) => {
                const diskY = DISK_BASE_Y + stackedHeight;
                stackedHeight += getDisk3dThickness(disk.size);
                return {
                    disk,
                    towerId: tower.id,
                    isTopDisk: index === tower.disks.length - 1,
                    targetPosition: [towerPos[0], diskY, towerPos[2]] as [number, number, number],
                };
            });
        });
    }, [gameState.towers, towerPositions]);

    const getDropTargetY = useCallback(
        (targetTowerId: number) => {
            const DISK_BASE_Y = 0.26;
            const tower = gameState.towers[targetTowerId];
            let y = DISK_BASE_Y;
            for (const d of tower.disks) y += getDisk3dThickness(d.size);
            return y;
        },
        [gameState.towers],
    );

    let touchHint = "Tap a tower or drag a disk";
    if (source !== null) {
        if (!gameState.towers.some(tower => canDropOnTower(source, tower.id))) {
            touchHint = "No legal moves from this tower";
        } else if (preview?.to != null && preview.to !== source && !canDropOnTower(source, preview.to)) {
            touchHint = "A larger disk cannot go on a smaller one";
        } else {
            touchHint = "Choose a green tower";
        }
    }

    const handleKeyboardActivity = useCallback(() => setIsKeyboardMode(true), []);

    return (
        <>
            <Canvas
                shadows="percentage"
                camera={{
                    position: [0, 5, 60],
                    fov: 35,
                    near: 0.1,
                    far: 1000,
                }}
                gl={{
                    antialias: true,
                    toneMapping: THREE.ACESFilmicToneMapping,
                    toneMappingExposure: 1.1,
                }}
            >
                <KeyboardControls controlsRef={controlsRef} />
                <OrbitControls
                    ref={controlsRef}
                    mouseButtons={{
                        LEFT:   undefined as unknown as THREE.MOUSE,
                        MIDDLE: THREE.MOUSE.ROTATE,
                        RIGHT:  THREE.MOUSE.PAN,
                    }}
                    enableZoom={true}
                    minDistance={20}
                    enableDamping={true}
                    dampingFactor={0.12}
                    maxPolarAngle={Math.PI / 2}
                />

                <CameraFraming controlsRef={controlsRef} disks={gameState.difficulty.disks} resetView={resetView} />

                <TouchControls
                    controlsRef={controlsRef}
                    drag={drag}
                    isDiskBusy={isDiskBusy}
                    onPreview={setPreview}
                    positions={towerPositions}
                    getDropTargetY={getDropTargetY}
                    onTowerSelect={onTowerSelect}
                    canDropOnTower={canDropOnTower}
                    isGameActive={isGameActive}
                />
                <Lights />

                <ContactShadows
                    position={[0, 0.26, 0]}
                    opacity={0.8}
                    scale={60}
                    blur={0.8}
                    far={5}
                    resolution={512}
                />

                <GameKeyboardControls
                    isDiskBusy={isDiskBusy}
                    onTowerSelect={onTowerSelect}
                    canDropOnTower={canDropOnTower}
                    isGameActive={isGameActive}
                    towerPositions={towerPositions}
                    getDropTargetY={getDropTargetY}
                    focusedTower={focusedTower}
                    onFocusedTowerChange={setFocusedTower}
                    onKeyboardActivity={handleKeyboardActivity}
                />

                <Suspense fallback={null}>
                    <FirstBoardFrame onReady={onReady} />
                    <Base3d />

                    {gameState.towers.map((tower) => (
                        <Tower3d
                            key={tower.id}
                            tower={tower}
                            position={towerPositions[tower.id]}
                            onClick={() => { if (!isDiskBusy()) onTowerSelect(tower.id); }}
                            isSelected={source === tower.id}
                            allowed={source === null || source === tower.id || !isGameActive
                                ? null : canDropOnTower(source, tower.id)}
                            targeted={preview?.to === tower.id}
                            isFocused={isKeyboardMode && focusedTower === tower.id}
                        />
                    ))}

                    {allDiskData.map(({ disk, towerId, isTopDisk, targetPosition }) => (
                        <Disk3d
                            key={disk.id}
                            touchDrag={drag}
                            movingDisk={movingDisk}
                            disk={disk}
                            towerId={towerId}
                            isTopDisk={isTopDisk}
                            isGameActive={isGameActive}
                            targetPosition={targetPosition}
                            towerPositions={towerPositions}
                            onDiskDrop={onDiskDrop}
                            canDropOnTower={canDropOnTower}
                            getDropTargetY={getDropTargetY}
                        />
                    ))}
                </Suspense>
            </Canvas>
            {isGameActive && (source !== null || gameState.movesCount === 0) && (
                <p className="touch-tip pointer-events-none absolute inset-x-0 bottom-6 text-center text-sm text-gray-600 dark:text-gray-300">
                    {touchHint}
                </p>
            )}
            <button type="button" aria-label="Reset view" title="Reset view"
                className="reset-view absolute top-2 right-3 size-11 rounded-full border border-gray-200 bg-white/90 text-gray-700 dark:bg-gray-800/90 dark:text-gray-100 dark:border-gray-600 shadow-sm"
                onClick={() => setResetView(value => value + 1)}>
                <ViewfinderCircleIcon className="size-6" />
            </button>
        </>
    );
}