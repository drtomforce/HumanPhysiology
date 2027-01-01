# Coronary arteries and ECG

Open [the lab copy](index.html#coronary) or [the live reference](../../organs/heart.html#coronary) from disk. Use Full view to see all the controls.

## Interface and comparison plan

Both versions use the heart page's own simulation. Time is in seconds, ECG potential in mV, chamber volume in mL, pressure in mmHg and rate in beats/min. The page calls Cor3D.step(dt, real) and draw() on visible frames. Heart.S.t, P and V give the electrical history, Vlv and the beat's end volumes set shortening, and Pa, Plv and el drive the moving blood markers. The marker speeds are illustrative. Heart.S.dom, occl and sten control the tree and lesion. syncOccl() follows lesion and dominance changes. focusPart() and toggleVeins() use the page's selection and layer controls.

Keep lm, lad, d1, lcx, om, rca, pda, gcv, cs, acv, myocardium, ra, la, aorta, pulmonaryTrunk, pulmonaryVeins, svc and ivc as part IDs. The lesion sites are the keys of OCCL_LABEL, distinct from part IDs. Keep AHA segments 1–17 and rv.

Compare at the same simulated time and camera angle on desktop and phone, with normal supply and a blocked proximal LAD. Check the full and reduced meshes, movement, picking and export sizing. Then compare ECG samples in the same 1.5 s window as the page strip across playback and rhythm changes. Check each selectable lesion under all three dominance settings.

## Reproducing the baseline

Run `node lab/heart/copy-page.mjs` to refresh the host after reviewing changes to the live page. The Guide identifies an organ by the path `organs/heart.html`, so the entry page forwards the query and fragment to that path inside this directory. The checked-in copy needs no build or network. This refresh leaves model.js untouched. The initial extraction for pixel comparison is in commit de87745.

Run `node lab/tests/lab-check.mjs heart` from the repository root. The test serves the actual site page beside the lab, holds both page clocks, applies the same inputs and saves paired captures in the printed directory. The benchmark alternates warm runs of step and draw at 60 ticks per simulated second, excluding the page-wide simulation. Before the coronary changes the front, left and back captures were pixel-identical at both widths. In Chromium the live page measured 6.87 / 35.14 ms per frame and the extracted model 7.21 / 38.30. Both dropped from 2,218 faces to 791 even at desktop speed. These are setup measurements, above both targets.

## Rendering

The lab keeps the page's R3D.scene mesh construction, transformations and gesture handling. The heart draws shaded triangles into a reusable colour, depth and part buffer. The same depth test hides vessels behind the wall and locates surface labels. The texture is slightly softer and silhouettes can show stepped edges. The moving surface uses up to 450 raster rows (300 at low detail). Canvas text and vessels use the screen scale. Export uses full detail and the requested pixel ratio. A 60 Hz simulation advances markers every tick and paints the whole beating model at 30 Hz, with immediate draws on pause and export. The renderer alone measured 2.84 / 4.47 ms per simulation tick (2,218 / 791 faces).

## Trying this version

1. Open [Coronary arteries](organs/heart.html?view=full#coronary). In the camera row, **12-lead ECG** switches the strip on and off without changing the model or the selected vessel. Spin starts off. Pause, turn and select vessels as on the live page.
2. Try a [proximal LAD block](organs/heart.html?view=full&occl=ladProx#coronary). At **Narrow an artery**, reduce the narrowing. Compare the moving markers, wall colour, lumen and ST labels. The blocked segment and all branches below it have zero forward motion. A small allowance for collateral supply remains in the page's estimate. It is never drawn as flow through the clot.
3. Switch dominance and choose Back. The posterior descending and posterolateral branches change parents according to the site's tree. The moving junctions use the same coordinates on both sides of each fork.
4. Choose a rhythm under Conduction, then return to the heart. Every lead ends at the simulation time of the displayed pose. The ECG uses the page's GRID12, trace, Heart.ecg and Heart.stFor. The translucent strip has its own space on the heart canvas, clear of the arteries. Its dimensions are schematic. The larger ECG in the page retains its original scale.

## Integration and limits

Keep the existing page simulation, clock, figure registration, vessel inspector, dominance and lesion controls. The owner can inline createCoronaryModel at the original vesselDefs, pass the dependencies listed in copy-page.mjs and retain the extra height option on the organ's local makeCanvas. The shared engine and R3D need no changes. The layer button is local to this figure. Reset restores the layer. Saving the layer setting with a shared link or settings file remains open.

The current set of arterial paths comes from the live model. It includes two diagonals, one obtuse marginal, the conus and SA nodal branches, an acute marginal, the PDA and the posterolateral branch. Smaller branches share their parent's inspector and lesion behaviour. The tree is incomplete. In particular, septal perforators and the AV nodal artery are absent. Ostial positions, courses, widths, taper and colour are schematic. A fixed endpoint on the atrium and the roots need review against the moving surfaces. The cross-section illustrates thickening. Marker velocity is relative, and markers are recycled within individual segments. The model does not trace a single cell through a fork.

Use the [heart page's text](../../text/heart.txt) and [source list](../../fact-check/sources.json) for the next anatomy review. The page cites [Wu et al.](https://doi.org/10.1161/JAHA.123.032851) for dominance, [Cerqueira et al.](https://doi.org/10.1161/hc0402.102975) for segmentation and [Pereztol-Valdés et al.](https://doi.org/10.1093/eurheartj/ehi496) for the relationship to coronary arteries. These sources do not validate the coordinates in this prototype. Electrical timing follows electrical(), mechanics() and ecg() in the live organ script. Flow uses the live pressure and activation terms. The site names Klabunde and Guyton & Hall chapter 21 in the coronary section. No independent timing calibration has been added.

## Verification

With the ECG visible, the lab measured **2.30 / 8.33 ms per simulation tick** at desktop speed and 4× CPU slowdown in a warmed Chromium run. The same run measured 7.72 / 44.40 for the unchanged page. These are medians of batch averages, including ticks between redraws. They do not measure drag latency or sustained frame rate on a physical phone.

The lab check compares plotted voltages and lead labels with the page's own ECG after rhythm changes, pause, a quarter-speed export step at double resolution and reset. It checks all nine lesion sites under three dominance settings, rotating fork connections, relative left coronary flow, touch and keyboard rotation. The screenshots are generated outside the repository. The page-wide quick checks and heart scenarios are separate. On a browser that blocks local files, serve the repository over HTTP and point the live ECG test at the served heart page.
