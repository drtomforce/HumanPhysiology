# Rides lab

Open index.html from disk. The camera travels with the blood from the superior vena cava to the pulmonary trunk. This is the test ride: the red cell, oxygen and electric current rides will use the same view.

- `../shared/ride.js` is the camera and the drawing. An organ is a set of rooms joined by portals (valves and openings). The camera draws its own room, and the next ones only through the outline of the portal between them, so walls need no holes and rooms out of sight cost nothing.
- `../shared/ride-controls.js` and `ride.css` hold the controls, the card and the map frame.
- `recording.js` keeps 3.4 s of the conduction lab's simulated heart. Every picture is a function of one time, so the ride scrubs both ways.
- `right-heart.js` holds the rooms, valves, path and timing. The chambers come from `../conduction/anatomy.js`. All positions are heart coordinates.
- `texts.js` is copied word for word from `organs/heart.html`.

A new ride supplies a trip: `rooms`, `portals`, `path`, `position(t)`, `roomAt(s)`, `stops`, `start`, `end`, `lag`, `up`, `pose(t)` and `rest()`. `travellerSize` and `drawTraveller` change the marker. Setting `inside.holes` to a colour paints whatever no wall covers, which is how the check finds holes.

Illustrative: the size and place of the openings, the leaflets, the papillary muscles and cords, and the speed between valves. Both right valves use the left heart's timing, as the page's 2D figure does. The trip takes the quickest way through: much of the blood in a ventricle stays behind for a later beat.
