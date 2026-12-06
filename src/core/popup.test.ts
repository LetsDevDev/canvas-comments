import { expect, test } from "vitest";
import { keepInView, popupDirection, popupSide } from "./popup";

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
  expect(popupDirection(300, 332, 200, viewHeight)).toBe("down");
});

test("still downward when it ends exactly at the bottom edge", () => {
  expect(popupDirection(400, 432, 200, viewHeight)).toBe("down");
});

test("opens upward when it would cross the bottom edge", () => {
  expect(popupDirection(401, 433, 200, viewHeight)).toBe("up");
  expect(popupDirection(580, 612, 60, viewHeight)).toBe("up");
});

// A phone-sized view, 375 px wide. The popup still reaches 303 px from its pin.
const narrowWidth = 375;

test("on a narrow view it still opens to the right or the left when that side has room", () => {
  expect(popupSide(50, reach, narrowWidth)).toBe("right");
  expect(popupSide(72, reach, narrowWidth)).toBe("right"); // ends exactly at the right edge
  expect(popupSide(303, reach, narrowWidth)).toBe("left"); // starts exactly at the left edge
  expect(popupSide(350, reach, narrowWidth)).toBe("left");
});

test("it goes in the middle when neither side has room", () => {
  expect(popupSide(73, reach, narrowWidth)).toBe("middle");
  expect(popupSide(200, reach, narrowWidth)).toBe("middle");
  expect(popupSide(302, reach, narrowWidth)).toBe("middle");
});

// A popup's height is limited to the view, so a long thread can be too tall to
// fit below its pin and also too tall to fit above it.
test("a popup too tall for either direction goes to the top of the view", () => {
  // Top edge at 284 going down, bottom edge at 316 going up, 580 tall, in a 600 px view.
  expect(popupDirection(284, 316, 580, viewHeight)).toBe("top");
});

test("it still opens upward when only that fits", () => {
  expect(popupDirection(484, 516, 500, viewHeight)).toBe("up");
});

// The last step of placing a popup: whatever its pin does, the popup's top edge is
// moved so the whole popup is on screen, 8 px from the edge at the closest.
test("a popup that would stick out above the view is moved down into it", () => {
  expect(keepInView(-6, 704, 720, 8)).toBe(8);
});

test("a popup that would stick out below the view is moved up into it", () => {
  expect(keepInView(600, 200, 720, 8)).toBe(512);
});

test("a popup already inside the view stays where it is", () => {
  expect(keepInView(100, 200, 720, 8)).toBe(100);
});
