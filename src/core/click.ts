import type { Point } from "./types";

// A press and release that moves less than this many screen pixels is a click.
// Anything more is a drag.
export const CLICK_MAX_MOVE = 4;

export function isClick(pressed: Point, released: Point): boolean {
  const distance = Math.hypot(released.x - pressed.x, released.y - pressed.y);
  return distance < CLICK_MAX_MOVE;
}
