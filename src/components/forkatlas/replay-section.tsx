import { Crown, Pause, Play, RotateCcw } from "lucide-react";
import type { CSSProperties } from "react";

import {
  BRANCHES,
  RUN,
  SOUNDINGS,
  SOURCE_LEDGER,
  branchTokens,
  phaseAt,
  type Branch,
  type BranchId,
  type Phase,
} from "@/lib/forkatlas-data";
import { fmtDuration, fmtTokens, fmtUsd } from "@/lib/format";
import { cn } from "@/lib/utils";

import { Dither, Eyebrow, LedgerRow, Section, Sounding, Ticks, VerdictStamp, stagger } from "./chrome";
import { SPEEDS, useReplay, type Speed } from "./use-replay";

const PHASE_LABEL: Record<Exclude<Phase, "verified">, string> = {
  queued: "queued",
  forked: "forked",
  working: "agent working",
  verifying: "verifying",
};

const pct = (sec: number) => `${(sec / RUN.totalSec) * 100}%`;

function SourceCard() {
  return (
    <div className="fa-rise relative self-center border border-ink/80 bg-cream p-5" style={stagger(0)}>
      <Ticks className="text-ink" />
      <p className="label-mono text-graphite">Primed source</p>
      <p className="mt-2 font-display text-3xl font-medium tracking-tight text-ink">cache-race</p>
      <p className="mt-3 flex items-start gap-2 font-mono text-xs leading-relaxed text-ink">
        <span aria-hidden="true" className="relative mt-[3px] block h-2.5 w-2.5 shrink-0 border border-error text-error">
          <Dither level={3} className="dither-fine" />
        </span>
        failing check reproduced before fork
      </p>
      <dl className="mt-5 space-y-2 border-t border-ink/20 pt-4">
        {SOURCE_LEDGER.map(([label, value]) => (
          <LedgerRow key={label} label={label} value={value} />
        ))}
      </dl>
    </div>
  );
}

const SOUNDING_POS: readonly CSSProperties[] = [
  { left: "22%", top: "13%" },
  { left: "58%", top: "41%" },
  { left: "18%", top: "66%" },
  { left: "62%", top: "88%" },
];

function ForkLane({ forked }: { forked: boolean }) {
  return (
    <div className="relative hidden lg:block" aria-hidden="true">
      <span className="absolute inset-y-4 left-1/2 border-l border-dashed border-wash-3" />
      <span className="absolute left-1/2 top-1 -translate-x-1/2 bg-paper px-1 font-mono text-[9px] uppercase tracking-[0.2em] text-graphite">
        fork
      </span>
      {SOUNDINGS.map((value, i) => (
        <Sounding key={value} value={value} style={SOUNDING_POS[i]} />
      ))}
      {forked ? (
        <div className="fa-draw absolute inset-0" style={stagger(3)}>
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full overflow-visible">
            {[24, 76].map((y) => (
              <path
                key={y}
                d={`M0 50 C 52 50, 48 ${y}, 100 ${y}`}
                className="fill-none stroke-ocean"
                strokeWidth="1.5"
                vectorEffect="non-scaling-stroke"
              />
            ))}
          </svg>
          <span className="absolute left-0 top-1/2 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rotate-45 bg-ocean" />
          <span className="absolute right-0 top-[24%] h-2 w-2 -translate-y-1/2 translate-x-1/2 rotate-45 border border-ocean bg-paper" />
          <span className="absolute right-0 top-[76%] h-2 w-2 -translate-y-1/2 translate-x-1/2 rotate-45 border border-ocean bg-paper" />
        </div>
      ) : null}
    </div>
  );
}

function TimelineStrip({ branch, t }: { branch: Branch; t: number }) {
  const o = branch.offsets;
  const hidden = 100 - (Math.min(t, RUN.totalSec) / RUN.totalSec) * 100;
  return (
    <div>
      <div className="relative h-5 border border-hairline bg-wash-1">
        <div className="absolute inset-0" style={{ clipPath: `inset(0 ${hidden}% 0 0)` }}>
          <span className="absolute inset-y-0 left-0 text-graphite" style={{ width: pct(o.forkReady) }}>
            <Dither level={1} />
          </span>
          <span
            className="absolute inset-y-0 bg-ocean"
            style={{ left: pct(o.promptStart), width: pct(o.verifyStart - o.promptStart) }}
          />
          <span
            className="absolute inset-y-0 bg-success-tint text-success"
            style={{ left: pct(o.verifyStart), width: pct(o.verifyEnd - o.verifyStart) }}
          >
            <Dither level={4} />
          </span>
        </div>
        <span className="absolute inset-y-[-3px] border-l border-ink" style={{ left: pct(o.forkReady) }} />
      </div>
      <div className="mt-1.5 flex justify-between font-mono text-[10px] uppercase tracking-[0.1em] text-graphite">
        <span>prime</span>
        <span className="text-ocean">agent work {fmtDuration(o.verifyStart - o.promptStart)}</span>
        <span className="text-success">verify {fmtDuration(o.verifyEnd - o.verifyStart)}</span>
      </div>
    </div>
  );
}

