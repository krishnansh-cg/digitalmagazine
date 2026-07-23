# Digital Magazine Mission

A browser-based Grade 4 team game. Four students build a short online-safety
magazine, hand it to reader partners, use evidence, revise one part, and retest.

## Prerequisites

- Node.js `>=22.13.0`

## Quick Start

```bash
pnpm install
pnpm run dev
pnpm run build
```

Open `http://localhost:3000`.

## Project shape

- `src/components/` contains the shared game shell and controls.
- `src/screens/` contains the complete mission flow.
- `src/game/` contains the reducer, context, and saved state.
- `src/data/` contains local mission choices.
- `src/styles/` contains the responsive visual system.
- Active progress is stored in browser `localStorage`.

## Checks

```bash
pnpm test
pnpm run lint
pnpm exec tsc --noEmit
```
