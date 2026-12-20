# Lung comparison

The site calls animateAnatomy() when O.visible(anat.svg) and renderAnatomyCondition() on condition changes. Both panels read the same Lung.S. V is litres above functional residual capacity, flow is L/s (positive inwards), VTt is target tidal volume in litres and cond selects healthy or asthma. Lung.cond().tlc is in litres. Use the site mechanics at rest, sampling a settled breath for repeatable comparisons.

Call step(dt, real) with simulated and elapsed seconds and draw() while visible. focusPart(id) takes anatomy IDs rul, rml, rll, lul, lll, trachea, mainBronchi and bronchi. Airway paths are shown through the surface. The reference retains the other anatomy layers. Compare maximum and minimum V in front, left and back views.
