# Muscles lab

Open index.html from disk. The 3D muscle and the deep dive's 2D figures follow the same moment. `closeup.html` shows one sarcomere, and the link between the pages carries the settings.

- `simulation.js` copies the muscle simulation of `organs/muscles.html`, and `reference.js` its 2D figures, line for line. `parts.js` has the page's names and Middle school texts. The lab's test compares them.
- `createMuscle(node)` returns the usual lab API and `setPose(length, thick)`: the length of a sarcomere in micrometres, and the girth from training and bed rest (1 = untrained). One fascicle, one fibre and one myofibril are drawn out of the cut end.
- `createSarcomere(node)` has `setPose(length, E, dt, ap)`: the sarcomere's length, the state of the page's contraction figure (heads, calcium, tropomyosin), seconds since the last call, and milliseconds since the last action potential. 100 units are one micrometre along the filaments.
- Both have `view("open" | "whole")`. Part IDs are the page's.
- `stage.js` holds what the two models share: mesh builders, painting, labels that follow a moving part, and the camera row.

The muscle is redrawn 30 times a second while it plays and the sarcomere 20 times, because nearly every part moves. A turn, a choice or a new size is drawn at once. One redraw therefore takes longer than the average time per frame that the test reports: about twice as long for the muscle, and three times for the sarcomere.

What is illustrative in the muscle: each step out of the cut is drawn larger than the last. The numbers of fascicles, fibres and myofibrils are far too small. The bones and all widths are drawn freely. The muscle keeps its volume and pulls one bone along as it shortens, where the 2D figure keeps both bones still.

What is illustrative in the sarcomere: lengths are to scale, but widths are stretched about ninefold. Seven thick filaments stand for hundreds. The swing of a head is enlarged. The eight heads of the page's figure are repeated along all filaments. That figure's slide is mapped to 2.85–2.3 µm, the lengths of the page's anatomy figure. The thin filaments of the two halves lie side by side, so that they can pass each other. Cut open, the nearest thin filaments and the heads that would be out of sight are left out. The DHPR isn't drawn, and the bands have no labels of their own here. The pumps don't fade without ATP, as they do in the 2D figure.

For review, tick A cramp and then Stretch it, and compare 12 weeks of weights with 60 days in bed. In the sarcomere, compare No impulses with 50 a second, then set ATP to 0. Look from the right with Cut open, and at both pages with Whole.
