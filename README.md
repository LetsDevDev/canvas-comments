# Canvas comments

A commenting tool on a pan-and-zoom canvas. Click anywhere to pin a comment thread to that point on the canvas; threads can be replied to, edited, resolved and filtered.

**Live demo:** https://canvas-comments-silk.vercel.app

## Setup

I used Node 22 (see `.nvmrc`).

```bash
npm install
npm run dev
```

Then open http://localhost:3000.

| Command | What it does |
| --- | --- |
| `npm run dev` | local server |
| `npm test` | the tests, one run (Vitest) |
| `npm run build` | production build |
| `npm run lint` | ESLint |

## Controls

- **Pan:** scroll, or drag anywhere, also on an item.
- **Zoom:** pinch, or Ctrl/⌘ + scroll, toward the cursor. The buttons in the bottom left zoom too; a click on the percentage goes back to 100%.
- **Comment:** click the canvas, type, press Enter. Shift + Enter makes a new line.
- **Open a thread:** click its pin. Reply in the box at the bottom.
- **Edit:** click the text of your own comment, change it, press Enter.
- **Resolve:** the check mark in the popup's corner. A resolved thread is read-only until you press Reopen.
- **Close or cancel:** Esc, or a click on the canvas.
- **Sidebar:** lists the threads, newest first, with a filter for All, Open and Resolved. "You are" switches between three users, which decides who writes and which comments you can edit.

## What is in it

- Five items on the canvas: two cards, a drawing and two 3D models.
- Three threads to start with. Nothing is saved: a reload starts over from those.

## How the code is laid out

- `src/core`: plain TypeScript with no React and no three.js. The camera maths, the click rule, thread operations, the filter and popup placement, all with tests.
- `src/ui`: React, and React Three Fiber for the 3D models.
- `src/app`: the Next.js entry.

## More

- [DECISIONS.md](DECISIONS.md): what I chose and why, and what I left out.
- [PLAN.md](PLAN.md): the steps, and what was found along the way.
