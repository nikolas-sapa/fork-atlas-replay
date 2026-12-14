import { describe, expect, it } from "vitest";

import { BRANCHES, MATRIX, RUN, mechanismCount, phaseAt } from "@/lib/forkatlas-data";
import { fmtDuration } from "@/lib/format";

describe("forkatlas frozen data", () => {
  it("formats the first verified green as 46m 24s", () => {
    expect(fmtDuration(RUN.firstGreenSec)).toBe("46m 24s");
    expect(fmtDuration(BRANCHES[1].offsets.verifyEnd)).toBe("46m 31s");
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
