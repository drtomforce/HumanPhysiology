# Coronary arteries and ECG

Open [the lab copy](index.html#coronary) or [the live reference](../../organs/heart.html#coronary) from disk. Use Full view to see all the controls.

## Interface and comparison plan

Both versions use the heart page's own simulation. Time is in seconds, ECG potential in mV, chamber volume in mL, pressure in mmHg and rate in beats/min. The page calls Cor3D.step(dt, real) and draw() on visible frames. Heart.S.t, P and V give the electrical history, Vlv and the beat's end volumes set shortening, and Pa, Plv and el drive the moving blood markers. The marker speeds are illustrative. Heart.S.dom, occl and sten control the tree and lesion. syncOccl() follows lesion and dominance changes. focusPart() and toggleVeins() use the page's selection and layer controls.

Keep lm, lad, d1, lcx, om, rca, pda, gcv, cs, acv, myocardium, ra, la, aorta, pulmonaryTrunk, pulmonaryVeins, svc and ivc as part IDs. The lesion sites are the keys of OCCL_LABEL, distinct from part IDs. Keep AHA segments 1–17 and rv.

Compare at the same simulated time and camera angle on desktop and phone, with normal supply and a blocked proximal LAD. Check the full and reduced meshes, movement, picking and export sizing. Then compare ECG samples in the same 1.5 s window as the page strip across playback and rhythm changes. Check each selectable lesion under all three dominance settings.

## Reproducing the baseline

Run `node lab/heart/copy-page.mjs` to refresh the host after reviewing changes to the live page. The Guide identifies an organ by the path `organs/heart.html`, so the entry page forwards the query and fragment to that path inside this directory. The checked-in copy needs no build or network. The optional `--extract` creates a **missing** model.js from the live tree. Never overwrite the working model with the reference.

Run `node lab/tests/lab-check.mjs heart` from the repository root. The test serves the actual site page beside the lab, holds both page clocks, applies the same inputs and saves paired captures in the printed directory. The benchmark alternates warm runs of step and draw at 60 ticks per simulated second, excluding the page-wide simulation. Before the coronary changes the front, left and back captures were pixel-identical at both widths. In Chromium the live page measured 6.87 / 35.14 ms per frame and the extracted model 7.21 / 38.30. Both dropped from 2,218 faces to 791 even at desktop speed. These are setup measurements, above both targets.

## Rendering

The lab keeps the page's R3D.scene mesh construction, transformations and gesture handling. The heart draws shaded triangles into a reusable colour, depth and part buffer. The same depth test hides vessels behind the wall and locates surface labels. The texture is slightly softer and silhouettes can show stepped edges. The moving surface uses up to 500 raster rows (300 at low detail). Canvas text and vessels use the screen scale. Export uses full detail and the requested pixel ratio. A 60 Hz simulation advances markers every tick and paints the whole beating model at 30 Hz, with immediate draws on pause and export. The renderer alone measured 2.84 / 4.47 ms per simulation tick (2,218 / 791 faces).
