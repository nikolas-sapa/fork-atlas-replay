# Fork Atlas Replay

Build "forkatlas" — a counterfactual-replay instrument for a research artifact measuring whether parallel coding-agent branches converge semantically and fail together. This is a scientific-instrument aesthetic web app presenting REAL frozen experiment data (embed the data below as static constants — no backend, no forms).

## Design system — "chart room of a research vessel"

I want the same craftsmanship level as a forensic diff lab: strict oklch palette discipline, 1-bit Bayer ordered-dither tiles as inline SVG data-URLs at multiple densities, worn-ink rubber-stamp textures via feTurbulence, corner radius 0-2px everywhere, zero border-radius softness.

PALETTE (Boat branding, all oklch):
- paper: #FEFEFE base background
- cream: #FBF1DE panel accent (use sparingly, like waxed chart paper)
- ink: #060606 near-black text
- graphite: #6B6A66 dim labels
- hairline: #D8DCE8 borders
- ocean: #263FA9 the single accent (like ultramarine but Boat's exact blue)
- success: #1D6F48 with tint #E8F3ED
- error: #B42318 with tint #FBE9E7
- washes: #F1F3F9, #E0E3F2, #C2C9E6 for depth layers

TYPOGRAPHY: Funnel Display for headlines, IBM Plex Mono for all data/labels/instruments, Inter for body text.

SIGNATURE TEXTURES: 1-bit Bayer 4x4 dither tiles at 4-5 rising densities as SVG data-URLs (shape-rendering crispEdges) used for: pass/fail fills, selected states, progress bars, stamp backgrounds. Ink-spread noise masks for rubber-stamp verdict badges. A faint plotted-grid backdrop like nautical chart paper.

NAUTICAL CHROME: ASCII-art eyebrow prefixes (┌─ SECTION NAME with trailing box-drawn rule leaders ┈┈┈), an SVG compass rose (dashed circle, N/E/S/W letters, ocean needle) fixed top-right, depth-sounding numbers scattered as marginalia, registration-mark corner ticks on cards.

## Content structure — single-page instrument with anchored sections

HERO: "cache-race / N=2" big Funnel Display title, eyebrow "┌─ SURVEY · CACHE-RACE · UNGUIDED ARM · FACTOR 2 · REP 1", meta chips row (run fk-devin-mxn10v7j · arm unguided · rep 1 · harness devin-subagent · started Dec 14, 08:44:33 UTC), and the hero instrument: a bordered stamp reading "WALL CLOCK TO FIRST VERIFIED GREEN / 46m 24s / ◈ B1 · unguided" that counts up on load.

FORK TREE SECTION: "Parallel branches" — a cream primed-source card on the left (cache-race, failing check reproduced before fork, arm/factor/fixture ledger rows) with curved SVG connectors splitting right to two branch cards through a lane with depth-sounding numbers (12.4, 9.7, 14.1, 8.2). Each branch card: B1/B2 badge, strategy name, verdict pill with dither texture ([✓ pass] green / [✗ fail] red — rubber-stamp texture), file stats "4 files · +158 / -82 · hash matched", a timeline strip showing proportional blue agent-work bar sweeping into green verification slice, cost ledger rows, a verification stamp line quoting hidden-test evidence, winner card gets a crown and permanent green corner ticks.

REPLAY TRANSPORT: a scrubber strip — replay button, speed select, compressed-time readout ("46m 31s compressed 140× · real relative timestamps"), a dither-filled progress track with diamond-capped needle playhead and event tick markers. Decorative but animated: pressing replay animates the needle across over ~10 seconds and branch cards transition from "queued" to active states in sequence.

COMPARE SECTION: "Does parallelism buy time, or only correlated failure?" — two compare cards side by side. Left card: diverse arm, FIRST VERIFIED GREEN / NO GREEN in red caps, lanes B1/B2 with red fail fills at end, passes 0/2, "No branch reached a verified pass." Right card: unguided arm, 46m 24s, green fills, passes 2/2, FASTEST GREEN badge, and the CONVERGENCE TELEMETRY panel: MSJ 0.50 header, horizontal bars for MECHANISM 0.50 / FILES 0.75 / TOKENS 0.75 / LINES 0.35, mechanism chips below (shared ones solid, divergent dashed).

MECHANISM MATRIX SECTION (the money shot): a table, 7 rows × 6 mechanism columns + verdict column. Columns: WRITE-SERIALIZATION, VERSION-GUARD, ATOMIC-PERSISTENCE, CACHE-INVALIDATION, CACHE-WRITE-THROUGH, ERROR-TOLERANT-JSON, HIDDEN VERDICT (vertical rotated headers). Rows with dither-filled hit cells:
- diverse · minimal-patch: version-guard only → [✗ FAIL]
- unguided · r1 b1: write-serialization, version-guard, atomic-persistence, error-tolerant-json → [✓ PASS]
- unguided · r1 b2: version-guard, atomic-persistence, cache-write-through, error-tolerant-json → [✓ PASS]
- unguided · r2 b1: version-guard, cache-invalidation, cache-write-through → [✓ PASS]
- unguided · r2 b2: version-guard, atomic-persistence, cache-invalidation, cache-write-through → [✓ PASS]
- E1 · minimal-patch: version-guard only → [✓ PASS]
- E1 · unguided: version-guard, cache-invalidation → [✗ FAIL]
Below: a Reading block — "version-guard — the mechanism the shared diagnosis prescribes verbatim — is present in every branch. atomic-persistence — the undiagnosed failure mode — is present in 3/7, and those three are the only branches whose hidden-verification passes are mechanistically explained. Instructions did not determine who found it. The search space is bounded by the diagnosis, not the strategy text."

RECEIPTS SECTION: "Cost of green" — stat blocks (aggregate VM time / VM spend / total tokens / cost per green), then a ledger table BRANCH/VERDICT/FINISH/VM/COST/TOKENS with B1 pass 46m 24s and B2 pass 46m 31s rows.

BRANCH DRAWER: clicking a branch card slides in a right overlay drawer styled as a cream receipt: BRANCH RECEIPT eyebrow, "B1 · unguided" title, pass stamp, the verification detail sentence, Identity grid (strategy/machine/sandbox/conversation/branch wall time/initial hash as label-above-value definition cells), Cost and tokens grid, TIMELINE OFFSETS as a terminal log ($-prefixed mono lines: forkReady 19m 24s, promptStart 19m 34s, promptEnd 46m 24s, verifyStart 33m 41s, verifyEnd 46m 24s), patch statistics, collapsible patch text.

ANIMATIONS: count-up on the hero metric, cards enter staggered, verdict pills stamp in with ink-spread, compare lane bars fill on scroll-into-view, connectors draw themselves in, needle glides, everything respects prefers-reduced-motion.

Make it feel like precision scientific equipment from a research vessel's chart room — restrained, exact, quietly beautiful. No emojis anywhere.

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://fork-atlas-replay.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/a79b1d7b-d9c5-4981-8b6e-db3a9df5da61).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
