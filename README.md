# forkatlas — counterfactual replay instrument

**Does parallelism buy time, or only correlated failure?**

Fork a broken machine into two identical universes. Give both the same diagnosis.
Let fresh coding agents race to green. Then measure — not whether they succeeded,
but *whether they built the same thing, and whether they failed the same way*.

**[▶ Open the live instrument](https://nikolas-sapa.github.io/fork-atlas-replay/)**

[![deploy](https://github.com/nikolas-sapa/fork-atlas-replay/actions/workflows/pages.yml/badge.svg)](https://github.com/nikolas-sapa/fork-atlas-replay/actions/workflows/pages.yml)

![the instrument — fork tree of parallel branches](docs/img/ig-forktree.png)

---

## The result, in one image

Every patch a branch produced, reduced to the mechanisms it implements, set against
its hidden-verification verdict:

![mechanism matrix — 7 branches × 6 mechanisms](docs/img/ig-matrix.png)

**Reading:**

- `version-guard` — the mechanism the shared diagnosis prescribes *verbatim* — is
  present in **7/7 branches**, across every arm, every instruction style.
- `atomic-persistence` — the failure mode the diagnosis *never mentions* — is present
  in **3/7**. Those three are the only branches whose verification passes are
  mechanistically explained. The rest are stochastic.
- Instructions did not determine who found it. **The search space is bounded by the
  diagnosis, not the strategy text.**

## Key numbers

| measurement | value | source |
|---|---|---|
| branches analyzed | **7** across 4 controlled cells | cache-race fixture |
| convergence on the prescription | **7/7** implement version-guard | mechanism detection over patch text |
| discovery of the undiagnosed mode | **3/7** implement atomic-persistence | same |
| mechanistically explained passes | **3/3** of atomic-persistence branches | hidden verification, clean forks |
| mechanistic convergence (r2 MSJ) | **0.75** with line-Jaccard **0.08** | same repair, almost no shared code |
| wall clock to first green (r1) | **46m 24s** vs **46m 31s** — 7 seconds apart | two parallel universes |
| marginal cost per cell | ~$0.02 VM time | sandboxes, not tokens |

## What the instrument shows

The [live artifact](https://nikolas-sapa.github.io/fork-atlas-replay/) is a
counterfactual-replay instrument for one frozen run:

- **Fork tree** — the primed source (failing check reproduced before fork), curved
  connectors into two branch universes, hash-match evidence, per-branch timeline
  strips proportional to real wall-clock phases.
- **Replay transport** — the race re-played at 140–280× compression from real
  relative timestamps; branches transition queued → working → verifying → verified.
- **Compare** — two arms side by side: diverse-instructions (0/2 pass) versus
  unguided (2/2 pass), with convergence telemetry (MSJ, file/token/line Jaccard)
  computed from real patch text.
- **Mechanism matrix** — the table above, live.
- **Branch receipts** — click any branch: identity, cost ledger, terminal-style
  event log with real phase offsets, patch statistics.

![compare view — correlated failure as instruments](docs/img/ig-compare.png)

## Method, compressed

1. **Prime** — a service with a seeded concurrency bug (cache races the store).
   Reproduce the failure in one sandbox.
2. **Fork** — checkpoint the machine; branch it into two byte-identical copies
   (file-tree hash equality verified per branch).
3. **Race** — fresh independent agent sessions, same diagnosis, controlled
   instruction arms (diverse strategies vs unguided vs within-checkpoint contrast).
4. **Verify hidden** — a concurrency stress suite the agents never see, run in
   clean forks of each branch's end state. 3-repetition stress protocol:
   stochastic failures are measured, not hidden.
5. **Measure** — patch-level mechanism detection (deterministic regex detectors
   with audited ground truth), file/token/line Jaccard, MSJ mechanism-set Jaccard.

## Data integrity

This is a scientific instrument; the display rules are the point:

- Frozen experiment data lives in exactly one place
  ([`src/lib/forkatlas-data.ts`](src/lib/forkatlas-data.ts)); every number in the UI
  derives from it.
- **Fields never captured render as `—`.** Cost and token usage were not captured
  in these runs; the instrument shows em-dashes rather than invented numbers.
  Null-honesty is enforced in the type system and pinned by tests.
- Verdicts come only from hidden verification in clean forks — never from the
  agent's own report. (Both E1 branches *reported* deep convergent fixes; hidden
  verification disagreed on one.)

## Repository structure

```
src/
  lib/forkatlas-data.ts     frozen run data — single source of truth
  components/forkatlas/     the instrument: hero, fork tree, replay, compare,
                            matrix, receipts, branch drawer, chrome
  styles.css                chart-room design system: oklch palette, Bayer
                            dither tiles, ink-spread stamps, compass chrome
docs/img/                   captures of the live instrument
```

Design language: *chart room of a research vessel* — Boat's palette (ocean
`#263FA9`, cream, paper), 1-bit Bayer ordered-dither fills, worn-ink rubber-stamp
verdicts, depth-sounding marginalia, 0–2px corners. Built with
[Lovable](https://lovable.dev); static SPA, no backend, no tracking.

## Building locally

```bash
npm install
npm run build     # static output in dist/
npm run dev       # local dev server
```

Deployment: push to `main` → GitHub Actions → GitHub Pages.

## Context and honest limitations

- n is small. The claim is mechanistic, not statistical: convergence is shown
  *in the patches*, not inferred from outcome correlations.
- Verdicts pre-date the 3-rep verification upgrade for some cells; stochastic
  rows are labeled as such in the data.
- Branches are fresh independent agent sessions seeded with identical machine
  state — not a continuously forked integrated agent mind.
- E2 (the diagnosis-prescriptiveness ablation — the causal test of whether the
  shared diagnosis *is* the convergence engine) is staged and runs next;
  the matrix will grow.

## License

MIT — instrument and data. Do science with it.
