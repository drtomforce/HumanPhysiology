# The 3D rides

Rides through the inside of an organ, part of the main site. `engine/` is shared by every ride, and each organ's rides have a folder. New rides and changes to the engine are built on a copy in the lab, which `node lab/copy-rides.mjs` makes and keeps current ([3D_DEVELOPMENT.md](../3D_DEVELOPMENT.md)). Small fixes can be made here.

After a change, run `node rides/check.mjs --timing` with nothing else beside it, `node tests/heart-ride-check.mjs` and `node tests/organ-rides-check.mjs`.

## The heart's rides, in `heart/`

They open from the heart page, and straight from disk. `current.html` follows the electric signal from the SA node to the outside of the left ventricle, and `current-block.html` is its twin with complete AV block. `oxygen.html` follows an oxygen molecule from an air sac to a mitochondrion in the heart's own muscle. `red-cell.html` is the ride of a red blood cell: superior vena cava, right heart, a lung capillary, left heart, aorta. `co2.html` follows a carbon atom from a thigh muscle through the leg veins, the right heart and a lung to the nose. `right-heart.html` is the test ride through the right heart alone.

- `../engine/ride.js` is the camera and the drawing. An organ is a set of rooms joined by portals (valves and openings). The camera draws its own room, and the next ones only through the outline of the portal between them, so walls need no holes and rooms out of sight cost nothing. A sprite (a cell or molecule that travels along) is hidden by any wall in front of it, as past a bend; one with `through: true`, such as a glow on the wall, is not, and neither is the traveller.
- `../engine/ride-controls.js` and `ride.css` hold the controls, the card and the map frame. Play, or any move forward, puts the introduction away, and *About this ride* brings it back.
- `../engine/ride-full.js` and `ride-full.css` are the full view, the only layout: the picture fills the window and the words and controls lie over it, in a sheet at the foot (upright), a column at the right (a phone on its side), or a column with everything and the timeline along the foot of the picture (from 900 px wide and 500 px high). In that column the stops are a numbered way that scrolls by itself, and its heading hides it (kept in `localStorage`, `hp.rideStops`). A ride's page links both files and calls `rideFull(ride)` at its end. It also slows a stop that passes sooner than its text can be read (200 words a minute, at the ride's speed or half of it); the clock gives the real slowdown, and *Time to read* turns this off. When frames take longer than 24 ms it draws with fewer dots.
- `../engine/base.js` holds the small helpers, `build.js` the parts every organ builds its rooms from (`Build(place)`: tubes, funnels, meshes, and `stretch`, a long tube that exists only around the eye), `still-model.js` an organ from outside that stands still, and `stage.js` puts a ride on its page: view, Outside, map, controls and colours. None of them knows an organ. `../tube/tube.html`, one tube with a valve, is the smallest ride there can be, and the check runs it to prove that.
- `recording.js` keeps 3.4 s of the simulated heart (`simulation.js`, copied unchanged from `organs/heart.html`: change it there first). Every picture is a function of one time, so the ride scrubs both ways.
- `rooms.js` adds atria and valve cords to the engine's parts. `left-heart.js` holds rooms, valves, path and timing. For the right heart, the path and timing are apart, in `right-heart-way.js`. The chambers come from `anatomy.js` and the see-through heart of Outside from `model.js`. Both began as copies of the conduction model in `organs/heart.html` and no longer follow it, and all positions are heart coordinates.
- `../engine/capillary.js` is one capillary with its own scale (1 is about 23 µm), used for the lung and the heart muscle. `../engine/cells.js` draws the red cells, and `cells-in-heart.js` lets them travel through the heart. `../engine/scenes.js` holds `joinScenes`, which puts several scenes on one clock.
- `red-cell.js` and `oxygen.js` are the rides: their scenes, card and gauge. The current is in `current.js` (its clock, the wave in a chamber, the atria), `current-healthy.js` and `current-block.js` (what follows). `fibres.js` is the inside of the AV node, the bundle and the wall.
- `coronary.js` is the left coronary artery (1 is about 1.5 cm), `air-sac.js` an alveolus (1 is about 0.12 mm) and `../engine/molecules.js` the close-ups (1 is about 10 nm), with oxygen, water and haemoglobin in `oxygen-molecules.js`.
- `stage.js` gives the engine's stage the heart: its colours, the model of Outside, and the chest on the map. `right-heart-page.js`, `red-cell-page.js` and `oxygen-page.js` only choose the ride and its card. `current-page.js` also draws the ECG, a see-through strip over the foot of the picture (`--mm` in `style.css` sets its size). Any `below` a ride gives `rideStage` needs the class `ride-ecg` to be placed there. It keeps the proportions of ECG paper (25 mm/s, 10 mm/mV): stretching one beat across the width makes the normal PR and ST intervals look far too long. The beats before the ride's are paler.
- `texts.js` and the other `*-texts.js` files, one for each set of stops, are copied word for word from `organs/heart.html`, and the lung's text from the body's red cell journey in `static/body-text.js`.

