import { COMPARE, CONVERGENCE, RUN, verificationPercent, type CompareArm } from "@/lib/forkatlas-data";
import { fmtDuration } from "@/lib/format";
import { cn } from "@/lib/utils";

import { Dither, InkStamp, Section, Ticks, stagger, useInView } from "./chrome";

function Lanes({ arm }: { arm: CompareArm }) {
  return (
    <div className="space-y-3">
      {arm.lanes.map((lane, i) => {
        const pass = lane.verdict === "pass";
        const width = lane.finishSec === null ? 100 : (lane.finishSec / RUN.totalSec) * 100;
        const verificationWidth = verificationPercent(lane.verifyStartSec, lane.finishSec);
        return (
          <div key={lane.id} className="grid grid-cols-[2rem_minmax(0,1fr)_4.5rem] items-center gap-3 font-mono text-xs">
            <span className="font-semibold text-ink">{lane.id}</span>
            <div className="relative h-6 border border-hairline bg-wash-1">
              {verificationWidth === null ? (
                <span
                  className="absolute inset-0 flex items-center justify-center text-[10px] text-graphite"
                  aria-label="Verification interval not captured"
                >
                  —
                </span>
              ) : (
                <div className="fa-fill absolute inset-y-0 left-0 flex" style={{ ...stagger(i), width: `${width}%` }}>
                  <span className="relative flex-1 text-ocean">
                    <Dither level={2} />
                  </span>
                  <span
                    className={cn(
                      "relative border-l",
                      pass ? "border-success bg-success-tint text-success" : "border-error bg-error-tint text-error",
                    )}
                    style={{ width: `${verificationWidth}%` }}
                  >
                    <Dither level={4} />
                  </span>
                </div>
              )}
            </div>
            <span className={cn("text-right tabular-nums", pass ? "text-success" : "text-error")}>
              {lane.finishSec === null ? "fail" : fmtDuration(lane.finishSec)}
            </span>
          </div>
        );
      })}
    </div>
  );
}

function Telemetry() {
  return (
    <div className="relative mt-6 border border-hairline bg-wash-1 p-4">
      <div className="flex items-baseline justify-between gap-4">
        <p className="label-mono text-graphite">Convergence telemetry</p>
        <p className="font-mono text-sm text-ink">
          <span className="text-graphite">MSJ</span>{" "}
          <span className="text-lg font-semibold tabular-nums">{CONVERGENCE.msj.toFixed(2)}</span>
        </p>
      </div>
      <div className="mt-4 space-y-2.5">
        {CONVERGENCE.bars.map((bar, i) => (
          <div key={bar.label} className="grid grid-cols-[5.5rem_minmax(0,1fr)_2.5rem] items-center gap-3 font-mono text-[11px]">
            <span className="tracking-[0.12em] text-graphite">{bar.label}</span>
            <div className="relative h-3 border border-wash-3 bg-paper">
              {bar.value === null ? null : (
                <span
                  className="fa-fill absolute inset-y-0 left-0 text-ocean"
                  style={{ ...stagger(i + 2), width: `${bar.value * 100}%` }}
                >
                  <Dither level={4} className="dither-fine" />
                </span>
              )}
            </div>
            <span className="text-right tabular-nums text-ink">{bar.value === null ? "—" : bar.value.toFixed(2)}</span>
          </div>
        ))}
      </div>
      <ul className="mt-4 flex flex-wrap gap-1.5 border-t border-wash-3 pt-4">
        {CONVERGENCE.chips.map((chip) => (
          <li
            key={chip.name}
            title={chip.shared ? "present in both branches" : "present in one branch"}
            className={cn(
              "px-2 py-1 font-mono text-[10px] tracking-[0.04em]",
              chip.shared ? "border border-ocean bg-ocean text-paper" : "border border-dashed border-graphite text-graphite",
            )}
          >
            {chip.name}
          </li>
        ))}
      </ul>
      <p className="mt-3 font-mono text-[10px] uppercase tracking-[0.12em] text-graphite">
        solid = shared · dashed = divergent
      </p>
    </div>
  );
}

function CompareCard({ arm, index }: { arm: CompareArm; index: number }) {
  const { ref, inView } = useInView<HTMLElement>(0.2);
  const green = arm.firstGreenSec !== null;
  const passes = arm.lanes.filter((l) => l.verdict === "pass").length;
  return (
    <article
      ref={ref}
      data-in={inView}
      className={cn("fa-reveal relative border bg-paper p-5 md:p-6", green ? "border-ink" : "border-hairline")}
      style={stagger(index)}
    >
      <Ticks className={green ? "text-success" : "text-error"} />
      <div className="flex items-start justify-between gap-4">
        <p className="label-mono text-graphite">
          arm · <span className="text-ink">{arm.arm}</span>
        </p>
        {arm.fastest ? <InkStamp>Fastest green</InkStamp> : null}
      </div>
      <p className="label-mono mt-6 text-graphite">First verified green</p>
      {arm.firstGreenSec !== null ? (
        <p className="mt-2 font-mono text-5xl font-medium leading-none tracking-[-0.04em] text-ink tabular-nums">
          {fmtDuration(arm.firstGreenSec)}
        </p>
      ) : (
        <p className="mt-2 font-display text-5xl font-semibold uppercase leading-none tracking-tight text-error">
          No green
        </p>
      )}

      <div className="mt-8">
        <Lanes arm={arm} />
      </div>

      <div className="mt-6 flex items-baseline justify-between gap-4 border-t border-dashed border-wash-3 pt-4">
        <p className="text-sm text-graphite">{arm.note}</p>
        <p className="shrink-0 font-mono text-xs text-graphite">
          passes{" "}
          <span className={cn("text-base font-semibold tabular-nums", green ? "text-success" : "text-error")}>
            {passes}/{arm.lanes.length}
          </span>
        </p>
      </div>

      {arm.fastest ? <Telemetry /> : null}
    </article>
  );
}

export function CompareSection() {
  return (
    <Section
      id="compare"
      eyebrow="COMPARE · DIVERSE ARM VS UNGUIDED ARM"
      title="Does parallelism buy time, or only correlated failure?"
      lede="Same fixture, same factor. One arm assigns each branch a distinct strategy, the other leaves both unguided."
    >
      <div className="grid items-start gap-8 lg:grid-cols-2">
        {COMPARE.map((arm, i) => (
          <CompareCard key={arm.arm} arm={arm} index={i} />
        ))}
      </div>
    </Section>
  );
}
