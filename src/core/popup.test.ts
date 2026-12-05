import { expect, test } from "vitest";
import { popupDirection, popupSide } from "./popup";

// A 1000 px wide view, and a popup whose far edge is 303 px from its pin's centre.
const viewWidth = 1000;
const reach = 303;

test("opens to the right when there is room", () => {
  expect(popupSide(600, reach, viewWidth)).toBe("right");
});

test("still to the right when it ends exactly at the edge", () => {
  expect(popupSide(697, reach, viewWidth)).toBe("right");
});

test("opens to the left when it would cross the right edge", () => {
  expect(popupSide(698, reach, viewWidth)).toBe("left");
  expect(popupSide(950, reach, viewWidth)).toBe("left");
});

// A 600 px tall view. `top` is where the popup's top edge would be if it opened downward.
const viewHeight = 600;

test("opens downward when there is room", () => {
  expect(popupDirection(300, 200, viewHeight)).toBe("down");
});

test("still downward when it ends exactly at the bottom edge", () => {
  expect(popupDirection(400, 200, viewHeight)).toBe("down");
});

test("opens upward when it would cross the bottom edge", () => {
  expect(popupDirection(401, 200, viewHeight)).toBe("up");
  expect(popupDirection(580, 60, viewHeight)).toBe("up");
});
