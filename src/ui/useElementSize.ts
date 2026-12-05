import { useLayoutEffect, useState, type RefObject } from "react";
import { flushSync } from "react-dom";
import type { View } from "@/core/types";

// The element's size in screen pixels, border included, kept up to date. Null until first measured.
export function useElementSize(ref: RefObject<HTMLElement | null>): View | null {
  const [size, setSize] = useState<View | null>(null);

  useLayoutEffect(() => {
    const element = ref.current;
    if (!element) return;

    const observer = new ResizeObserver(([entry]) => {
      const box = entry.borderBoxSize[0];
      // The observer reports just before the browser paints. flushSync re-renders
      // right away, so nothing is painted for one frame at the old size.
      flushSync(() => setSize({ width: box.inlineSize, height: box.blockSize }));
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, [ref]);

  return size;
}
