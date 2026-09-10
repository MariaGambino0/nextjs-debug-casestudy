"use client";

import { useEffect, useState } from "react";

/**
 * The server and the browser never agree on "now", so the time cannot be part
 * of the first render. We render a placeholder until the component has mounted,
 * which keeps the server HTML and the first client paint identical.
 */
export function Clock() {
  const [time, setTime] = useState<string | null>(null);

  useEffect(() => {
    const tick = () => setTime(new Date().toLocaleTimeString());

    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  return (
    <span className="font-mono tabular-nums" suppressHydrationWarning>
      {time ?? "--:--:--"}
    </span>
  );
}
