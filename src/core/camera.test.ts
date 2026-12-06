import { describe, expect, test } from "vitest";
import {
  MAX_ZOOM,
  MIN_ZOOM,
  applyWheel,
  canvasToScreen,
  keepTopLeft,
  panBy,
  screenToCanvas,
  zoomAt,
} from "./camera";
import type { Camera, Point, View } from "./types";

const view: View = { width: 1000, height: 600 };

// A wheel event with nothing set. Each test overrides what it needs.
const wheel = { deltaX: 0, deltaY: 0, ctrlKey: false, metaKey: false, x: 0, y: 0 };

function expectSamePoint(actual: Point, expected: Point) {
  expect(actual.x).toBeCloseTo(expected.x);
  expect(actual.y).toBeCloseTo(expected.y);
}

describe("canvas to screen", () => {
  test("camera (0, 0) zoom 1: canvas (100, 50) is screen (600, 250)", () => {
    const camera: Camera = { x: 0, y: 0, zoom: 1 };
    expect(canvasToScreen(camera, view, { x: 100, y: 50 })).toEqual({ x: 600, y: 250 });
  });

  test("camera (40, -20) zoom 0.5: canvas (-160, 80) is screen (400, 250)", () => {
    const camera: Camera = { x: 40, y: -20, zoom: 0.5 };
    expect(canvasToScreen(camera, view, { x: -160, y: 80 })).toEqual({ x: 400, y: 250 });
  });

  test("screen to canvas is the reverse", () => {
    const camera: Camera = { x: 40, y: -20, zoom: 0.5 };
    expect(screenToCanvas(camera, view, { x: 400, y: 250 })).toEqual({ x: -160, y: 80 });
  });
});

describe("zoom toward the cursor", () => {
  test("the canvas point under the cursor before is still under it after", () => {
    const camera: Camera = { x: 40, y: -20, zoom: 1 };
    const cursor = { x: 730, y: 110 };
    const before = screenToCanvas(camera, view, cursor);

    const zoomed = zoomAt(camera, view, cursor, 2.5);

    expect(zoomed.zoom).toBe(2.5);
    expectSamePoint(screenToCanvas(zoomed, view, cursor), before);
  });
});

describe("wheel", () => {
  test("a plain wheel event changes only the position", () => {
    const camera: Camera = { x: 0, y: 0, zoom: 2 };
    const next = applyWheel(camera, view, { ...wheel, deltaX: 20, deltaY: 40 });
    expect(next).toEqual({ x: 10, y: -20, zoom: 2 });
  });

  test.each(["ctrlKey", "metaKey"] as const)("with %s it zooms at the cursor", (key) => {
    const camera: Camera = { x: 40, y: -20, zoom: 1 };
    const cursor = { x: 200, y: 450 };
    const before = screenToCanvas(camera, view, cursor);

    const zoomedIn = applyWheel(camera, view, { ...wheel, ...cursor, deltaY: -10, [key]: true });
    const zoomedOut = applyWheel(camera, view, { ...wheel, ...cursor, deltaY: 10, [key]: true });

    expect(zoomedIn.zoom).toBeGreaterThan(1);
    expect(zoomedOut.zoom).toBeLessThan(1);
    expectSamePoint(screenToCanvas(zoomedIn, view, cursor), before);
    expectSamePoint(screenToCanvas(zoomedOut, view, cursor), before);
  });
});

describe("zoom limits", () => {
  const cursor = { x: 730, y: 110 };

  test("the limits are 20% and 800%", () => {
    expect(MIN_ZOOM).toBe(0.2);
    expect(MAX_ZOOM).toBe(8);
  });

  test("zoom never leaves its limits", () => {
    const camera: Camera = { x: 40, y: -20, zoom: 1 };
    expect(zoomAt(camera, view, cursor, 100).zoom).toBe(MAX_ZOOM);
    expect(zoomAt(camera, view, cursor, 0.001).zoom).toBe(MIN_ZOOM);
  });

  test("hitting a limit does not shift the camera", () => {
    const atMax: Camera = { x: 40, y: -20, zoom: MAX_ZOOM };
    const atMin: Camera = { x: 40, y: -20, zoom: MIN_ZOOM };

    expect(zoomAt(atMax, view, cursor, 100)).toEqual(atMax);
    expect(zoomAt(atMin, view, cursor, 0.001)).toEqual(atMin);
    expect(applyWheel(atMax, view, { ...wheel, ...cursor, deltaY: -50, ctrlKey: true })).toEqual(atMax);
    expect(applyWheel(atMin, view, { ...wheel, ...cursor, deltaY: 50, ctrlKey: true })).toEqual(atMin);
  });
});

// Not in the step's list. Added because dragging uses panBy with the movement reversed.
describe("drag", () => {
  test("the canvas point grabbed stays under the pointer", () => {
    const camera: Camera = { x: 40, y: -20, zoom: 2 };
    const pressed = { x: 300, y: 200 };
    const released = { x: 380, y: 150 };
    const grabbed = screenToCanvas(camera, view, pressed);

    const dragged = panBy(camera, pressed.x - released.x, pressed.y - released.y);

    expectSamePoint(screenToCanvas(dragged, view, released), grabbed);
  });
});

// Found in step 1.2: one bad number from an input event turned the zoom into NaN for good.
describe("bad numbers never reach the camera", () => {
  const camera: Camera = { x: 40, y: -20, zoom: 2 };

  test("a zoom that is not a number leaves the camera unchanged", () => {
    expect(zoomAt(camera, view, { x: 300, y: 200 }, NaN)).toBe(camera);
  });

  test("a pan that is not a number leaves the camera unchanged", () => {
    expect(panBy(camera, NaN, 10)).toBe(camera);
    expect(panBy(camera, 10, NaN)).toBe(camera);
  });

  test("a wheel event with a bad delta leaves the camera unchanged", () => {
    expect(applyWheel(camera, view, { ...wheel, deltaY: NaN })).toBe(camera);
    expect(applyWheel(camera, view, { ...wheel, deltaY: NaN, ctrlKey: true })).toBe(camera);
  });
});

// The camera looks at the centre of the view. When the view changes size, for
// example when the sidebar slides away, that centre moves, and the canvas would
// slide with it unless the camera is moved to match.
describe("when the view changes size", () => {
  const corner = { x: 0, y: 0 };

  test("the canvas point in the view's top left corner stays there", () => {
    const camera: Camera = { x: 40, y: -20, zoom: 2 };
    const before: View = { width: 980, height: 720 };
    const after: View = { width: 1280, height: 600 };

    const adjusted = keepTopLeft(camera, before, after);

    expectSamePoint(screenToCanvas(adjusted, after, corner), screenToCanvas(camera, before, corner));
    expect(adjusted.zoom).toBe(2);
  });

  test("a view 300 px wider at 100% moves the camera 150 units to the right", () => {
    const camera: Camera = { x: 0, y: 0, zoom: 1 };
    const adjusted = keepTopLeft(camera, { width: 980, height: 720 }, { width: 1280, height: 720 });
    expect(adjusted).toEqual({ x: 150, y: 0, zoom: 1 });
  });
});