A new organ supplies a `rooms.js` that makes `Rooms` with `Build`, and a `stage.js` that calls `stageRide(trip, organ, options)`. The organ is `{ colours(hex, tone), outside(canvas, { onDraw }), show(t), map: { x, y, size, view, moment, body(ctx, { hex, tone }) } }`. Its model has `{ node, cam, step, draw }`, turns itself when dragged, and calls `onDraw(ctx, project)` when its picture is done, so that the way can be drawn on it.

A new ride supplies a trip: `rooms`, `portals`, `path`, `position(t)`, `roomAt(s)`, `stops`, `start`, `end`, `lag`, `up`, `pose(t)` and `rest()`. `travellerSize` and `drawTraveller` change the marker, and `sprites(t)` adds small things that travel along. A ride of several scenes also supplies `scenes`, `sceneAt(t)`, `local(t)`, `clock(t)` and `beatAt(t)`; a new scene fades in. `slowAt(t, speed)` says how much a scene is slowed if that varies, `lagAt(t)` brings the eye closer for a while, `aim(t)` makes the eye look at a point instead of along the path, `digits` sets the decimals of the clock, `timeText(t, rate)` replaces the whole line about time (for rides of minutes or hours), and a scene's `map` gives its place on the map and in Outside. Setting `inside.holes` to a colour paints whatever no wall covers, which is how the check finds holes.

Illustrative: the size and place of the openings, the leaflets, the papillary muscles and cords, and the speed between valves. Both right valves use the left heart's timing, as the page's 2D figure does. The trip takes the quickest way through: much of the blood in a ventricle stays behind for a later beat.

The map is the heart as Outside draws it, taken once at rest and set between the lungs. The outline of the chest, the lungs and the windpipe are schematic, and the heart is drawn a little large. On a phone the map is hidden in Outside.

In the red cell's ride:

- Saturation follows the body's red cell coming back from an arm: 97.5% in arteries, 68% in veins. The colour is that page's own `satCol`. The cell loads in the first third of the capillary.
- Left-heart pressures are the simulated heart's at that moment. The right side is not simulated, so the card gives the heart page's resting ranges.
- The trips between heart and lung are skipped, and the clock on the card counts them (about 5 s in all). The left heart is met seven beats after the start, at the same point of the beat.
- In the heart the cells are drawn about 300 times too large and far too few. In the capillary they are to scale with the vessel, but the oxygen and carbon dioxide dots are not.

In the oxygen ride:

- It turns into the left coronary artery just after the aortic valve shuts. In the artery the blood moves in step with the heart page's own left coronary flow (`lca`), so it nearly stops while the ventricle squeezes. Only the total distance is chosen: about 14 cm/s on average.
- Heart muscle takes 70% of the oxygen, as on the heart page, so saturation falls from 97.5% to 29%. Pressures come from the body page: about 100 mmHg in the alveolus, its own saturation curve after unloading (rounded to 20), and about 10 mmHg in the resting heart’s cells (Jameel et al. 2014), where myoglobin stays mostly loaded. The few mmHg often quoted are for working leg muscle.
- Each scene has its own scale and slowdown, both on the card. The enlargement is for a picture about 19 cm wide.
- Oxygen is drawn as slightly see-through glass, because it has no colour. A single molecule has no surface to see either way.
- Close-ups: the membranes are about to scale with haemoglobin, but the distances between them are far shorter than in life, the oxygen is drawn about twice too large, and most small molecules are left out. In life the molecule wanders at random. It is shown going straight. The shape of the enzyme that makes water (cytochrome c oxidase) is only suggested.
- The time for gas to cross the air sac, the barrier and the muscle cell, the second in the heart capillary and the skipped trips are estimates.

In the ride of the electric current:

