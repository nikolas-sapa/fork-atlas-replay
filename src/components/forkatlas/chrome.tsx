import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

import type { Verdict } from "@/lib/forkatlas-data";
import { cn } from "@/lib/utils";

type ClassName = string | undefined;

export function stagger(i: number): CSSProperties {
  return { "--i": i } as CSSProperties;
}

export function prefersReducedMotion(): boolean {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** True once the element has scrolled into view (stays true). */
export function useInView<T extends Element>(threshold = 0.25) {
  const ref = useRef<T | null>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined") {
      setInView(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setInView(true);
          io.disconnect();
        }
      },
      { threshold },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [threshold]);
  return { ref, inView };
}

export function Eyebrow({ children, className }: { children: ReactNode; className?: ClassName }) {
  return (
    <div className={cn("fa-eyebrow", className)}>
      <span aria-hidden="true" className="fa-eyebrow-glyph">
        ┌─
      </span>
      <span className="min-w-0">{children}</span>
      <span aria-hidden="true" className="fa-leader" />
    </div>
  );
}

/** Registration-mark corner ticks; colour comes from the text colour class. */
export function Ticks({ className }: { className?: ClassName }) {
  return (
    <span aria-hidden="true" className={cn("pointer-events-none absolute inset-0 text-graphite", className)}>
      <span className="fa-tick fa-tick-tl" />
      <span className="fa-tick fa-tick-tr" />
      <span className="fa-tick fa-tick-bl" />
      <span className="fa-tick fa-tick-br" />
    </span>
  );
}

const DITHER = {
  1: "dither-1",
  2: "dither-2",
  3: "dither-3",
  4: "dither-4",
  5: "dither-5",
} as const;

export type DitherLevel = keyof typeof DITHER;

/** 1-bit Bayer fill. Colour comes from the text colour class. */
export function Dither({
  level,
  className,
  style,
}: {
  level: DitherLevel;
  className?: ClassName;
  style?: CSSProperties | undefined;
}) {
  return (
    <span
      aria-hidden="true"
      className={cn("pointer-events-none absolute inset-0", DITHER[level], className)}
      {...(style ? { style } : {})}
    />
  );
}

/** Rubber-stamp verdict badge with worn-ink texture. */
export function VerdictStamp({
  verdict,
  animate = false,
  className,
  style,
}: {
  verdict: Verdict;
  animate?: boolean;
  className?: ClassName;
  style?: CSSProperties | undefined;
}) {
  const pass = verdict === "pass";
  return (
    <span
      className={cn("fa-stamp", animate && "fa-stamp-in", pass ? "text-success" : "text-error", className)}
      {...(style ? { style } : {})}
    >
      <span className={cn("fa-stamp-ink", pass ? "bg-success-tint" : "bg-error-tint")}>
        <Dither level={1} className="dither-fine opacity-45" />
        <span className="relative">{pass ? "[✓ pass]" : "[✗ fail]"}</span>
      </span>
    </span>
  );
}

/** Generic ink stamp for non-verdict labels. */
export function InkStamp({ children, className }: { children: ReactNode; className?: ClassName }) {
  return (
    <span className={cn("fa-stamp text-ocean", className)}>
      <span className="fa-stamp-ink bg-wash-1">
        <Dither level={1} className="dither-fine opacity-45" />
        <span className="relative">{children}</span>
      </span>
    </span>
  );
}

/** feTurbulence ink-spread filter used by every stamp. Render once per page. */
export function InkDefs() {
  return (
    <svg aria-hidden="true" width="0" height="0" className="pointer-events-none absolute">
      <defs>
        <filter id="fa-ink-worn" x="-6%" y="-12%" width="112%" height="124%" colorInterpolationFilters="sRGB">
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed="11" result="noise" />
          <feDisplacementMap
            in="SourceGraphic"
            in2="noise"
            scale="1.2"
            xChannelSelector="R"
            yChannelSelector="G"
            result="rough"
          />
          <feColorMatrix
            in="noise"
            type="matrix"
            values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  -7.5 0 0 0 5.75"
            result="wear"
          />
          <feComposite in="rough" in2="wear" operator="in" />
        </filter>
      </defs>
    </svg>
  );
}

export function CompassRose() {
  const ticks = Array.from({ length: 24 }, (_, i) => i * 15);
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute right-3 top-3 z-40 h-16 w-16 sm:h-20 sm:w-20 xl:fixed"
    >
      <svg viewBox="0 0 100 100" className="h-full w-full">
        <circle cx="50" cy="50" r="49" className="fill-paper" />
        <circle cx="50" cy="50" r="36" className="fill-none stroke-ink" strokeWidth="0.8" strokeDasharray="2.2 2.2" />
        <circle cx="50" cy="50" r="27" className="fill-none stroke-hairline" strokeWidth="0.8" />
        {ticks.map((deg) => (
          <line
            key={deg}
            x1="50"
            y1={deg % 90 === 0 ? 17 : 20}
            x2="50"
            y2="23"
            transform={`rotate(${deg} 50 50)`}
            className={deg % 90 === 0 ? "stroke-ink" : "stroke-graphite"}
            strokeWidth={deg % 90 === 0 ? 1 : 0.6}
          />
        ))}
        <g className="fill-ink font-mono" fontSize="8.5" fontWeight="600" textAnchor="middle">
          <text x="50" y="10.5">N</text>
          <text x="93" y="53">E</text>
          <text x="50" y="96">S</text>
          <text x="7" y="53">W</text>
        </g>
        <g className="fa-needle">
          <polygon points="50,19 55,50 50,54 45,50" className="fill-ocean" />
          <polygon points="50,81 55,50 45,50" className="fill-paper stroke-ink" strokeWidth="0.8" strokeLinejoin="round" />
          <circle cx="50" cy="50" r="1.8" className="fill-ink" />
        </g>
      </svg>
    </div>
  );
}

/** Depth-sounding number used as chart marginalia. */
export function Sounding({
  value,
  className,
  style,
}: {
  value: string;
  className?: ClassName;
  style?: CSSProperties | undefined;
}) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute select-none font-mono text-[10px] italic leading-none text-graphite/70",
        className,
      )}
      {...(style ? { style } : {})}
    >
      {value}
    </span>
  );
}

export function Section({
  id,
  eyebrow,
  title,
  lede,
  children,
}: {
  id: string;
  eyebrow: string;
  title: string;
  lede?: string;
  children: ReactNode;
}) {
  return (
    <section id={id} className="scroll-mt-8 border-t border-hairline">
      <div className="mx-auto w-full max-w-[1180px] px-5 py-16 md:px-10 md:py-24">
        <Eyebrow>{eyebrow}</Eyebrow>
        <h2 className="mt-5 max-w-3xl font-display text-3xl font-medium leading-[1.05] tracking-tight text-ink md:text-5xl">
          {title}
        </h2>
        {lede ? <p className="mt-4 max-w-2xl text-[15px] leading-relaxed text-graphite">{lede}</p> : null}
        <div className="mt-10 md:mt-14">{children}</div>
      </div>
    </section>
  );
}

/** label · value ledger row with a dotted leader. */
export function LedgerRow({ label, value, className }: { label: string; value: ReactNode; className?: ClassName }) {
  return (
    <div className={cn("flex items-baseline gap-2 font-mono text-xs", className)}>
      <dt className="shrink-0 uppercase tracking-[0.1em] text-graphite">{label}</dt>
      <span aria-hidden="true" className="min-w-4 flex-1 translate-y-[-3px] border-b border-dotted border-wash-3" />
      <dd className="min-w-0 truncate text-right tabular-nums text-ink">{value}</dd>
    </div>
  );
}
