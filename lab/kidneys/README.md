# Nephron comparison

Keep the site's SVG #nephronFig (export name Nephron). The page calls animateNephron(dt) and renderNephronBands() while visible. Both dt (simulation) and real (wall clock) are seconds. Pass them to step(dt, real) before draw(). Read Kid.stat().G in mL/min and nephronState().fEnd (unitless terminal fraction) through the same fracOsm path as the SVG. Coordinates follow the SVG viewBox and are schematic.

Selection IDs in flow order are bowman, pct, tdl, atl, tal, dct and cd. The other SVG targets are afferent, glomerulus, efferent, ptc, vasa, jga and macula.

## Whole kidney (default view)

Use the left kidney from #kidneyFig. Follow buildKidney and animateKidney(dt) with dt in seconds. Use kidneyGeom() with the filtration coefficient kf at 1 (reference) or 0.35 (reduced filtration), pbs 10, Kid.stat().RBF in mL/min for blood and Kid.K.D.V in mL/min for urine. Select cortex, pyramid, pelvis, ureter, renalArtery, renalVein and adrenal. Switch between intact and coronal section. The close-up is available in closeup.html.
