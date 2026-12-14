import { useCallback, useEffect, useRef, useState } from "react";

import { RUN } from "@/lib/forkatlas-data";

import { prefersReducedMotion } from "./chrome";

export const SPEEDS = [140, 280, 560] as const;
export type Speed = (typeof SPEEDS)[number];

/** Drives simulated run time (seconds) from 0 to the run total at `speed`x real time. */
export function useReplay() {
  const total = RUN.totalSec;
  const [t, setT] = useState<number>(total);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState<Speed>(280);
  const speedRef = useRef<Speed>(speed);
  const tRef = useRef<number>(total);
  speedRef.current = speed;

  useEffect(() => {
    if (!playing) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      const next = Math.min(total, tRef.current + dt * speedRef.current);
      tRef.current = next;
      setT(next);
      if (next >= total) {
        setPlaying(false);
        return;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing, total]);

  const toggle = useCallback(() => {
    if (playing) {
      setPlaying(false);
      return;
    }
    if (prefersReducedMotion()) {
      tRef.current = total;
      setT(total);
      return;
    }
    if (tRef.current >= total) {
      tRef.current = 0;
      setT(0);
    }
    setPlaying(true);
  }, [playing, total]);

  return { t, total, playing, speed, setSpeed, toggle, atEnd: t >= total };
}
