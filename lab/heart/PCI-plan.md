# Preparing the coronary stenting simulator

[Try the prototype](coronary-pci.html) · [Original artery viewer](index.html)

## Finding the right coronary artery

[Open the catheter lab](coronary-pci.html?mode=catheter). The exercise assumes right radial access with a sheath already in place. It starts a new example with an 80% diameter narrowing in the proximal RCA. The access path is constrained. Puncture, entry into other vessels, patient-specific arch anatomy, friction, torque transmission, force and device selection are outside this model.

1. Explore the access route with the wire and catheter sliders. The advance button plays one section at a time. When the wire is removed the catheter takes its illustrative curve. The later stent delivery wire is a separate device.
2. In the root view, drag vertically to move the shaft and horizontally to turn it. The arrow keys work when the image has focus. Compare AP, LAO and RAO. Two points that appear to touch in one projection may be separated in depth. Turn off **Roadmap** to hide the target and alignment hints.
3. Compare a nonselective contrast cloud with selective filling of the moving right coronary tree. In the simulation, deep seating or wall contact dampens the trace and disables contrast. Leaving the opening clears confirmation. **RCA stenting** carries the same heart clock and lesion into the existing stent close-up. The **Stenting** tab remains available for independent exploration.

The root is a schematic sinus with a single target. The model tests the tip against a small 3D region, independent of camera angle. Shaft travel and rotation are unitless. The pressure strip displays the heart model's aortic pressure history with an illustrative damping effect applied to the displayed window according to current contact. The ECG uses the same clock. Selective contrast travels by cumulative resting distance from the RCA origin through the actual branch attachments, then fades. Paused injections show a still frame. Neither the pressure display nor simulated contrast establishes safe positioning or injection in a patient.

Before extending to other routes or catheter shapes, compare the modeled projections, engagement cues and waveform changes with reviewed angiograms and catheter pressure recordings. The device mechanics and contrast timing have no clinical calibration.

## Manual positioning

Use **↑** to advance and **↓** to withdraw the wire or catheter. When the wire reaches the ascending aorta, the keys control the catheter. Remove the wire with the on-screen button, then use **←** and **→** to rotate the catheter at the root. The image does not need focus.

Choose **Position stent**. In Delivery, move the stent along the wire with **↑** and **↓** or the on-screen buttons. **→** and **←** also advance and withdraw the stent. Its white end markers move independently of the fixed gold treatment boundaries. Inflation unlocks only while both ends align. The exercise models the last part of delivery within the selected segment. Exact alignment is a teaching constraint. The guidewire crossing and starting position are assumed.

## ECG and withdrawal

The RCA handoff keeps the angiogram in view. The default card shows twelve ECG leads from the same clock as the angiogram. Use **Reveal stenting card** to inspect the cutaway, lesion settings and directional alignment feedback. **Show ECG** hides the teaching aids again without changing device position. In the ECG view an unsuccessful expansion attempt leaves the stent in Delivery without showing the direction to move.

After balloon deflation, review the final image and use **↓** or **Withdraw catheter**. The first movement removes the coronary wire and disengages the guide. Continue with the key, button or slider until the catheter clears the radial sheath. The model leaves the stent in place and the sheath at the wrist. The ECG continues and the case log remains available until reset. The return route is schematic and does not model access-site closure.

## Comparing images and tracking contrast

Choose a case before the first injection. The examples pair eGFR values of 90 and 30 mL/min/1.73 m² with exercise targets of 100 and 40 mL respectively. The pairings are arbitrary teaching choices. **There is no calculation of a safe contrast volume, kidney injury risk or patient dose.**

- **Puff** spends 2 mL on a short view of the root or proximal vessel. **Cine** spends 6 mL on a longer acquisition. Both add to the total even when contrast misses the opening. The target is a prompt for review. Cancelling an injection leaves the totals unchanged.
- Choose **Last image** to hold a representative still at the original projection. Choose **Live view** to return. The ECG continues during review. The case log keeps smaller stills so you can compare an earlier image with the latest one. Review consumes no contrast or simulated radiation.
- Choose **Angiography** in the stent exercise. This view assumes an engaged catheter for the selected coronary tree. Compare **Before** with **Delivery** in the same projection. Watch the guidewire and marker bands while the contrast clears. Injection is disabled during the simulated inflation. In **After**, acquire another run and open **Case log** to compare the lumen. The saved frame retains the geometry at acquisition. A new stage or projection clears the live contrast.
- **Retry**, navigation between exercises, target changes and **Restart** preserve the case totals. Header **Reset** or reloading the page clears them. The case is held locally in memory.

