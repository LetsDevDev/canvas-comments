# Decisions

Short notes on what I chose and why. How I worked first, then product, then technical, then what I left out.

## How I worked

**Ground truth before code.** I built this with an AI coding agent. If the agent writes both the code and the expected results, the tests prove nothing. So for the core logic the expected values were fixed first, outside the code: for example, with the camera at (0, 0) and zoom 1 in a 1000 × 600 view, canvas point (100, 50) must land on screen pixel (600, 250). The tests were written against those values before the functions existed. The agent also added tests for edge cases it ran into, such as a bad number from an input event, and I reviewed those like any other code. What cannot be pinned down with a number, the feel of panning and zooming and the look, I checked by hand on two machines.

The rules I gave the agent are in `CLAUDE.md`, and the plan it worked through, one reviewed step at a time, is in `PLAN.md`.

## Product

**Content scales, the comment system does not.** Everything that belongs to the canvas scales with zoom: the items, the grid, even the borders. The comment system is a layer on top. A pin and its popup are anchored to a canvas point, but they are sized in screen pixels, so they look the same at 20% and at 800% and stay readable and clickable.

**Navigation follows Figma.** For a shared 2D canvas it is the reference most people already have in their hands. Scroll pans. Pinch, or Ctrl/Cmd + wheel, zooms toward the cursor. I am aware that engineers coming from CAD expect the mouse wheel to zoom; a setting for that is on my list and not built. Nothing on the canvas can be selected or moved, so a plain drag pans everywhere, also when it starts on an item. A press that moves less than 4 px is a click; anything more is a drag and never starts a comment.

**Stray clicks cost nothing.** A click adds a comment, so a misplaced click must be cheap: the first click only closes what is open, the next one starts a comment, and a comment you click away from is thrown away.

**One rule for every text box: you commit on purpose, and leaving throws away.** Enter commits a new comment, a reply and an edit. A new comment and a reply also have a small button that does the same. A click on the canvas or pressing Esc throws the text away. You edit by clicking your own text. There are no dialogs anywhere.

**One rule for popups.** A popup closes when you leave it (Esc, a click on the canvas, a click on a pin) or when its pin is no longer shown (the filter, or resolving on the Open view). Nothing else closes it, with two exceptions: on a narrow screen the sidebar and a popup are never open together, and switching user closes an unposted comment and an open edit.

**A popup stays in view.** It opens to the right of its pin and downward. If that would cross the edge of the view it opens to the left or upward instead. On a view too narrow for either side, such as a phone, it is centred under the pin. Wherever the pin then goes when you pan or zoom, the popup is moved so all of it stays on screen. A long thread grows to the height of the view at most; past that the comments scroll inside the popup, and the reply box stays at the bottom.

**Threads are one level deep.** A pin holds a first comment with replies under it, as in Slack and Figma. Resolving applies to the whole thread, and a resolved thread is read-only until it is reopened.

**The dot grid is printed on the canvas.** The gap and the dots both scale with zoom, so you can tell the zoom level at a glance without reading the indicator. There is one floor: a dot, like an item's border, never gets thinner than one pixel on screen. On a retina screen they stayed visible without it, but on a normal screen the dots disappeared when zoomed far out. The alternative to all this is to keep the dots a fixed size and swap between grid levels as you zoom, with a fade so the swap does not pop. That takes care to make smooth, and a first attempt at it popped. Within the time I chose the simple rule, and it turned out to show the scale well.

**The sidebar lies over the canvas.** Opening or closing it resizes nothing, so what you are looking at never moves. Comment boxes keep clear of the strip it covers. Below 768 px it starts closed.

## Technical

**One conversion formula places everything.** The camera is the canvas point at the centre of the view, plus a zoom.

```
screenX = W/2 + (x − camera.x) × zoom
screenY = H/2 − (y − camera.y) × zoom
```

Canvas y points up and screen y points down, which is the minus in the second line. One canvas unit is one pixel at 100%. The 3D scene's orthographic camera works in those same units, so the HTML and the 3D share one coordinate system and there is no second conversion between them.

Zooming toward the cursor is the same formula used twice: find the canvas point under the cursor, change the zoom, then move the camera until that point is under the cursor again.

**`src/core` is plain TypeScript.** It imports neither React nor three.js. The camera maths, the click rule, thread operations, the filter, the time text and which side a popup opens on all live there and are tested with Vitest, without a browser: more than 70 tests. The scene and the UI are checked by hand.

**HTML for the flat things, WebGL only for the two models.** Pins, popups, the cards, the drawing and the grid are HTML, placed by the conversion formula. That gives sharp text at every zoom, ordinary Tailwind styling, and it means the tested formula is the code that actually places things. The trade-offs: two renderers have to stay in step, HTML cannot sit between 3D objects in depth, and a click finds a model by its rectangle and not by its outline.

The first of those trade-offs is the one that bit. The sidebar used to sit beside the canvas, so sliding it resized the canvas. The HTML moved in the same update as the camera and stayed put, but the WebGL layer resizes a step later, and the models shifted during the slide. The fix was not to synchronise the two but to stop resizing: the canvas now always fills the window, and the sidebar is a layer on top.

**The 3D part.** The model files are in metres at their real size. The code does not depend on what that size is: it tilts each model, measures the tilted outline, and scales it until it is as wide as its item, so a nut and a car would both fit theirs. The scene redraws only when something changes, not on every frame.

**Next.js, running entirely in the browser.** It is the React framework I know best. There is no server code; the canvas renders client-side only.

**State is plain arrays in memory, updated without mutation.** The camera is React state too, so every pan re-renders the pins through React. That is enough for tens of threads and is the first thing I would change at scale: skip what is outside the view, then a spatial index so only what is in view gets drawn.

## Left out on purpose

- List rows that take you to their pin, with a short glide. This is the next thing I would build.
- Saving. A reload starts over from the seeded threads. localStorage would be the first step, and with it two tabs could act as two people.
- Turning the 3D models. Once a model can move, a comment has to anchor to a point on the model and not to the canvas. That is the interesting hard problem here, and too big for this task.
- Long threads. A popup beside a pin is right for a handful of comments. Past that it covers the canvas you are discussing, even though it scrolls. The brief allows a side panel or a popup; for a long thread I would open it in the sidebar, or fold the older replies behind a "show earlier" line.
- Keyboard shortcuts beyond Esc, and reaching a pin with the keyboard.
- Touch pinch, undo and redo, a mini-map, bulk actions.

The full list of what was planned, built and found along the way is in `PLAN.md`.
