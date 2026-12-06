import { useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { formatAge } from "@/core/age";
import { popupDirection, popupSide } from "@/core/popup";
import { isBlank } from "@/core/threads";
import type { Comment, Point, Thread, View } from "@/core/types";
import { userName } from "@/core/users";
import { CheckIcon } from "./CheckIcon";
import { Composer, isSubmitKey } from "./Composer";
import { PIN_SIZE } from "./Pins";
import { Tooltip } from "./Tooltip";
import { useElementSize } from "./useElementSize";

// The popup sits beside its pin, with its top a little above the pin's centre.
const POPUP_WIDTH = 280;
const GAP_FROM_PIN = 12;
const RISE_ABOVE_PIN = 16;
// From the pin's centre to the popup's near edge, and to its far edge.
const NEAR_EDGE = PIN_SIZE / 2 + GAP_FROM_PIN;
const FAR_EDGE = NEAR_EDGE + POPUP_WIDTH;
// The least space kept between a centred popup and the sides of a very narrow view.
const EDGE_MARGIN = 8;

type ShellProps = {
  // The pin's centre in screen pixels.
  pin: Point;
  view: View;
  children: ReactNode;
};

// The white box shared by the draft and the thread. It opens to the right of the
// pin and downward, and switches to the left or upward when it would otherwise
// run past the edge of the view. On a view too narrow for either side, such as a
// phone, it is centred across the view and sits under the pin, or above it.
function PopupShell({ pin, view, children }: ShellProps) {
  const ref = useRef<HTMLDivElement>(null);
  // The height depends on the text, so it is measured. Zero until the first measurement.
  const height = useElementSize(ref)?.height ?? 0;

  const side = popupSide(pin.x, FAR_EDGE, view.width);
  const beside = side !== "middle";
  // Only a view narrower than the popup itself makes it any narrower.
  const width = Math.min(POPUP_WIDTH, view.width - 2 * EDGE_MARGIN);

  let left = (view.width - width) / 2;
  if (side === "right") left = pin.x + NEAR_EDGE;
  if (side === "left") left = pin.x - FAR_EDGE;

  // Where the top edge goes when the popup opens downward, and where the bottom
  // edge goes when it opens upward. Beside the pin the two overlap the pin's row
  // and mirror each other. In the middle the popup must clear the pin instead.
  const topWhenDown = beside ? pin.y - RISE_ABOVE_PIN : pin.y + NEAR_EDGE;
  const bottomWhenUp = beside ? pin.y + RISE_ABOVE_PIN : pin.y - NEAR_EDGE;

  const direction = popupDirection(topWhenDown, height, view.height);
  const vertical =
    direction === "down" ? { top: topWhenDown } : { bottom: view.height - bottomWhenUp };

  return (
    <div
      ref={ref}
      data-popup
      // Keep presses inside the popup from reaching the canvas, where they would pan or close it.
      onPointerDown={(event) => event.stopPropagation()}
      className="absolute flex flex-col gap-3 rounded-md border border-stone-300 bg-white p-3 text-[13px] select-text"
      style={{ left, ...vertical, width }}
    >
      {children}
    </div>
  );
}

// "2 h ago", with the exact date and time in a tooltip on hover.
function Age({ at, now }: { at: number; now: number }) {
  const date = new Date(at);
  return (
    <time dateTime={date.toISOString()} className="group relative cursor-help">
      {formatAge(at, now)}
      <Tooltip>{date.toLocaleString()}</Tooltip>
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
      {/* pr-6 keeps the line clear of the resolve button in the popup's corner. */}
      <div className="pr-6 text-[12px] text-stone-500">
        {userName(comment.authorId)} · <Age at={comment.createdAt} now={now} />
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
  onResolve: () => void;
  onReopen: () => void;
};

// A thread. While it is open: its comments, each editable by its author with a
// click on the text, a reply box, and a resolve button in the corner. Once
// resolved it is read-only: the comments and a Reopen button.
export function ThreadPopup({
  thread,
  pin,
  view,
  now,
  currentUserId,
  onReply,
  onEdit,
  onResolve,
  onReopen,
}: ThreadProps) {
  // Set by the Reopen button, so the reply box that then appears takes the cursor.
  // A popup opened from a pin leaves it false and does not grab the cursor.
  const [focusReply, setFocusReply] = useState(false);

  return (
    <PopupShell pin={pin} view={view}>
      {!thread.resolved && (
        <button
          type="button"
          onClick={onResolve}
          aria-label="Resolve"
          className="group absolute top-2 right-2 p-1 text-stone-500"
        >
          <CheckIcon className="size-4" />
          <Tooltip align="right">Resolve</Tooltip>
        </button>
      )}

      {thread.comments.map((comment) => (
        <CommentView
          // The user is part of the key, so switching user starts each comment
          // afresh and an edit left open by the previous user is closed.
          key={`${comment.id}:${currentUserId}`}
          comment={comment}
          now={now}
          editable={!thread.resolved && comment.authorId === currentUserId}
          onEdit={(text) => onEdit(comment.id, text)}
        />
      ))}

      {thread.resolved ? (
        <button
          type="button"
          onClick={() => {
            setFocusReply(true);
            onReopen();
          }}
          className="self-start rounded-md border border-stone-300 px-2 py-1"
        >
          Reopen
        </button>
      ) : (
        <Composer placeholder="Reply" label="Reply" autoFocus={focusReply} onSubmit={onReply} />
      )}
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
