# Conduction system lab

Open index.html from disk. The 3D heart and the deep dive's 2D figure run side by side from one simulation. Choose a rhythm, slow it to ⅒ and compare them.

- `simulation.js`, `reference.js` and `texts.js` are copied unchanged from `organs/heart.html`: the simulated heart (`Heart`), the 2D figure and the names and texts. The check compares every line with the page. Change the page first, then copy.
- `anatomy.js` holds the geometry and no drawing, so the rides can reuse it: chambers, septum, wiring, and when the wave reaches each point. A point of the ventricles is (depth, layer, angle). The beat moves layers in order and never lets them cross, so the wiring stays inside the walls.
- `model.js` returns `{ node, cam, step(dt, real), draw(), focusPart(id), select(id), view(id), now }`. `step` reads `Heart.S` (`t`, `P`, `V`, `pend`, `rhythm`, `Vlv`, `Vla`), `Heart.beat.edv` and `Heart.qtFor`. It keeps no clock of its own. Part ids are the page's.
- The heart is drawn as closed bodies (ventricles, each atrium, great vessels), whole and from back to front. The valve plane and one slanting plane decide which is in front, so the order holds from any angle. Near walls are translucent, in a few flat tones. The great vessels are cut short and don't pulse.
- Chamber names fade when another chamber stands in front.

Illustrative: the wall's shape and thickness, the paths of the Purkinje fibres, and the order in which the wave reaches points inside each chamber. The start and end of each wave, the PR interval and the QRS width are the page's. In atrial fibrillation the wavelets are drawn at the rates of the page's ECG baseline.

Review Mobitz I against Mobitz II (where the bar appears), left against right bundle branch block, and complete block, where the atria and ventricles light up independently.

Live on the heart page (section Conduction system), as `condView`. The model there is a copy of `anatomy.js` and `model.js` with the page's names, picking of the chambers and vessels, and a keyboard list of parts. Change both.
