import { useEffect, useState } from "react";

import { BRANCHES, RUN } from "@/lib/forkatlas-data";
import { fmtDuration } from "@/lib/format";

import { Dither, Eyebrow, Ticks, prefersReducedMotion, stagger } from "./chrome";

const CHIPS: readonly (readonly [string, string])[] = [
  ["run", RUN.id],
  ["arm", RUN.arm],
  ["rep", String(RUN.rep)],
  ["harness", RUN.harness],
  ["started", RUN.started],
];

function useCountUp(target: number, durationMs: number, delayMs: number) {
  const [value, setValue] = useState(0);
  useEffect(() => {
    if (prefersReducedMotion()) {
      setValue(target);
      return;
    }
    let raf = 0;
    const timer = window.setTimeout(() => {
      const start = performance.now();
      const tick = (now: number) => {
        const p = Math.min(1, (now - start) / durationMs);
        setValue(Math.round(target * (1 - Math.pow(1 - p, 3))));
        if (p < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    }, delayMs);
    return () => {
      window.clearTimeout(timer);
      cancelAnimationFrame(raf);
    };
  }, [target, durationMs, delayMs]);
  return value;
}

export function Hero() {
  const seconds = useCountUp(RUN.firstGreenSec, 1900, 450);
  const winner = BRANCHES.find((b) => b.winner) ?? BRANCHES[0];

  return (
    <section id="survey" className="mx-auto w-full max-w-[1180px] px-5 pb-16 pt-10 md:px-10 md:pb-24 md:pt-16">
      <div className="fa-rise" style={stagger(0)}>
        <Eyebrow>SURVEY · CACHE-RACE · UNGUIDED ARM · FACTOR 2 · REP 1</Eyebrow>
      </div>

      <div className="mt-8 grid items-end gap-10 lg:grid-cols-[minmax(0,1fr)_auto] lg:gap-16">
        <div className="min-w-0">
          <h1
            className="fa-rise font-display text-[clamp(3rem,10vw,7.5rem)] font-medium leading-[0.92] tracking-[-0.035em] text-ink"
            style={stagger(1)}
          >
            cache-race <span className="text-ocean">/</span> N=2
          </h1>
          <p className="fa-rise mt-6 max-w-xl text-[15px] leading-relaxed text-graphite" style={stagger(2)}>
            A counterfactual replay of one frozen run. Two coding-agent branches fork from a single primed source,
            work in parallel and are judged by hidden tests. The instrument asks whether they converge semantically,
            and whether they fail together.
          </p>
          <ul className="fa-rise mt-8 flex flex-wrap gap-2" style={stagger(3)}>
            {CHIPS.map(([label, value]) => (
              <li
                key={label}
                className="flex items-baseline gap-2 border border-hairline bg-paper px-2.5 py-1.5 font-mono text-[11px]"
              >
                <span className="uppercase tracking-[0.12em] text-graphite">{label}</span>
                <span className="text-ink">{value}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="fa-rise relative w-full border border-ink bg-paper lg:w-[340px]" style={stagger(4)}>
          <Ticks className="text-ocean" />
          <div className="relative h-3 border-b border-ink text-ocean">
            <Dither level={3} />
          </div>
          <div className="px-5 pb-5 pt-4">
            <p className="label-mono text-graphite">Wall clock to first verified green</p>
            <p
              className="mt-3 font-mono text-[clamp(2.75rem,7vw,3.75rem)] font-medium leading-none tracking-[-0.04em] text-ink tabular-nums"
              aria-label={fmtDuration(RUN.firstGreenSec)}
            >
              {fmtDuration(seconds)}
            </p>
            <div className="mt-4 flex items-center justify-between border-t border-dashed border-wash-3 pt-3 font-mono text-xs">
              <span className="text-ink">
                <span className="text-ocean">◈</span> {winner.id} · {winner.strategy}
              </span>
              <span className="uppercase tracking-[0.12em] text-graphite">T+ from prime</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
