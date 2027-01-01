# Preparing the coronary stenting simulator

[Try the prototype](coronary-pci.html) · [Original artery viewer](index.html)

## The first teaching question

**Why can opening a short narrowing change flow through an entire tree, and why might the ECG lag behind?** The prototype follows a single uncomplicated example of balloon-expandable coronary stenting. The tree shows *where* the intervention acts. A magnified longitudinal section shows *what* changes at that site.

Start with the proximal LAD and the default 90% diameter narrowing. Follow the stages, then change the residual narrowing in the After view. Compare the same example in the distal RCA under different dominance settings.

| Stage | What the learner sees | What the model does |
| --- | --- | --- |
| Before | Plaque narrows the lumen. A ring locates it in the rotating tree. | Settle the starting supply deficit for the selected territory. |
| Delivery | A folded balloon carrying the crimped stent moves along a guidewire. | Retain the baseline lesion. Ignore the flow resistance of the delivery system. |
| Inflation | The mesh expands against the wall. Plaque is displaced. | Hold the simulation clock and ECG and suppress forward markers in the segment and its descendants. Avoid triggering the heart model's complete infarct response. |
| After | The balloon deflates and is withdrawn. The expanded mesh remains. | Use the selected residual narrowing. Recalculate supply capacity and let the existing ischaemia signal relax. Retain the preceding ST samples on the rolling ECG. |

The default change from 90% to 10% diameter narrowing leaves 1% and 81% of reference lumen area respectively. For a circular lumen, the remaining area fraction equals the square of the remaining diameter fraction. **These percentages describe geometry.** They do not determine actual flow, perfusion, immediate ECG recovery or clinical success. The residual narrowing is an input to an example, never a recommended target.

## Decisions for the next build

1. **Place the lesion precisely.** Store a branch identifier, distance along the moving centreline and lesion extent. Resolve upstream branches, downstream branches and branches arising inside the treated interval separately. Draw the expanded mesh along the true curve and depth-test it at crossings. The current 3D marker is a locator. The detailed cutaway uses a straight tube.
2. **Model a timed inflation.** Keep balloon occupancy, plaque burden, residual lumen and downstream resistance separate. Add a reversible pressure and flow response on the heart clock. Distinguish a brief interruption from sustained occlusion and retain a separate collateral contribution. Review the assumptions before allowing the ECG to advance during inflation.
3. **Separate epicardial patency from tissue perfusion.** Compare an uncomplicated result with persistently poor microvascular flow despite an open artery. Calibrate the electrical response independently. Keep measured, inferred and illustrative values clearly identified.
4. **Add side-branch cases.** Begin with the LAD and first diagonal. Test a branch arising before, within and beyond the treatment interval. Consider the left main bifurcation only after side-branch behaviour is reviewed. Keep total occlusions, dissections, thrombus, restenosis and antithrombotic decisions outside this first model.
5. **Validate before site integration.** Ask an interventional cardiologist to review the geometry, device depiction, territory mapping and limitations. Compare pressure, flow and ECG trends against appropriately licensed examples. Check on physical phones, including reduced motion. Keep the standalone voice-box layout and reuse one heart clock.

## Verification and reproducibility

The offline prototype uses the existing coronary viewer as its source. It changes no published page. In `pci-source`, run `python3 build.py` to recreate the single HTML file and `node check.cjs` to run the browser checks where Playwright and Chromium are available. The test serves the document from memory with external requests blocked.

The checks cover the nine selectable targets in three dominance patterns at desktop and mobile widths, plus layout at 320 pixels. They test branch flow during inflation, residual area choices, restart, pause, clock continuity and retention of pre-intervention ST samples. The tests verify implementation behaviour. Patient outcomes and real-world timing remain unvalidated.

## Review references

- [NHS overview of coronary angioplasty and stent insertion](https://www.nhs.uk/conditions/coronary-angioplasty/) for the patient-facing mechanism and scope.
- [NHLBI overview of stents](https://www.nhlbi.nih.gov/health/stents) for stent function and potential complications.
- [2021 ACC/AHA/SCAI guideline on coronary artery revascularization](https://doi.org/10.1161/CIR.0000000000001038) for subsequent clinical review of indications and limitations.
- The site's heart equations and coronary anatomy notes are the source for the educational flow and ECG behaviour. The example percentages, cutaway geometry and display timing are design choices.
