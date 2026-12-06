import { useEffect, useRef } from "react";
import { formatAge } from "@/core/age";
import { threadLabel } from "@/core/items";
import { replyCountText, type Filter } from "@/core/list";
import type { Item, Thread, User } from "@/core/types";
import { userName } from "@/core/users";

// In screen pixels. The canvas code uses it to know how much of the canvas the sidebar covers.
export const SIDEBAR_WIDTH = 300;

const FILTERS: { value: Filter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "open", label: "Open" },
  { value: "resolved", label: "Resolved" },
];

// What to say when the list has no rows.
function emptyText(filter: Filter, totalCount: number): string {
  if (totalCount === 0) return "No comments yet. Click the canvas to add one.";
  return filter === "open" ? "No open comments." : "No resolved comments.";
}

type RowProps = { thread: Thread; items: Item[]; now: number };

// One thread in three lines: who and when, the start of the text, where and how many replies.
function Row({ thread, items, now }: RowProps) {
  const first = thread.comments[0];
  return (
    <li className="flex flex-col gap-1 border-t border-stone-200 py-3">
      <div className="text-[12px] text-stone-500">
        {userName(first.authorId)} · {formatAge(first.createdAt, now)}
        {/* Only the word. When it was edited is shown in the popup. */}
        {first.editedAt !== undefined && " · edited"}
        {thread.resolved && " · resolved"}
      </div>
      {/* truncate keeps it to one line and ends it with "…". */}
      <div className={`truncate ${thread.resolved ? "text-stone-500" : ""}`}>{first.text}</div>
      <div className="text-[12px] text-stone-500">
        {threadLabel(thread, items)} · {replyCountText(thread)}
      </div>
    </li>
  );
}

type Props = {
  // The threads the filter shows, already in display order.
  threads: Thread[];
  // How many threads exist in all, whatever the filter.
  totalCount: number;
  items: Item[];
  filter: Filter;
  onFilterChange: (filter: Filter) => void;
  now: number;
  open: boolean;
  onClose: () => void;
  users: User[];
  currentUserId: string;
  onUserChange: (userId: string) => void;
};

// The list of threads on the right, with the filter on top. It lies on top of the
// canvas, on every screen size, and slides in and out over it. Because it is a
// layer of its own, sliding it changes nothing about the canvas underneath.
export function Sidebar({
  threads,
  totalCount,
  items,
  filter,
  onFilterChange,
  now,
  open,
  onClose,
  users,
  currentUserId,
  onUserChange,
}: Props) {
  const ref = useRef<HTMLElement>(null);

  // A pinch over the sidebar would zoom the whole browser page. Stop that here.
  // A plain wheel is left alone, so it scrolls the list.
  useEffect(() => {
    const sidebar = ref.current;
    if (!sidebar) return;

    function onWheel(event: WheelEvent) {
      if (event.ctrlKey) event.preventDefault();
    }
    function onGesture(event: Event) {
      event.preventDefault();
    }

    sidebar.addEventListener("wheel", onWheel, { passive: false });
    sidebar.addEventListener("gesturestart", onGesture);
    sidebar.addEventListener("gesturechange", onGesture);
    return () => {
      sidebar.removeEventListener("wheel", onWheel);
      sidebar.removeEventListener("gesturestart", onGesture);
      sidebar.removeEventListener("gesturechange", onGesture);
    };
  }, []);

  return (
    <aside
      ref={ref}
      id="sidebar"
      // While closed it is moved out of view. invisible also takes it out of keyboard reach.
      className={`absolute inset-y-0 right-0 z-10 flex max-w-full flex-col border-l border-stone-300 bg-white text-[13px] transition-[translate,visibility] duration-200 motion-reduce:transition-none ${
        open ? "" : "invisible translate-x-full"
      }`}
      style={{ width: SIDEBAR_WIDTH }}
    >
      {/* Who you are. A plain native select, made to look like the grey metadata text. */}
      <label className="flex items-center gap-1 px-4 pt-4 text-[12px] text-stone-500">
        You are
        <select
          value={currentUserId}
          onChange={(event) => onUserChange(event.target.value)}
          className="cursor-pointer bg-transparent"
        >
          {users.map((user) => (
            <option key={user.id} value={user.id}>
              {user.name}
            </option>
          ))}
        </select>
      </label>

      <div className="flex items-center gap-2 p-4 pt-3">
        {FILTERS.map(({ value, label }) => (
          <button
            key={value}
            type="button"
            aria-pressed={filter === value}
            onClick={() => onFilterChange(value)}
            className={`rounded-md px-2 py-1 ${
              filter === value ? "bg-stone-800 font-medium text-white" : ""
            }`}
          >
            {label}
          </button>
        ))}
        <button
          type="button"
          onClick={onClose}
          className="ml-auto rounded-md border border-stone-300 px-2 py-1"
        >
          Close
        </button>
      </div>

      {threads.length === 0 ? (
        <p className="px-4 text-[12px] text-stone-500">{emptyText(filter, totalCount)}</p>
      ) : (
        <ul className="flex-1 overflow-y-auto overscroll-contain px-4">
          {threads.map((thread) => (
            <Row key={thread.id} thread={thread} items={items} now={now} />
          ))}
        </ul>
      )}
    </aside>
  );
}
