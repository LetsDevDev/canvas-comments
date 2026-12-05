import { expect, test } from "vitest";
import { isClick } from "./click";

const pressed = { x: 100, y: 100 };

test("3 px of movement is a click", () => {
  expect(isClick(pressed, { x: 103, y: 100 })).toBe(true);
});

test("5 px of movement is a drag", () => {
  expect(isClick(pressed, { x: 100, y: 105 })).toBe(false);
});

test("movement is measured as a straight line, so 3 px across and 3 px down is a drag", () => {
  expect(isClick(pressed, { x: 103, y: 103 })).toBe(false);
});
