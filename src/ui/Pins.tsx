import { canvasToScreen } from "@/core/camera";
import type { Camera, Point, Thread, View } from "@/core/types";
import { CheckIcon } from "./CheckIcon";
import { authorInitial } from "./author";

// A pin's diameter in screen pixels, the same at every zoom.
export const PIN_SIZE = 22;

type PinProps = {
  // The pin's centre in screen pixels.
  position: Point;
  initial: string;
  // Set for a posted thread, so a click on the pin can open it. A draft's pin has none.
  threadId?: string;
  // A resolved thread's pin is grey, with a check mark in place of the initial.
  resolved?: boolean;
};

export function Pin({ position, initial, threadId, resolved = false }: PinProps) {
  return (
    <div
      data-pin={threadId}
      className={`absolute flex -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full text-[12px] font-medium text-white ${
        resolved ? "bg-stone-400" : "bg-stone-800"
      }`}
      style={{ left: position.x, top: position.y, width: PIN_SIZE, height: PIN_SIZE }}
    >
      {resolved ? <CheckIcon className="size-3" /> : initial}
    </div>
  );
}

type Props = { threads: Thread[]; camera: Camera; view: View };

// One pin per thread, as plain HTML on top of the canvas. Each pin is placed with
// the same canvas-to-screen conversion the tests cover, so it stays on its canvas
// point while keeping a fixed size at every zoom.
export function Pins({ threads, camera, view }: Props) {
  return threads.map((thread) => (
    <Pin
      key={thread.id}
      threadId={thread.id}
      resolved={thread.resolved}
      position={canvasToScreen(camera, view, thread)}
      initial={authorInitial(thread.comments[0].authorId)}
    />
  ));
}
