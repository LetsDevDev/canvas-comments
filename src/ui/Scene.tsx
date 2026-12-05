import { useMemo } from "react";
import { Canvas } from "@react-three/fiber";
import { Line, OrthographicCamera } from "@react-three/drei";
import { Shape } from "three";
import type { Camera } from "@/core/types";
import { STONE_300, WHITE } from "./palette";

// How far the camera sits in front of the canvas plane. With an orthographic
// camera the distance does not change the picture; it only has to be in front.
const CAMERA_DISTANCE = 100;

// The stand-in box. Step 1.3 replaces it with the real items.
const BOX = { x: 0, y: 0, width: 200, height: 120, radius: 6 };

// A rectangle with rounded corners, centred on the origin.
function roundedRect(width: number, height: number, radius: number): Shape {
  const right = width / 2;
  const top = height / 2;
  const left = -right;
  const bottom = -top;

  const shape = new Shape();
  shape.moveTo(left + radius, bottom);
  shape.lineTo(right - radius, bottom);
  shape.absarc(right - radius, bottom + radius, radius, -Math.PI / 2, 0, false);
  shape.lineTo(right, top - radius);
  shape.absarc(right - radius, top - radius, radius, 0, Math.PI / 2, false);
  shape.lineTo(left + radius, top);
  shape.absarc(left + radius, top - radius, radius, Math.PI / 2, Math.PI, false);
  shape.lineTo(left, bottom + radius);
  shape.absarc(left + radius, bottom + radius, radius, Math.PI, Math.PI * 1.5, false);
  return shape;
}

function Box() {
  const shape = useMemo(() => roundedRect(BOX.width, BOX.height, BOX.radius), []);
  const outline = useMemo(() => {
    const points = shape.getPoints();
    return [...points, points[0]]; // back to the start, to close the loop
  }, [shape]);

  return (
    <group position={[BOX.x, BOX.y, 0]}>
      <mesh>
        <shapeGeometry args={[shape]} />
        <meshBasicMaterial color={WHITE} />
      </mesh>
      {/* drei's Line keeps its width in screen pixels, so the border is a hairline at every zoom. */}
      <Line points={outline} color={STONE_300} lineWidth={1} position={[0, 0, 1]} />
    </group>
  );
}

// The WebGL part of the canvas. The scene's camera is set from the core Camera,
// so one scene unit is one canvas unit, and one pixel at 100% zoom.
export function Scene({ camera }: { camera: Camera }) {
  return (
    // flat: no tone mapping, so white is white. frameloop "demand": draw only when something changes.
    <Canvas flat frameloop="demand" style={{ position: "absolute", inset: 0 }}>
      <OrthographicCamera
        makeDefault
        position={[camera.x, camera.y, CAMERA_DISTANCE]}
        zoom={camera.zoom}
      />
      <Box />
    </Canvas>
  );
}
