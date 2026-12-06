import type { CSSProperties } from "react";
import { canvasToScreen } from "@/core/camera";
import type { Camera, Item, View } from "@/core/types";

type Props = { items: Item[]; camera: Camera; view: View };

// The white box with a hairline border that the cards and the drawing share.
const FRAME = "absolute overflow-hidden rounded-md border border-stone-300 bg-white";

// Where an item's frame goes on screen. Its top left corner is placed with the
// tested canvas-to-screen conversion. The frame itself is laid out in canvas
// units and then scaled by the zoom, so its content grows and shrinks with the canvas.
function frameStyle(item: Item, camera: Camera, view: View): CSSProperties {
  const topLeft = canvasToScreen(camera, view, {
    x: item.x - item.width / 2,
    y: item.y + item.height / 2,
  });
  return {
    left: topLeft.x,
    top: topLeft.y,
    width: item.width,
    height: item.height,
    transform: `scale(${camera.zoom})`,
    transformOrigin: "top left",
    // The border is one canvas unit wide, so it grows with the zoom like the dots do.
    // Zoomed out it would shrink below a pixel, so there it is 1 / zoom, which the
    // scaling turns back into exactly one pixel on screen.
    borderWidth: Math.max(1, 1 / camera.zoom),
  };
}

// A card: its title and a few grey lines standing in for text.
function Card({ item, style }: { item: Item; style: CSSProperties }) {
  return (
    <div className={`${FRAME} p-4`} style={style}>
      <div className="text-[13px] font-medium">{item.title}</div>
      <div className="mt-3 flex flex-col gap-2">
        <div className="h-1 w-3/4 rounded-full bg-stone-200" />
        <div className="h-1 w-3/5 rounded-full bg-stone-200" />
        <div className="h-1 w-2/3 rounded-full bg-stone-200" />
      </div>
    </div>
  );
}

// The drawing: an image filling the same frame as a card.
function Drawing({ item, style }: { item: Item; style: CSSProperties }) {
  return (
    <div
      role="img"
      aria-label={item.title}
      className={`${FRAME} bg-cover bg-center`}
      // A background image, not an <img>, so the browser never starts dragging it when you pan.
      style={{ ...style, backgroundImage: `url(${item.src})` }}
    />
  );
}

// The flat items, as plain HTML under the 3D scene. The models are drawn by the scene.
export function ItemsLayer({ items, camera, view }: Props) {
  return items.map((item) => {
    const style = frameStyle(item, camera, view);
    if (item.kind === "card") return <Card key={item.id} item={item} style={style} />;
    if (item.kind === "image") return <Drawing key={item.id} item={item} style={style} />;
    return null;
  });
}
