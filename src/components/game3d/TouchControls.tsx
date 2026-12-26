import { useLayoutEffect, useRef, type RefObject } from "react";
import { useThree } from "@react-three/fiber";
import { MathUtils, PerspectiveCamera, Spherical, Vector2, Vector3 } from "three";
import type { OrbitControls } from "three-stdlib";
import { playSound } from "../../stores/useAudioStore";
import { vibrate } from "../../utils/vibration";
import { useGameStateStore } from "../../stores/useGameStateStore";
import type { HanoiGameProps } from "../../types/ui.types";

export type TouchDrag = {
    diskId: number;
    position: Vector3;
    landing?: { towerId: number; elapsed: number };
};
export type DropPreview = { from: number; to: number | null };

type Props = Omit<HanoiGameProps, "onReady" | "onDiskDrop"> & {
    controlsRef: RefObject<OrbitControls | null>;
    drag: RefObject<TouchDrag | null>;
    isDiskBusy: () => boolean;
    onPreview: (preview: DropPreview | null) => void;
    positions: [number, number, number][];
    getDropTargetY: (id: number) => number;
};

type Hit = { id: number; diskId?: number };
type Gesture =
    | { mode: "pending"; start: Vector2; hit: Hit | null }
    | { mode: "disk"; from: number }
    | { mode: "orbit" | "pinch" };

const TAP_SLOP = 9;
const MIN_RADIUS = 26;

// Work in screen pixels so targets stay finger-sized at different zoom levels
// and follow the visible rods even when the player has orbited the board.
function project(point: Vector3, camera: PerspectiveCamera, rect: DOMRect) {
    const p = point.project(camera);
    return new Vector2((p.x + 1) * rect.width / 2, (1 - p.y) * rect.height / 2);
}

function orbit(controls: OrbitControls, delta: Vector2, height: number) {
    const camera = controls.object;
    const offset = camera.position.clone().sub(controls.target);
    const angles = new Spherical().setFromVector3(offset);
    const speed = Math.PI / height;
    angles.theta -= delta.x * speed;
    angles.phi = MathUtils.clamp(angles.phi - delta.y * speed, 0.08, controls.maxPolarAngle);
    camera.position.copy(controls.target).add(offset.setFromSpherical(angles));
    controls.update();
}

function pinch(controls: OrbitControls, camera: PerspectiveCamera, height: number,
    previous: Vector2, current: Vector2, other: Vector2) {
    const offset = camera.position.clone().sub(controls.target);
    const ratio = Math.max(10, previous.distanceTo(other)) / Math.max(10, current.distanceTo(other));
    const distance = MathUtils.clamp(offset.length() * ratio, controls.minDistance, controls.maxDistance);
    // Each moving pointer shifts the midpoint by half its displacement.
    const scale = distance * Math.tan(MathUtils.degToRad(camera.fov / 2)) / height;
    const shift = new Vector3(previous.x - current.x, current.y - previous.y, 0)
        .multiplyScalar(scale).applyQuaternion(camera.quaternion);
    controls.target.add(shift);
    camera.position.copy(controls.target).add(offset.setLength(distance));
    controls.update();
}

