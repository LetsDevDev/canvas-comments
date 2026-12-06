import {
  useEffect,
  useRef,
  type Dispatch,
  type PointerEvent,
  type RefObject,
  type SetStateAction,
} from "react";
import { applyWheel, panBy, zoomAt } from "@/core/camera";
import { isClick } from "@/core/click";
import type { Camera, Point, View } from "@/core/types";

// A mouse wheel on some browsers reports lines, not pixels. One line is about this many pixels.
const WHEEL_LINE_PIXELS = 16;

// Safari's own pinch event. It is not in the TypeScript DOM types, and other
// browsers do not have it, so every field is treated as possibly missing.
type GestureEvent = Event & { scale?: number; clientX?: number; clientY?: number };

// One press of a pointer, from down to up.
type Press = {
  start: Point;
  last: Point;
  button: number;
  dragging: boolean;
  // The thread whose pin the press started on, if any.
  pinThreadId: string | null;
};

type Options = {
  surfaceRef: RefObject<HTMLDivElement | null>;
  setCamera: Dispatch<SetStateAction<Camera>>;
  // A left click on the canvas itself, not on a pin. The point is in screen pixels.
  onCanvasClick: (point: Point, view: View) => void;
  // A left click on a thread's pin.
  onPinClick: (threadId: string) => void;
};

// The view size and the event's position inside it, both read at the moment of the event.
function locate(element: HTMLElement, event: { clientX: number; clientY: number }) {
  const rect = element.getBoundingClientRect();
  return {
    view: { width: rect.width, height: rect.height },
    point: { x: event.clientX - rect.left, y: event.clientY - rect.top },
  };
}

// Turns wheel, pinch and pointer events on the canvas into camera changes and clicks.
// All the arithmetic lives in core; this file only reads events.
export function useCanvasInput({
  surfaceRef,
  setCamera,
  onCanvasClick,
  onPinClick,
}: Options) {
  const press = useRef<Press | null>(null);

  // Wheel and pinch need native listeners: React's own wheel listener is passive,
  // so it cannot stop the browser from zooming or scrolling the page.
  useEffect(() => {
    const surface = surfaceRef.current;
    if (!surface) return;

    // A popup scrolls its own comments, so a wheel or a pinch over it never moves the canvas.
    function isOverPopup(event: Event) {
      return (event.target as Element).closest("[data-popup]") !== null;
    }

    function onWheel(event: WheelEvent) {
      if (isOverPopup(event)) {
        // A plain wheel is left to the browser, which scrolls the comments if they
        // can scroll. A pinch arrives with ctrlKey and would zoom the whole page.
        if (event.ctrlKey || event.metaKey) event.preventDefault();
        return;
      }
      event.preventDefault();
      const { view, point } = locate(surface!, event);
      const scale = event.deltaMode === WheelEvent.DOM_DELTA_LINE ? WHEEL_LINE_PIXELS : 1;
      const wheel = {
        deltaX: event.deltaX * scale,
        deltaY: event.deltaY * scale,
        ctrlKey: event.ctrlKey,
        metaKey: event.metaKey,
        ...point,
      };
      setCamera((camera) => applyWheel(camera, view, wheel));
    }

    // Safari sends a pinch as gesture events with a running scale, not as Ctrl + wheel.
    let lastScale = 1;
    function onGestureStart(event: Event) {
      event.preventDefault();
      lastScale = 1;
    }
    function onGestureChange(event: Event) {
      event.preventDefault();
      if (isOverPopup(event)) return;
      const { scale, clientX, clientY } = event as GestureEvent;
      if (scale === undefined || clientX === undefined || clientY === undefined) return;

      const change = scale / lastScale;
      lastScale = scale;
      const { view, point } = locate(surface!, { clientX, clientY });
      setCamera((camera) => zoomAt(camera, view, point, camera.zoom * change));
    }

    surface.addEventListener("wheel", onWheel, { passive: false });
    surface.addEventListener("gesturestart", onGestureStart);
    surface.addEventListener("gesturechange", onGestureChange);
    return () => {
      surface.removeEventListener("wheel", onWheel);
      surface.removeEventListener("gesturestart", onGestureStart);
      surface.removeEventListener("gesturechange", onGestureChange);
    };
  }, [surfaceRef, setCamera]);

  function onPointerDown(event: PointerEvent<HTMLDivElement>) {
    const isLeftOrMiddle = event.button === 0 || event.button === 1;
    if (!isLeftOrMiddle) return;

    // Capture keeps the drag going when the pointer leaves the canvas.
    event.currentTarget.setPointerCapture(event.pointerId);
    const { point } = locate(event.currentTarget, event);
    const pin = (event.target as Element).closest("[data-pin]");
    press.current = {
      start: point,
      last: point,
      button: event.button,
      dragging: false,
      pinThreadId: pin ? pin.getAttribute("data-pin") : null,
    };
  }

  function onPointerMove(event: PointerEvent<HTMLDivElement>) {
    const current = press.current;
    if (!current) return;
    const { point } = locate(event.currentTarget, event);

    // Once the pointer has moved too far to be a click, it is a drag until release.
    if (!current.dragging && !isClick(current.start, point)) {
      current.dragging = true;
    }
    if (current.dragging) {
      const dx = current.last.x - point.x;
      const dy = current.last.y - point.y;
      setCamera((camera) => panBy(camera, dx, dy));
    }
    current.last = point;
  }

  function onPointerUp(event: PointerEvent<HTMLDivElement>) {
    const current = press.current;
    press.current = null;
    if (!current) return;

    const isLeftClick = !current.dragging && current.button === 0;
    if (!isLeftClick) return;

    if (current.pinThreadId) {
      onPinClick(current.pinThreadId);
    } else {
      const { view, point } = locate(event.currentTarget, event);
      onCanvasClick(point, view);
    }
  }

  function onPointerCancel() {
    press.current = null;
  }

  return { onPointerDown, onPointerMove, onPointerUp, onPointerCancel };
}
