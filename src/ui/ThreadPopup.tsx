import { useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { formatAge } from "@/core/age";
import { popupDirection, popupSide } from "@/core/popup";
import { isBlank } from "@/core/threads";
import type { Comment, Point, Thread, View } from "@/core/types";
import { Composer, isSubmitKey } from "./Composer";
import { PIN_SIZE } from "./Pins";
import { authorName } from "./author";
import { useElementSize } from "./useElementSize";

// The popup sits beside its pin, with its top a little above the pin's centre.
const POPUP_WIDTH = 280;
const GAP_FROM_PIN = 12;
const RISE_ABOVE_PIN = 16;
// From the pin's centre to the popup's near edge, and to its far edge.
const NEAR_EDGE = PIN_SIZE / 2 + GAP_FROM_PIN;
const FAR_EDGE = NEAR_EDGE + POPUP_WIDTH;

type ShellProps = {
  // The pin's centre in screen pixels.
  pin: Point;
  view: View;
  children: ReactNode;
};

// The white box shared by the draft and the thread. It opens to the right of the
// pin and downward, and switches to the left or upward when it would otherwise
// run past the edge of the view.
function PopupShell({ pin, view, children }: ShellProps) {
  const ref = useRef<HTMLDivElement>(null);
  // The height depends on the text, so it is measured. Zero until the first measurement.
  const height = useElementSize(ref)?.height ?? 0;

  const side = popupSide(pin.x, FAR_EDGE, view.width);
  const left = side === "right" ? pin.x + NEAR_EDGE : pin.x - FAR_EDGE;

  const top = pin.y - RISE_ABOVE_PIN;
  const direction = popupDirection(top, height, view.height);
  // Upward is the mirror image: the bottom edge sits as far below the pin's centre
  // as the top edge otherwise sits above it, and the popup grows up from there.
  const vertical =
    direction === "down" ? { top } : { bottom: view.height - (pin.y + RISE_ABOVE_PIN) };

  return (
    <div
      ref={ref}
      data-popup
      // Keep presses inside the popup from reaching the canvas, where they would pan or close it.
      onPointerDown={(event) => event.stopPropagation()}
      className="absolute flex flex-col gap-3 rounded-md border border-stone-300 bg-white p-3 text-[13px] select-text"
      style={{ left, ...vertical, width: POPUP_WIDTH }}
    >
      {children}
    </div>
  );
}

// "2 h ago", with the exact date and time in a tooltip on hover.
// The tooltip is our own, shown with CSS alone, because the browser's built-in
// one (the title attribute) waits about a second before it appears.
function Age({ at, now }: { at: number; now: number }) {
  const date = new Date(at);
  return (
    <time dateTime={date.toISOString()} className="group relative cursor-help">
      {formatAge(at, now)}
      <span
        role="tooltip"
        className="pointer-events-none absolute bottom-full left-0 mb-1 hidden rounded-md border border-stone-300 bg-white px-2 py-1 whitespace-nowrap text-stone-800 select-none group-hover:block"
      >
        {date.toLocaleString()}
      </span>
    </time>
  );
}

type CommentProps = {
  comment: Comment;
  now: number;
  editable: boolean;
  onEdit: (text: string) => void;
};

function CommentView({ comment, now, editable, onEdit }: CommentProps) {
  const [editing, setEditing] = useState(false);

  function onKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Escape") {
      // Stop here, so Esc cancels the edit without also closing the popup.
      event.stopPropagation();
      setEditing(false);
      return;
    }
    if (isSubmitKey(event)) {
      event.preventDefault();
      const text = event.currentTarget.value;
      if (isBlank(text)) return;
      onEdit(text);
      setEditing(false);
    }
  }

  return (
    <div className="flex flex-col gap-1">
      <div className="text-[12px] text-stone-500">
        {authorName(comment.authorId)} · <Age at={comment.createdAt} now={now} />
        {comment.editedAt !== undefined && (
          <>
            {" · edited "}
            <Age at={comment.editedAt} now={now} />
          </>
        )}
      </div>

      {editing ? (
        <textarea
          defaultValue={comment.text}
          aria-label="Edit comment"
          autoFocus
          // Start with the caret at the end of the text.
          onFocus={(event) => {
            const end = event.currentTarget.value.length;
            event.currentTarget.setSelectionRange(end, end);
          }}
          onKeyDown={onKeyDown}
          // Clicking away discards the edit, the same as a draft.
          onBlur={() => setEditing(false)}
          className="field-sizing-content resize-none rounded-md border border-stone-300 px-2 py-1 outline-none focus:border-stone-500"
        />
      ) : (
        <p
          onClick={editable ? () => setEditing(true) : undefined}
          className={`break-words whitespace-pre-wrap ${editable ? "cursor-text" : ""}`}
        >
          {comment.text}
        </p>
      )}
    </div>
  );
}

type ThreadProps = {
  thread: Thread;
  pin: Point;
  view: View;
  now: number;
  currentUserId: string;
  onReply: (text: string) => void;
  onEdit: (commentId: string, text: string) => void;
};

// A thread: its comments, each editable by its author with a click on the text, and a reply box.
export function ThreadPopup({
  thread,
  pin,
  view,
  now,
  currentUserId,
  onReply,
  onEdit,
}: ThreadProps) {
  return (
    <PopupShell pin={pin} view={view}>
      {thread.comments.map((comment) => (
        <CommentView
          key={comment.id}
          comment={comment}
          now={now}
          editable={comment.authorId === currentUserId}
          onEdit={(text) => onEdit(comment.id, text)}
        />
      ))}
      <Composer placeholder="Reply" label="Reply" onSubmit={onReply} />
    </PopupShell>
  );
}

// A comment that is not posted yet: only the text box.
type DraftProps = { pin: Point; view: View; onPost: (text: string) => void };

export function DraftPopup({ pin, view, onPost }: DraftProps) {
  return (
    <PopupShell pin={pin} view={view}>
      <Composer placeholder="Add a comment" label="Post" autoFocus onSubmit={onPost} />
    </PopupShell>
  );
}
