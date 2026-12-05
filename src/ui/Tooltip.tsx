import type { ReactNode } from "react";

type Props = {
  children: ReactNode;
  // Which edge of the hovered element the tooltip lines up with.
  align?: "left" | "right";
};

// A small label that appears at once, just above the element being hovered.
// It is our own and shown with CSS alone, because the browser's built-in tooltip
// (the title attribute) waits about a second. The parent needs the classes
// "group relative".
export function Tooltip({ children, align = "left" }: Props) {
  return (
    <span
      role="tooltip"
      className={`pointer-events-none absolute bottom-full mb-1 hidden rounded-md border border-stone-300 bg-white px-2 py-1 text-[12px] whitespace-nowrap text-stone-800 select-none group-hover:block ${
        align === "left" ? "left-0" : "right-0"
      }`}
    >
      {children}
    </span>
  );
}
