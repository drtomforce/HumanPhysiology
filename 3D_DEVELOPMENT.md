# 3D development

The plan for the organs' animated 3D models, written for interactive and scheduled runs by any LLM provider. Read all of it before you start.

Keep this file short: delete a queue item when it is done, and keep only what is still open. What was built goes in commit messages, not here.

## Aim

Animated 3D organs that show **physiology**: the model moves with the page's own state (the heartbeat, a blocked artery, a breath). It should be:
- **Aesthetic**: calm, clean and readable at a glance, in the site's colours, light and dark.
- **Functional**: every motion and colour means something the page explains. It is not decoration.
- **Resource-effective**: smooth on an old laptop and a mid-range phone, with no downloads.

It is **not** an anatomical replica. Simplify shapes freely where it helps the reader to see how the organ works.

The heart comes first. Its 3D coronary model on the heart deep dive (`organs/heart.html`) is the starting point. What the heart work settles (the renderer, the contract, the budgets, the checks) becomes the template for every other organ.

## Rules for every run

1. **Branch.** Work on `3Ddevelopment-<model>`, where `<model>` is your model id in lower case with dots as hyphens (`3Ddevelopment-claude-opus-5-5`, `3Ddevelopment-gpt-5`, `3Ddevelopment-gemini-2-5-pro`). Never work on `main` or `dev`, and never merge another provider's branch: work reaches other branches only through `main`.
2. **Start from main.**
   ```sh
   git fetch origin
   git checkout 3Ddevelopment-<model> 2>/dev/null || git checkout -b 3Ddevelopment-<model> origin/main
   git merge --ff-only origin/main || git merge origin/main
   ```
   If the merge conflicts outside `lab/`, stop and report. Don't resolve it.
3. **Stay in `lab/`.** Create, change and delete files only under `lab/`, plus the queue and status in this file. Never edit `organs/`, `explore/`, `index.html`, `tests/`, `tools/`, `fact-check/`, the shared engine blocks or other docs. Copying code *out of* a page into `lab/` is fine.
4. **No dependencies.** Plain JavaScript and Canvas 2D, with no libraries, CDNs, npm packages, build step, WebGL or binary assets (models, textures). Geometry is generated in code. Each lab page opens straight from disk (`file://`) in a browser. Use WebGL only if this file is changed to allow it.
5. **Work through the queue continuously.** In both interactive and scheduled runs, complete as many items in order as time allows. After each item, run both checks in rule 8, verify its acceptance criteria, remove the completed item from the queue and commit it separately. Continue automatically without asking for confirmation.
   - If an item is too large, split it into independently testable parts. Reserve time to verify the last part, record what remains and leave the lab working.
   - Start with the first open development item. When a queue is absent, empty or ready for owner review, retain outstanding review notes and Fact lines in Status, then open the next unfinished organ in blueprint order and begin setup in the same run if time permits. Skip live organs and those awaiting review. Keep one active development queue. Owner review gates promotion only.
   - Stop on a blocker, a failed check (rule 8), or when no eligible organs remain. Never skip a prerequisite. Record progress for the next run when time runs out.
6. **Look before you claim.** Judge visual changes from the screenshots that `lab/tests/lab-check.mjs` saves, and look at them before and after the change. If you can't view images, say so in the commit message and claim no visual improvement.
7. **Keep the baseline.** `lab/heart/` always shows the current site model beside the lab model, so every change can be compared.
8. **End by pushing to main, but only if everything passes.**
   ```sh
   node lab/tests/lab-check.mjs lungs    # replace lungs with the organ under development
   node tests/run-all.mjs --quick        # proves nothing outside lab/ broke
   git push origin 3Ddevelopment-<model>
   git checkout main && git pull --ff-only origin main
   git merge --no-ff 3Ddevelopment-<model> -m "Merge 3D lab (<model>): <what> into main"
   git push origin main
   ```
   If a check fails, push only your branch, add a line `Blocked: <why>` under the item in the queue (on your branch), and stop. Never push a failing `main`. Only merge commits from these branches may touch `lab/` and this file's queue on `main`.
9. **Commit messages.** Start them with `3D lab (<model>): `, then say what changed and why, and name any budget the change moved (ms per frame, faces). The owner compares providers by these.
10. **Facts.** The model shows what the corresponding organ page already says. If a change adds a physiological claim or number (a timing, a share, a size), add it to the queue item as `Fact: <claim>`. It is checked at promotion, not in the lab.

## Layout of `lab/`

The lab pages are on the public site but unlisted: `noindex`, not in the sitemap, `llms.txt` or any menu. The site's tools (`sync-engine`, `build-agent-files`, `run-all`) don't scan `lab/`, so keep the lab's tests in `lab/tests/`, never in `tests/`.

