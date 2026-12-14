import * as Dialog from "@radix-ui/react-dialog";
import { X } from "lucide-react";

import { branchTokens, type Branch } from "@/lib/forkatlas-data";
import { fmtCaptured, fmtDuration, fmtTokens, fmtUsd } from "@/lib/format";

import { Dither, Eyebrow, VerdictStamp } from "./chrome";

function Cells({ items }: { items: readonly (readonly [string, string])[] }) {
  return (
    <dl className="grid grid-cols-2 gap-px border border-ink/25 bg-ink/25">
      {items.map(([label, value]) => (
        <div key={label} className="min-w-0 bg-cream px-3 py-2.5">
          <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-graphite">{label}</dt>
          <dd className="mt-1 truncate font-mono text-xs text-ink tabular-nums" title={value}>
            {value}
          </dd>
        </div>
      ))}
    </dl>
  );
}

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-7">
      <h3 className="label-mono mb-3 text-graphite">{title}</h3>
      {children}
    </section>
  );
}

function Receipt({ branch }: { branch: Branch }) {
  const o = branch.offsets;
  const offsets: readonly (readonly [string, number])[] = [
    ["forkReady", o.forkReady],
    ["promptStart", o.promptStart],
    ["promptEnd", o.promptEnd],
    ["verifyStart", o.verifyStart],
    ["verifyEnd", o.verifyEnd],
  ];
  const changed = branch.added + branch.removed;
  return (
    <>
      <Eyebrow>BRANCH RECEIPT</Eyebrow>
      <div className="mt-4 flex items-center justify-between gap-4">
        <Dialog.Title className="font-display text-4xl font-medium tracking-tight text-ink">
          {branch.id} · {branch.strategy}
        </Dialog.Title>
        <VerdictStamp verdict={branch.verdict} animate />
      </div>
      <Dialog.Description className="mt-4 text-sm leading-relaxed text-ink">{branch.verifyDetail}</Dialog.Description>

      <Block title="Identity">
        <Cells
          items={[
            ["strategy", branch.strategy],
            ["machine", fmtCaptured(branch.machine)],
            ["sandbox", fmtCaptured(branch.sandbox)],
            ["conversation", fmtCaptured(branch.conversation)],
            ["branch wall time", fmtDuration(o.verifyEnd)],
            ["initial hash", fmtCaptured(branch.initialHash)],
          ]}
        />
      </Block>

      <Block title="Cost and tokens">
        <Cells
          items={[
            ["vm spend", fmtUsd(branch.vmSpendUsd)],
            ["total cost", fmtUsd(branch.costUsd)],
            ["tokens in", fmtTokens(branch.tokensIn)],
            ["tokens out", fmtTokens(branch.tokensOut)],
            ["tokens total", fmtTokens(branchTokens(branch))],
            ["agent work", fmtDuration(o.promptEnd - o.promptStart)],
          ]}
        />
      </Block>

      <Block title="Timeline offsets">
        <pre className="overflow-x-auto bg-ink p-4 font-mono text-xs leading-6 text-paper">
          {offsets.map(([name, sec]) => (
            <div key={name}>
              <span className="text-wash-3">$</span> {name.padEnd(12, " ")} <span className="tabular-nums">{fmtDuration(sec)}</span>
            </div>
          ))}
        </pre>
      </Block>

      <Block title="Patch statistics">
        <p className="font-mono text-xs text-ink">
          {branch.files} files · <span className="text-success">+{branch.added}</span> /{" "}
          <span className="text-error">-{branch.removed}</span> · {branch.hashMatched ? "hash matched" : "hash mismatch"}
        </p>
        <div className="mt-3 flex h-3 border border-ink/40 bg-paper">
          <span className="relative text-success" style={{ width: `${(branch.added / changed) * 100}%` }}>
            <Dither level={4} className="dither-fine" />
          </span>
          <span className="relative flex-1 border-l border-ink/40 text-error">
            <Dither level={3} className="dither-fine" />
          </span>
        </div>
      </Block>

      <details className="group mt-7 border border-ink/25">
        <summary className="label-mono flex cursor-pointer list-none items-center justify-between px-3 py-2.5 text-ink [&::-webkit-details-marker]:hidden">
          Patch text
          <span aria-hidden="true" className="text-ocean group-open:hidden">
            [+] expand
          </span>
          <span aria-hidden="true" className="hidden text-ocean group-open:inline">
            [-] collapse
          </span>
        </summary>
        {branch.patch === null ? (
          <p className="border-t border-ink/25 bg-paper p-3 font-mono text-xs text-graphite">—</p>
        ) : (
          <pre className="overflow-x-auto border-t border-ink/25 bg-paper p-3 font-mono text-[11px] leading-5 text-ink">
            {branch.patch.split("\n").map((line, i) => (
              <div
                key={i}
                className={
                  line.startsWith("+") && !line.startsWith("+++")
                    ? "bg-success-tint text-success"
                    : line.startsWith("-") && !line.startsWith("---")
                      ? "bg-error-tint text-error"
                      : line.startsWith("@@")
                        ? "text-ocean"
                        : "text-graphite"
                }
              >
                {line || " "}
              </div>
            ))}
          </pre>
        )}
      </details>
    </>
  );
}

export function BranchDrawer({ branch, onClose }: { branch: Branch | null; onClose: () => void }) {
  return (
    <Dialog.Root open={branch !== null} onOpenChange={(open) => (open ? undefined : onClose())}>
      <Dialog.Portal>
        <Dialog.Overlay className="fa-scrim fixed inset-0 z-50 bg-ink/35" />
        <Dialog.Content className="fa-drawer fixed inset-y-0 right-0 z-50 w-full max-w-[520px] overflow-y-auto border-l border-ink bg-cream shadow-[-24px_0_48px_-24px_color-mix(in_oklab,var(--ink)_35%,transparent)] outline-hidden">
          <div className="relative h-2.5 text-ink">
            <Dither level={3} />
          </div>
          <div className="px-6 pb-10 pt-6 md:px-8">
            <Dialog.Close
              aria-label="Close receipt"
              className="absolute right-4 top-6 border border-ink/40 p-1.5 text-ink transition-colors hover:bg-ink hover:text-cream"
            >
              <X aria-hidden="true" className="h-4 w-4" strokeWidth={1.75} />
            </Dialog.Close>
            <div className="pr-10">{branch ? <Receipt branch={branch} /> : null}</div>
            <p className="mt-10 border-t border-dashed border-ink/40 pt-4 text-center font-mono text-[10px] uppercase tracking-[0.2em] text-graphite">
              ┈┈ end of receipt ┈┈
            </p>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
