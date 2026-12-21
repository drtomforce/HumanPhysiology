# Spleen lab

Open index.html from disk. Compare the whole organ with Section and Magnified pulp, then follow a red cell. Both pages read the same inputs from the link. Rotation and a selected structure are local to each page.

- `simulation.js` copies the deep dive’s `filt(P)`. Length is in cm. Membrane loss and parasitaemia are percentages. Sickle cell disease and splenectomy are switches. `Sim.F` supplies effective length, filtering passes per day, probability of removal per pass, platelet pooling and the survival fraction at each day of age. `Sim.R` is the healthy reference.
- `buildSpleen()` and `buildSlits()` provide the diagrams. The shell follows the reference outline, scaled to 0.4–1.55 times resting size. Its depth, the cut plane and magnification are illustrative. With removal the vessels remain for orientation. The slit wall stays visible as an inactive reference.
- `advance(dt)` takes seconds. Activity scales animation speed with cardiac output. The diagrams and projected meshes share marker and cell coordinates. Cell trapping is exaggerated as in the deep dive. Cell counts on screen cannot be used to estimate clearance. The per-pass readout uses the unscaled calculation.
- `parts.js` maps the reference selection IDs to labels and explanations. The two projections share selection, flow visibility and playback. Cell projections are reused by shape, deformation and camera angle.

Review a healthy 11 cm spleen, enlargement at 20 cm and removal. Compare lifespan before and after membrane loss. In the slit view inspect the narrowing disc, retention and macrophage uptake.
