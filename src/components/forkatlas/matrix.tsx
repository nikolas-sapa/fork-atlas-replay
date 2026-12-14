import { MATRIX, MECHANISMS, mechanismCount } from "@/lib/forkatlas-data";
import { cn } from "@/lib/utils";

import { Dither, Eyebrow, Section, Ticks, VerdictStamp, stagger, useInView } from "./chrome";

const HIGHLIGHT = "atomic-persistence";

function Mech({ children }: { children: string }) {
  return <code className="border border-ink/25 bg-paper px-1 py-px font-mono text-[0.85em] text-ink">{children}</code>;
}

export function MatrixSection() {
  const { ref, inView } = useInView<HTMLDivElement>(0.15);
  return (
    <Section
      id="matrix"
      eyebrow="MECHANISM MATRIX · 7 BRANCHES · 6 MECHANISMS"
      title="What each branch actually built"
      lede="Every patch, reduced to the mechanisms it implements, set against its hidden verdict."
    >
      <div ref={ref} data-in={inView} className="fa-reveal relative border border-ink bg-paper">
        <Ticks />
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] border-collapse font-mono text-xs">
            <thead>
              <tr className="border-b border-ink">
                <th scope="col" className="px-4 pb-3 text-left align-bottom font-medium">
                  <span className="label-mono text-graphite">Arm · branch</span>
                </th>
                {MECHANISMS.map((mech) => (
                  <th
                    key={mech}
                    scope="col"
                    className={cn("w-16 border-l border-hairline px-0 pb-3 pt-4 align-bottom font-medium", mech === HIGHLIGHT && "bg-cream")}
                  >
                    <span className="mx-auto block rotate-180 whitespace-nowrap text-[10px] uppercase tracking-[0.12em] text-ink [writing-mode:vertical-rl]">
                      {mech}
                    </span>
                  </th>
                ))}
                <th scope="col" className="w-32 border-l border-ink px-0 pb-3 pt-4 align-bottom font-medium">
                  <span className="mx-auto block rotate-180 whitespace-nowrap text-[10px] uppercase tracking-[0.12em] text-ocean [writing-mode:vertical-rl]">
                    hidden verdict
                  </span>
                </th>
              </tr>
            </thead>
            <tbody>
              {MATRIX.map((row, r) => {
                const newGroup = r > 0 && MATRIX[r - 1]?.group !== row.group;
                return (
                  <tr key={`${row.group}-${row.label}`} className={cn("border-b border-hairline", newGroup && "border-t border-t-ink/50")}>
                    <th scope="row" className="whitespace-nowrap px-4 py-0 text-left font-normal">
                      <span className="font-semibold text-ink">{row.group}</span>
                      <span className="text-graphite"> · {row.label}</span>
                    </th>
                    {MECHANISMS.map((mech) => {
                      const hit = row.hits.includes(mech);
                      return (
                        <td key={mech} className={cn("h-11 border-l border-hairline p-1", mech === HIGHLIGHT && "bg-cream")}>
                          {hit ? (
                            <span className="relative block h-full w-full border border-ocean text-ocean">
                              <Dither level={4} />
                              <span className="sr-only">present</span>
                            </span>
                          ) : (
                            <span className="flex h-full items-center justify-center text-wash-3">
                              <span aria-hidden="true">·</span>
                              <span className="sr-only">absent</span>
                            </span>
                          )}
                        </td>
                      );
                    })}
                    <td className="border-l border-ink px-3 text-center">
                      {inView ? <VerdictStamp verdict={row.verdict} animate style={stagger(r + 2)} /> : null}
                    </td>
                  </tr>
                );
              })}
            </tbody>
            <tfoot>
              <tr>
                <th scope="row" className="px-4 py-3 text-left font-medium">
                  <span className="label-mono text-graphite">Present in</span>
                </th>
                {MECHANISMS.map((mech) => (
                  <td
                    key={mech}
                    className={cn("border-l border-hairline py-3 text-center tabular-nums text-ink", mech === HIGHLIGHT && "bg-cream font-semibold")}
                  >
                    {mechanismCount(mech)}/{MATRIX.length}
                  </td>
                ))}
                <td className="border-l border-ink py-3 text-center tabular-nums text-ink">
                  {MATRIX.filter((row) => row.verdict === "pass").length}/{MATRIX.length} pass
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>

      <div className="relative mt-10 border border-ink/70 bg-cream p-6 md:p-8">
        <Ticks className="text-ink" />
        <Eyebrow>READING</Eyebrow>
        <p className="mt-5 max-w-3xl text-[17px] leading-[1.7] text-ink">
          <Mech>version-guard</Mech> — the mechanism the shared diagnosis prescribes verbatim — is present in every
          branch. <Mech>atomic-persistence</Mech> — the undiagnosed failure mode — is present in{" "}
          {mechanismCount("atomic-persistence")}/{MATRIX.length}, and those three are the only branches whose
          hidden-verification passes are mechanistically explained. Instructions did not determine who found it.
        </p>
        <p className="mt-5 max-w-3xl font-display text-2xl font-medium leading-snug tracking-tight text-ink md:text-3xl">
          The search space is bounded by the diagnosis, not the strategy text.
        </p>
      </div>
    </Section>
  );
}
