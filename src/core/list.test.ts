import { describe, expect, test } from "vitest";
import { newestFirst, replyCountText, visibleThreads } from "./list";
import { addReply } from "./threads";
import type { Thread } from "./types";

function thread(id: string, createdAt: number, resolved: boolean): Thread {
  return {
    id,
    x: 0,
    y: 0,
    resolved,
    comments: [{ id: `${id}-c1`, authorId: "anna", text: `Comment ${id}`, createdAt }],
  };
}

// Three threads, one resolved, listed oldest first.
const threads = [thread("t1", 1000, false), thread("t2", 2000, true), thread("t3", 3000, false)];

describe("the filter", () => {
  test("All gives three, Open gives two, Resolved gives one", () => {
    expect(visibleThreads(threads, "all")).toHaveLength(3);
    expect(visibleThreads(threads, "open")).toHaveLength(2);
    expect(visibleThreads(threads, "resolved")).toHaveLength(1);
  });

  test("every thread is in exactly one of Open and Resolved", () => {
    const open = visibleThreads(threads, "open");
    const resolved = visibleThreads(threads, "resolved");
    for (const each of threads) {
      const places = Number(open.includes(each)) + Number(resolved.includes(each));
      expect(places).toBe(1);
    }
  });
});

describe("the order of the rows", () => {
  test("sorted by creation time, newest first", () => {
    expect(newestFirst(threads).map((each) => each.id)).toEqual(["t3", "t2", "t1"]);
  });

  test("a reply does not change the order", () => {
    const withReply = addReply(threads, "t1", {
      id: "reply",
      authorId: "anna",
      text: "A late reply",
      createdAt: 9000,
    });
    expect(newestFirst(withReply).map((each) => each.id)).toEqual(["t3", "t2", "t1"]);
  });

  test("sorting leaves the original list as it was", () => {
    newestFirst(threads);
    expect(threads.map((each) => each.id)).toEqual(["t1", "t2", "t3"]);
  });
});

describe("the reply count", () => {
  test('one reply reads "1 reply"', () => {
    const [withReply] = addReply([thread("t1", 1000, false)], "t1", {
      id: "reply",
      authorId: "anna",
      text: "Second",
      createdAt: 2000,
    });
    expect(replyCountText(withReply)).toBe("1 reply");
  });

  test('no replies reads "0 replies"', () => {
    expect(replyCountText(thread("t1", 1000, false))).toBe("0 replies");
  });
});
