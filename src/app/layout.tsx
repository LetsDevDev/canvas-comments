import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Canvas comments",
  description: "A canvas commenting tool",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      {/* overscroll-none stops a sideways two-finger pan from triggering the browser's back gesture. */}
      <body className="h-full overflow-hidden overscroll-none bg-stone-50 font-sans text-stone-800">
        {children}
      </body>
    </html>
  );
}
