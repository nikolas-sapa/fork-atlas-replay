import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useState } from "react";

import { BranchDrawer } from "@/components/forkatlas/branch-drawer";
import { CompassRose, InkDefs, Sounding } from "@/components/forkatlas/chrome";
import { CompareSection } from "@/components/forkatlas/compare";
import { Hero } from "@/components/forkatlas/hero";
import { MatrixSection } from "@/components/forkatlas/matrix";
import { ReceiptsSection } from "@/components/forkatlas/receipts";
import { ReplaySection } from "@/components/forkatlas/replay-section";
import { BRANCHES, RUN, SOUNDINGS, type BranchId } from "@/lib/forkatlas-data";

const TITLE = "forkatlas — cache-race / N=2 counterfactual replay";
const DESCRIPTION =
  "A counterfactual-replay instrument: do parallel coding-agent branches converge semantically and fail together? Frozen run data for the cache-race fixture.";

// The home route ships no og:image, so serve-time hosting can inject the project's social preview.
export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const NAV: readonly (readonly [string, string])[] = [
  ["#tree", "Tree"],
  ["#replay", "Replay"],
  ["#compare", "Compare"],
  ["#matrix", "Matrix"],
  ["#receipts", "Receipts"],
];

const MARGINALIA: readonly { value: string; top: string; side: "left" | "right" }[] = [
  { value: SOUNDINGS[0], top: "6%", side: "left" },
  { value: SOUNDINGS[1], top: "14%", side: "right" },
  { value: SOUNDINGS[2], top: "27%", side: "left" },
  { value: SOUNDINGS[3], top: "39%", side: "right" },
  { value: SOUNDINGS[0], top: "52%", side: "left" },
  { value: SOUNDINGS[1], top: "64%", side: "right" },
  { value: SOUNDINGS[2], top: "77%", side: "left" },
  { value: SOUNDINGS[3], top: "90%", side: "right" },
];

function Index() {
  const [openId, setOpenId] = useState<BranchId | null>(null);
  const open = useCallback((id: BranchId) => setOpenId(id), []);
  const close = useCallback(() => setOpenId(null), []);
  const openBranch = BRANCHES.find((b) => b.id === openId) ?? null;

  return (
    <div className="relative min-h-screen overflow-x-clip">
      <InkDefs />
      <CompassRose />
      <div className="hidden xl:block">
        {MARGINALIA.map((m) => (
          <Sounding key={m.top} value={m.value} className={m.side === "left" ? "left-4" : "right-4"} style={{ top: m.top }} />
        ))}
      </div>

      <header className="mx-auto flex w-full max-w-[1180px] flex-wrap items-baseline gap-x-8 gap-y-2 px-5 pr-24 pt-6 md:px-10 md:pr-28">
        <p className="font-display text-xl font-semibold tracking-tight text-ink">forkatlas</p>
        <p className="label-mono hidden text-graphite sm:block">counterfactual replay instrument</p>
        <nav aria-label="Sections" className="flex flex-wrap gap-x-5 gap-y-1 md:ml-auto">
          {NAV.map(([href, label]) => (
            <a key={href} href={href} className="label-mono text-graphite transition-colors hover:text-ocean">
              {label}
            </a>
          ))}
        </nav>
      </header>

      <main>
        <Hero />
        <ReplaySection onOpen={open} />
        <CompareSection />
        <MatrixSection />
        <ReceiptsSection />
      </main>

      <footer className="border-t border-ink">
        <div className="mx-auto flex w-full max-w-[1180px] flex-wrap justify-between gap-3 px-5 py-6 font-mono text-[11px] uppercase tracking-[0.12em] text-graphite md:px-10">
          <span>forkatlas · frozen artifact</span>
          <span>run {RUN.id} · {RUN.started}</span>
        </div>
      </footer>

      <BranchDrawer branch={openBranch} onClose={close} />
    </div>
  );
}
