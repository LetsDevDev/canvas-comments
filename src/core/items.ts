import type { Item, Point, Thread } from "./types";

// The five items on the canvas. They are fixed: nothing moves, resizes or deletes them.
// x, y is each item's centre in canvas units.
export const ITEMS: Item[] = [
  { id: "spec-sheet", kind: "card", title: "Spec sheet", x: -330, y: 240, width: 200, height: 120 },
  { id: "review-notes", kind: "card", title: "Review notes", x: -330, y: -170, width: 200, height: 120 },
  {
    id: "drawing",
    kind: "image",
    title: "Drawing MCH-M04-08",
    src: "/drawing-1-cropped.webp",
    x: 50,
    y: 175,
    width: 440,
    height: 250,
  },
  {
    id: "mounting-plate",
    kind: "model",
    title: "Mounting plate",
    src: "/mounting-plate.glb",
    x: -60,
    y: -100,
    width: 200,
    height: 120,
  },
  {
    id: "hex-nut",
    kind: "model",
    title: "Hex nut",
    src: "/hex-nut.glb",
    x: 335,
    y: -210,
    width: 110,
    height: 100,
  },
];

// The item whose rectangle contains the canvas point, if any. For a 3D model this
// is its rectangle, not its outline, so a point beside the model but inside the
// rectangle still counts.
export function itemAt(items: Item[], point: Point): Item | undefined {
  // Later items are drawn on top, so the search starts from the end.
  return items.findLast(
    (item) =>
      Math.abs(point.x - item.x) <= item.width / 2 &&
      Math.abs(point.y - item.y) <= item.height / 2,
  );
}

// Where a thread sits, in words: "on Spec sheet", or "on canvas" when it is on no item.
export function threadLabel(thread: Thread, items: Item[]): string {
  const item = items.find((candidate) => candidate.id === thread.itemId);
  return item ? `on ${item.title}` : "on canvas";
}
