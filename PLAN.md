# Plan

## Part 1: the brief's core
- [x] 1.0 Scaffold, deploy, rules
- [x] 1.1 Canvas, camera, one pin
- [x] 1.2 Comments: draft, popup, reply, edit
- [x] 1.3 The five items
- [x] 1.4 List, filter, resolve
- [x] 1.5 Check part 1

## Part 2: additive, in this order
- [x] 2.1 The seed, three users, "You are"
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
- [x] Collapsible sidebar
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
- 1.2: a pin cannot be reached with the keyboard. Clicks are detected on the canvas surface, so a pin is a plain element, not a button.
- 1.2: the popup has no height limit and no scroll of its own. A wheel over it pans the canvas.
- 1.2: the popup opens to the left of its pin when the right side would cross the edge of the view, and upward when it would cross the bottom edge. A popup taller than the space above its pin still runs past the top. The canvas can no longer be scrolled by a focused text box.
- 1.2: the text boxes grow with their text through the CSS property `field-sizing`. As far as I know Firefox does not support it yet; there the box stays one line and scrolls. Not checked in Firefox.
- 1.2: text is trimmed when saved, and saving an edit with the same text does not mark the comment as edited. Neither was in the step's expected values.
- 1.2: the zoom could turn into "NaN%" and stay that way. It showed up once during an automated browser check, never in the hand check. A pinch event without a scale number is one way to cause it; what caused it that time is not known. The camera functions now ignore any bad number, with tests. The 1.1 code on the live site has the gap until this step is pushed.
- 1.2: the zoom indicator is drawn on top of an open popup. They only meet in a narrow window.
- 1.2: the dot grid disappeared at low zoom on a normal (non-retina) screen in Firefox on Ubuntu, because a dot shrank to a fraction of a pixel. The dot's radius now never goes below 0.5 px on screen; the gap still scales with zoom. To be checked on both machines.
- 1.2, after the push: the exact time on hover used the browser's built-in tooltip, which waits about a second, and the cursor over it was a text cursor. It is now our own instant tooltip with the help cursor.
- 1.3: an item's x, y is its centre. This settles the 1.1 question.
- 1.3: a thread's label reads "on" plus the item's title ("on Drawing MCH-M04-08"), or "on canvas". The step text gave the bare title; the picture shows it with "on".
- 1.3: a click finds its item by rectangle. For a model that is the item's rectangle, not the model's outline, so a click beside the hex nut but inside its rectangle still attaches to it.
- 1.3: the cards and the drawing are HTML and always sit under the 3D scene. A model placed over a card would draw on top of it. Nothing overlaps in the current layout.
- 1.3: the models' tilt (0.45 and 0.5 radians) and the two lights (1.3 and 2.0) were picked by eye against the reference picture.
- 1.3: the models appear a moment after the rest of the page, while their files download. Nothing is shown in their place, as the step asks.
- 1.4: posting a comment while the filter is on Resolved switches the filter to All, so the new thread does not vanish.
- 1.4: when threads exist but none match the filter, the list says "No open comments." or "No resolved comments."
- 1.4: switching the filter closes an open popup whose thread is no longer shown. Reopening a thread while on Resolved makes it leave the list and the canvas.
- 1.4: a resolved row is grey with the word "resolved" on the Resolved filter too, not only on All.
- 1.4: rows show the age as plain text, without the hover tooltip the popup has.
- 1.4: the sidebar slides in and out on every screen size, from a "Comments" button in the canvas's top right corner and a Close button in the sidebar. It starts open from 768 px up and closed below. (Changed in 1.5: it always lies over the canvas.)
- 1.4: a pinch over the sidebar does nothing, so it cannot zoom the browser page.
- 1.4: on a view too narrow for the popup to fit on either side of its pin, such as a phone, the popup is centred across the view and sits just under the pin, or just above it near the bottom edge.
- 1.5: below 768 px, with the sidebar open over the canvas, a new comment box could open underneath it. On a narrow screen the two are now never shown together: starting a comment or opening a pin closes the sidebar, and opening the sidebar closes whatever is open on the canvas.
- 1.5: a row in the list now says "edited" after the age when the thread's first comment was edited. Only the word; the time of the edit stays in the popup. An edited reply does not show in the row.
- 1.5: the lowest zoom is now 20%, up from 10%. It looks better zoomed out, where the dot grid at 10% read as a grey wash. The brief sets no zoom limits.
- 1.5: after Reopen, the cursor is in the reply box. A popup opened from a pin does not take the cursor.
- 1.5: the coordinate readout in the bottom right corner is removed, along with the code that only fed it.
- 1.5: opening and closing the sidebar no longer shifts the canvas. The canvas now fills the whole window on every screen size, and the sidebar is a layer on top of its right side, so sliding it resizes nothing. The 3D models used to move during the slide, because the WebGL layer resizes a step behind the HTML. Comment boxes stay out of the strip under the sidebar, and the + and − buttons zoom toward the middle of the part that shows. When the browser window itself is resized, the camera moves by half the change, so the canvas point in the top left corner stays there.
- 1.5: a click made during the 200 ms the sidebar is sliding can place its pin a few pixels off. The click is converted with the canvas size read at that instant, which is slightly ahead of the camera. Seen in an automated check, not acted on. (No longer applies: the canvas now fills the window, so sliding the sidebar resizes nothing.)
- 1.5: one rule for closing a popup: it closes when you leave it (Esc, a click on the canvas or on a pin) or when its pin is no longer shown. Nothing else closes it. This replaces "on resolve the popup closes at once" from 1.4: resolving on All now leaves the popup open, read-only with Reopen; resolving on Open still closes it, because the pin leaves. A popup closed because its pin was hidden stays closed when the pin comes back.
- 1.5: the border of the cards and the drawing is one canvas unit wide, so it grows with the zoom like the dots, and it never goes below 1 px on screen. Before, it was one pixel at every zoom.
- 2.1: the seed is the three threads from the reference picture. The reply on the hex nut thread is not visible there; it is "Yes, 0.6 mm on both." from Anna.
- 2.1: the seed's times count back from the moment the page loads, so every reload opens at "2 h ago" again until saving arrives in 2.2.
- 2.1: "only the author can edit a comment" is now a tested rule in core, not only in the UI.
- 2.1: switching user closes a draft and an open edit. A half-typed reply stays and is posted as the new user.
- 2.1: "You are" is a native select. Its arrow and its open list are drawn by the browser, so they look different per browser. Checked in Chrome on a Mac only.
- 2.1: with the sidebar closed there is no way to switch user.
- After 2.1: a thread popup had no height limit, so a long thread ran off the screen. It now grows to the height of the view at most; past that the comments scroll inside it and the reply box, or Reopen, stays at the bottom. A popup too tall to fit below or above its pin starts at the top of the view. A wheel over a popup scrolls its comments and never pans the canvas, and a pinch over it does nothing. A posted reply is scrolled into view.
- After 2.1: while a popup is scrolling, the tooltip over a comment's age is cut off where it sticks out of the scrolling part.
- After 2.1: if the canvas area is first measured at zero size, the next measurement shifts the camera by half the view. Seen once, in a browser pane that opened hidden. Not acted on.
- After 2.1: a popup is now always fully on screen. Its place beside the pin is the starting point, and it is then moved into the view, 8 px from the edge at the closest. Panning or zooming the pin away, or off screen, leaves the popup at the edge nearest the pin.
- After part 1: a grey line beside the zoom control says "Scroll to pan · Ctrl/⌘ + scroll to zoom". A mouse wheel pans here, as in Figma, and a reviewer expecting it to zoom would think zoom is broken. Hidden below 640 px.
- After 2.1: a popup also stays above the strip along the bottom that holds the zoom control and its hint, so those never cover the reply box. A popup is at most the height of the view minus that 50 px strip.
- After 2.1: pressing Reopen while the filter was on Resolved made the thread vanish, popup and all, because a reopened thread is not resolved. Reopen from Resolved now switches the filter to All, so the thread stays in view with the cursor in the reply box. This replaces the 1.4 note that reopening on Resolved makes the thread leave.
