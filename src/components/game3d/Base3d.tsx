import { useWoodTextures } from "../../hooks/useSceneTextures";

export default function Base3d({ position = [0, 0, 0] }: { position?: [number, number, number] }) {
    const baseWidth = 60;
    const baseDepth = 20;
    const baseHeight = 0.5;

    const textures = useWoodTextures();

    return (
        <mesh position={position} receiveShadow>
            <boxGeometry args={[baseWidth, baseHeight, baseDepth]} />
            <meshStandardMaterial
                {...textures}
                color="#ffecd8"
                roughness={1}
                normalScale={[0.45, 0.45]}
                metalness={0.0}
                envMapIntensity={0.3}
            />
        </mesh>
    );
}