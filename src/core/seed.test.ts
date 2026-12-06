import { describe, expect, test } from "vitest";
import { formatAge } from "./age";
import { ITEMS, itemAt } from "./items";
import { seedThreads } from "./seed";
import { USERS } from "./users";

const now = 1_700_000_000_000;
const seed = seedThreads(now);

describe("the seed", () => {
  test("has three threads, one of them resolved", () => {
    expect(seed).toHaveLength(3);
    expect(seed.filter((thread) => thread.resolved)).toHaveLength(1);
  });

  test("each thread sits inside its item's rectangle and carries that item's ID", () => {
    for (const thread of seed) {
      expect(thread.itemId).toBeDefined();
      expect(itemAt(ITEMS, thread)?.id).toBe(thread.itemId);
    }
  });

  test("every author is one of the three users", () => {
    const userIds = USERS.map((user) => user.id);
    expect(userIds).toEqual(["anna", "ben", "chloe"]);
    for (const thread of seed) {
      for (const comment of thread.comments) {
        expect(userIds).toContain(comment.authorId);
      }
    }
  });

  test("the times count back from the moment the page loads", () => {
    const ages = seed.map((thread) => formatAge(thread.comments[0].createdAt, now));
    expect(ages).toEqual(["2 h ago", "3 h ago", "5 h ago"]);
  });
});
