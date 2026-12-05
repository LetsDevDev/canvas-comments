import type { Thread } from "./types";

export type Filter = "all" | "open" | "resolved";

// Which threads the chosen filter shows. The list and the pins on the canvas
// both use this, so they always agree.
export function visibleThreads(threads: Thread[], filter: Filter): Thread[] {
  if (filter === "all") return threads;
  const wantResolved = filter === "resolved";
  return threads.filter((thread) => thread.resolved === wantResolved);
}

// The order of the rows: by when each thread was started, newest first.
// A reply does not move a thread, because only the first comment's time counts.
export function newestFirst(threads: Thread[]): Thread[] {
  return [...threads].sort((a, b) => b.comments[0].createdAt - a.comments[0].createdAt);
}

// "1 reply", "0 replies". The first comment is the original, the rest are replies.
export function replyCountText(thread: Thread): string {
  const replies = thread.comments.length - 1;
  return replies === 1 ? "1 reply" : `${replies} replies`;
}