The fluoroscopy timer follows the visible live X-ray view on the simulation clock, excluding pauses, image review, open dialogs and cine acquisition. The air kerma illustration assumes 0.2 mGy per fluoroscopy second and 4 mGy per cine run. It does not account for equipment settings, patient size, geometry, overlapping fields or automatic exposure control. The illustration shows why time and acquisition count convey different information. The example constants, puff reach and contrast washout need clinical review.

## The first teaching question

**Why can opening a short narrowing change flow through an entire tree, and why might the ECG lag behind?** The prototype follows a single uncomplicated example of balloon-expandable coronary stenting. The tree shows *where* the intervention acts. A magnified longitudinal section shows *what* changes at that site.

Start with the proximal LAD and the default 80% diameter narrowing. This starting point lets the resting model meet demand before the balloon interrupts supply. Follow the stages, then change the residual narrowing in the After view. Compare the same example in the distal RCA under different dominance settings.

| Stage | What the learner sees | What the model does |
| --- | --- | --- |
| Before | Gold highlights the narrowed section of the moving tree. Mint marks the tracked branch. | Settle the starting supply deficit for the selected territory. |
| Delivery | A folded balloon carrying the crimped stent moves along a guidewire. | Retain the baseline lesion. Ignore the flow resistance of the delivery system. |
| Inflation | The mesh expands against the wall. Plaque is displaced. | Keep the heartbeat and ECG running. At full inflation suppress forward markers from the balloon onward. Branches arising before the balloon retain their supply. Avoid triggering the heart model's complete infarct response. |
| After | The balloon deflates and is withdrawn. The expanded mesh remains. | Use the selected residual narrowing. Recalculate supply capacity and let the existing ischaemia signal relax. Retain the preceding ST samples on the rolling ECG. |

The default change from 80% to 10% diameter narrowing leaves 4% and 81% of reference lumen area respectively. For a circular lumen, the remaining area fraction equals the square of the remaining diameter fraction. **These percentages describe geometry.** They do not determine actual flow, perfusion, immediate ECG recovery or clinical success. The residual narrowing is an input to an example, never a recommended target.

## Try three positions in the proximal LAD

Choose **Close-up**, select the **first diagonal (D1)** and compare Inflation with After. In this example D1 leaves the segment at 84.8% of its resting length. The numbers are coordinates on this drawing, not anatomical measurements or device sizes.

| Lesion centre | Stent span | Where D1 arises | At full inflation |
| --- | --- | --- | --- |
| 50% | 50% | Beyond the end | Forward supply to D1 is interrupted upstream. |
| 74% | 30% | Within the treated interval | The balloon covers the opening. The mesh remains after deflation and D1 stays open in this uncomplicated example. |
| 93% | 12% | Before the start | D1 retains forward supply while the distal LAD loses it. |

Set the span first. The centre stays inside the allowable range for that span. Moving the slider changes the example at the current stage and resets the prior ischaemia history. The track is referenced to the resting centreline. The renderer follows the same material points through each contraction and shades the lattice on the visible tube surface with depth testing at crossings. The mesh is illustrative. The magnified section shows one tracked opening rotated into view when it lies within the cutaway.

The model classifies each direct branch by its origin and passes that classification to its descendants. It filters the existing ECG territory map where the site has a separate segment, for example D1. Several smaller branches still share a territory and have no independent ST signature. Covered branches are assumed patent after uncomplicated deployment.

## Watch the timed example

1. Choose **Demo hold** before inflation. The choices of 4, 8 and 12 simulated seconds and the 0.7 second animations are display settings. These are not clinical inflation times.
2. Select **Inflation** with playback running. When the balloon fills the narrowed lumen, the countdown starts. **Deflate now** ends the hold early. Otherwise the balloon deflates automatically. Pausing or changing playback speed affects the timer and the heart together. With reduced motion or playback paused, selecting a stage displays its end pose. Press **Play** to advance time.
3. In **Flow and ECG response**, compare the teal supply curve with the amber ST trace. The default lead is V5. Change leads to compare the same 24 seconds of history. The selected lead is also highlighted in the 12-lead strip.
4. Pause shortly after deflation. The default case shows restored forward supply while ST depression is still resolving. Restart to clear both histories. Choosing After directly skips the preceding interruption.

