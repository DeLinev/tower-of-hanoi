import { useLayoutEffect, type RefObject } from "react";
import { useThree } from "@react-three/fiber";
import { MathUtils, PerspectiveCamera } from "three";
import type { OrbitControls } from "three-stdlib";
import { getDisk3dThickness } from "../../constants/game.constants";

type Props = {
    controlsRef: RefObject<OrbitControls | null>;
    disks: number;
    resetView: number;
};

export function CameraFraming({ controlsRef, disks, resetView }: Props) {
    const { camera, size: { width, height } } = useThree();

    useLayoutEffect(() => {
        const controls = controlsRef.current;
        if (!width || !height) return;

        function fit() {
            if (!controls || !(camera instanceof PerspectiveCamera)) return;
            const compact = width < 640 || height < 400 || matchMedia("(any-pointer: coarse)").matches;
            const tilt = compact ? Math.PI / 12 : 0;
            const stackHeight = Array.from({ length: disks }, (_, i) => getDisk3dThickness(i + 1))
                .reduce((sum, value) => sum + value, 0);
            const center = Math.max(5, stackHeight / 2);
            const halfFov = Math.tan(MathUtils.degToRad(camera.fov / 2));
            // Fit the 60 x 20 base at its nearest edge and leave room for a lifted disk.
            const horizontal = 32 * height / (width * halfFov) + 10;
            const vertical = Math.max(center + 4, 17 - center) / halfFov + 10;
            const distance = Math.max(horizontal, vertical, compact ? 0 : 60);

            controls.maxDistance = Math.max(120, distance * 1.6);
            controls.target.set(0, center, 0);
            camera.position.set(0, center + distance * Math.sin(tilt), distance * Math.cos(tilt));
            controls.update();
        }

        fit();
        function onKey(e: KeyboardEvent) {
            if (e.key === "Home" || (e.key === "r" && !e.ctrlKey && !e.metaKey)) fit();
        }
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [camera, controlsRef, disks, width, height, resetView]);

    return null;
}
