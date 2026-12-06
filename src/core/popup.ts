// Which side of its pin a popup opens on: right when it fits inside the view,
// otherwise left when that fits, otherwise "middle", which means on neither side.
// pinX is the pin's centre in screen pixels. reach is the distance from there to the
// popup's far edge: half the pin, the gap, and the popup's width.
export function popupSide(
  pinX: number,
  reach: number,
  viewWidth: number,
): "left" | "right" | "middle" {
  if (pinX + reach <= viewWidth) return "right";
  if (pinX - reach >= 0) return "left";
  return "middle";
}

// Whether a popup opens downward from its pin or upward: down when it fits inside
// the view, otherwise up when that fits. A long thread can be too tall for both;
// then the answer is "top", meaning it is placed at the top of the view instead.
// topWhenDown is where the top edge would be if it opened downward, bottomWhenUp
// where the bottom edge would be if it opened upward, both in screen pixels.
export function popupDirection(
  topWhenDown: number,
  bottomWhenUp: number,
  height: number,
  viewHeight: number,
): "down" | "up" | "top" {
  if (topWhenDown + height <= viewHeight) return "down";
  if (bottomWhenUp - height >= 0) return "up";
  return "top";
}

// Moves a popup along one axis so all of it is inside the view, with `margin`
// pixels to spare. `start` is its top or left edge, `size` its height or width,
// and `viewSize` the view's height or width. A popup is never larger than the
// view allows, so it always fits.
export function keepInView(start: number, size: number, viewSize: number, margin: number): number {
  const furthest = viewSize - margin - size;
  return Math.max(margin, Math.min(start, furthest));
}