| Path | What |
|---|---|
| `lab/index.html` | A list of the lab models, with `<meta name="robots" content="noindex">` |
| `lab/shared/r3d.js` | The lab's own small renderer: vectors, camera, mesh builders, depth sort, lighting, picking, canvas sizing. It is shared by the lab models, and is *not* the site's shared engine |
| `lab/shared/stubs.js` | Stand-ins for what a model uses from its page (below), so a model runs on its own |
| `lab/heart/index.html` | The baseline (the site's `Cor3D`, copied unchanged) beside the lab model, with controls and a performance readout |
| `lab/tests/lab-check.mjs` | Headless checks and screenshots (Playwright, imported from `~/GitHubRepos/node_modules` or the runner's global install; add nothing to the repo) |

## The contract: what the heart model must keep

When the owner moves a lab model into the page, it should be a swap, not a rewrite. The site's model is `Cor3D` in `organs/heart.html` (search for `3D CORONARY MODEL`). A lab model keeps:

- **API**: `Cor3D = { node, cam, step(dt, real), draw(), syncOccl(), focusPart(part), toggleVeins(on) }`, and `window.__cor3d` for debugging. The page calls `step` and `draw` only while the canvas is visible (`O.visible`).
- **Inputs it reads** (the stubs must provide them):
  - `Heart.S`: the beat (`el`, `Plv`, `Pla`, `Pa`, `Vlv`, `rhythm`), the coronary state (`occl`, `sten`, `dom`).
  - `Heart.supply`, `Heart.affected`, `Heart.transmural`: these darken the ischaemic segments and make them bulge.
  - From `OrganPage` (as `O`): `color`, `tip`/`untip`, `state`, `subscribe`, `set`, `select`, `bindParts`, `reducedMotion`, `visible`, `CONTENT` (the labels at the reader's level), `altered`.
  - Page helpers: `$`, `makeCanvas` (it reads `window.__exportDpr` and sets `node.__fit` for the export), `gauss`.
- **Its markup**: the canvas `#corCanvas` with its `role="img"`, `aria-label`, `data-export-name` and `tabindex`; the view chips in `#corViews` (views, Spin, Far side, Labels); the parts list `#corParts`.
- **Behaviour**:
  - Drag and the arrow keys turn it, and Reduce motion stops the spin.
  - The names stay the same: AHA segments 1–17 plus `"rv"`, and the vessel and part ids (`lm`, `lad`, `d1`, `lcx`, `om`, `rca`, `pda`, `gcv`, `cs`, `acv`, `myocardium`, `ra`, `la`, `aorta`, `pulmonaryTrunk`, `pulmonaryVeins`, `svc`, `ivc`).
  - Dominance (right, co-dominant, left) redraws the tree.
  - A blocked artery darkens its territory, which bulges in systole.

## Budgets

Apply these frame-time rules when deciding whether a run passes under rule 8. Functional checks and the quick suite must pass at every stage.

- **Lab setup.** Measure and record the unchanged site model at both speeds. Exceeding a frame-time target is informational. The initial Chromium run measured 3.82 ms/frame on desktop and 18.71 ms/frame at 4× slowdown.
- **Renderer extraction.** Require matching fixed-view screenshots and no significant slowdown at either speed. Compare repeated, warmed-up runs of both models on the same machine with identical views and quality. Block a repeatable slowdown beyond normal run-to-run variation.
- **Performance optimisation and all later work.** Enforce both absolute frame-time limits on the lab model. Keep the unchanged site model as a reference only. Complete optimisation before starting visual changes.

### Renderer budgets

- ≤ 4 ms per frame at full quality on a desktop, and ≤ 12 ms with the CPU slowed 4× (to stand in for a phone).
- ≤ ~5,000 faces at full quality, with a lower quality tier that the page picks on small or slow screens.
- No new arrays or objects in the per-frame loop beyond what the baseline makes, and nothing drawn while the canvas is off screen.
- ≤ ~60 KB of unminified JavaScript per organ model, not counting `r3d.js`.

## Checks for each queue item

Run `node lab/tests/lab-check.mjs lungs` for lung work or substitute another organ ID. Every run checks each page for errors, drawing, API, model size, mesh limits and mobile behavior. It saves paired screenshots of fixed views and contrasting states outside the repo. Each organ runs in a separate browser. A failure is reported after that organ and the remaining checks still run.

Apply both frame-time limits to the named organs and any other changed `model.js`. An unchanged organ's timing does not block this work. Run `node lab/tests/lab-check.mjs` without arguments to benchmark every organ. Changes under `lab/shared/`, including the renderer, automatically require all benchmarks. The runner compares the working tree with the merge base of HEAD and `origin/main`, including new files. Fetch main before checking. If comparison is unavailable, all benchmarks are required.

Register each new organ in the runner. Run `node --test lab/tests/scope.test.mjs` when changing benchmark selection.

Run both checks after each item or independently testable part. Merge the verified commits together at the end of the run under rule 8.

## Status

The heart and revised lungs are live. Whole-organ correction for owner review. The default view shows the whole organ. The nephron, neuron and basilar membrane are optional close-ups. Review the primary models in `lab/kidneys/index.html` and `lab/brain/index.html` before promotion.

- Kidney. Compare the intact left kidney and coronal section at reference and reduced filtration. Check the cortex, pyramids, collecting system and blood flow. The lab uses two settled kidney snapshots. Wire the live state at promotion. The intact model measured 0.87/5.52 ms per frame with 2,314 faces.
- Brain. Inspect both hemispheres, the four lobes, cerebellum and brainstem from the side, above and behind. Check rest, exercise and deep sleep against the lateral diagram. The activity overlay uses the page's regional values for intact circulation. HH voltage and spikes remain confined to the neuron close-up. The whole brain measured 1.24/6.05 ms per frame with 3,042 faces. Both organ benchmarks change the camera every ten frames. Review sustained drag separately.

Eyes await owner review in `lab/eyes/`. Compare both pupils with the torch off, left and right in healthy and left optic neuropathy states. Check linked selection and automatic swinging. The reference isolates the eyes from the pathway diagram. No new physiological claims. The 864-face model measured 2.08/10.80 ms per rotating frame and uses 3,476 bytes. Lower phone detail, offscreen suspension, reduced motion and export passed.

The eye benchmark previously exceeded 12 ms at 4× slowdown. The combined retest passed at 7.74 ms. Recheck during eye work.

The heart previously switched to lower detail on desktop and exceeded 12 ms/frame at 4× slowdown. Recheck it during heart or shared renderer work.

Ear awaits owner review in `lab/ears/`. Compare quiet room, conversation and busy street in the whole, middle and inner ear views. Check ossicular motion and the spiral against the diagram. Motion is slowed and exaggerated. The 2,261-face cutaway measured 2.16/9.68 ms per frame at 1×/4× with rotation every ten frames. Review sustained drag separately. The 560-face membrane measured 1.04/4.15 ms. Compare peaks at 500 and 4,000 Hz. Reduced motion, phone layout and 2× export passed.

## Queue: lab controls and labels

1. **Verify the live-template layout across all six labs.** Keep the 3D panel first, with camera presets, Spin, Labels, organ-specific controls and structure details. Retain the reference view and optional close-ups. Check all benchmarks before merging.
   - Blocked: Lungs measured 2.58 ms/frame desktop and 15.83 ms/frame at 4× slowdown, over the 12 ms limit. Investigate lung rendering and rerun the full suite. The other five organs, three close-ups and quick site checks passed.

## Blueprint for the other organs

Open one development queue at a time under rule 5. Use the same sequence of setup, performance, shading, shape, motion and owner review. Reuse the shared renderer from the start.

1. Copy the reference view into an unlisted `lab/<organ>/index.html`. Run the reference and model from identical inputs. Where the page has no 3D view, keep its existing diagram as the reference.
2. In `lab/<organ>/model.js`, build resting meshes once with `R3D.scene`. Cache deformation data and reuse projection buffers. Keep physiology in the page and supply matching inputs from lab stubs. Document units, selection IDs and the page's update calls before coding.
3. Return `node`, `cam`, `step(dt, real)`, `draw()` and `focusPart(id)`. Preserve page-specific controls, labels, keyboard navigation, reduced motion, export sizing and visibility checks.
4. Extend `lab/tests/lab-check.mjs` with that page's API, paired views and contrasting states. Apply the same desktop, throttled, phone, mesh and size budgets. Check that the motion follows the page and list changes for owner review.

| Order | Geometry and inputs | Compare |
|---|---|---|
| 1. Lungs | Deform lobes with `Lung.S.V` and direct airway particles with `Lung.S.flow` | End inspiration and expiration, healthy and obstructed |
| 2. Kidneys | Build glomerular loops and tubules. Read `Kid.stat()` and `nephronState()` for filtration and flow | Reference and reduced filtration |
| 3. Brain | Highlight the active neuron using `HH.S.V` and `HH.S.spikes`. Keep single-cell activity distinct from whole-brain signals | Rest, stimulus and sodium channel blockade |

For remaining organs, choose one observable process from the page and define its state mapping and comparison cases before opening its queue.

## Promotion (owner only)

In a normal session, on `dev`:
1. Replace the page's own model block with the lab model (it is page-specific code, never the shared engine).
2. Run:
   - `node tests/run-all.mjs`;
   - `node tests/export-check.mjs heart`;
   - `node tests/a11y-check.mjs heart`;
   - `node tests/organ-mobile-check.mjs`.
3. Check the queue's `Fact:` lines (`FACTUAL_CHECK.md`).
4. Merge to `main`.
5. Mark the promoted organ live and clear its review notes. Preserve any other active queue.
