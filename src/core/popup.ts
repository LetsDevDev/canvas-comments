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

// Whether a popup opens downward from its pin or upward: down when it fits inside the view, otherwise up.
// top is where the popup's top edge would be if it opened downward, in screen pixels.
export function popupDirection(top: number, height: number, viewHeight: number): "down" | "up" {
  return top + height <= viewHeight ? "down" : "up";
}
