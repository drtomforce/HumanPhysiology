# Rotation trial

**Live on the eight organ pages since 2027-01-01.** The pages are the source now, and `node tests/turning-view-check.mjs` checks them. `candidate.mjs` and the commands below patch the pages as they were before that, so run them in a checkout of `a07eca4`.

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

The comparison script prints a directory of original and candidate canvas captures, at a device pixel ratio of 2. It holds simulation time and seeds cell positions. The initial view, the stationary view after 28 degrees of rotation and a 2× render must match the live page exactly. The turning frame of each tier is compared with the live figure at rest at the same angle, and has limits for the share of pixels that differ and for the mean shift of a colour. For the slits, ear, eye, whole muscle and sarcomere it also selects a part and rebuilds the model during motion, then checks the 2× render while Spin is enabled and the result after stopping. During rotation it compares the set of eye structures, the mesh count for every sarcomere part and the identity and tip coordinates of every myosin head. The live voice box can keep the label positions of its coarse turning frame, so it is compared after a fresh layout. Pass page names to narrow the comparison.

## Implementation and limits

- **Three tiers while turning.** Tier 1 has the model, light and resolution of the still view (device pixel ratio up to 2). Tier 2 draws the same at one pixel per CSS pixel. Tier 3 draws at 70% of that on canvases wider than 420 CSS pixels, and takes the page's mobile meshes for the eye, ear and splenic slits. Labels always stay at canvas resolution.
- **Choosing a tier.** Each figure starts in tier 1. A running mean of the draw time over 10 ms leaves tier 1, and over 14 ms leaves tier 2. It climbs again when the next tier, about 2.2 times as costly, would fit. A climb that fails doubles the wait for the next. On a screen with one device pixel per CSS pixel tiers 1 and 2 are the same, so it goes straight to tier 3.
- **The painter.** Faces go in depth order into a reusable pixel buffer. Each is grown by 0.45 CSS pixels, as the outline of the live view does, and blended along its edges. The light across a face is the gradient the live view fits, taken from a table of 512 strengths per colour. All tiers share it, so colours don't shift between them. A face that is twisted on the screen is filled as triangles. Scenes with fewer than 160 faces, such as markers and small cells, stay on the canvas path.
- **The voice box** keeps its geometry across camera changes, and its vessels and gloss in every tier. While it turns, near surfaces are drawn first, so that hidden pixels are never coloured. Tier 1 has the resolution of its still view, tier 2 that of the live turning view.
- **Labels.** Label widths are reused during rotation until the text or font size changes. Each label keeps references to its own mesh faces in their original order. Each frame recomputes projected centres, visibility, priority and spacing. A spatial index narrows repeated hit tests to a tile before the existing polygon test. The stationary layout stays unchanged.
- **The muscle figures** group moving faces and markers into 1,024 depth bands before a stable insertion sort by exact depth. They use the same meshes at all times. A drag paints immediately, and the next simulation tick may reuse that frame once.
- **The slits** reuse the fixed legend images as the camera moves. Only tiny cell images use 4° camera steps while turning.
- **Skin** draws the rotating block directly, then rebuilds the still layer for the moving markers.
- Stable, keyboard and export views keep the full live painter.
- The adapter checks source anchors before changing a temporary page. Review the staged diff when the source changes. Promotion belongs to the owner. Review the changed ledger entries at promotion.
