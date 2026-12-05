import { expect, test } from "vitest";
import { formatAge } from "./age";

const SECOND = 1000;
const MINUTE = 60 * SECOND;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

// An arbitrary moment. Each case is that moment plus the given age.
const then = 1_700_000_000_000;

test.each([
  [10 * SECOND, "just now"],
  [59 * SECOND, "just now"],
  [60 * SECOND, "1 min ago"],
  [2 * MINUTE, "2 min ago"],
  [59 * MINUTE + 59 * SECOND, "59 min ago"],
  [60 * MINUTE, "1 h ago"],
  [23 * HOUR + 59 * MINUTE, "23 h ago"],
  [24 * HOUR, "1 d ago"],
  [3 * DAY, "3 d ago"],
])("%i ms old reads %j", (age, expected) => {
  expect(formatAge(then, then + age)).toBe(expected);
});
