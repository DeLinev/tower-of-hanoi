import { useTexture } from "@react-three/drei";
import { RepeatWrapping, type Texture } from "three";

const wood = {
    map: "/textures/wood-Color.webp",
    normalMap: "/textures/wood-NormalGL.webp",
    roughnessMap: "/textures/wood-Roughness.webp",
};
const metal = {
    map: "/textures/metal-Color.webp",
    normalMap: "/textures/metal-NormalGL.webp",
    roughnessMap: "/textures/metal-Roughness.webp",
    metalnessMap: "/textures/metal-Metalness.webp",
};
const plastic = {
    map: "/textures/plastic-Color.webp",
    normalMap: "/textures/plastic-NormalGL.webp",
    roughnessMap: "/textures/plastic-Roughness.webp",
};

// Drei keys each texture set by its ordered URL list. Preload the same sets
// consumed below so all three materials fetch in parallel and reuse the result.
for (const maps of [wood, metal, plastic]) {
    useTexture.preload(Object.values(maps));
}

function repeat(textures: Record<string, Texture>, x: number, y: number) {
    for (const texture of Object.values(textures)) {
        texture.wrapS = texture.wrapT = RepeatWrapping;
        texture.repeat.set(x, y);
    }
}

const repeatWood = (maps: Record<string, Texture>) => repeat(maps, 4, 2);
const repeatMetal = (maps: Record<string, Texture>) => repeat(maps, 1, 2);

export function useWoodTextures() {
    return useTexture(wood, repeatWood);
}

export function useMetalTextures() {
    return useTexture(metal, repeatMetal);
}

export function usePlasticTextures() {
    return useTexture(plastic);
}
