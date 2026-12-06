import { useEffectEvent, useLayoutEffect, useState, type RefObject } from "react";
import { flushSync } from "react-dom";
import type { View } from "@/core/types";

// The element's size in screen pixels, border included, kept up to date. Null until
// first measured. onResize, if given, is told about every change after the first
// measurement, in the same update as the new size.
export function useElementSize(
  ref: RefObject<HTMLElement | null>,
  onResize?: (before: View, after: View) => void,
): View | null {
  const [size, setSize] = useState<View | null>(null);
  // Always calls the newest onResize, without restarting the observer when it changes.
  const notify = useEffectEvent((before: View, after: View) => onResize?.(before, after));

  useLayoutEffect(() => {
    const element = ref.current;
    if (!element) return;

    let previous: View | null = null;
    const observer = new ResizeObserver(([entry]) => {
      const box = entry.borderBoxSize[0];
      const next = { width: box.inlineSize, height: box.blockSize };
      const before = previous;
      previous = next;

      // The observer reports just before the browser paints. flushSync re-renders
      // right away, so nothing is painted for one frame at the old size.
      flushSync(() => {
        setSize(next);
        if (before) notify(before, next);
      });
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, [ref]);

  return size;
}
