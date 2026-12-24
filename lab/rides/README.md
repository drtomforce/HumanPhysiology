# Rides lab

Open oxygen.html, red-cell.html or index.html from disk. `oxygen.html` follows an oxygen molecule from an air sac to a mitochondrion in the heart's own muscle. `red-cell.html` is the ride of a red blood cell: superior vena cava, right heart, a lung capillary, left heart, aorta. `index.html` is the test ride through the right heart alone. The electric current ride will use the same view.

- `../shared/ride.js` is the camera and the drawing. An organ is a set of rooms joined by portals (valves and openings). The camera draws its own room, and the next ones only through the outline of the portal between them, so walls need no holes and rooms out of sight cost nothing.
- `../shared/ride-controls.js` and `ride.css` hold the controls, the card and the map frame.
- `recording.js` keeps 3.4 s of the conduction lab's simulated heart. Every picture is a function of one time, so the ride scrubs both ways.
- `rooms.js` builds tubes, atria, funnels and valve cords. `right-heart.js` and `left-heart.js` each hold rooms, valves, path and timing. The chambers come from `../conduction/anatomy.js`, and all positions are heart coordinates.
- `capillary.js` is one capillary with its own scale (1 is about 23 µm), used for the lung and the heart muscle. `cells.js` draws the red cells and holds `joinScenes`, which puts several scenes on one clock.
- `red-cell.js` and `oxygen.js` are the rides: their scenes, card and gauge.
- `coronary.js` is the left coronary artery (1 is about 1.5 cm), `air-sac.js` an alveolus (1 is about 0.12 mm) and `molecules.js` the close-ups (1 is about 10 nm).
- `stage.js` puts a ride on its page: view, Outside, map, controls and colours. `page.js`, `red-cell-page.js` and `oxygen-page.js` only choose the ride and its card.
- `texts.js` is copied word for word from `organs/heart.html`, and the lung's text from the body's red cell journey in `static/body-text.js`.

A new ride supplies a trip: `rooms`, `portals`, `path`, `position(t)`, `roomAt(s)`, `stops`, `start`, `end`, `lag`, `up`, `pose(t)` and `rest()`. `travellerSize` and `drawTraveller` change the marker, and `sprites(t)` adds small things that travel along. A ride of several scenes also supplies `scenes`, `sceneAt(t)`, `local(t)`, `clock(t)` and `beatAt(t)`; a new scene fades in. `slowAt(t, speed)` says how much a scene is slowed if that varies, `lagAt(t)` brings the eye closer for a while, and a scene's `map` gives its place on the map and in Outside. Setting `inside.holes` to a colour paints whatever no wall covers, which is how the check finds holes.

Illustrative: the size and place of the openings, the leaflets, the papillary muscles and cords, and the speed between valves. Both right valves use the left heart's timing, as the page's 2D figure does. The trip takes the quickest way through: much of the blood in a ventricle stays behind for a later beat.

In the red cell's ride:

- Saturation follows the body's red cell coming back from an arm: 97.5% in arteries, 68% in veins. The colour is that page's own `satCol`. The cell loads in the first third of the capillary.
- Left-heart pressures are the simulated heart's at that moment. The right side is not simulated, so the card gives the heart page's resting ranges.
- The trips between heart and lung are skipped, and the clock on the card counts them (about 5 s in all). The left heart is met seven beats after the start, at the same point of the beat.
- In the heart the cells are drawn about 300 times too large and far too few. In the capillary they are to scale with the vessel, but the oxygen and carbon dioxide dots are not.

In the oxygen ride:

- It turns into the left coronary artery just after the aortic valve shuts. In the artery the blood moves in step with the heart page's own left coronary flow (`lca`), so it nearly stops while the ventricle squeezes. Only the total distance is chosen: about 14 cm/s on average.
- Heart muscle takes 70% of the oxygen, as on the heart page, so saturation falls from 97.5% to 29%. Pressures come from the body page: about 100 mmHg in the alveolus, its own saturation curve after unloading (rounded to 20), and a few mmHg in the cell.
- Each scene has its own scale and slowdown, both on the card. The enlargement is for a picture about 19 cm wide.
- Close-ups: the membranes are about to scale with haemoglobin, but the distances between them are far shorter than in life, the oxygen is drawn about twice too large, and most small molecules are left out. In life the molecule wanders at random. It is shown going straight. The shape of the enzyme that makes water (cytochrome c oxidase) is only suggested.
- The time for gas to cross the air sac, the barrier and the muscle cell, the second in the heart capillary and the skipped trips are estimates.
