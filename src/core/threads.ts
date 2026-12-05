import type { Comment, Thread } from "./types";

// What the caller supplies for a new comment. Ids and times come from outside,
// so these functions stay pure and the tests can set them.
export type NewComment = { id: string; authorId: string; text: string; createdAt: number };
export type NewThread = { id: string; x: number; y: number; comment: NewComment };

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
  };
  return [...threads, created];
}

export function addReply(threads: Thread[], threadId: string, reply: NewComment): Thread[] {
  if (isBlank(reply.text)) return threads;

  return threads.map((thread) =>
    thread.id === threadId
      ? { ...thread, comments: [...thread.comments, toComment(reply)] }
      : thread,
  );
}

export function editComment(
  threads: Thread[],
  threadId: string,
  commentId: string,
  text: string,
  editedAt: number,
): Thread[] {
  if (isBlank(text)) return threads;

  const newText = text.trim();
  const current = threads
    .find((thread) => thread.id === threadId)
    ?.comments.find((comment) => comment.id === commentId);
  // Nothing to edit, or nothing changed: do not mark the comment as edited.
  if (!current || current.text === newText) return threads;

  return threads.map((thread) =>
    thread.id === threadId
      ? {
          ...thread,
          comments: thread.comments.map((comment) =>
            comment.id === commentId ? { ...comment, text: newText, editedAt } : comment,
          ),
        }
      : thread,
  );
}
