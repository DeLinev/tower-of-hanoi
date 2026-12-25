import { useEffect, useRef } from "react";
import { XMarkIcon } from "@heroicons/react/24/outline";

export function TouchHelp({ onClose }: { onClose: () => void }) {
    const dialog = useRef<HTMLDialogElement>(null);
    useEffect(() => {
        const el = dialog.current!;
        el.showModal();
        return () => el.close();
    }, []);

    return (
        <dialog ref={dialog} aria-labelledby="touch-help" onCancel={onClose}
            onClick={e => { if (e.target === dialog.current) onClose(); }}
            className="fixed inset-x-0 bottom-0 top-auto mx-auto w-full max-w-lg max-h-[90dvh] rounded-t-3xl bg-white text-gray-900 dark:bg-gray-800 dark:text-white backdrop:bg-black/50">
            <div className="p-5 pt-3 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
                <div className="flex justify-between items-center">
                    <h2 id="touch-help" className="text-xl font-bold">How to play</h2>
                    <button onClick={onClose} aria-label="Close help" className="grid size-11 place-items-center">
                        <XMarkIcon className="size-6" />
                    </button>
                </div>
                <p className="text-sm leading-6">Move the stack from the left tower to the right one. Move only the top disk. A larger disk cannot rest on a smaller one.</p>
                <dl className="mt-4 divide-y divide-gray-200 dark:divide-gray-700 text-sm">
                    {[
                        ["Tap", "Select a tower, then tap its destination. Tap the source again to cancel."],
                        ["Drag a stack", "Move its top disk. Green marks a legal drop, red marks a blocked one."],
                        ["Drag empty space", "Rotate the board."],
                        ["Two fingers", "Pinch to zoom or slide together to pan."],
                        ["Reset view", "Recenter the camera without changing your game."],
                    ].map(([gesture, action]) => (
                        <div key={gesture} className="py-3">
                            <dt className="font-semibold">{gesture}</dt>
                            <dd className="mt-1 text-gray-600 dark:text-gray-300">{action}</dd>
                        </div>
                    ))}
                </dl>
            </div>
        </dialog>
    );
}
