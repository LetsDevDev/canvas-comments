import { useEffect, useRef } from "react";
import { formatAge } from "@/core/age";
import { threadLabel } from "@/core/items";
import { replyCountText, type Filter } from "@/core/list";
import type { Item, Thread } from "@/core/types";
import { authorName } from "./author";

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
        {authorName(first.authorId)} · {formatAge(first.createdAt, now)}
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
};

// The list of threads on the right, with the filter on top. It slides in and out.
// From 768 px up it sits beside the canvas, which grows to fill the space when the
// sidebar leaves. Below that it slides over the canvas instead.
export function Sidebar({
  threads,
  totalCount,
  items,
  filter,
  onFilterChange,
  now,
  open,
  onClose,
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
      // max-md classes apply below 768 px, md classes from 768 px up.
      // Narrow: fixed to the right edge, and moved out of view while closed.
      // Wide: part of the row, and pulled out of it by a negative margin while closed.
      // invisible also takes a closed sidebar out of keyboard reach.
      className={`flex w-75 max-w-full shrink-0 flex-col border-l border-stone-300 bg-white text-[13px] transition-[translate,margin,visibility] duration-200 motion-reduce:transition-none max-md:fixed max-md:inset-y-0 max-md:right-0 max-md:z-10 ${
        open ? "" : "invisible max-md:translate-x-full md:-mr-75"
      }`}
    >
      <div className="flex items-center gap-2 p-4">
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
