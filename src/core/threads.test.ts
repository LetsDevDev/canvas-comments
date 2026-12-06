import { describe, expect, test } from "vitest";
import { addReply, addThread, editComment, reopenThread, resolveThread } from "./threads";
import type { Thread } from "./types";

// One thread with one comment, as the first test leaves it.
function oneThread(): Thread[] {
  return addThread([], {
    id: "t1",
    x: 100,
    y: 50,
    comment: { id: "c1", authorId: "anna", text: "First", createdAt: 1000 },
  });
}

describe("add thread", () => {
  test("to an empty list", () => {
    // toStrictEqual also fails on extra keys, so this checks there is no itemId and no editedAt.
    expect(oneThread()).toStrictEqual([
      {
        id: "t1",
        x: 100,
        y: 50,
        resolved: false,
        comments: [{ id: "c1", authorId: "anna", text: "First", createdAt: 1000 }],
      },
    ]);
  });
});

describe("add reply", () => {
  const second: Thread = {
    id: "t2",
    x: 0,
    y: 0,
    resolved: false,
    comments: [{ id: "c9", authorId: "anna", text: "Other", createdAt: 500 }],
  };
  const before = [...oneThread(), second];
  const after = addReply(before, "t1", {
    id: "c2",
    authorId: "anna",
    text: "Second",
    createdAt: 2000,
  });

  test("the thread has two comments and the last one is the reply", () => {
    expect(after[0].comments).toHaveLength(2);
    expect(after[0].comments[1]).toStrictEqual({
      id: "c2",
      authorId: "anna",
      text: "Second",
      createdAt: 2000,
    });
  });

  test("a second thread in the list is the same object as before", () => {
    expect(after[1]).toBe(second);
  });
});

describe("edit comment", () => {
  test("changes the text, sets editedAt and keeps createdAt", () => {
    const after = editComment(oneThread(), "t1", "c1", "anna", "Changed", 3000);
    expect(after[0].comments[0]).toStrictEqual({
      id: "c1",
      authorId: "anna",
      text: "Changed",
      createdAt: 1000,
      editedAt: 3000,
    });
  });

  // Not in the step's list. Saving the same text should not mark the comment as edited.
  test("the same text again changes nothing", () => {
    const before = oneThread();
    expect(editComment(before, "t1", "c1", "anna", "First", 3000)).toBe(before);
  });
});

describe("only the author can edit a comment", () => {
  test("an edit by someone else is refused", () => {
    const before = oneThread(); // written by anna
    expect(editComment(before, "t1", "c1", "ben", "Changed", 3000)).toBe(before);
  });
});

describe("blank text is refused and the list comes back unchanged", () => {
  test.each(["", "   "])("new thread with %j", (text) => {
    const before: Thread[] = [];
    const after = addThread(before, {
      id: "t1",
      x: 100,
      y: 50,
      comment: { id: "c1", authorId: "anna", text, createdAt: 1000 },
    });
    expect(after).toBe(before);
  });

  test.each(["", "   "])("reply with %j", (text) => {
    const before = oneThread();
    const after = addReply(before, "t1", { id: "c2", authorId: "anna", text, createdAt: 2000 });
    expect(after).toBe(before);
  });

  test.each(["", "   "])("edit with %j", (text) => {
    const before = oneThread();
    expect(editComment(before, "t1", "c1", "anna", text, 3000)).toBe(before);
  });
});

describe("resolve and reopen", () => {
  test("resolve marks the whole thread as resolved", () => {
    const resolved = resolveThread(oneThread(), "t1");
    expect(resolved[0].resolved).toBe(true);
  });

  test("resolve then reopen gives back the original thread", () => {
    const original = oneThread();
    const roundTrip = reopenThread(resolveThread(original, "t1"), "t1");
    expect(roundTrip).toStrictEqual(original);
  });
});

describe("a resolved thread is read-only", () => {
  const resolved = resolveThread(oneThread(), "t1");

  test("a reply is refused", () => {
    const after = addReply(resolved, "t1", {
      id: "c2",
      authorId: "anna",
      text: "Second",
      createdAt: 2000,
    });
    expect(after).toBe(resolved);
  });

  test("an edit is refused", () => {
    expect(editComment(resolved, "t1", "c1", "anna", "Changed", 3000)).toBe(resolved);
  });
});
