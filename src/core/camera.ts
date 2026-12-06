import type { Camera, Point, View } from "./types";

export const MIN_ZOOM = 0.2;
export const MAX_ZOOM = 8;

// How strongly Ctrl/Cmd + wheel zooms. A delta of 1 changes the zoom by about 1%.
const WHEEL_ZOOM_SPEED = 0.01;
// A trackpad pinch sends many small deltas, a mouse wheel sends one big one per notch.
// Capping the delta keeps one mouse notch at about 28% instead of 170%.
const WHEEL_ZOOM_MAX_DELTA = 25;

// What one wheel event carries. x, y is the cursor in screen pixels inside the view.
export type Wheel = {
  deltaX: number;
  deltaY: number;
  ctrlKey: boolean;
  metaKey: boolean;
  x: number;
  y: number;
};

// Canvas has y up and its origin wherever the camera puts it.
// Screen has y down and its origin at the top left of the view.
export function canvasToScreen(camera: Camera, view: View, point: Point): Point {
  return {
    x: view.width / 2 + (point.x - camera.x) * camera.zoom,
    y: view.height / 2 - (point.y - camera.y) * camera.zoom,
  };
}

export function screenToCanvas(camera: Camera, view: View, point: Point): Point {
  return {
    x: camera.x + (point.x - view.width / 2) / camera.zoom,
    y: camera.y - (point.y - view.height / 2) / camera.zoom,
  };
}

// Moves the camera by a distance in screen pixels: right for positive dx, down for positive dy.
export function panBy(camera: Camera, dx: number, dy: number): Camera {
  // A bad number from an input event must not reach the camera: NaN would stick for good.
  if (Number.isNaN(dx) || Number.isNaN(dy)) return camera;

  return {
    ...camera,
    x: camera.x + dx / camera.zoom,
    y: camera.y - dy / camera.zoom,
  };
}

// Keeps the canvas still when the view changes size, for example when the sidebar
// slides away. The camera looks at the centre of the view, and growing the view
// moves that centre by half the growth, so the camera moves by the same half. The
// canvas point in the view's top left corner then stays in that corner.
export function keepTopLeft(camera: Camera, before: View, after: View): Camera {
  return panBy(camera, (after.width - before.width) / 2, (after.height - before.height) / 2);
}

// Sets the zoom and moves the camera so the canvas point under the cursor stays under it.
export function zoomAt(camera: Camera, view: View, cursor: Point, zoom: number): Camera {
  if (Number.isNaN(zoom)) return camera;

  const newZoom = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, zoom));
  // Already at a limit: return the camera untouched so it cannot drift.
  if (newZoom === camera.zoom) return camera;

  const anchor = screenToCanvas(camera, view, cursor);
  return {
    x: anchor.x - (cursor.x - view.width / 2) / newZoom,
    y: anchor.y + (cursor.y - view.height / 2) / newZoom,
    zoom: newZoom,
  };
}

// A plain wheel pans. With Ctrl or Cmd it zooms toward the cursor.
// A trackpad pinch arrives from the browser as a wheel event with ctrlKey set.
export function applyWheel(camera: Camera, view: View, wheel: Wheel): Camera {
  if (!wheel.ctrlKey && !wheel.metaKey) {
    return panBy(camera, wheel.deltaX, wheel.deltaY);
  }

  const delta = Math.min(WHEEL_ZOOM_MAX_DELTA, Math.max(-WHEEL_ZOOM_MAX_DELTA, wheel.deltaY));
  const factor = Math.exp(-delta * WHEEL_ZOOM_SPEED);
  return zoomAt(camera, view, { x: wheel.x, y: wheel.y }, camera.zoom * factor);
}
