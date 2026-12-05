import { describe, expect, test } from "vitest";
import { ITEMS, itemAt, threadLabel } from "./items";
import { addThread } from "./threads";

const comment = { id: "c1", authorId: "anna", text: "First", createdAt: 1000 };

describe("the item a thread belongs to", () => {
  test("a thread started on an item carries that item's ID", () => {
    const threads = addThread([], { id: "t1", x: 50, y: 175, itemId: "drawing", comment });
    expect(threads[0].itemId).toBe("drawing");
  });

  test("a thread started on empty canvas carries none", () => {
    const threads = addThread([], { id: "t1", x: 0, y: 0, comment });
    expect(threads[0]).not.toHaveProperty("itemId");
  });
});

describe("the label for a thread", () => {
  test("is its item's title", () => {
    const [thread] = addThread([], { id: "t1", x: 50, y: 175, itemId: "drawing", comment });
    expect(threadLabel(thread, ITEMS)).toBe("on Drawing MCH-M04-08");
  });

  test('is "on canvas" without an item', () => {
    const [thread] = addThread([], { id: "t1", x: 0, y: 0, comment });
    expect(threadLabel(thread, ITEMS)).toBe("on canvas");
  });
});

// The click rule agreed for this step: a canvas point belongs to the item whose
// rectangle it falls in. The Spec sheet is centred on (-330, 240) and is 200 x 120,
// so it spans x -430 to -230 and y 180 to 300.
describe("the item under a canvas point", () => {
  test("a point inside an item's rectangle finds that item", () => {
    expect(itemAt(ITEMS, { x: -330, y: 240 })?.id).toBe("spec-sheet");
    expect(itemAt(ITEMS, { x: 335, y: -210 })?.id).toBe("hex-nut");
  });

  test("the edge counts as inside", () => {
    expect(itemAt(ITEMS, { x: -230, y: 300 })?.id).toBe("spec-sheet");
  });

  test("a point just outside finds nothing", () => {
    expect(itemAt(ITEMS, { x: -229, y: 240 })).toBeUndefined();
    expect(itemAt(ITEMS, { x: -330, y: 301 })).toBeUndefined();
  });

  test("empty canvas finds nothing", () => {
    expect(itemAt(ITEMS, { x: 0, y: 0 })).toBeUndefined();
  });
});