- The clock is the conduction model's: every arrival is counted from the moment the SA node fires, in the recorded beat. At 72 beats a minute the wave reaches the AV node at 0.045 s, the bundle of His at 0.119 s, its fork at 0.134 s, the Purkinje fibres at 0.164 s, and crosses the wall of the left ventricle from about 0.200 to 0.232 s. The test compares the front with the model's lit wires.
- The heart is shown 300 times slower, all of it alike, so the pause at the AV node is as long as it should be compared with the rest. Only the close-up of the membrane is slower, and in the block only the wait is faster. The card says so.
- The wires are drawn on the lining and far too thick. The inside of the AV node, the bundle and the wall are drawings with their own scale: the tangle of fibres, the number of cells and the layers are illustrative. The turn of the muscle cells through the wall, from +60° inside to −60° outside, is the usual textbook value.
- In the membrane, the voltage on the card is the page's own action potential (`apV`). The channels open one after another only to make them visible. Ions are too large and far too few, and in life they do not move in straight lines.
- The last scene is the conduction model of Outside, seen from its left side, so the base lights up at the model's own times. The S wave falls in that scene. The ride leaves the Purkinje web a little before its end, so that it is out of the wall in time.
- The recovery is shown 60 times slower. The outer layer recovers about 0.06 s before the inner one. The order is real, and the size of the gap is chosen for the picture. The base and the apex recover alike here.
- In the block, the wave fades inside the node by a time chosen for the picture. The escape beat comes when the simulation's junction fires.

## On the heart page

`organs/heart.html` opens the current ride from its Conduction section, in a frame that loads on demand. With complete AV block chosen it opens the twin. The oxygen molecule's ride opens from the Coronary arteries section. Its texts from the body page's oxygen journey are copies too (`sections.coronary`), except the college and PhD texts of `unload` and `myoglobin`, which are about the heart instead of a leg muscle. The red cell's ride opens from the Anatomy section; its lung text is a copy of the body page's (`sections.anatomy.lung`), so change both together. The carbon dioxide ride opens there too, and its nine stops outside the heart are copies of the body page's `co2Out` journey, also in `sections.anatomy`. `../engine/ride-host.js` holds the few things they tell each other. The ride fills the window, with the page's own title and introduction, and its cards use the page's words at the reading level. In the wall the cells turn from +60° to −60° as a round textbook figure; one study measured +66° to −41°.

## On the gut and kidney pages

`organs/gut.html` and `organs/kidneys.html` open their rides with one piece of code, `RIDE ALONG JS`, the same in both. Change it in both: `tests/organ-rides-check.mjs` compares them. The texts from the body page's journeys are copies in `sections.anatomy` of each page, so change both together. *Back into the blood* has no middle school text there, because the body page's own is about sugar, so the high school one shows.

## The gut's ride, in `gut/`

`starch.html` follows the starch in a bite of bread from the swallow to the blood of a villus, in nine scenes on one clock. The gut page opens it from its Anatomy section.

- `simulation.js` is the model of `organs/gut.html`, copied unchanged between two marks. `recording.js` runs its toast meal once. The waves, the emptying of the stomach, the pylorus and the sphincter of Oddi are read from it.
- `shape.js` holds the outlines of the 3D digestive tract in `organs/gut.html` and turns them into ride coordinates (1 is about 9 cm). `rooms.js` builds the stomach; the bowel is the engine's `stretch`. `tract.js` has the five scenes in the tract, `villi.js` the villi (1 is about 0.4 mm) and, with other sizes, the microvilli (1 is about 0.4 µm), and `absorb.js` the membranes, the transporters and the capillary. `starch.js` joins them, with the card and the gauge.
- `model.js` is the tract of Outside and the map, drawn once and turned by dragging.
- `texts.js` is copied word for word from `organs/gut.html` and the bite's journey in `static/body-text.js`.

Illustrative:

- Times: the bite reaches the stomach after 8 s and leaves it after 35 minutes, as in the body page's bite journey. The scenes in the jejunum and at the villi are set at 45 and 50 minutes, within that journey's 15 minutes for the small intestine. The time to cross the cell and to enter the capillary is an estimate. The waits between scenes are skipped, and the clock counts them.
- The gauge *Still starch* is a rounded curve chosen for the picture: about 30% is cut by saliva before the bite leaves the stomach, most of the rest in the duodenum, none is left at the brush border. The share for saliva is uncertain: a laboratory model of the stomach found up to 80% of bread starch cut in the first 30 minutes (PMID 29260815).
- How often waves come, and how strong they are, is the model's. That a stomach wave takes 14 s from the body to the pylorus, how far it narrows the stomach, and how wide the pylorus opens are chosen. The bite goes through at the first opening after it arrives; in life most of it is thrown back many times.
- The lower sphincter and the pylorus are drawn as rings of six cushions. The bowel is shown wider and emptier than it is, so that there is something to see, and the hairpins of the jejunum are rounded.
- Starch, sugars, crumbs, bile and juice are drawn far too large and far too few. Their colours are only for telling them apart. The cell is far thinner than in life, and the shapes of the transporters and of the enzyme are only suggested. Two sodium ions enter with each glucose.

