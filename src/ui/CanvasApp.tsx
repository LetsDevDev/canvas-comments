"use client";

import { use, useEffect, useRef, useState } from "react";
import { browser } from "react-dom";
import { canvasToScreen, keepTopLeft, screenToCanvas, zoomAt } from "@/core/camera";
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
import { seedThreads } from "@/core/seed";
import type { Camera, Point, Thread, View } from "@/core/types";
import { USERS, userInitial } from "@/core/users";
import { DotGrid } from "./DotGrid";
import { ItemsLayer } from "./ItemsLayer";
import { Pin, Pins } from "./Pins";
import { Scene } from "./Scene";
import { SIDEBAR_WIDTH, Sidebar } from "./Sidebar";
import { DraftPopup, ThreadPopup } from "./ThreadPopup";
import { ZoomIndicator } from "./ZoomIndicator";
import { useCanvasInput } from "./useCanvasInput";
import { useElementSize } from "./useElementSize";
import { useNow } from "./useNow";

// How much one press of + or − changes the zoom.
const ZOOM_BUTTON_STEP = 1.25;
// From this width up there is room for the sidebar and a comment box side by side.
const WIDE_SCREEN = "(min-width: 768px)";

function isWideScreen(): boolean {
  return window.matchMedia(WIDE_SCREEN).matches;
}

// A comment being written: its canvas point, and the item under that point if there is one.
type Draft = { kind: "draft"; point: Point; itemId?: string };
// What is open on the canvas: a draft, or a posted thread.
type Open = Draft | { kind: "thread"; id: string };