export function TouchControls(props: Props) {
    const { gl, camera, size } = useThree();
    const { controlsRef, drag, positions, isGameActive, onPreview } = props;
    const towers = useGameStateStore(state => state.gameState.towers);
    const latest = useRef(props);
    useLayoutEffect(() => { latest.current = props; });

    useLayoutEffect(() => {
        const canvas = gl.domElement;
        const controls = controlsRef.current;
        if (!controls || !(camera instanceof PerspectiveCamera)) return;
        const view = camera;
        const pointers = new Map<number, Vector2>();
        let gesture: Gesture | null = null;
        let lastTarget: number | null | undefined;

        function hitTest(point: Vector2, dropping = false): Hit | null {
            const rect = canvas.getBoundingClientRect();
            let closest = Infinity;
            let hit: Hit | null = null;
            for (const tower of towers) {
                const { id, disks } = tower;
                const x = positions[id][0];
                const stack = latest.current.getDropTargetY(id);
                const base = new Vector3(x, 0, 0);
                const depth = -base.clone().applyMatrix4(view.matrixWorldInverse).z;
                if (depth <= 0) continue;
                const pixelsPerUnit = rect.height / (2 * depth * Math.tan(MathUtils.degToRad(view.fov / 2)));
                const bottom = project(base, view, rect);
                const top = project(new Vector3(x, Math.max(11, stack), 0), view, rect);
                const stackTop = project(new Vector3(x, stack, 0), view, rect);
                const radius = Math.max(MIN_RADIUS, (2 + (disks[0]?.size ?? 0) / 2) * pixelsPerUnit + 7);
                // After a pan the projected rod may lean, so interpolate along it.
                const fraction = MathUtils.clamp((point.y - bottom.y) / (top.y - bottom.y || 1), 0, 1);
                const distance = Math.abs(point.x - MathUtils.lerp(bottom.x, top.x, fraction));
                const margin = dropping ? Math.max(46, pixelsPerUnit * 5) : MIN_RADIUS;
                if (distance > (dropping ? Math.max(radius, pixelsPerUnit * 8) : radius) ||
                    point.y < top.y - margin || point.y > bottom.y + margin) continue;
                const score = Math.hypot(distance, Math.max(0, top.y - point.y, point.y - bottom.y));
                if (score >= closest) continue;
                closest = score;
                hit = { id, diskId: point.y >= stackTop.y - MIN_RADIUS ? disks.at(-1)?.id : undefined };
            }
            return hit;
        }

        function endDrag() {
            if (!drag.current) return;
            lastTarget = undefined;
            drag.current = null;
            onPreview(null);
        }

        function moveDisk(point: Vector2, from: number) {
            const rect = canvas.getBoundingClientRect();
            const depth = new Vector3(...positions[from]).project(view).z;
            drag.current!.position.set(
                2 * point.x / rect.width - 1,
                1 - 2 * Math.max(8, point.y - 38) / rect.height,
                depth,
            ).unproject(view);
            const to = hitTest(point, true)?.id ?? null;
            if (to !== lastTarget) onPreview({ from, to });
            lastTarget = to;
        }

        function release(point: Vector2) {
            if (!isGameActive) return;
            const { onTowerSelect, canDropOnTower } = latest.current;
            if (gesture?.mode === "pending" && gesture.hit && point.distanceTo(gesture.start) < TAP_SLOP) {
                if (latest.current.isDiskBusy()) return;
                const id = gesture.hit.id;
                const selected = useGameStateStore.getState().gameState.selectedTower;
                if (selected === null && towers[id].disks.length) playSound("diskPickUp");
                if (selected !== null && selected !== id) {
                    playSound(canDropOnTower(selected, id) ? "diskDrop" : "invalidMove");
                }
                onTowerSelect(id);
            } else if (gesture?.mode === "disk") {
                const { from } = gesture;
                const to = hitTest(point, true)?.id;
                if (to === undefined || to === from) return;
                if (!canDropOnTower(from, to)) {
                    playSound("invalidMove");
                    return;
                }
                // Keep the release position until Disk3d finishes the landing.
                if (drag.current) drag.current.landing = { towerId: to, elapsed: 0 };
            }
        }

        // Capture before OrbitControls and the mesh handlers. Native mouse and
        // pen events still use their original controls.
        function handle(e: PointerEvent) {
            if (e.pointerType !== "touch" || !controls) return;
            e.stopImmediatePropagation();
            if (e.cancelable) e.preventDefault();
            if (drag.current?.landing) return;
            const rect = canvas.getBoundingClientRect();
            const point = new Vector2(e.clientX - rect.left, e.clientY - rect.top);
            const previous = pointers.get(e.pointerId);

            if (e.type === "pointerdown") {
                if (!gesture && latest.current.isDiskBusy()) return;
                canvas.setPointerCapture(e.pointerId);
                pointers.set(e.pointerId, point);
                if (pointers.size === 1) {
                    gesture = { mode: "pending", start: point, hit: isGameActive ? hitTest(point) : null };
                } else {
                    endDrag();
                    gesture = { mode: "pinch" };
                }
                return;
            }
            if (!previous || !gesture) return;
            if (e.type !== "pointermove") {
                if (e.type === "pointerup" && pointers.size === 1) release(point);
                pointers.delete(e.pointerId);
                if (drag.current?.landing) onPreview(null);
                else endDrag();
                // Never interpret the last finger of a pinch as a tap.
                gesture = pointers.size ? { mode: "pinch" } : null;
                return;
            }
            pointers.set(e.pointerId, point);
            if (gesture.mode === "pinch") {
                if (pointers.size === 2) {
                    const [a, b] = pointers.values();
                    pinch(controls, view, rect.height, previous, point, a === point ? b : a);
                }
                return;
            }
            if (gesture.mode === "pending") {
                if (point.distanceTo(gesture.start) < TAP_SLOP) return;
                const { hit } = gesture;
                if (hit?.diskId !== undefined) {
                    if (latest.current.isDiskBusy()) return;
                    gesture = { mode: "disk", from: hit.id };
                    drag.current = { diskId: hit.diskId, position: new Vector3() };
                    vibrate("disk");
                    playSound("diskPickUp");
                } else {
                    gesture = { mode: "orbit" };
                }
            }
            if (gesture.mode === "disk") moveDisk(point, gesture.from);
            else orbit(controls, point.clone().sub(previous), rect.height);
        }

        // R3F can replace its size object on any render. Only actual dimension
        // changes should cancel a gesture, including during timer updates.
        const events = ["pointerdown", "pointermove", "pointerup", "pointercancel", "lostpointercapture"] as const;
        for (const event of events) canvas.addEventListener(event, handle, true);
        return () => {
            for (const event of events) canvas.removeEventListener(event, handle, true);
            endDrag();
        };
    }, [camera, controlsRef, drag, gl, isGameActive, onPreview, positions, size.width, size.height, towers]);

    return null;
}
