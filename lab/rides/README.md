# Rides lab

Open red-cell.html or index.html from disk. `red-cell.html` is the ride of a red blood cell: superior vena cava, right heart, a lung capillary, left heart, aorta. `index.html` is the test ride through the right heart alone. The oxygen and electric current rides will use the same view.

- `../shared/ride.js` is the camera and the drawing. An organ is a set of rooms joined by portals (valves and openings). The camera draws its own room, and the next ones only through the outline of the portal between them, so walls need no holes and rooms out of sight cost nothing.
- `../shared/ride-controls.js` and `ride.css` hold the controls, the card and the map frame.
- `recording.js` keeps 3.4 s of the conduction lab's simulated heart. Every picture is a function of one time, so the ride scrubs both ways.
- `rooms.js` builds tubes, atria, funnels and valve cords. `right-heart.js` and `left-heart.js` each hold rooms, valves, path and timing. The chambers come from `../conduction/anatomy.js`, and all positions are heart coordinates.
- `lung.js` is one capillary with its own scale (1 is about 23 µm). `red-cell.js` draws the cells and puts the three scenes on one clock.
- `stage.js` puts a ride on its page: view, Outside, map, controls and colours. `page.js` and `red-cell-page.js` only choose the ride and its card.
- `texts.js` is copied word for word from `organs/heart.html`, and the lung's text from the body's red cell journey in `static/body-text.js`.

A new ride supplies a trip: `rooms`, `portals`, `path`, `position(t)`, `roomAt(s)`, `stops`, `start`, `end`, `lag`, `up`, `pose(t)` and `rest()`. `travellerSize` and `drawTraveller` change the marker, and `sprites(t)` adds small things that travel along. A ride of several scenes also supplies `scenes`, `sceneAt(t)`, `local(t)`, `clock(t)` and `beatAt(t)`; a new scene fades in. Setting `inside.holes` to a colour paints whatever no wall covers, which is how the check finds holes.

Illustrative: the size and place of the openings, the leaflets, the papillary muscles and cords, and the speed between valves. Both right valves use the left heart's timing, as the page's 2D figure does. The trip takes the quickest way through: much of the blood in a ventricle stays behind for a later beat.

In the red cell's ride:

- Saturation follows the body's red cell coming back from an arm: 97.5% in arteries, 68% in veins. The colour is that page's own `satCol`. The cell loads in the first third of the capillary.
- Left-heart pressures are the simulated heart's at that moment. The right side is not simulated, so the card gives the heart page's resting ranges.
- The trips between heart and lung are skipped, and the clock on the card counts them (about 5 s in all). The left heart is met seven beats after the start, at the same point of the beat.
- In the heart the cells are drawn about 300 times too large and far too few. In the capillary they are to scale with the vessel, but the oxygen and carbon dioxide dots are not.