### Assumptions and limits

The [heart page](../../organs/heart.html) supplies the pressure, demand, flow reserve and ischaemia equations. The laboratory version applies changing balloon occupancy to the equivalent diameter used by the flow calculation. Plaque severity, balloon occupancy and the example residual narrowing are separate. The model keeps its original minimum downstream resistance. A temporary obstruction never sets the permanent lesion severity to 100%.

Forward supply is an estimate of the fraction of demand the artery can meet, capped at 100%. The pressure ratio estimates the forward-flow contribution to distal pressure relative to aortic pressure at full dilation. It excludes collateral pressure. Neither curve represents an invasive measurement. A small allowance from the existing model supports tissue supply when forward capacity is very low. Only forward flow drives the vessel markers.

The ECG uses the original reversible ischaemia signal and its illustrative 2.5 second time constant. The simulator retains prior ST samples so deflation cannot change already plotted beats. This illustrates one possible direction of ST change. It cannot predict ST polarity, magnitude, onset or recovery in a patient. A brief balloon interruption does not activate the permanent occlusion template. Clinical calibration against pressure and ECG recordings during balloon inflation and release remains open.

## Decisions for the next build

1. **Separate epicardial patency from tissue perfusion.** Compare an uncomplicated result with persistently poor microvascular flow despite an open artery. Calibrate the electrical response independently. Keep measured, inferred and illustrative values clearly identified.
2. **Compare side-branch outcomes.** Add a compromised opening after deployment alongside the current patent D1 example. Consider the left main bifurcation only after side-branch behaviour is reviewed. Keep total occlusions, dissections, thrombus, restenosis and antithrombotic decisions outside this first model.
3. **Validate before site integration.** Ask an interventional cardiologist to review the geometry, device depiction, territory mapping and limitations. Compare pressure, flow and ECG trends against appropriately licensed examples. Check on physical phones, including reduced motion. Keep the standalone voice-box layout and reuse one heart clock.

## Verification and reproducibility

The offline prototype uses the existing coronary viewer as its source. It changes no published page. In `pci-source`, run `python3 build.py` to recreate the single HTML file and run `node check.cjs`, `node cath-check.cjs` and `node exposure-check.cjs` for the browser checks where Playwright and Chromium are available. The test serves the document from memory with external requests blocked.

The exposure checks cover both injection types, unsuccessful engagement, case totals across handoff and retries, pressure and inflation lockouts, cancellation at the target, image review, simulated exposure during live imaging and the nine treatment targets.

The catheter checks cover constrained wire travel, release, projection changes, missed engagement, wall contact, deep seating, contrast washout and the handoff to stenting. They exercise desktop, 390 and 320 pixel layouts.

The stenting checks cover the nine selectable targets in three dominance patterns at desktop and mobile widths, plus layout at 320 pixels. They test four placements per target, tracking through rotation and two ventricular volumes, branch flow during inflation, residual area choices, restart, pause, clock continuity and retention of pre-intervention ST samples. Timed checks cover all three hold periods, automatic and early release, the pressure drop, the separation of forward and collateral supply, and delayed recovery of the simulated ST shift. The tests verify implementation behaviour. Patient outcomes and real-world timing remain unvalidated.

## Review references

- [NHS overview of coronary angioplasty and stent insertion](https://www.nhs.uk/conditions/coronary-angioplasty/) for the patient-facing mechanism and scope.
- [NHLBI overview of stents](https://www.nhlbi.nih.gov/health/stents) for stent function and potential complications.
- [2021 ACC/AHA/SCAI guideline on coronary artery revascularization](https://doi.org/10.1161/CIR.0000000000001038) for subsequent clinical review of indications and limitations.
- The site's heart equations and coronary anatomy notes are the source for the educational flow and ECG behaviour. See the [heart teaching notes](../../text/heart.txt) on coronary flow and balloon occlusion. The example percentages, cutaway geometry and display timing are design choices.
