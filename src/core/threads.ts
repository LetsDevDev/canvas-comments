import type { Comment, Thread } from "./types";

// What the caller supplies for a new comment. Ids and times come from outside,
// so these functions stay pure and the tests can set them.
export type NewComment = { id: string; authorId: string; text: string; createdAt: number };
// itemId: the item the thread was started on. Left out for a thread on empty canvas.
export type NewThread = { id: string; x: number; y: number; itemId?: string; comment: NewComment };

export function isBlank(text: string): boolean {
  return text.trim() === "";
}

function toComment(comment: NewComment): Comment {
  return { ...comment, text: comment.text.trim() };
}

// Every function below returns a new list and leaves the old one untouched.
// Blank text is refused: the same list comes back.

export function addThread(threads: Thread[], thread: NewThread): Thread[] {
  if (isBlank(thread.comment.text)) return threads;

  const created: Thread = {
    id: thread.id,
    x: thread.x,
    y: thread.y,
    resolved: false,
    comments: [toComment(thread.comment)],
    // Only present when there is an item, so a thread on empty canvas has no itemId key at all.
    ...(thread.itemId !== undefined && { itemId: thread.itemId }),
  };
  return [...threads, created];
}

export function addReply(threads: Thread[], threadId: string, reply: NewComment): Thread[] {
  if (isBlank(reply.text)) return threads;

  // A resolved thread is read-only.
  const target = threads.find((thread) => thread.id === threadId);
  if (!target || target.resolved) return threads;

  return threads.map((thread) =>
    thread === target ? { ...thread, comments: [...thread.comments, toComment(reply)] } : thread,
  );
}

// userId is who is making the edit. Only a comment's own author can edit it.
export function editComment(
  threads: Thread[],
  threadId: string,
  commentId: string,
  userId: string,
  text: string,
  editedAt: number,
): Thread[] {
  if (isBlank(text)) return threads;

  // A resolved thread is read-only.
  const target = threads.find((thread) => thread.id === threadId);
  if (!target || target.resolved) return threads;

  const newText = text.trim();
  const current = target.comments.find((comment) => comment.id === commentId);
  // Nothing to edit, someone else's comment, or nothing changed: leave it as it is.
  if (!current || current.authorId !== userId || current.text === newText) return threads;

  return threads.map((thread) =>
    thread === target
      ? {
          ...thread,
          comments: thread.comments.map((comment) =>
            comment === current ? { ...comment, text: newText, editedAt } : comment,
          ),
        }
      : thread,
  );
}

// Resolved or open belongs to the whole thread, not to a single comment.
function setResolved(threads: Thread[], threadId: string, resolved: boolean): Thread[] {
  return threads.map((thread) => (thread.id === threadId ? { ...thread, resolved } : thread));
}

export function resolveThread(threads: Thread[], threadId: string): Thread[] {
  return setResolved(threads, threadId, true);
}

export function reopenThread(threads: Thread[], threadId: string): Thread[] {
  return setResolved(threads, threadId, false);
}