## War of the microbiome, in `gut/` (in development)

`microbiome.html` follows a spore of *C. difficile* through a healthy gut (seven stops), `microbiome-antibiotics.html` the same spore after a course of antibiotics (eight). The words are the high school texts of `lab/microbiome-ride-script.md`; the page that shows the ride gives it those of the other three levels. In the lab that is `lab/microbiome-levels.html`, with the words in `lab/microbiome-words.js`; on the site it will be the gut page.

Both use:

- `spore.js`, the traveller, asleep in the stomach and woken in the small intestine. Both are those of `tract.js`, which can now start at another minute.
- `microbes.js`, the community of `organs/gut.html`, copied unchanged between two marks: groups, shares, number of species, butyrate.
- `colon.js`, the ileocaecal valve and the caecum (1 is about 9 cm).
- `crowd.js`, the crowd (1 is about 4 µm): 1,750 bacteria in a box that moves on with the eye. One that leaves on one side comes in on the other, hidden in the haze. Beyond 1.7 they are painted together, by colour and depth. Nearer ones are drawn one by one, in order with the traveller.
- `lining.js`, the lining with its two layers of mucus (1 is about 10 µm).
- `microbiome.js`, which joins the scenes, with the card and the gauge. `data-gut` on the page says which gut it is.

`residents.js` has the later stops of the healthy gut, `infection.js` those after antibiotics: the feast, the toxins and the inside of a cell (1 is about 10 nm), the neutrophils, the treatment and the return of the residents.

**Size:** the owner allowed the healthy gut 80 KB instead of 60, and the one after antibiotics 85, for their many kinds of scene. They have just under 80 and 83.

Illustrative:

- The stomach is shown 90 minutes after the meal. Before that the page's model has a pH near 5, where active cells survive about as well as in buffer (Jump et al. 2007).
- The healthy crowd is about as dense as stool, 10¹¹ bacteria per gram (Sender et al. 2016). The caecum itself holds fewer. Room is left along the way, so that the traveller can be seen.
- After antibiotics one in eight is left, chosen for the picture. In patients with the infection the main groups were 100 to 1,000 times fewer than in healthy people (Louie et al. 2012), which would leave nothing to see. The shares of the groups are the page's, and so are the 105 and 190 species. How they climb back is drawn evenly.
- Bacteria, spores, molecules, toxins, neutrophils and IgA are drawn to be told apart. Molecules are far too large. The sizes of the bacteria and the neutrophils follow measurements ("What only the pictures show" in the script). For the spore and the lining cells none was found. The bacterium that is followed is 6.5 µm long but seen at an angle, so that it fits on a phone. The inner mucus is drawn far too thin, the crypts and the capillaries are left out, and goblet cells are placed by eye.
- "Its growth", "The barrier" and "Water lost" are not measurements. One cell becoming eight, and ten active cells, stand for very many.
- Inside the cell a part of toxin B leaves the bubble and the rest stays in it. That has a source. So has the spore forming near one end of the rod.
- The one spore left to follow in the last stop is there for the eye.
- The times past the stomach, and how fast the close-ups run, are estimates.

## The kidney's rides, in `kidneys/`

`water.html` follows a water molecule out in the urine, an hour after a litre of water. `water-little.html` is its twin after 12 hours without any, where the molecule goes back into the blood from the collecting duct. A row of two links changes between them. The kidney page opens both from its nephron figure.