function BranchCard({
  branch,
  t,
  index,
  onOpen,
}: {
  branch: Branch;
  t: number;
  index: number;
  onOpen: (id: BranchId) => void;
}) {
  const phase = phaseAt(branch, t);
  const verified = phase === "verified";
  return (
    <article
      data-phase={phase}
      className={cn(
        "fa-rise group relative border bg-paper p-5 transition-[opacity,border-color] duration-300 hover:border-ocean",
        branch.winner && verified ? "border-success" : "border-hairline",
        phase === "queued" && "opacity-50",
      )}
      style={stagger(index + 1)}
    >
      <Ticks className={branch.winner ? "text-success" : "text-graphite"} />

      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <span className="shrink-0 bg-ocean px-2 py-1 font-mono text-xs font-semibold tracking-[0.08em] text-paper">
            {branch.id}
          </span>
          <h3 className="truncate font-display text-xl font-medium tracking-tight text-ink">{branch.strategy}</h3>
          {branch.winner ? (
            <span className="flex shrink-0 items-center gap-1 font-mono text-[10px] uppercase tracking-[0.14em] text-success">
              <Crown aria-hidden="true" className="h-3.5 w-3.5" strokeWidth={1.75} />
              <span className="sr-only sm:not-sr-only">first green</span>
            </span>
          ) : null}
        </div>
        {verified ? (
          <VerdictStamp verdict={branch.verdict} animate />
        ) : (
          <span className="relative border border-dashed border-graphite px-2 py-1 font-mono text-[11px] uppercase tracking-[0.14em] text-graphite">
            {PHASE_LABEL[phase]}
          </span>
        )}
      </div>

      <p className="mt-3 font-mono text-xs text-graphite">
        {branch.files} files · <span className="text-success">+{branch.added}</span> /{" "}
        <span className="text-error">-{branch.removed}</span> · {branch.hashMatched ? "hash matched" : "hash mismatch"}
      </p>

      <div className="mt-4">
        <TimelineStrip branch={branch} t={t} />
      </div>

      <dl className="mt-4 grid gap-x-8 gap-y-2 sm:grid-cols-2">
        <LedgerRow label="finish" value={fmtDuration(branch.offsets.verifyEnd)} />
        <LedgerRow label="tokens" value={fmtTokens(branchTokens(branch))} />
        <LedgerRow label="vm spend" value={fmtUsd(branch.vmSpendUsd)} />
        <LedgerRow label="cost" value={fmtUsd(branch.costUsd)} />
      </dl>

      <p
        className={cn(
          "mt-4 border-l-2 pl-3 font-mono text-[11px] leading-relaxed transition-colors duration-300",
          verified ? "border-success text-ink" : "border-hairline text-graphite",
        )}
      >
        <span className="uppercase tracking-[0.12em] text-graphite">verification · </span>
        {verified ? `"${branch.verifyDetail}"` : "pending hidden tests"}
      </p>

      <button
        type="button"
        onClick={() => onOpen(branch.id)}
        className="mt-4 font-mono text-[11px] uppercase tracking-[0.14em] text-ocean after:absolute after:inset-0 after:content-['']"
      >
        Open receipt {branch.id} <span aria-hidden="true">→</span>
      </button>
    </article>
  );
}

