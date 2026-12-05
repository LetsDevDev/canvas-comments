import { canvasToScreen } from "@/core/camera";
import type { Camera, Thread, View } from "@/core/types";

type Props = { threads: Thread[]; camera: Camera; view: View };

// One pin per thread, as plain HTML on top of the canvas. Each pin is placed with
// the same canvas-to-screen conversion the tests cover, so it stays on its canvas
// point while keeping a fixed 22 px size at every zoom.
export function Pins({ threads, camera, view }: Props) {
  return threads.map((thread) => {
    const position = canvasToScreen(camera, view, thread);
    const initial = thread.comments[0].authorId.charAt(0).toUpperCase();

    return (
      <div
        key={thread.id}
        data-pin
        className="absolute flex size-[22px] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-stone-800 text-[12px] font-medium text-white"
        style={{ left: position.x, top: position.y }}
      >
        {initial}
      </div>
    );
  });
}
