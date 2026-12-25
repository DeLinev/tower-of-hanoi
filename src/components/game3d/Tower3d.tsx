import type { Tower3dProps } from "../../types/ui.types";
import { QUALITY } from "../../constants/quality.constants";
import * as THREE from "three";
import { useMetalTextures } from "../../hooks/useSceneTextures";

type ExtendedTower3dProps = Tower3dProps & {
    isFocused: boolean;
    allowed: boolean | null;
    targeted: boolean;
};

export default function Tower3d({ position, onClick, isSelected, isFocused, allowed, targeted, tower }: ExtendedTower3dProps) {
    const towerWidth = 1;
    const towerHeight = 10;
    const [x, y, z] = position;

    const highlight = allowed === null ? "#fbbf24" : allowed ? "#34d399" : "#fb5364";
    const rodColor = targeted || isSelected ? highlight : "#e0e4eb";
    const radius = Math.max(5, 2.5 + (tower.disks[0]?.size ?? 0) / 2);
    const rodMetalness = 0.9;
    const rodRoughness = isSelected ? 0.65 : 0.95;

    const textures = useMetalTextures();

    return (
        <group>
            <mesh position={position} castShadow receiveShadow onClick={onClick}>
                <cylinderGeometry args={[
                    towerWidth, towerWidth, towerHeight,
                    QUALITY.towerRadialSegments,
                ]} />
                <meshStandardMaterial
                    {...textures}
                    color={rodColor}
                    metalness={rodMetalness}
                    roughness={rodRoughness}
                    envMapIntensity={1.0}
                    side={THREE.DoubleSide}
                />
            </mesh>

            <mesh position={[x, y + towerHeight / 2, z]} castShadow receiveShadow>
                <sphereGeometry args={[
                    1,
                    QUALITY.towerCapSegments[0],
                    QUALITY.towerCapSegments[1],
                ]} />
                <meshStandardMaterial
                    {...textures}
                    color={rodColor}
                    metalness={rodMetalness}
                    roughness={rodRoughness}
                    envMapIntensity={1.0}
                    side={THREE.DoubleSide}
                />
            </mesh>

            {(isFocused || isSelected || allowed !== null) && (
                <mesh
                    position={[x, 0.27, z]}
                    rotation={[-Math.PI / 2, 0, 0]}
                >
                    <ringGeometry args={[radius, radius + (targeted ? 1.6 : 0.85), 48]} />
                    <meshBasicMaterial
                        color={highlight}
                        toneMapped={false}
                        transparent
                        opacity={targeted ? 1 : 0.85}
                        side={THREE.DoubleSide}
                    />
                </mesh>
            )}
        </group>
    );
}