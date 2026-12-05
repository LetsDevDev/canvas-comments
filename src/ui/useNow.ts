import { useEffect, useState } from "react";

const ONE_MINUTE = 60_000;

// The current time, refreshed once a minute. One timer for the whole app, so
// every "2 min ago" on screen ticks together.
export function useNow(): number {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), ONE_MINUTE);
    return () => clearInterval(timer);
  }, []);

  return now;
}
