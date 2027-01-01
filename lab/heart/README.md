# Coronary arteries and ECG

[Open the standalone simulator](index.html) from disk or on the site. Its viewer, controls and expandable layout use the [voice simulator stylesheet](../../experiments/src/larynx/style.css). The old lab URL forwards to this page. The [live heart page](../../organs/heart.html#coronary) stays separate.

## Explore the tree

1. Drag or use the arrow keys to rotate. Use the wheel or + and − to zoom. Home resets the view. Hide Labels and Flow for the bare arteries. Choose Left only or Right only to isolate a tree.
2. Select a vessel, a label or an entry in Branch. The panel names the parent and describes the course. Distance dims the far side. Mint highlights the selection.
3. Choose Back and change dominance. Compare [right dominance](index.html?view=back) with [left dominance and a ramus](index.html?view=back&dom=left&ramus=1). Under Anatomical variants, change the SA nodal origin independently.
4. Try a [proximal LAD block](index.html?occl=ladProx&sten=100). The ring shows the residual lumen. Forward markers stop in the blocked segment and its descendants. Hide ECG for an anatomy-only view. Pause and rotate, change rhythm or save the view with the current leads.

## What the model represents

The default cast has 54 selectable paths, including separate segments of longer arteries. An intermediate ramus adds one. These counts describe the drawing. Branch numbers, calibres and courses vary between people.

| Origin | Examples shown |
| --- | --- |
| Left main | Left anterior descending (LAD), circumflex (LCx), optional ramus intermedius |
| LAD | Three diagonals with divisions, right ventricular branches and seven anterior septal perforators |
| LCx | Three obtuse marginals with divisions, left atrial branches, optional SA nodal branch |
| Right coronary artery (RCA) | Conus, right atrial and ventricular branches, acute marginals, usual SA nodal branch |
| Inferior surface | Posterior descending artery (PDA), its ventricular branches and five posterior septal perforators, posterolateral artery (PL) and divisions, AV nodal artery at the crux |

Right dominance supplies PDA and PL from RCA. Left dominance supplies both from LCx. In the co-dominant example the PDA arises from RCA and PL from LCx. The AV nodal branch arises from proximal PL in the right-dominant example and from the vessel reaching the crux in the other two. The cast omits the aorta, wall, veins, microcirculation, anastomoses and rarer variants.

The [site text](../../text/heart.txt) and [evidence ledger](../../fact-check/ledger.json) describe the primary branches and common variants. See [Khawaja et al.](https://doi.org/10.31083/j.rcm2502066) for the left main, [Elhakim et al.](https://doi.org/10.31083/rcm47426) for LCx and marginals, [Wu et al.](https://doi.org/10.1161/JAHA.123.032851) for dominance, [Vikse et al.](https://doi.org/10.1371/journal.pone.0148331) for SA nodal origins and [Kawashima and Sato](https://doi.org/10.1016/j.ijcard.2018.07.022) for the AV nodal artery. These sources inform the branching patterns. The coordinates are hand-authored and need anatomical review against reference imaging. The model cannot identify an individual's anatomy or predict a clinical ECG.

## Implementation and checks

- The checked-in scripts work without a build or network. Run `node lab/heart/copy-simulation.mjs --check` to check the heart equations against the live page. Run without the flag to refresh after reviewing upstream changes. The generator adapts the two nodal effects to the selected arterial sources.
- One heart supplies time in seconds, ventricular volume in mL, pressure in mmHg and ECG potential in mV. Each lead ends at the displayed time. The 1.5 s window uses the heart page's lead layout, trace sampler, waveform and ST model. The activity presets use the site's representative vitals. A complete block can retain a small collateral supply estimate. The white dots show relative forward flow and recycle within each segment.
- Each child starts on a sampled parent knot. The model applies shortening and twist to all paths, including inward septal chords, and copies each moving fork from its parent. A depth buffer resolves crossings and identifies the vessel at the pointer. The lower detail tier samples each curve twice per interval instead of three times. Export uses full detail. The host compatibility method toggleVeins has no effect.
- Run `node lab/tests/lab-check.mjs heart`. It serves both pages locally, compares matched states, saves desktop and phone captures, checks each fork and taper through rotation at two volumes, and exercises nine lesion sites in every combination of dominance and optional branches. It compares the plotted lead samples with the live simulation through rhythm changes and a block. It also checks touch, keyboard control, export and reduced motion.
- Timing uses warm batch medians for the arterial renderer at 60 simulation ticks per second with 30 paints per second. It excludes the separate ECG panel and shared simulation. Physical phone performance and sustained interaction need owner review.
