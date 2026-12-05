import { Suspense } from "react";
import CanvasApp from "@/ui/CanvasApp";

export default function Home() {
  return (
    <main className="h-full">
      {/* CanvasApp renders in the browser only, so on the server this boundary shows its empty fallback. */}
      <Suspense fallback={null}>
        <CanvasApp />
      </Suspense>
    </main>
  );
}
