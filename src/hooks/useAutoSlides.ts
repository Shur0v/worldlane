"use client";
import { useEffect, useState } from "react";

/** One timer for each dot-controlled hero. A dot selection restarts the full interval. */
export function useAutoSlides(count: number) {
  const [slide, setSlide] = useState({ index: 0, revision: 0 });
  useEffect(() => {
    if (count < 2) return;
    const timer = window.setInterval(() => {
      if (!document.hidden) {
        setSlide(current => ({ ...current, index: (current.index + 1) % count }));
      }
    }, 4000);
    return () => window.clearInterval(timer);
  }, [count, slide.revision]);
  const select = (index: number) => setSlide(current => ({
    index: Math.max(0, Math.min(index, count - 1)),
    revision: current.revision + 1,
  }));
  return [slide.index % Math.max(count, 1), select] as const;
}
