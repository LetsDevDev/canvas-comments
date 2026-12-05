"use client";

import { use, useEffect, useRef, useState } from "react";
import { browser } from "react-dom";
import { canvasToScreen, screenToCanvas, zoomAt } from "@/core/camera";
import { ITEMS, itemAt } from "@/core/items";
import { newestFirst, visibleThreads, type Filter } from "@/core/list";
import {
  addReply,
  addThread,
  editComment,
  reopenThread,
  resolveThread,
  type NewComment,
} from "@/core/threads";
import type { Camera, Point, Thread, View } from "@/core/types";
import { DotGrid } from "./DotGrid";
import { ItemsLayer } from "./ItemsLayer";
import { Pin, Pins } from "./Pins";
import { Scene } from "./Scene";
import { Sidebar } from "./Sidebar";
import { DraftPopup, ThreadPopup } from "./ThreadPopup";
import { ZoomIndicator } from "./ZoomIndicator";
import { authorInitial } from "./author";
import { useCanvasInput } from "./useCanvasInput";
import { useElementSize } from "./useElementSize";
import { useNow } from "./useNow";

const START_CAMERA: Camera = { x: 0, y: 0, zoom: 1 };
// How much one press of + or − changes the zoom.
const ZOOM_BUTTON_STEP = 1.25;
// Until users exist in step 2.1, Anna writes everything.
const CURRENT_USER_ID = "anna";
// The same 768 px line as Tailwind's md breakpoint, which the sidebar's classes use.
const WIDE_SCREEN = "(min-width: 768px)";

// A comment being written: its canvas point, and the item under that point if there is one.
type Draft = { kind: "draft"; point: Point; itemId?: string };
// What is open on the canvas: a draft, or a posted thread.
type Open = Draft | { kind: "thread"; id: string };

function newComment(text: string): NewComment {
  return { id: crypto.randomUUID(), authorId: CURRENT_USER_ID, text, createdAt: Date.now() };
}