function Transport({
  t,
  total,
  playing,
  atEnd,
  speed,
  onToggle,
  onSpeed,
}: {
  t: number;
  total: number;
  playing: boolean;
  atEnd: boolean;
  speed: Speed;
  onToggle: () => void;
  onSpeed: (s: Speed) => void;
}) {
  const progress = (t / total) * 100;
  const events = [
    { at: 0, label: "prime" },
    { at: BRANCHES[0].offsets.forkReady, label: "fork" },
    { at: BRANCHES[0].offsets.verifyStart, label: "B1 verify" },
    { at: BRANCHES[1].offsets.verifyStart, label: "B2 verify" },
    { at: BRANCHES[0].offsets.verifyEnd, label: "B1 green" },
    { at: BRANCHES[1].offsets.verifyEnd, label: "B2 green" },
  ];
  const Icon = playing ? Pause : atEnd ? RotateCcw : Play;
  const label = playing ? "Pause" : atEnd ? "Replay" : "Resume";

  return (
    <div id="replay" className="relative mt-10 scroll-mt-8 border border-ink bg-paper">
      <Ticks />
      <div className="flex flex-wrap items-center gap-x-5 gap-y-3 border-b border-hairline px-4 py-3">
        <button
          type="button"
          onClick={onToggle}
          className="flex items-center gap-2 border border-ocean bg-ocean px-3 py-1.5 font-mono text-xs font-medium uppercase tracking-[0.14em] text-paper transition-colors hover:bg-paper hover:text-ocean"
        >
          <Icon aria-hidden="true" className="h-3.5 w-3.5" strokeWidth={2} />
          {label}
        </button>
        <label className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.12em] text-graphite">
          Speed
          <select
            value={speed}
            onChange={(e) => {
              const next = SPEEDS.find((s) => s === Number(e.target.value));
              if (next) onSpeed(next);
            }}
            className="border border-hairline bg-paper px-2 py-1 font-mono text-xs text-ink"
          >
            {SPEEDS.map((s) => (
              <option key={s} value={s}>
                {s}×
              </option>
            ))}
          </select>
        </label>
        <p className="min-w-0 font-mono text-[11px] text-graphite">
          {fmtDuration(total)} compressed {speed}× · real relative timestamps
        </p>
        <p className="ml-auto font-mono text-xs tabular-nums text-ink" data-testid="replay-clock">
          <span className="text-graphite">T+</span> {fmtDuration(Math.floor(t))}
        </p>
      </div>

      <div className="px-4 pb-8 pt-5">
        <div
          role="progressbar"
          aria-label="Replay position"
          aria-valuemin={0}
          aria-valuemax={total}
          aria-valuenow={Math.round(t)}
          aria-valuetext={fmtDuration(Math.floor(t))}
          className="relative h-7 border border-ink bg-wash-1"
        >
          <span className="absolute inset-y-0 left-0 text-ocean" style={{ width: `${progress}%` }}>
            <Dither level={3} />
          </span>
          {events.map((e) => (
            <span key={e.label} className="absolute inset-y-0" style={{ left: pct(e.at) }}>
              <span className="absolute inset-y-0 border-l border-ink/70" />
            </span>
          ))}
          <span className="absolute -inset-y-2 z-10 w-0" style={{ left: `${progress}%` }}>
            <span className="absolute inset-y-0 left-[-0.75px] w-[1.5px] bg-ocean" />
            <span className="absolute left-[-4px] top-[-4px] h-2 w-2 rotate-45 bg-ocean" />
            <span className="absolute bottom-[-4px] left-[-4px] h-2 w-2 rotate-45 bg-ocean" />
          </span>
        </div>
        <div className="relative mt-3 h-4 font-mono text-[10px] uppercase tracking-[0.1em] text-graphite">
          <span className="absolute left-0">prime</span>
          <span className="absolute -translate-x-1/2" style={{ left: pct(BRANCHES[0].offsets.forkReady) }}>
            fork
          </span>
          <span className="absolute -translate-x-1/2" style={{ left: pct(BRANCHES[0].offsets.verifyStart) }}>
            verify
          </span>
          <span className="absolute right-0 text-success">green</span>
        </div>
      </div>
    </div>
  );
}

export function ReplaySection({ onOpen }: { onOpen: (id: BranchId) => void }) {
  const replay = useReplay();
  const forked = replay.t >= BRANCHES[0].offsets.forkReady;

  return (
    <Section
      id="tree"
      eyebrow="FORK TREE · ONE SOURCE · TWO BRANCHES"
      title="Parallel branches"
      lede="One primed source with a reproduced failure, forked into two isolated machines. Open a branch to read its receipt."
    >
      <div className="grid items-stretch gap-6 lg:grid-cols-[minmax(0,300px)_140px_minmax(0,1fr)] lg:gap-0">
        <SourceCard />
        <ForkLane forked={forked} />
        <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-graphite lg:hidden" aria-hidden="true">
          ├─ fork × 2
        </p>
        <div className="grid gap-6 lg:grid-rows-2">
          {BRANCHES.map((branch, i) => (
            <BranchCard key={branch.id} branch={branch} t={replay.t} index={i} onOpen={onOpen} />
          ))}
        </div>
      </div>

      <div className="mt-14">
        <Eyebrow>REPLAY TRANSPORT</Eyebrow>
      </div>
      <Transport
        t={replay.t}
        total={replay.total}
        playing={replay.playing}
        atEnd={replay.atEnd}
        speed={replay.speed}
        onToggle={replay.toggle}
        onSpeed={replay.setSpeed}
      />
    </Section>
  );
}
