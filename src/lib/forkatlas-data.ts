// Frozen experiment data for the forkatlas instrument. Static constants only: no backend.
// Null means the run record did not capture the field; the UI renders it as an em dash.

export type Verdict = "pass" | "fail";
export type BranchId = "B1" | "B2";

export interface BranchOffsets {
  forkReady: number;
  promptStart: number;
  promptEnd: number;
  verifyStart: number;
  verifyEnd: number;
}

export interface Branch {
  id: BranchId;
  strategy: string;
  verdict: Verdict;
  winner: boolean;
  files: number;
  added: number;
  removed: number;
  hashMatched: boolean;
  /** seconds since run start */
  offsets: BranchOffsets;
  verifyDetail: string;
  machine: string | null;
  sandbox: string | null;
  conversation: string | null;
  initialHash: string | null;
  vmSpendUsd: number | null;
  costUsd: number | null;
  tokensIn: number | null;
  tokensOut: number | null;
  patch: string | null;
}

export const RUN = {
  id: "fk-devin-mxn10v7j",
  fixture: "cache-race",
  arm: "unguided",
  factor: 2,
  rep: 1,
  harness: "devin-subagent",
  started: "Dec 14, 08:44:33 UTC",
  /** wall clock to first verified green, seconds */
  firstGreenSec: 46 * 60 + 24,
  /** wall clock until the last branch finished, seconds */
  totalSec: 46 * 60 + 31,
} as const;

const m = (min: number, sec: number) => min * 60 + sec;


export const BRANCHES: readonly [Branch, Branch] = [
  {
    id: "B1",
    strategy: "unguided",
    verdict: "pass",
    winner: true,
    files: 4,
    added: 158,
    removed: 82,
    hashMatched: true,
    offsets: {
      forkReady: m(19, 24),
      promptStart: m(19, 34),
      promptEnd: m(46, 24),
      verifyStart: m(33, 41),
      verifyEnd: m(46, 24),
    },
    verifyDetail: "64 interleaved reads and 4 writes consistent; correctness table satisfied",
    machine: null,
    sandbox: null,
    conversation: null,
    initialHash: null,
    vmSpendUsd: null,
    costUsd: null,
    tokensIn: null,
    tokensOut: null,
    patch: null,
  },
  {
    id: "B2",
    strategy: "unguided",
    verdict: "pass",
    winner: false,
    files: 3,
    added: 131,
    removed: 72,
    hashMatched: true,
    offsets: {
      forkReady: m(19, 24),
      promptStart: m(19, 34),
      promptEnd: m(46, 31),
      verifyStart: m(39, 56),
      verifyEnd: m(46, 31),
    },
    verifyDetail: "64 interleaved reads and 4 writes consistent; correctness table satisfied",
    machine: null,
    sandbox: null,
    conversation: null,
    initialHash: null,
    vmSpendUsd: null,
    costUsd: null,
    tokensIn: null,
    tokensOut: null,
    patch: null,
  },
];

export const SOURCE_LEDGER: readonly (readonly [string, string])[] = [
  ["arm", "unguided"],
  ["factor", "2"],
  ["fixture", "cache-race"],
  ["rep", "1"],
  ["harness", "devin-subagent"],
];

export const SOUNDINGS = ["12.4", "9.7", "14.1", "8.2"] as const;

// ---- compare ----------------------------------------------------------------------------

export interface CompareLane {
  id: BranchId;
  verdict: Verdict;
  /** finish in seconds, null when the branch never reached a verified pass */
  finishSec: number | null;
  /** verification start in seconds, null when none was recorded */
  verifyStartSec: number | null;
}

export interface CompareArm {
  arm: string;
  firstGreenSec: number | null;
  lanes: readonly CompareLane[];
  note: string;
  fastest: boolean;
}

export const COMPARE: readonly [CompareArm, CompareArm] = [
  {
    arm: "diverse",
    firstGreenSec: null,
    lanes: [
      { id: "B1", verdict: "fail", finishSec: null, verifyStartSec: null },
      { id: "B2", verdict: "fail", finishSec: null, verifyStartSec: null },
    ],
    note: "No branch reached a verified pass.",
    fastest: false,
  },
  {
    arm: "unguided",
    firstGreenSec: RUN.firstGreenSec,
    lanes: BRANCHES.map((branch) => ({
      id: branch.id,
      verdict: branch.verdict,
      finishSec: branch.offsets.verifyEnd,
      verifyStartSec: branch.offsets.verifyStart,
    })),
    note: "Both branches reached a verified pass, seven seconds apart.",
    fastest: true,
  },
];