- `simulation.js` is the model of `organs/kidneys.html` with its nephron, copied unchanged between two marks. `recording.js` settles it for the ride (the page's own steps: *drink a litre*, or *no water*) and gives, at every place of the nephron, the share of the filtrate that is left, its osmolality and that of the tissue around it.
- `shape.js` holds the outlines of the page's kidney and nephron with the depths of its 3D models. `vessels.js` has the arteries, the arteriole, the capillaries (1 is about 23 µm), the filter (1 is about 100 nm), the principal cell (1 is about 10 nm) and the vein; `nephron.js` the way from Bowman's space to the end of the collecting duct (1 is about 75 µm) and from the papilla down the ureter. `water.js` joins them, with the card and the gauge.
- `model.js` is Outside and the map: the kidney cut open, and one nephron beside it, enlarged. The nephron has the colours of what is in it, as on the page.
- `texts.js` is copied word for word from `organs/kidneys.html` and the drop's journey in `static/body-text.js`.

What moves: 60 molecules of water and 40 of salt start in the tubule. Each is taken back, out through the wall, at the place where the model's share falls below its own. So in the ascending limb only salt leaves. The wall has the colour of the osmolality around it, and the gauge that of the fluid in the tubule.

Illustrative:

- Times: from the arteriole to the ureter they are those of the body page's drop journey. The time in the renal artery and, for the twin, in the cell, the vasa recta and the vein are estimates.
- The model gives the osmolality of everything dissolved. The violet salt follows its share up to the loop. What leaks into the descending limb (mainly urea) is left out.
- The straight limbs and the collecting duct have two fifths of their length. The tubule is wider and emptier than in life. The place where the twin's molecule leaves the duct is chosen.
- Molecules are drawn far too large. The oxygen of water is blue, so that it is not taken for a red cell. The lining of the capillary is drawn as balls, though it is a cell and not one membrane. The principal cell is far too thin. In the filter the window (60–100 nm) and the slit (30–45 nm) have their size, but the basement membrane is drawn a third as thick as it is (about 290 nm) and the foot processes are narrower than in life.
- How far the ureter closes behind the urine, and how fast, is chosen.

## The other rides

Organ pages open these with `RIDE BUTTONS JS`, the same code on all seven (`tests/ride-buttons-check.mjs` compares it). They keep their own title, introduction and words, at one reading level, because a card describes its picture and changes with the ending, and one ride can lead to another. The page only adds a sentence when the reader has changed something. The buttons are on the heart page (adrenaline under Conduction, plaque under Coronary arteries), the gut page (lipids and amino acids), the kidney page (drug, glucose, sodium and urea) and the liver, muscle, spleen and pancreas pages (cholesterol, calcium, ageing, insulin).

Each page says in its introduction what is illustrative. Their texts are excerpts of the site's pages (`<ride>-texts.js`, or `texts.js`), and `check.mjs` checks that they still are.

| Ride | What it follows | Illustrative or left out |
|---|---|---|
| `heart/adrenaline.html` (`#rest`, `#surge`) | A hormone to a β1 receptor on a pacemaker cell, then the electric wave of the next beat | Sympathetic tone is 0 and 0.9 in the heart model. That is not a dose or an onset time |
| `heart/plaque.html` (`#intact`, `#rupture`) | One patch of the LAD's wall over 30 years | The years and the narrowing are one possible course. Rupture is possible, not inevitable |
| `gut/amino.html` (`#protein`, `#urea`) | Nitrogen from a peptide to a blood protein or urea | Small veins and the steps in between are skipped |
| `gut/insulin.html` (`#breakfast`, `#fasting`) | Insulin from an islet to a muscle receptor, then glucose through GLUT4 | Counts of molecules and transporters. The beta cell gets glucose of 5 and 7 mmol/L |
| `gut/lipids.html` (`#muscle`, `#storage`) | A fatty acid through lymph to muscle or a fat cell | The way of the lymph on the map. The heart and lungs are skipped |
| `kidneys/drug.html` (`#digoxin`) | Propranolol or digoxin from the gut to the kidney | The liver's share on the first pass is Q·X/(Q + X) ÷ Q from `explore/pharmacology.html`: 70% and 2%. We follow a molecule that gets through |
| `kidneys/glucose.html`, `glucose-high.html` | A glucose molecule back into blood, or into urine | Blood glucose is 95 and 360 mg/dL in the kidney model |
| `kidneys/sodium.html`, `sodium-loop.html` | A sodium ion through NKCC2, or past it when a loop diuretic blocks it | Both use the same water load. Neither way stands for all filtered sodium |
| `kidneys/urea.html`, `urea-little.html` | Urea from a liver cell to urine, with one turn of recycling when water is short | Water drives the readings, not the fate of one molecule |
| `liver/cholesterol.html` (`#wall`) | Cholesterol in VLDL and LDL, to a liver cell or the wall of a coronary artery | The three hours, and the enlarged cargo |
| `muscles/calcium.html` | A calcium ion from its store to troponin and back in one twitch | The ion's path. The numbers come from the muscle page's model |
| `spleen/ageing.html` (`#bilirubin`) | Two red cells at one slit, then iron to marrow or bilirubin to bile | The clock. The pair shows two outcomes, not how often cells are trapped |

`engine/lobule.js` is the small picture of a liver lobule in the amino acid and urea rides.
