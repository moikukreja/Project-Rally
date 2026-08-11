# Project Rally

**An AI-augmented capital budgeting engine for sports-facility investment appraisal.**
_Game, Set, Payback? Appraising an indoor padel-club investment in Dubai's year-round heat._

Corporate Finance — Masters in AI with Business, SP Jain Dubai.
Author: **Prem Kukreja**.

---

## What it does
A React web application that appraises a real capital investment decision — building a
6-court indoor padel club in Dubai — and returns the full set of capital-budgeting
measures plus a Claude-powered plain-language recommendation. Every input is live: drag a
slider and NPV, IRR, MIRR, PI, payback, break-even, the tornado chart and the scenario
comparison all recompute instantly.

## Architecture
- **Finance engine** (`src/finance/`) — a pure, dependency-free TypeScript module that
  computes all 13 required outputs client-side. Deterministic and unit-tested.
- **State** (`src/state/`) — Zustand store; one memoised `useModel()` feeds every view.
- **AI layer** (`api/analyze.ts` + `src/ai/`) — a serverless Edge function proxies to the
  Anthropic API (Claude) so the key never reaches the browser. Claude *interprets* the
  numbers; it never computes them. A bundled demo analysis stands in when no key is set.
- **UI** — glassmorphic dark multi-colour theme, WebGL padel-court hero (React Three
  Fiber), GSAP scroll choreography, Framer Motion.

## Commands
```bash
npm install       # install dependencies
npm run test      # Vitest suite (textbook fixtures + engine invariants)
npm run verify    # independent cross-check of every metric (second implementation)
npm run dev       # start the dev server (http://localhost:5173)
npm run build     # production build
```

## Verification philosophy
Every metric is checked two ways: (1) a Vitest suite against hand-calculated textbook
values, and (2) `scripts/verify.ts`, which re-derives each result with a deliberately
different algorithm (brute-force grid search vs. Newton–Raphson) and asserts agreement.

## The AI component (Claude only)
The embedded AI is powered exclusively by **Claude (Anthropic)** via `api/analyze.ts`
(model `claude-sonnet-5`). It receives the already-computed figures and returns a
plain-English explanation, financial & non-financial risks, an alternatives comparison,
and a verdict (**Accept / Reject / Delay / Review Further**). Computation and
interpretation are deliberately separated: the deterministic engine is the source of
truth; the AI is advisory.

## Deployment (Vercel)
The app is a static Vite build plus one Edge function — Vercel serves both from one deploy.

1. Push this `project-rally/` folder to a GitHub repo.
2. Import the repo in Vercel. If the repo root is the parent folder, set **Root Directory**
   to `project-rally`. Framework preset auto-detects **Vite**.
3. (Optional, for the live Claude panel) add an environment variable
   `ANTHROPIC_API_KEY = sk-ant-...`. Without it, the deployed link runs in demo mode,
   which still fully works.
4. Deploy. Vercel builds the client and the `api/analyze` function automatically.

## Report screenshots
`scripts/shoot.mjs` (headless Playwright) captures the hero and every dashboard section
to the project root as `rally-01-hero.png … rally-08-ai-analyst.png` for the Part B report:
```bash
npm run dev                 # in one terminal
node scripts/shoot.mjs ..   # writes rally-*.png to the parent (project root)
```
