# Working rules

A canvas commenting tool: a pan-and-zoom canvas with comment threads pinned to canvas coordinates. PLAN.md holds the steps.

## Stack

- Next.js with TypeScript. The app runs entirely in the browser; the canvas component is client-only.
- React Three Fiber and drei for the canvas. Tailwind for everything else. Vitest for tests.
- No shadcn/ui, no Playwright.
- Node 22 (see .nvmrc) and npm.
- See AGENTS.md: this Next.js version differs from older ones. Read the bundled docs in `node_modules/next/dist/docs/` before using a Next.js API.

## Folders

- `src/core`: plain TypeScript. It imports neither React nor three.js. All testable logic lives here.
- `src/ui`: React and React Three Fiber.
- `src/app`: the Next.js entry. Keep it thin.
- A storage folder comes later.

## How we work

- Before each step: restate the step in a few lines and list any questions before writing code.
- Inside a step: work without asking, and loop on the tests until they pass.
- If the plan does not cover something: stop and ask. Never guess.
- Nothing outside the current step.
- Test-first in core only. Marcus sets the expected values, the test is written and fails, then the code is written until it passes. The scene and the UI are checked by hand.
- At the end of each step: stop, explain the new code in five lines, and wait.
- Marcus reviews every diff locally before the commit.
- Commit and push only after Marcus says go. One push per step, straight to main. No pull requests.
- Every push deploys through Vercel.
- Tick the step's box in PLAN.md in the same commit. New findings go under "Found along the way" and are not acted on without Marcus.

## Look

- One spacing scale: 4, 8, 12, 16 px.
- Two text sizes.
- Hairline borders, no shadows, no colour.
- After every step that adds UI: put the running app next to the reference picture, list what differs in spacing, type, borders and colour, and let Marcus judge. A check for taste, not a pixel match.

## Code style

Nothing fancy. Simple, maintainable code.

## Commands

- `npm run dev`: local server
- `npm test`: Vitest, one run
- `npm run build`: production build
- `npm run lint`: ESLint
