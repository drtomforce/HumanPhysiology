# Nephron comparison

Keep the site's SVG #nephronFig (export name Nephron). The page calls animateNephron(dt) and renderNephronBands() while visible. Both dt (simulation) and real (wall clock) are seconds. Pass them to step(dt, real) before draw(). Read Kid.stat().G in mL/min and nephronState().fEnd (unitless terminal fraction) through the same fracOsm path as the SVG. Coordinates follow the SVG viewBox and are schematic.

Selection IDs in flow order are bowman, pct, tdl, atl, tal, dct and cd. The other SVG targets are afferent, glomerulus, efferent, ptc, vasa, jga and macula.
