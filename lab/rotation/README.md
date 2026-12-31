# Rotation trial

This lab trial uses the eight live organ pages as its input. There is no second copy of the models in the lab. Run from the repository root with Node and the test suite's Playwright and Chromium available.

```sh
site=$(node lab/rotation/stage.mjs)
echo "$site"
node lab/rotation/check.mjs
(cd "$site" && node tests/run-all.mjs --quick)
(cd "$site" && node tests/run-all.mjs -j 2 organ3d-views skin-figure throat-figure larynx-figure muscle-figures muscle-joints)
```

Open `organs/throat.html` in the printed directory to try Voice and Swallowing. Turn on Spin, stop it, drag, then inspect individual structures. The other seven pages share the same camera and renderer. The staging command creates a new temporary site each time. It runs the project's fact-check scanner there to mark changed drawing functions unchecked. The repository and its ledger stay unchanged.

## Measurements

Run these one at a time on an idle machine, once in the checkout and once in the printed directory.

```sh
node lab/tests/live-spin.mjs throat skin eyes gut pancreas ears spleen muscles
node lab/tests/live-spin.mjs --mobile --drag throat skin
```

Spin reports synchronous work per visible tick, including redraws skipped by existing rate limits. Check the draws and degrees columns as well. Slow machines cover shorter arcs. Drag uses 30 pointer moves over the same arc after six warm-up moves. Neither includes deferred compositing or replaces real phone tests.

The comparison script prints a directory of original and candidate canvas captures. It holds simulation time and seeds cell positions. It compares the initial view, the stationary view after 28 degrees of rotation and a 2× render. The intermediate turning image is for inspection. Pass page names to narrow the comparison.

## Implementation and limits

- The voice box keeps geometry across camera changes. Changes to tissue state, cut, detail and theme invalidate the appropriate caches. The moving view uses fewer vertices and a smaller depth buffer. The original lighting and fold motion return at rest.
- The common renderer keeps its visibility and depth order. During turns it draws opaque faces into a reusable pixel buffer, uses smaller lighting calculations on slow frames and keeps mixed markers on the canvas path. The lower tier can show facets and softer edges. Stable, keyboard and export views keep the full painter. A spatial index narrows repeated label and marker hit tests to a tile before the existing polygon test.
- Skin draws the rotating block directly, then rebuilds the still layer for the moving markers.
- The adapter checks source anchors before changing a temporary page. Review the staged diff when the source changes. Promotion belongs to the owner. Review the changed ledger entries at promotion.
