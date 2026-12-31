# Rotation trial

This lab trial uses the eight live organ pages as its input. There is no second copy of the models in the lab. Run from the repository root with Node and the test suite's Playwright and Chromium available.

```sh
site=$(node lab/rotation/stage.mjs)
echo "$site"
node lab/rotation/check.mjs
node lab/rotation/check.mjs --mobile
node lab/rotation/check.mjs --labels
node lab/rotation/check.mjs --labels --mobile
(cd "$site" && node tests/run-all.mjs --quick)
(cd "$site" && node tests/run-all.mjs -j 1 organ3d-views skin-figure throat-figure larynx-figure muscle-figures muscle-joints)
```

Open `organs/throat.html` in the printed directory to try Voice and Swallowing. Turn on Spin, stop it, drag, then inspect individual structures. The other seven pages share the same camera and renderer. The staging command creates a new temporary site each time. It runs the project's fact-check scanner there to mark changed drawing functions unchecked. The repository and its ledger stay unchanged.

See the [current measurements](results.md) and [raw timings](timings.tsv).

## Measurements

Run these one at a time on an idle machine, once in the checkout and once in the printed directory.

```sh
node lab/tests/live-spin.mjs spleen ears eyes
node lab/tests/live-spin.mjs --mobile --drag spleen ears eyes
node lab/tests/live-spin.mjs throat skin pancreas gut muscles
node lab/tests/live-spin.mjs --mobile --drag muscles
```

To compare two staged sites over the same angles, run `node lab/rotation/paired.mjs "$previous" "$site"` with the previous and current directories. It holds simulation time constant, forces one redraw per degree at 4× slowdown and reverses the order of the pages after each pair. Add `--mobile` for a 390 × 900 touch viewport. This uses the same fixed angles as desktop. Run `live-spin.mjs --mobile --drag` separately to exercise pointer events. The first 40° turn warms up each page. The next four turns measure the cost of drawing the same 40 frames. This diagnostic excludes the usual redraw limiter and does not replace Spin or drag testing.

Spin reports synchronous work per visible tick, including redraws skipped by existing rate limits. Check the draws and degrees columns as well. Slow machines cover shorter arcs. Drag uses 30 pointer moves over the same arc after six warm-up moves. The totals count all model draws and report their cumulative time per move, including intervening animation work. The last column reports the first pointer move separately, before warm-up. Spin may already have built the moving mesh when the page loaded. This overlaps the handler timing and excludes the shared label overlay. Neither includes deferred compositing or replaces real phone tests.

The paired test times label placement separately from drawing the model and painting the text. It checks that all 40 frames recalculate the layout. With `--labels`, the comparison script runs the live layout and the optimized layout on identical projected meshes at 24 angles per figure. It checks which labels appear, their text, anchor points and text bounds, including after a mid-turn rebuild where supported. For both muscle figures it checks depth order against a stable sort of the same faces and markers, and verifies label placement against a full polygon search without the tile index or cached bounds.

The comparison script prints a directory of original and candidate canvas captures. It holds simulation time and seeds cell positions. It compares the initial view, the stationary view after 28 degrees of rotation and a 2× render. For the slits, ear, eye, whole muscle and sarcomere it also selects a part and rebuilds the model during motion, then checks the 2× render while Spin is enabled and the result after stopping. During rotation the checks compare the set of eye structures, the mesh count for every sarcomere part and the identity and tip coordinates of every myosin head. Both models must use fewer faces while turning and restore their initial face counts afterwards. The intermediate turning image is for inspection. The 390 px check retains the raw live voice-box frame and compares the stationary candidate with a fresh layout of the live labels. Pass page names to narrow the comparison.

## Implementation and limits

- On wider screens the eye, ear and splenic slits lazily build a second set of meshes using the existing mobile geometry. Both projections use the same canvas and simulation. The moving meshes are rebuilt after a model change. Selection is shared and the full model remains available for an immediate stop or export. This trades additional memory for fewer faces per turn. The slowest tier uses 70% of the width and height for the moving surfaces. Labels stay at canvas resolution.
- The moving eye uses fewer samples around the globe, lens and tubes at both widths. Narrow screens retain the existing raster size. Other models retain their original tube settings. During motion on canvases wider than 420 CSS pixels the renderer computes quad normals from the two diagonals.
- The slits reuse the fixed legend images as the camera moves. Only tiny cell images use 4° camera steps while turning. Their positions, shape phases and hit targets still follow the simulation. Selection, rebuilds and returning to rest invalidate the appropriate cached images.
- Except for the two muscle figures, the moving renderer walks each projected edge once and reuses the left and right limits for each row. At full raster scale on canvases up to 420 CSS pixels wide, the previous scan routine was faster and stays in use. Label widths are reused during rotation until the text or font size changes.
- The voice box keeps geometry across camera changes. Changes to tissue state, cut, detail and theme invalidate the appropriate caches. The moving view uses fewer vertices and a smaller depth buffer. The original lighting and fold motion return at rest.
- During rotation, each label keeps references to its own mesh faces in their original order. A mesh swap or replacement of the part mapping rebuilds those groups. Each frame recomputes projected centres, visibility, label priority and spacing. Visibility checks use the spatial index from the first query during turns. The stationary layout stays unchanged.
- The common renderer keeps its visibility and depth order. During turns it draws opaque faces into a reusable pixel buffer, uses smaller lighting calculations on slow frames and keeps custom strokes on the canvas path. The lower tier can show facets and softer edges. Stable, keyboard and export views keep the full painter. A spatial index narrows repeated label and marker hit tests to a tile before the existing polygon test.
- Both muscle figures group moving faces and markers into 1,024 depth bands before a stable insertion sort by exact depth. This uses a reusable count buffer and a scratch list of references. Their four-sided faces share projected bounds between scan conversion and picking. Label colours and canvas dimensions are reused during a turn until a resize or label invalidation. Every changed angle still gets fresh label positions.
- A drag in either muscle figure paints immediately. The next simulation tick advances the pose and may reuse that frame once. A stationary pointer allows the following tick to draw normally. Rebuilding the model or clearing the canvas prevents reuse.
- The whole muscle uses the same meshes at all speeds. At both widths the sarcomere swaps between resting and moving meshes while sharing the simulation, head states and calcium positions. On narrow screens the moving view uses fewer rings along straight filaments and fewer faces on pumps, channels and the reticulum. Desktop nucleotide markers stay visible during turns. A rebuild invalidates the spare meshes. Their circular markers are drawn among the faces in depth order during turns. Larger markers have a simplified white outline and small markers have a minimum radius of one buffer pixel. When a turn forces the labels to be laid out again, the renderer skips tracking the previous anchors. The comparison script checks that the moving buffer actually draws markers on both figures.
- Skin draws the rotating block directly, then rebuilds the still layer for the moving markers.
- The adapter checks source anchors before changing a temporary page. Review the staged diff when the source changes. Promotion belongs to the owner. Review the changed ledger entries at promotion.
