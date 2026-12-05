import { useLayoutEffect, useState, type RefObject } from "react";
import type { View } from "@/core/types";

// The element's size in screen pixels, kept up to date. Null until first measured.
export function useElementSize(ref: RefObject<HTMLElement | null>): View | null {
  const [size, setSize] = useState<View | null>(null);

  useLayoutEffect(() => {
    const element = ref.current;
    if (!element) return;

    const observer = new ResizeObserver(([entry]) => {
      setSize({ width: entry.contentRect.width, height: entry.contentRect.height });
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, [ref]);

  return size;
}
