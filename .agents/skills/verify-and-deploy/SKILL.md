---
name: verify-and-deploy
description: >-
  Use this skill when verifying code formatting, linting, typechecks, unit tests, production builds,
  running browser QA, and committing and deploying changes to GitHub Pages.
---

# Verify, QA, and Deploy to GitHub Pages

Always complete all local checks and visual verification before committing and pushing to `main`.

## 1. Local Code & Build Gates

Run in `/home/antigravity/evandrewry/agy`:

```bash
npm run format
npm run format:check
npm run check
npm run build:pages
```

Confirm:

- Prettier formatting check passes cleanly across `*.ts`, `*.tsx`, `*.md`, and config files.
- ESLint reports zero errors (no DOM `innerHTML`/`querySelector` violations, no `three`/`rapier` imports in declarative world modules).
- `tsc --noEmit`, all Vitest tests (including `src/__tests__/WorldArchitecture.test.ts`), and `vite build` / `vite build --base=/agy/` succeed.

## 2. Live Browser QA (Tiered & Quota-Efficient)

Ensure a local Vite dev server is running (`npm run dev -- --port 5173 --host 127.0.0.1`):

- **Default fast smoke verification (~15s, zero browser-subagent quota)**:
  ```bash
  npm run qa:smoke
  ```
  Verifies boot completion, `#game-canvas` non-blank WebGL output, zero console/page/HTTP errors, Landmark 1 & 2 collection (`1 / 5`, `2 / 5`), 10 Barclay lobby `Press E` prompt/toast & Pause/Resume state, and Rapier scene telemetry.
- **When visually checking rendering, lighting, textures, or UI layout**:
  Pass `--screenshots-dir <artifact-dir>/qa_shots` to `npm run qa:smoke` and inspect the captured PNGs (`01-title.png`, `02-colonnade.png`, `03-plaza.png`) with `view_file`.
- **Interactive browser subagent (rare)**:
  Use the `browser` subagent only for interactive pointer-lock/orbit feel or ad-hoc external visual research that headless Playwright cannot cover.

## 3. Commit, Push & Monitor GitHub Pages

```bash
git status
git add -A
git commit -m "<concise summary of changes>"
git push origin main
```

Then monitor the `Deploy to GitHub Pages` Actions workflow until completion:

```bash
gh run list --repo evandrewry/agy --workflow deploy.yml --limit 3
gh run watch <run-id> --repo evandrewry/agy --exit-status
```

Verify the workflow finishes with `conclusion: success` and report the updated live site (`https://evandrewry.github.io/agy/`).
