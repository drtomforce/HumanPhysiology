# Muscles lab

Open index.html from disk. The 3D muscle and the deep dive's 2D figures follow the same moment. `closeup.html` shows one sarcomere, and the link between the pages carries the settings.

- `simulation.js` copies the muscle simulation of `organs/muscles.html`, and `reference.js` its 2D figures, line for line. `parts.js` has the page's names and Middle school texts. The lab's test compares them.
- `createMuscle(node)` returns the usual lab API and `setPose(length, thick)`: the length of a sarcomere in micrometres, and the girth from training and bed rest (1 = untrained). One fascicle, one fibre and one myofibril are drawn out of the cut end.
- `createSarcomere(node)` has `setPose(length, E, dt, ap)`: the sarcomere's length, the state of the page's contraction figure (heads, calcium, tropomyosin), seconds since the last call, and milliseconds since the last action potential. 100 units are one micrometre along the filaments.
- Both have `view("open" | "whole")`. Part IDs are the page's.
- `stage.js` holds what the two models share: mesh builders, painting, labels that follow a moving part, and the camera row.

The muscle is redrawn 30 times a second while it plays and the sarcomere 20 times, because nearly every part moves. A turn, a choice or a new size is drawn at once. One redraw therefore takes longer than the average time per frame that the test reports: about twice as long for the muscle, and three times for the sarcomere.

What is illustrative in the muscle: each step out of the cut is drawn larger than the last. The numbers of fascicles, fibres and myofibrils are far too small. The bones and all widths are drawn freely. The muscle keeps its volume and pulls one bone along as it shortens, where the 2D figure keeps both bones still.

What is illustrative in the sarcomere: lengths are to scale, but widths are stretched about ninefold. Seven thick filaments stand for hundreds. The swing of a head is enlarged. The eight heads of the page's figure are repeated along all filaments. That figure's slide is mapped to 2.85–2.3 µm, the lengths of the page's anatomy figure. The thin filaments of the two halves lie side by side, so that they can pass each other. Cut open, the nearest thin filaments and the heads that would be out of sight are left out. The DHPR isn't drawn, and the bands have no labels of their own here. The pumps don't fade without ATP, as they do in the 2D figure.

For review, tick A cramp and then Stretch it, and compare 12 weeks of weights with 60 days in bed. In the sarcomere, compare No impulses with 50 a second, then set ATP to 0. Look from the right with Cut open, and at both pages with Whole.

## The live joint models

The curl, the knee and the chest are live in the *Levers* section of
`organs/muscles.html`, and the lab has no copy. What follows describes the
lab pages they came from, with their assumptions.

### Continuous joint movement

The three joint pages repeated by default. Reduced motion and the fixed
test view start paused. Pause or drag the angle slider to inspect a pose.
Play resumes from that angle. Clear Repeat for a single pass or choose
Hold to compare the same angle without motion. The shoulder stays on its
chosen path, and the knee pairs sitting with standing and seated bending
with straightening. A half cosine slows each movement at its ends.
Playback speeds are illustrative.

### A curl

Change the elbow angle (degrees from straight), palm and
load (kg). Compare hold, lift and slow lowering at 90° and at the ends.
The weight's torque is balanced by a pull along the common tendon. Both
arms are perpendicular distances in cm about the elbow hinge. The hand
is 32 cm away. Ignore acceleration, limb weight and other muscles. A
600 N reference pull and effort factors 1, 1.15 and 0.75 are illustrative,
not measurements. The page supplies capacity and the recruitment curve.
Compare the same settings after weights or bed rest. Each head scales
in both transverse directions by √(mass × resting length / length).

The controls call change, then step and draw via mount. Selection IDs
are blade, clavicle, humerus, long, short, tendon, radius, ulna, hand
and load. The forearm has two illustrative end positions. The radius
crosses the ulna in pronation. The hand and shoulder girdle are simplified.

### The knee

Compare the same knee flexion (degrees from straight)
with and without the kneecap’s extra leverage. A seated extension balances
an ankle weight. Sitting and standing balance a vertical load per leg at
the hip. The load control sets either mass in kg. Both are slow balances
about the knee, ignoring segment masses, momentum and other muscles.
The 38 cm and 40 cm load distances, the kneecap arc, 3 kN reference
and effort factors shared with the curl are schematic. Removing leverage
moves the tendon closer to the axis and hides the kneecap. It does not
simulate an operation. Select rectus, medial, lateral, deep, pelvis,
femur, tibia, fibula, patella, tendon, patellar or load. The blue strip
represents the quadriceps tendon, superficial fibres across the front of
the kneecap and the patellar tendon below. The side view traces the midline
of the 3D kneecap and uses the same tendon path. Its shallow posterior
facets, central ridge and taper are schematic. The space between the
bones is exaggerated for visibility. The anterior arc sets the tendon
path independently of the shape of the joint-facing surface. The green perpendicular measures
the distance from the hinge to the distal line of pull. The same change, step, draw calls
as the biceps apply. Hide rectus to see vastus intermedius.

### The chest

Select push or reach across, arm low or raised and
travel in degrees. Move out opens the arm away from the chest.
Return slowly across chest closes it. For the push, forwards increases
the sweep and return decreases it. The blue ribbon follows the humerus.
The ribs show one side of the chest and omit the spine and cartilage.
The control is the applied
shoulder sweep, measured from the selected starting position. A transverse
resistance (N) acts 28 cm down the arm. Balance its moment with a single
resultant acting along the tendon. All geometry, the 900 N scale and
relative effort in the two regions are illustrative. Compare the active
shares for the same resistance in both positions. The upper and lower
bundles use the same volume scaling and recruitment curve as the curl.
Select collar, scapula, sternum, ribs, upper, lower, tendon, arm or load.
