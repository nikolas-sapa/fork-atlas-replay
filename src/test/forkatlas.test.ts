import { describe, expect, it } from "vitest";

import {
  BRANCHES,
  CONVERGENCE,
  MATRIX,
  RUN,
  branchTokens,
  mechanismCount,
  phaseAt,
  receiptTotals,
  verificationPercent,
} from "@/lib/forkatlas-data";
import { fmtCaptured, fmtDuration, fmtTokens, fmtUsd } from "@/lib/format";

describe("forkatlas frozen data", () => {
  it("formats the first verified green as 46m 24s", () => {
    expect(fmtDuration(RUN.firstGreenSec)).toBe("46m 24s");
    expect(fmtDuration(BRANCHES[1].offsets.verifyEnd)).toBe("46m 31s");
  });

  it("keeps the confirmed B1 values and applies every corrected B2 value", () => {
    const [b1, b2] = BRANCHES;
    expect(b1).toMatchObject({ files: 4, added: 158, removed: 82, winner: true });
    expect(b1.offsets).toEqual({
      forkReady: 19 * 60 + 24,
      promptStart: 19 * 60 + 34,
      promptEnd: 46 * 60 + 24,
      verifyStart: 33 * 60 + 41,
      verifyEnd: 46 * 60 + 24,
    });
    expect(b2).toMatchObject({ files: 3, added: 131, removed: 72, winner: false });
    expect(b2.offsets).toEqual({
      forkReady: 19 * 60 + 24,
      promptStart: 19 * 60 + 34,
      promptEnd: 46 * 60 + 31,
      verifyStart: 39 * 60 + 56,
      verifyEnd: 46 * 60 + 31,
    });
    expect(b1.verifyDetail).toBe("64 interleaved reads and 4 writes consistent; correctness table satisfied");
    expect(b2.verifyDetail).toBe(b1.verifyDetail);
  });

  it("renders every uncaptured cost, token-usage and identity field as an em dash", () => {
    for (const branch of BRANCHES) {
      expect([branch.vmSpendUsd, branch.costUsd, branch.tokensIn, branch.tokensOut, branchTokens(branch)]).toEqual([
        null,
        null,
        null,
        null,
        null,
      ]);
      expect(fmtUsd(branch.vmSpendUsd)).toBe("—");
      expect(fmtUsd(branch.costUsd)).toBe("—");
      expect(fmtTokens(branchTokens(branch))).toBe("—");
      expect(fmtCaptured(branch.machine)).toBe("—");
      expect(fmtCaptured(branch.sandbox)).toBe("—");
      expect(fmtCaptured(branch.conversation)).toBe("—");
      expect(fmtCaptured(branch.initialHash)).toBe("—");
      expect(branch.patch).toBeNull();
    }
  });

  it("uses the verified convergence bars and complete r1 mechanism chips", () => {
    expect(CONVERGENCE.bars).toEqual([
      { label: "MECHANISM", value: 0.5 },
      { label: "FILES", value: 0.75 },
      { label: "TOKENS", value: 0.75 },
      { label: "LINES", value: 0.35 },
    ]);
    expect(CONVERGENCE.chips).toEqual([
      { name: "version-guard", shared: true },
      { name: "atomic-persistence", shared: true },
      { name: "error-tolerant-json", shared: true },
      { name: "write-serialization", shared: false },
      { name: "global-serialization", shared: false },
      { name: "cache-write-through", shared: false },
    ]);
  });

  it("totals wall time but leaves uncaptured receipt metrics blank", () => {
    const totals = receiptTotals();
    expect(fmtDuration(totals.vmSec)).toBe("1h 32m 55s");
    expect(fmtUsd(totals.vmSpend)).toBe("—");
    expect(fmtTokens(totals.tokens)).toBe("—");
    expect(fmtUsd(totals.costPerGreen)).toBe("—");
  });

  it("sizes each verification slice against its own branch wall time", () => {
    const [b1, b2] = BRANCHES;
    const b1Share = verificationPercent(b1.offsets.verifyStart, b1.offsets.verifyEnd);
    const b2Share = verificationPercent(b2.offsets.verifyStart, b2.offsets.verifyEnd);
    if (b1Share === null || b2Share === null) throw new Error("Captured verification intervals must be measurable");
    expect(b1Share).toBeCloseTo(27.4066, 4);
    expect(b2Share).toBeCloseTo(14.1526, 4);
    expect(b2Share).toBeLessThan(b1Share);
    expect(verificationPercent(null, null)).toBeNull();
  });

  it("has version-guard in every branch and atomic-persistence in 3 of 7", () => {
    expect(MATRIX).toHaveLength(7);
    expect(mechanismCount("version-guard")).toBe(7);
    expect(mechanismCount("atomic-persistence")).toBe(3);
  });

  it("moves a branch from queued to verified along its offsets", () => {
    const b1 = BRANCHES[0];
    expect(phaseAt(b1, 0)).toBe("queued");
    expect(phaseAt(b1, 19 * 60 + 40)).toBe("working");
    expect(phaseAt(b1, 40 * 60)).toBe("verifying");
    expect(phaseAt(b1, RUN.firstGreenSec)).toBe("verified");
  });
});
