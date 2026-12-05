# Plan

## Part 1: the brief's core
- [x] 1.0 Scaffold, deploy, rules
- [x] 1.1 Canvas, camera, one pin
- [ ] 1.2 Comments: draft, popup, reply, edit
- [ ] 1.3 The five items
- [ ] 1.4 List, filter, resolve
- [ ] 1.5 Check part 1

## Part 2: additive, in this order
- [ ] 2.1 The seed, three users, "You are"
- [ ] 2.2 Saving, and the reset button
- [ ] 2.3 Two tabs as two people
- [ ] 2.4 Go to a pin
- [ ] 2.5 Polish

## Later, if there is still time
- [ ] 3D interaction: drag to turn, spring back
- [ ] Comment trigger: double-click or C, with a hint strip
- [ ] F to fit
- [ ] Unread indicator
- [ ] Figma/Miro wheel switch
- [ ] Collapsible sidebar
- [ ] Touch pinch and phone layout

## Found along the way
- 1.0: create-next-app added AGENTS.md, a Next.js note for AI agents. `next dev` re-adds it if it is removed. Kept as generated.
- 1.0: the template's globals.css turns the page dark on dark-mode systems. The look rules say no colour. Left as generated.
- 1.0: the template's next.config.ts turns on cacheComponents and partialPrefetching. Not checked whether they matter for a client-only app.
- 1.1: `use(browser())` with Suspense works with React Three Fiber. No import failed on the server, so next/dynamic was not needed. cacheComponents and partialPrefetching caused no error.
- 1.1: the Item type does not say whether x, y is the item's centre or a corner. The stand-in box uses its own constants and treats them as the centre. Decide in 1.3.
- 1.1: the box's corner radius is part of the scene, so it grows with zoom (6 px at 100%, 12 px at 200%). The border stays a hairline.
- 1.1: the pins and the dot grid are HTML and the box is WebGL. Whether the box trails them by a frame during a fast pan is for the hand check.
- 1.1: the console shows "THREE.Clock has been deprecated". It comes from inside React Three Fiber, not from this code.
- 1.1: a middle click pans but never drops a pin. A click on an existing pin does nothing until 1.2.