export default function CanvasApp() {
  // Render in the browser only. The canvas draws with WebGL and is sized from the
  // window, so there is nothing useful to prerender on the server.
  use(browser("The canvas draws with WebGL and is sized from the window."));

  const surfaceRef = useRef<HTMLDivElement>(null);
  // The canvas fills the whole window, and the sidebar lies on top of its right
  // side. Sliding the sidebar therefore resizes nothing, and nothing on the canvas
  // can shift. The sidebar starts open on a wide screen and closed on a narrow one.
  const [sidebarOpen, setSidebarOpen] = useState(isWideScreen);
  // Under an open sidebar, the camera starts half a sidebar to the right, so the
  // items are centred in the part of the canvas that shows.
  const [camera, setCamera] = useState<Camera>(() => ({
    x: isWideScreen() ? SIDEBAR_WIDTH / 2 : 0,
    y: 0,
    zoom: 1,
  }));
  // When the window changes size, the camera moves with it so the canvas stays put.
  const view = useElementSize(surfaceRef, (before, after) =>
    setCamera((current) => keepTopLeft(current, before, after)),
  );
  // The app opens with the seed, its times counted back from this moment.
  const [threads, setThreads] = useState<Thread[]>(() => seedThreads(Date.now()));
  // Who you are. Plain state: a reload starts as the first user again.
  const [currentUserId, setCurrentUserId] = useState(USERS[0].id);
  const [open, setOpen] = useState<Open | null>(null);
  const [filter, setFilter] = useState<Filter>("all");
  const now = useNow();

  // On a narrow screen there is no room for the sidebar and a comment box side
  // by side, so the two are never shown together: opening one closes the other.
  function openOnCanvas(next: Open) {
    setOpen(next);
    if (!isWideScreen()) setSidebarOpen(false);
  }

  function openSidebar() {
    setSidebarOpen(true);
    if (!isWideScreen()) setOpen(null);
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
  });

  // Esc closes whatever is open. A draft is discarded.
  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(null);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  // A popup closes when you leave it (Esc, a click on the canvas or on a pin) or
  // when its pin is no longer shown. Nothing else closes it. This is the second
  // half: called after anything that can hide a pin, with the threads and the
  // filter as they are about to be.
  function closePopupIfPinHidden(nextThreads: Thread[], nextFilter: Filter) {
    if (open?.kind !== "thread") return;
    const pinShown = visibleThreads(nextThreads, nextFilter).some(
      (thread) => thread.id === open.id,
    );
    if (!pinShown) setOpen(null);
  }

  // Resolved or reopened: the thread changes, and its pin may leave the canvas.
  function changeThreads(nextThreads: Thread[]) {
    setThreads(nextThreads);
    closePopupIfPinHidden(nextThreads, filter);
  }

  // A reopened thread is open, so the Resolved filter would hide it, and its popup
  // with it, the moment you press Reopen. From there the filter switches to All,
  // the same as when a new comment is posted from Resolved.
  function reopen(threadId: string) {
    setThreads(reopenThread(threads, threadId));
    if (filter === "resolved") setFilter("all");
  }

  function changeFilter(nextFilter: Filter) {
    setFilter(nextFilter);
    closePopupIfPinHidden(threads, nextFilter);
  }

  // A comment written now by whoever you currently are.
  function newComment(text: string): NewComment {
    return { id: crypto.randomUUID(), authorId: currentUserId, text, createdAt: Date.now() };
  }

  // Switching user closes a draft, which belonged to the previous user. A thread's
  // popup stays open; an edit left open in it is closed by the popup itself.
  function switchUser(userId: string) {
    setCurrentUserId(userId);
    if (open?.kind === "draft") setOpen(null);
  }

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

  // The buttons zoom toward the middle of the part of the canvas that shows.
  function zoomAtCentre(fullView: View, clear: View, zoom: (current: number) => number) {
    const centre = { x: clear.width / 2, y: clear.height / 2 };
    setCamera((current) => zoomAt(current, fullView, centre, zoom(current.zoom)));
  }

  // The part of the canvas the sidebar does not cover. Comment boxes stay inside it.
  const coveredWidth = view && sidebarOpen ? Math.min(SIDEBAR_WIDTH, view.width) : 0;
  const clearView = view && { width: view.width - coveredWidth, height: view.height };

  // The one filter decides what the pins, the popup and the list all show.
  const visible = visibleThreads(threads, filter);
  const openThread =
    open?.kind === "thread" ? visible.find((thread) => thread.id === open.id) : undefined;

  return (
    <div className="relative h-full">
      {/* The canvas, filling the window. overflow-clip, not overflow-hidden: a hidden box
          can still be scrolled by the browser when a text box outside it gets focus,
          which would shove the whole canvas sideways. */}
      <div
        ref={surfaceRef}
        className="absolute inset-0 touch-none overflow-clip select-none"
        {...input}
      >
        {view && <DotGrid camera={camera} view={view} />}
        {view && <ItemsLayer items={ITEMS} camera={camera} view={view} />}
        <Scene camera={camera} items={ITEMS} />
        {view && <Pins threads={visible} camera={camera} view={view} />}

        {view && clearView && open?.kind === "draft" && (
          <>
            <Pin
              position={canvasToScreen(camera, view, open.point)}
              initial={userInitial(currentUserId)}
            />
            <DraftPopup
              pin={canvasToScreen(camera, view, open.point)}
              view={clearView}
              onPost={(text) => postDraft(open, text)}
            />
          </>
        )}

        {view && clearView && openThread && (
          <ThreadPopup
            // A new popup for each thread, so nothing carries over from the last one.
            key={openThread.id}
            thread={openThread}
            pin={canvasToScreen(camera, view, openThread)}
            view={clearView}
            now={now}
            currentUserId={currentUserId}
            onReply={(text) => setThreads(addReply(threads, openThread.id, newComment(text)))}
            onEdit={(commentId, text) =>
              setThreads(
                editComment(threads, openThread.id, commentId, currentUserId, text, Date.now()),
              )
            }
            onResolve={() => changeThreads(resolveThread(threads, openThread.id))}
            onReopen={() => reopen(openThread.id)}
          />
        )}

        {view && clearView && (
          <ZoomIndicator
            zoom={camera.zoom}
            onZoomIn={() => zoomAtCentre(view, clearView, (zoom) => zoom * ZOOM_BUTTON_STEP)}
            onZoomOut={() => zoomAtCentre(view, clearView, (zoom) => zoom / ZOOM_BUTTON_STEP)}
            onReset={() => zoomAtCentre(view, clearView, () => 1)}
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
      </div>

      <Sidebar
        threads={newestFirst(visible)}
        totalCount={threads.length}
        items={ITEMS}
        filter={filter}
        onFilterChange={changeFilter}
        now={now}
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        users={USERS}
        currentUserId={currentUserId}
        onUserChange={switchUser}
      />
    </div>
  );
}