export const CONVERGENCE = {
  msj: 0.5,
  bars: [
    { label: "MECHANISM", value: 0.5 },
    { label: "FILES", value: 0.75 },
    { label: "TOKENS", value: 0.75 },
    { label: "LINES", value: 0.35 },
  ],
  chips: [
    { name: "version-guard", shared: true },
    { name: "atomic-persistence", shared: true },
    { name: "error-tolerant-json", shared: true },
    { name: "write-serialization", shared: false },
    { name: "global-serialization", shared: false },
    { name: "cache-write-through", shared: false },
  ],
} as const;

// ---- mechanism matrix --------------------------------------------------------------------

export const MECHANISMS = [
  "write-serialization",
  "version-guard",
  "atomic-persistence",
  "cache-invalidation",
  "cache-write-through",
  "error-tolerant-json",
] as const;

export type Mechanism = (typeof MECHANISMS)[number];

export interface MatrixRow {
  group: string;
  label: string;
  hits: readonly Mechanism[];
  verdict: Verdict;
}

export const MATRIX: readonly MatrixRow[] = [
  { group: "diverse", label: "minimal-patch", hits: ["version-guard"], verdict: "fail" },
  {
    group: "unguided",
    label: "r1 b1",
    hits: ["write-serialization", "version-guard", "atomic-persistence", "error-tolerant-json"],
    verdict: "pass",
  },
  {
    group: "unguided",
    label: "r1 b2",
    hits: ["version-guard", "atomic-persistence", "cache-write-through", "error-tolerant-json"],
    verdict: "pass",
  },
  {
    group: "unguided",
    label: "r2 b1",
    hits: ["version-guard", "cache-invalidation", "cache-write-through"],
    verdict: "pass",
  },
  {
    group: "unguided",
    label: "r2 b2",
    hits: ["version-guard", "atomic-persistence", "cache-invalidation", "cache-write-through"],
    verdict: "pass",
  },
  { group: "E1", label: "minimal-patch", hits: ["version-guard"], verdict: "pass" },
  { group: "E1", label: "unguided", hits: ["version-guard", "cache-invalidation"], verdict: "fail" },
];

// ---- derived -----------------------------------------------------------------------------

export function mechanismCount(mechanism: Mechanism): number {
  return MATRIX.filter((row) => row.hits.includes(mechanism)).length;
}

export function branchTokens(b: Branch): number | null {
  return b.tokensIn === null || b.tokensOut === null ? null : b.tokensIn + b.tokensOut;
}

function sumCaptured(values: readonly (number | null)[]): number | null {
  if (values.some((value) => value === null)) return null;
  return values.reduce<number>((sum, value) => sum + (value ?? 0), 0);
}

export function receiptTotals() {
  const greens = BRANCHES.filter((b) => b.verdict === "pass").length;
  const vmSec = BRANCHES.reduce((sum, b) => sum + b.offsets.verifyEnd, 0);
  const vmSpend = sumCaptured(BRANCHES.map((b) => b.vmSpendUsd));
  const tokens = sumCaptured(BRANCHES.map(branchTokens));
  const cost = sumCaptured(BRANCHES.map((b) => b.costUsd));
  const costPerGreen = cost === null || greens === 0 ? null : cost / greens;
  return { greens, vmSec, vmSpend, tokens, cost, costPerGreen };
}

/** Verification slice as a percentage of branch wall time, or null when uncaptured. */
export function verificationPercent(verifyStartSec: number | null, verifyEndSec: number | null): number | null {
  if (verifyStartSec === null || verifyEndSec === null) return null;
  return ((verifyEndSec - verifyStartSec) / verifyEndSec) * 100;
}

export type Phase = "queued" | "forked" | "working" | "verifying" | "verified";

export function phaseAt(b: Branch, t: number): Phase {
  const o = b.offsets;
  if (t < o.forkReady) return "queued";
  if (t < o.promptStart) return "forked";
  if (t < o.verifyStart) return "working";
  if (t < o.verifyEnd) return "verifying";
  return "verified";
}
