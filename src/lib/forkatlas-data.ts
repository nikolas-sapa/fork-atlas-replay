// Frozen experiment data for the forkatlas instrument. Static constants only: no backend.
// Fields marked PLACEHOLDER were not supplied with the run record and stand in until the
// real values are provided.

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
  evidence: string;
  detail: string;
  machine: string;
  sandbox: string;
  conversation: string;
  initialHash: string;
  vmSpendUsd: number;
  costUsd: number;
  tokensIn: number;
  tokensOut: number;
  patch: string;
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

// PLACEHOLDER: illustrative patch excerpts.
const PATCH_B1 = `--- a/src/cache/store.ts
+++ b/src/cache/store.ts
@@ -41,12 +41,31 @@ export class CacheStore {
-  async write(key: string, value: Entry) {
-    const current = await this.read(key);
-    await fs.writeFile(this.path(key), JSON.stringify(value));
-    this.mem.set(key, value);
+  async write(key: string, value: Entry, expected?: number) {
+    return this.queue.run(key, async () => {
+      const current = await this.read(key);
+      if (expected !== undefined && current?.version !== expected) {
+        throw new VersionConflict(key, expected, current?.version);
+      }
+      const next = { ...value, version: (current?.version ?? 0) + 1 };
+      const tmp = this.path(key) + ".tmp-" + process.pid;
+      await fs.writeFile(tmp, JSON.stringify(next));
+      await fs.rename(tmp, this.path(key));
+      this.mem.set(key, next);
+      return next;
+    });
   }
@@ -88,7 +107,11 @@ export class CacheStore {
-    return JSON.parse(raw);
+    try {
+      return JSON.parse(raw);
+    } catch {
+      return undefined;
+    }`;

const PATCH_B2 = `--- a/src/cache/store.ts
+++ b/src/cache/store.ts
@@ -41,12 +41,27 @@ export class CacheStore {
-  async write(key: string, value: Entry) {
-    await fs.writeFile(this.path(key), JSON.stringify(value));
-    this.mem.delete(key);
+  async write(key: string, value: Entry, expected?: number) {
+    const current = await this.read(key);
+    if (expected !== undefined && current?.version !== expected) {
+      throw new VersionConflict(key, expected, current?.version);
+    }
+    const next = { ...value, version: (current?.version ?? 0) + 1 };
+    const tmp = this.path(key) + ".tmp-" + randomUUID();
+    await fs.writeFile(tmp, JSON.stringify(next));
+    await fs.rename(tmp, this.path(key));
+    this.mem.set(key, next);
+    return next;
   }
@@ -88,7 +103,11 @@ export class CacheStore {
-    return JSON.parse(raw);
+    try {
+      return JSON.parse(raw);
+    } catch {
+      return undefined;
+    }`;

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
    // PLACEHOLDER: evidence wording, identity and cost figures below.
    evidence: "hidden suite green · concurrent-writer check clean · initial hash matched",
    detail:
      "Hidden verification passed. The branch started from the primed source (initial tree hash matched) and the concurrent-writer check that failed before the fork ran clean against the patched tree.",
    machine: "vm-e2-standard-4-b1",
    sandbox: "sbx-7c41e0a9",
    conversation: "conv-b1-9f2d",
    initialHash: "3fa9c1d",
    vmSpendUsd: 0.58,
    costUsd: 5.14,
    tokensIn: 1_740_000,
    tokensOut: 182_000,
    patch: PATCH_B1,
  },
  {
    id: "B2",
    strategy: "unguided",
    verdict: "pass",
    winner: false,
    // PLACEHOLDER: B2 file stats, offsets other than finish, identity and cost figures.
    files: 5,
    added: 171,
    removed: 64,
    hashMatched: true,
    offsets: {
      forkReady: m(19, 24),
      promptStart: m(19, 36),
      promptEnd: m(46, 31),
      verifyStart: m(34, 2),
      verifyEnd: m(46, 31),
    },
    evidence: "hidden suite green · concurrent-writer check clean · initial hash matched",
    detail:
      "Hidden verification passed. The branch started from the primed source (initial tree hash matched) and the concurrent-writer check that failed before the fork ran clean against the patched tree.",
    machine: "vm-e2-standard-4-b2",
    sandbox: "sbx-2d90b6f3",
    conversation: "conv-b2-41ac",
    initialHash: "3fa9c1d",
    vmSpendUsd: 0.58,
    costUsd: 5.61,
    tokensIn: 1_880_000,
    tokensOut: 194_000,
    patch: PATCH_B2,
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
      { id: "B1", verdict: "fail", finishSec: null },
      { id: "B2", verdict: "fail", finishSec: null },
    ],
    note: "No branch reached a verified pass.",
    fastest: false,
  },
  {
    arm: "unguided",
    firstGreenSec: RUN.firstGreenSec,
    lanes: [
      { id: "B1", verdict: "pass", finishSec: m(46, 24) },
      { id: "B2", verdict: "pass", finishSec: m(46, 31) },
    ],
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

export function branchTokens(b: Branch): number {
  return b.tokensIn + b.tokensOut;
}

export function receiptTotals() {
  const greens = BRANCHES.filter((b) => b.verdict === "pass").length;
  const vmSec = BRANCHES.reduce((sum, b) => sum + b.offsets.verifyEnd, 0);
  const vmSpend = BRANCHES.reduce((sum, b) => sum + b.vmSpendUsd, 0);
  const tokens = BRANCHES.reduce((sum, b) => sum + branchTokens(b), 0);
  const cost = BRANCHES.reduce((sum, b) => sum + b.costUsd, 0);
  return { greens, vmSec, vmSpend, tokens, cost, costPerGreen: greens > 0 ? cost / greens : null };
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
