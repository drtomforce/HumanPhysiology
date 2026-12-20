# Lung comparison

The site calls animateAnatomy() when O.visible(anat.svg) and renderAnatomyCondition() on condition changes. Both panels read the same Lung.S. V is litres above functional residual capacity, flow is L/s (positive inwards), VTt is target tidal volume in litres and cond selects healthy or asthma. Lung.cond().tlc is in litres. Use the site mechanics at rest, sampling a settled breath for repeatable comparisons.

Call step(dt, real) with simulated and elapsed seconds and draw() while visible. focusPart(id) turns to a part. select(id) pins it without changing orientation. pick(x,y) uses canvas CSS coordinates. The 17 IDs and descriptions in parts.js come from the anatomy section of organs/lungs.html.

The shared scene projects the lung surfaces, diaphragm, heart, tubes and rib arcs into the same depth order. See through exposes the internal structures. Turn it off to inspect the opaque surface. The pleural outline, fissures, ribs, heart and vascular branches are schematic. The heart indicates position and does not simulate a separate cardiac cycle. Compare maximum and minimum V in front, left and back views.
