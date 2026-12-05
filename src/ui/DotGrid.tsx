import { canvasToScreen } from "@/core/camera";
import type { Camera, View } from "@/core/types";
import { STONE_300 } from "./palette";

// Both in canvas units, so the grid behaves like part of the canvas.
const DOT_SPACING = 20;
const DOT_RADIUS = 1;
// In screen pixels. Zoomed far out, a dot would shrink to a fraction of a pixel and
// vanish on a normal (non-retina) screen, so its radius never goes below this.
const MIN_DOT_SCREEN_RADIUS = 0.5;

// The dot grid, drawn as a repeating CSS background. It moves with the camera,
// and both the spacing and the dots grow and shrink with the zoom.
export function DotGrid({ camera, view }: { camera: Camera; view: View }) {
  const spacing = DOT_SPACING * camera.zoom;
  const radius = Math.max(MIN_DOT_SCREEN_RADIUS, DOT_RADIUS * camera.zoom);

  // Line the pattern up so one dot sits exactly on the canvas origin.
  const origin = canvasToScreen(camera, view, { x: 0, y: 0 });

  return (
    <div
      className="absolute inset-0"
      style={{
        // The extra half pixel fades the edge so the dot is not jagged.
        backgroundImage: `radial-gradient(circle, ${STONE_300} ${radius}px, transparent ${radius + 0.5}px)`,
        backgroundSize: `${spacing}px ${spacing}px`,
        backgroundPosition: `${origin.x - spacing / 2}px ${origin.y - spacing / 2}px`,
      }}
    />
  );
}
