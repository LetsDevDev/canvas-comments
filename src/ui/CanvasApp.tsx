"use client";

import { use, useRef, useState } from "react";
import { browser } from "react-dom";
import { screenToCanvas, zoomAt } from "@/core/camera";
import type { Camera, Point, Thread, View } from "@/core/types";
import { DotGrid } from "./DotGrid";
import { Pins } from "./Pins";
import { Scene } from "./Scene";
import { ZoomIndicator } from "./ZoomIndicator";
import { useCanvasInput } from "./useCanvasInput";
import { useElementSize } from "./useElementSize";

const START_CAMERA: Camera = { x: 0, y: 0, zoom: 1 };
// How much one press of + or − changes the zoom.
const ZOOM_BUTTON_STEP = 1.25;
// Until users exist in step 2.1, every pin belongs to this author.
const PLACEHOLDER_AUTHOR = "anna";

function placeholderThread(point: Point): Thread {
  return {
    id: crypto.randomUUID(),
    x: point.x,
    y: point.y,
    resolved: false,
    comments: [
      {
        id: crypto.randomUUID(),
        authorId: PLACEHOLDER_AUTHOR,
        text: "Placeholder",
        createdAt: Date.now(),
      },
    ],
  };
}

export default function CanvasApp() {
  // Render in the browser only. The canvas draws with WebGL and is sized from the
  // window, so there is nothing useful to prerender on the server.
  use(browser("The canvas draws with WebGL and is sized from the window."));

  const surfaceRef = useRef<HTMLDivElement>(null);
  const view = useElementSize(surfaceRef);
  const [camera, setCamera] = useState(START_CAMERA);
  const [threads, setThreads] = useState<Thread[]>([]);
  const [cursor, setCursor] = useState<Point | null>(null);

  const input = useCanvasInput({
    surfaceRef,
    setCamera,
    onCanvasClick: (point, clickView) => {
      const canvasPoint = screenToCanvas(camera, clickView, point);
      setThreads((current) => [...current, placeholderThread(canvasPoint)]);
    },
    onCursorMove: setCursor,
  });

  // The buttons zoom toward the centre of the view.
  function zoomAtCentre(currentView: View, zoom: (current: number) => number) {
    const centre = { x: currentView.width / 2, y: currentView.height / 2 };
    setCamera((current) => zoomAt(current, currentView, centre, zoom(current.zoom)));
  }

  const cursorOnCanvas = view && cursor ? screenToCanvas(camera, view, cursor) : null;

  return (
    <div ref={surfaceRef} className="relative h-full touch-none overflow-hidden select-none" {...input}>
      {view && <DotGrid camera={camera} view={view} />}
      <Scene camera={camera} />
      {view && <Pins threads={threads} camera={camera} view={view} />}

      {view && (
        <ZoomIndicator
          zoom={camera.zoom}
          onZoomIn={() => zoomAtCentre(view, (zoom) => zoom * ZOOM_BUTTON_STEP)}
          onZoomOut={() => zoomAtCentre(view, (zoom) => zoom / ZOOM_BUTTON_STEP)}
          onReset={() => zoomAtCentre(view, () => 1)}
        />
      )}

      {/* Temporary, while building: the cursor's canvas coordinates. */}
      {cursorOnCanvas && (
        <div className="pointer-events-none absolute right-4 bottom-4 text-[12px] text-stone-500 tabular-nums">
          x {Math.round(cursorOnCanvas.x)}, y {Math.round(cursorOnCanvas.y)}
        </div>
      )}
    </div>
  );
}
