# Throat lab

Open index.html from disk. The 3D throat and the deep dive's 2D figure play the same swallow from one clock.

- `simulation.js` copies `swallow()` and `swallowFrame()` of `organs/throat.html`, and `reference.js` its 2D figure, line for line. `parts.js` has the page's names and Middle school texts. The lab's test compares them.
- `createThroat()` returns the usual lab API and `setPose(result, frame, t, kind)`: the result of `swallow()`, a pose from `swallowFrame()`, seconds from the onset of the reflex, and what is swallowed. `view("open" | "whole")` cuts the throat down the middle or closes it. Part IDs are the page's.
- Positions are those of the 2D figure: X from face to neck, Y down, and s to the person's left.
- `throatAt(y)` and `tubeAt(y)` give the room inside the pharynx and the food pipe. The bolus must stay in it, and the test checks this.

`page.js` redraws the moving throat 30 times a second, because every part moves and nothing can be kept between frames. A turn or a choice is drawn at once. One redraw takes about twice the average time per frame that the test reports.

`pose()` in `page.js` changes one thing in the copied `swallowFrame()`, for both figures: bread and thickened drinks reach the larynx by 0.25 s, so that they pass while the upper sphincter is open. On the live page they jump from behind the tongue to below the sphincter.

What is illustrative: all widths and depths, the size of the bolus, and how far the walls squeeze in. The squeeze follows the page's pressure map, but only above the bolus. The epiglottis bends as it tips, where the 2D figure turns it stiffly. The vocal folds close with the airway, which the page says in words and the 2D figure doesn't draw. A drink splits in two round the larynx and joins again below it, and bread goes down the middle, as seen on X-ray video of normal eating (PMID 8978345). The colours of drink and bread, the drink's tail and the lumps in the bread are only there to tell them apart. The 2D figure shows both in the page's X-ray white. The nose, the spine, the muscles, the adenoids and the thyroid gland are left out.

For review, compare a sip of water with and without A stroke, at -0.5 and 0.3 seconds. Tick Thicken drinks after a stroke. Look from behind with Whole, and from above with Cut open.
