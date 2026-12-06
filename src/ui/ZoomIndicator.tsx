type Props = {
  zoom: number;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onReset: () => void;
};

// "−  100%  +" in the bottom left corner, with a one-line reminder of how the wheel works.
export function ZoomIndicator({ zoom, onZoomIn, onZoomOut, onReset }: Props) {
  return (
    // pointer-events-none on the row, so a click on the hint text still reaches the canvas.
    <div className="pointer-events-none absolute bottom-4 left-4 flex items-center gap-3">
      <div
        // Keep presses on the buttons from reaching the canvas, where they would pan or drop a pin.
        onPointerDown={(event) => event.stopPropagation()}
        className="pointer-events-auto flex rounded-md border border-stone-300 bg-white text-[13px]"
      >
        <button type="button" onClick={onZoomOut} aria-label="Zoom out" className="px-3 py-2 leading-4">
          −
        </button>
        <button
          type="button"
          onClick={onReset}
          aria-label="Reset zoom to 100%"
          className="w-10 py-2 text-center leading-4 tabular-nums"
        >
          {Math.round(zoom * 100)}%
        </button>
        <button type="button" onClick={onZoomIn} aria-label="Zoom in" className="px-3 py-2 leading-4">
          +
        </button>
      </div>

      {/* A mouse wheel pans here, as in Figma, which surprises people who expect it to zoom.
          Hidden on a phone-sized screen, where there is no wheel and no room. */}
      <span className="hidden text-[12px] text-stone-500 sm:inline">
        Scroll to pan · Ctrl/⌘ + scroll to zoom
      </span>
    </div>
  );
}
