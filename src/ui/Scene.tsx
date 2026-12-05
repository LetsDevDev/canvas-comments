import { Suspense, useMemo } from "react";
import { Canvas } from "@react-three/fiber";
import { OrthographicCamera, useGLTF } from "@react-three/drei";
import { Box3, Vector3 } from "three";
import type { Camera, Item } from "@/core/types";

// How far the camera sits in front of the canvas plane. With an orthographic
// camera the distance does not change the picture; it only has to be far enough
// that no part of a tilted model ends up behind the camera.
const CAMERA_DISTANCE = 1000;

// Every model gets the same fixed tilt, in radians, so that its top, its front
// and one side all show: tipped toward the viewer, then turned a little.
const TILT_TOWARD_VIEWER = 0.45;
const TURN_SIDEWAYS = 0.5;

// One 3D model, loaded from a .glb file. The file is in metres at real-world
// size, so the model is scaled until it is as wide on screen as its item.
function Model({ item, src }: { item: Item; src: string }) {
  // The two false flags: these files use no Draco and no Meshopt compression.
  const { scene } = useGLTF(src, false, false);

  const { object, scale } = useMemo(() => {
    // A copy, so the loader's cached original stays untouched.
    const copy = scene.clone();
    copy.rotation.set(TILT_TOWARD_VIEWER, TURN_SIDEWAYS, 0);
    copy.updateMatrixWorld(true);

    // Measure the tilted model the way the camera sees it, then move it so the
    // middle of that outline is the model's own origin.
    const outline = new Box3().setFromObject(copy, true);
    const size = outline.getSize(new Vector3());
    copy.position.sub(outline.getCenter(new Vector3()));

    return { object: copy, scale: item.width / size.x };
  }, [scene, item.width]);

  return (
    <group position={[item.x, item.y, 0]} scale={scale}>
      <primitive object={object} />
    </group>
  );
}

// The WebGL part of the canvas: the 3D models. The scene's camera is set from the
// core Camera, so one scene unit is one canvas unit, and one pixel at 100% zoom.
export function Scene({ camera, items }: { camera: Camera; items: Item[] }) {
  return (
    // flat: no tone mapping, so the models keep the grey their files give them.
    // frameloop "demand": draw only when something changes.
    <Canvas flat frameloop="demand" style={{ position: "absolute", inset: 0 }}>
      <OrthographicCamera
        makeDefault
        position={[camera.x, camera.y, CAMERA_DISTANCE]}
        zoom={camera.zoom}
      />

      {/* The models bring their own material, which needs light to show: a soft
          light from everywhere, and one from the upper left front for the shading. */}
      <ambientLight intensity={1.3} />
      <directionalLight position={[-360, 720, 600]} intensity={2} />

      {/* The loader suspends while a file downloads. Nothing is shown meanwhile. */}
      <Suspense fallback={null}>
        {items.map(
          (item) =>
            item.kind === "model" &&
            item.src && <Model key={item.id} item={item} src={item.src} />,
        )}
      </Suspense>
    </Canvas>
  );
}
