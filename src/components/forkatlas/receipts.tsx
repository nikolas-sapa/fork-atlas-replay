import { BRANCHES, branchTokens, receiptTotals } from "@/lib/forkatlas-data";
import { fmtDuration, fmtTokens, fmtUsd } from "@/lib/format";

import { Dither, Section, Ticks, VerdictStamp, stagger, useInView } from "./chrome";

export function ReceiptsSection() {
  const totals = receiptTotals();
  const { ref, inView } = useInView<HTMLDivElement>(0.2);
  const stats: readonly (readonly [string, string])[] = [
    ["Aggregate VM time", fmtDuration(totals.vmSec)],
    ["VM spend", fmtUsd(totals.vmSpend)],
    ["Total tokens", fmtTokens(totals.tokens)],
    ["Cost per green", totals.costPerGreen === null ? "n/a" : fmtUsd(totals.costPerGreen)],
  ];

  return (
    <Section
      id="receipts"
      eyebrow="RECEIPTS · UNGUIDED ARM · REP 1"
      title="Cost of green"
      lede="What the two parallel branches consumed to reach a verified pass."
    >
      <div ref={ref} data-in={inView}>
        <dl className="grid gap-px border border-ink bg-hairline sm:grid-cols-2 lg:grid-cols-4">
          {stats.map(([label, value], i) => (
            <div key={label} className="fa-reveal relative bg-paper p-5" data-in={inView} style={stagger(i)}>
              <span className="absolute inset-x-0 top-0 h-1.5 text-ocean">
                <Dither level={i === 3 ? 5 : ((i + 1) as 1 | 2 | 3)} className="dither-fine" />
              </span>
              <dt className="label-mono mt-2 text-graphite">{label}</dt>
              <dd className="mt-3 font-mono text-3xl font-medium tracking-[-0.03em] text-ink tabular-nums">{value}</dd>
            </div>
          ))}
        </dl>

        <div className="relative mt-10 border border-hairline bg-paper">
          <Ticks />
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] border-collapse font-mono text-xs">
              <thead>
                <tr className="border-b border-ink text-left">
                  {["Branch", "Verdict", "Finish", "VM", "Cost", "Tokens"].map((h, i) => (
                    <th key={h} scope="col" className={`label-mono px-4 py-3 font-medium text-graphite ${i > 1 ? "text-right" : ""}`}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {BRANCHES.map((b) => (
                  <tr key={b.id} className="border-b border-hairline last:border-b-0">
                    <th scope="row" className="px-4 py-3 text-left font-normal">
                      <span className="font-semibold text-ink">{b.id}</span>
                      <span className="text-graphite"> · {b.strategy}</span>
                    </th>
                    <td className="px-4 py-3">
                      <VerdictStamp verdict={b.verdict} />
                    </td>
                    <td className="px-4 py-3 text-right tabular-nums text-ink">{fmtDuration(b.offsets.verifyEnd)}</td>
                    <td className="px-4 py-3 text-right tabular-nums text-ink">{fmtUsd(b.vmSpendUsd)}</td>
                    <td className="px-4 py-3 text-right tabular-nums text-ink">{fmtUsd(b.costUsd)}</td>
                    <td className="px-4 py-3 text-right tabular-nums text-ink">{fmtTokens(branchTokens(b))}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </Section>
  );
}