export default function CanvasApp() {
  // Render in the browser only. The canvas draws with WebGL and is sized from the
  // window, so there is nothing useful to prerender on the server.
  use(browser("The canvas draws with WebGL and is sized from the window."));

  const surfaceRef = useRef<HTMLDivElement>(null);
  const view = useElementSize(surfaceRef);
  const [camera, setCamera] = useState(START_CAMERA);
  const [threads, setThreads] = useState<Thread[]>([]);
  const [open, setOpen] = useState<Open | null>(null);
  const [filter, setFilter] = useState<Filter>("all");
  // The sidebar starts open on a wide screen and closed on a narrow one.
  const [sidebarOpen, setSidebarOpen] = useState(
    () => window.matchMedia(WIDE_SCREEN).matches,
  );
  const [cursor, setCursor] = useState<Point | null>(null);
  const now = useNow();

  // On a narrow screen the sidebar lies over the canvas, so a draft or a thread
  // would open underneath it. There, the two are never shown together: opening
  // one closes the other.
  function isSidebarOverCanvas() {
    return !window.matchMedia(WIDE_SCREEN).matches;
  }

  function openOnCanvas(next: Open) {
    setOpen(next);
    if (isSidebarOverCanvas()) setSidebarOpen(false);
  }

  function openSidebar() {
    setSidebarOpen(true);
    if (isSidebarOverCanvas()) setOpen(null);
  }

  const input = useCanvasInput({
    surfaceRef,
    setCamera,
    onCanvasClick: (point, clickView) => {
      // With a draft or a thread open, a click only closes it. The next click starts a draft.
      if (open) {
        setOpen(null);
        return;
      }
      const canvasPoint = screenToCanvas(camera, clickView, point);
      openOnCanvas({ kind: "draft", point: canvasPoint, itemId: itemAt(ITEMS, canvasPoint)?.id });
    },
    onPinClick: (threadId) => {
      const isAlreadyOpen = open?.kind === "thread" && open.id === threadId;
      if (isAlreadyOpen) setOpen(null);
      else openOnCanvas({ kind: "thread", id: threadId });
    },
    onCursorMove: setCursor,
  });

  // Esc closes whatever is open. A draft is discarded.
  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(null);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  function postDraft(draft: Draft, text: string) {
    const id = crypto.randomUUID();
    const { point, itemId } = draft;
    setThreads(
      addThread(threads, { id, x: point.x, y: point.y, itemId, comment: newComment(text) }),
    );
    // Keep the new thread open, so the comment just posted stays in view.
    setOpen({ kind: "thread", id });
    // A new thread is open, so the Resolved filter would hide it at once.
    if (filter === "resolved") setFilter("all");
  }

  // The buttons zoom toward the centre of the view.
  function zoomAtCentre(currentView: View, zoom: (current: number) => number) {
    const centre = { x: currentView.width / 2, y: currentView.height / 2 };
    setCamera((current) => zoomAt(current, currentView, centre, zoom(current.zoom)));
  }

  // The one filter decides what the pins, the popup and the list all show.
  const visible = visibleThreads(threads, filter);
  const openThread =
    open?.kind === "thread" ? visible.find((thread) => thread.id === open.id) : undefined;
  const cursorOnCanvas = view && cursor ? screenToCanvas(camera, view, cursor) : null;

  return (
    <div className="flex h-full">
      {/* The canvas. overflow-clip, not overflow-hidden: a hidden box can still be scrolled
          by the browser when a text box outside it gets focus, which would shove the
          whole canvas sideways. */}
      <div
        ref={surfaceRef}
        className="relative min-w-0 flex-1 touch-none overflow-clip select-none"
        {...input}
      >
        {view && <DotGrid camera={camera} view={view} />}
        {view && <ItemsLayer items={ITEMS} camera={camera} view={view} />}
        <Scene camera={camera} items={ITEMS} />
        {view && <Pins threads={visible} camera={camera} view={view} />}

        {view && open?.kind === "draft" && (
          <>
            <Pin
              position={canvasToScreen(camera, view, open.point)}
              initial={authorInitial(CURRENT_USER_ID)}
            />
            <DraftPopup
              pin={canvasToScreen(camera, view, open.point)}
              view={view}
              onPost={(text) => postDraft(open, text)}
            />
          </>
        )}

        {view && openThread && (
          <ThreadPopup
            thread={openThread}
            pin={canvasToScreen(camera, view, openThread)}
            view={view}
            now={now}
            currentUserId={CURRENT_USER_ID}
            onReply={(text) => setThreads(addReply(threads, openThread.id, newComment(text)))}
            onEdit={(commentId, text) =>
              setThreads(editComment(threads, openThread.id, commentId, text, Date.now()))
            }
            onResolve={() => {
              setThreads(resolveThread(threads, openThread.id));
              setOpen(null);
            }}
            onReopen={() => setThreads(reopenThread(threads, openThread.id))}
          />
        )}

        {view && (
          <ZoomIndicator
            zoom={camera.zoom}
            onZoomIn={() => zoomAtCentre(view, (zoom) => zoom * ZOOM_BUTTON_STEP)}
            onZoomOut={() => zoomAtCentre(view, (zoom) => zoom / ZOOM_BUTTON_STEP)}
            onReset={() => zoomAtCentre(view, () => 1)}
          />
        )}

        {/* Shown while the sidebar is closed: slides it back in. */}
        {!sidebarOpen && (
          <button
            type="button"
            aria-controls="sidebar"
            aria-expanded={false}
            // Keep the press from reaching the canvas, where it would start a draft.
            onPointerDown={(event) => event.stopPropagation()}
            onClick={openSidebar}
            className="absolute top-4 right-4 rounded-md border border-stone-300 bg-white px-3 py-2 text-[13px] leading-4"
          >
            Comments
          </button>
        )}

        {/* Temporary, while building: the cursor's canvas coordinates. */}
        {cursorOnCanvas && (
          <div className="pointer-events-none absolute right-4 bottom-4 text-[12px] text-stone-500 tabular-nums">
            x {Math.round(cursorOnCanvas.x)}, y {Math.round(cursorOnCanvas.y)}
          </div>
        )}
      </div>

      <Sidebar
        threads={newestFirst(visible)}
        totalCount={threads.length}
        items={ITEMS}
        filter={filter}
        onFilterChange={setFilter}
        now={now}
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />
    </div>
  );
}
