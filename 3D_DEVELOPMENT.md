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
   - Start with the first open development item. When a queue is absent, empty or ready for owner review, retain outstanding review notes and Fact lines in Status, then open the next organ the owner has chosen (see Queue) and begin setup in the same run if time permits. If none is chosen, stop: don't pick one yourself. Keep one active development queue. Owner review gates promotion only.
   - Stop on a blocker, a failed check (rule 8), or when no chosen organ remains. Never skip a prerequisite. Record progress for the next run when time runs out.
6. **Look before you claim.** Judge visual changes from the screenshots that `lab/tests/lab-check.mjs` saves, and look at them before and after the change. If you can't view images, say so in the commit message and claim no visual improvement.
7. **Keep the baseline.** `lab/heart/` shows the original heart model (from before the lab's was promoted) beside the lab model, so every change can be compared. It is not the model now in `organs/heart.html`.
8. **End by pushing to main, but only if everything passes.**
   ```sh
   node lab/tests/lab-check.mjs lungs    # replace lungs with the organ under development
   node tests/run-all.mjs --quick        # proves nothing outside lab/ broke
   git push origin 3Ddevelopment-<model>
   git checkout main && git pull --ff-only origin main
   git merge --no-ff 3Ddevelopment-<model> -m "Merge 3D lab (<model>): <what> into main"
   git push origin main
   ```
   If a check fails, push only your branch, add a line `Blocked: <why>` under the item in the queue (on your branch), and stop. Never push a failing `main`. Only merge commits from these branches may touch `lab/` and this file's queue on `main`. One exception: `lab/stories/`, the reader-experience prototype ([IMPROVEMENTS.md](IMPROVEMENTS.md#11-lab-what-the-videos-teach), section 11), is built on other branches. 3D runs leave that folder alone.
9. **Commit messages.** Start them with `3D lab (<model>): `, then say what changed and why, and name any budget the change moved (ms per frame, faces). The owner compares providers by these.
10. **Facts.** The model shows what the corresponding organ page already says. If a change adds a physiological claim or number (a timing, a share, a size), add it to the queue item as `Fact: <claim>`. It is checked at promotion, not in the lab.

## Layout of `lab/`

The lab pages are on the public site but unlisted: `noindex`, not in the sitemap, `llms.txt` or any menu. The site's tools (`sync-engine`, `build-agent-files`, `run-all`) don't scan `lab/`, so keep the lab's tests in `lab/tests/`, never in `tests/`.

| Path | What |
|---|---|
| `lab/index.html` | A list of the lab models, with `<meta name="robots" content="noindex">` |
| `lab/shared/r3d.js` | The lab's own small renderer: vectors, camera, mesh builders, depth sort, lighting, picking, canvas sizing. It is shared by the lab models, and is *not* the site's shared engine |
| `lab/shared/panel.js` | The view and layer controls and the labels, shared by every lab model except the heart and lungs, which draw their own |
| `lab/shared/stubs.js` | Stand-ins for what a model uses from its page (below), so a model runs on its own |
| `lab/heart/index.html` | The original `Cor3D` (`baseline.js`) beside the lab model, with controls and a performance readout |
| `lab/<organ>/` | The same for lungs, kidneys, brain, eyes, ears, pancreas, liver, spleen and gut: `index.html`, `model.js` and a `README.md`; `closeup.html` where there is a microscopic model |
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

### Internal structures and disease signs

Use the organ’s 3D coordinates and deformation for internal features. Keep the entire feature inside its anatomical region throughout motion. A circle drawn around a projected surface point can protrude even when its centre touches the organ. Check that vessels and ducts remain connected at their junctions.

In the lab and again on the integrated page, activate each relevant condition. Inspect front, back, both sides and oblique views from above and below on desktop and phone. Rotate through a full turn at both extremes of motion. Check transparent, opaque and cutaway views where available. For example, emphysema bullae must stay inside their respective lungs at full inspiration and expiration and be hidden by opaque tissue. Add a regression check for containment or attachment wherever these features occur.

## Status

Each lab starts with a whole 3D organ showing its principal functions. Use the corresponding deep dive's simulation for controls, movement, pathology and readouts. Keep microscopic models as linked close-ups.

Ten organs are live, each in `organs/<organ>.html`. To review one, compare the lab model with its deep dive using the healthy comparison and slow motion controls, and review sustained drag separately. Timings are desktop / 4× slowdown in ms per frame.

| Organ | Page check | Open follow-up |
|---|---|---|
| Heart | `node tests/scenario-check.mjs heart` | Recheck during heart or shared renderer work: it has exceeded 12 ms at 4× slowdown. The lab model last measured 2.10 / 7.67, with 1,406 faces on desktop and 657 under slowdown |
| Lungs | `node tests/lung-views-check.mjs` | None |
| Kidneys: kidney, nephron | `node tests/kidney-views-check.mjs` | Continuous rotation exceeded the budget in cloud tests. Transport markers illustrate relative changes |
| Brain: brain, neuron | `node tests/brain-views-check.mjs` | None |
| Liver: liver, lobule | `node tests/liver-views-check.mjs` | Both lab models exceeded 12 ms at 4× slowdown in cloud tests. Benchmark the page with Spin on |
| Pancreas | `node tests/organ3d-views-check.mjs` | In software rendering, turning takes up to twice as long as the live brain on a desktop |
| Spleen: spleen, slits | the same | The slits are the slowest of these five pages at 4× slowdown |
| Ears: ear, travelling wave | the same | As the pancreas: up to twice as long as the brain |
| Eyes: eye, visual pathway | the same | As the pancreas: up to twice as long as the brain |
| Gut: digestive tract, gut wall | the same | Awaits owner review: compare healthy emptying with diabetic gastroparesis, and open Bile and pancreatic ducts before and after a meal. `lab/gut/README.md` lists what is illustrative |

Measure Spin on a real phone for the last five. They carry the same `3D FIGURE JS` block (renderer, labels, toggle, camera): change it in all five, and the check compares the copies.

## Queue

Chosen by the owner: the heart's conduction system, then three rides through the heart. Do them in this order, each as its own commit under rule 5. The model comes first because the rides reuse its geometry and clock.

### 1. The heart's conduction system in 3D

A see-through beating heart with its wiring inside, in `lab/conduction/` (checks ID `conduction`). The reference is the 2D figure `#conductionFig` on the heart deep dive.

- **Parts**, with the page's ids: `saNode`, `internodal`, `bachmann`, `avNode`, `his`, `rbb` (through the moderator band), `lbb` (front and back fascicles), `purkinje`. Start from the lab heart's shape, tilt and beat (`lab/heart/model.js`), which has only an outer surface: add the septum and the inner walls of the four chambers, which the rides also need.
- **The wave**: a bright front spreads over the atria, waits at the AV node, runs down the bundle and branches, then crosses the ventricles from the inside out and from the apex to the base. The muscle squeezes after the wave reaches it. An ECG strip below shares the same clock.
- **State**: take the timing from the page as `animateConduction` does (`Heart.S.t`, `P`, `V`, `pend`, `rhythm`, `Heart.qtFor`). Never time the wave separately. The lab stubs have no electrical events yet, so add them.
- **Controls**: the page's nine rhythms (`RHYTHM_IDS`), rate, and slow motion to ⅒. Camera buttons as under Promotion.
- **Done when**: in each rhythm the wave agrees with the 2D figure and the ECG at the same moment. A blocked P wave stops at the AV node in Wenckebach and below it in Mobitz II. In a bundle branch block the blocked side lights up late, through the muscle. In atrial fibrillation there is no single atrial front. The wiring stays inside the walls through the whole beat (Internal structures, above), and the budgets hold.

### 2. The 3D ride view

A new view that all three rides share: the camera travels inside the heart instead of turning around it. Put the engine in `lab/shared/ride.js` and the pages in `lab/rides/` (checks ID `rides`). Test it first on an empty path through the right heart.

- **Camera**: it follows a smooth path, looking ahead, and never passes through a wall or a closed valve. The renderer needs three additions: a camera with a position and direction (`r3d.js` only orbits), clipping of faces that cross or lie behind the camera (its projection breaks there), and walls that can be seen from inside. Leave the existing models' output unchanged.
- **Controls**: play and pause, speed, a scrubber with named stops, previous and next, look around by dragging or with the arrow keys, and a switch between *Ride* (just behind the traveller) and *Outside* (the see-through heart with the traveller marked). A small map always shows where the reader is.
- **Card**: the stop's name, a sentence or two, the real elapsed time and how much it is slowed down or enlarged. Follow the journeys on the body (README, Journeys) for wording and scrubbing.
- **Comfort**: no roll, shake or sudden turns. With Reduce motion, the ride is a set of still stops with a fade between them.
- **Done when**: the test ride plays and scrubs both ways without holes, flashes or crossed walls, works with the keyboard and on a phone, and meets the frame-time budgets at its worst frame, not only on average. Draw only the stretch near the camera if needed.

### 3. Ride: a red blood cell

Vena cava → right atrium → tricuspid valve → right ventricle → pulmonary valve and artery → a lung capillary → pulmonary vein → left atrium → mitral valve → left ventricle → aortic valve → aorta.

- The cell moves with the beat: it waits at closed valves and goes when they open. It turns from dark to bright red in the lung capillary, where it squeezes through in single file. The lungs are one short scene.
- **Done when**: valves, flow and pressures match the heart page at every stop, and the saturation shown matches the body's red cell journey.

### 4. Ride: oxygen

An alveolus → across its wall into a red cell, onto haemoglobin → pulmonary vein → left atrium and ventricle → aortic root → a coronary artery → a capillary in the heart muscle → off haemoglobin → a mitochondrion in a heart muscle cell.

- This is the oxygen that feeds the heart itself. It enters the left coronary mostly while the ventricle relaxes. Change of scale (chamber, cell, molecule) is a clear step with its enlargement on the card, not a continuous zoom.
- **Done when**: it reuses the red cell ride's scenes where the paths overlap, and coronary flow follows the page's curve. Unloading agrees with the page's roughly 70% extraction.

### 5. Ride: the electric current

SA node → atrial muscle (Bachmann's bundle branches off to the left atrium) → AV node → bundle of His → left bundle branch → Purkinje fibres → the ventricular muscle, from the inside out.

- The traveller is the wavefront, not a particle: no single charge makes this trip. Say so on the first card, and show ions crossing the membrane in one close-up. The ECG draws itself as the wave moves, and the pause at the AV node feels like a pause.
- One twin: complete AV block, where the ride ends at the AV node and a slower escape beat starts below it.
- **Done when**: the arrival time at each stop matches the conduction model in item 1, to the same clock.

### After these

1. **The open differences between the 2D and 3D figures**, listed in section 9 of [IMPROVEMENTS.md](IMPROVEMENTS.md), starting with the keyboard list of parts for the kidney and nephron. They change `organs/`, so they are done in a normal session as under Promotion. Lab runs leave them alone (rule 3).
2. **A new organ, when the owner names one here.** Without a 3D model: blood, bones, glands, muscles, reproductive, skin, throat.

## Blueprint for the other organs

Open one development queue at a time under rule 5. Use the same sequence of setup, performance, shading, shape, motion and owner review. Reuse the shared renderer from the start.

1. Copy the reference view into an unlisted `lab/<organ>/index.html`. Run the reference and model from identical inputs. Where the page has no 3D view, keep its existing diagram as the reference. Use side-by-side views in the lab to check feature and configuration parity before promotion.
2. In `lab/<organ>/model.js`, build resting meshes once with `R3D.scene`. Cache deformation data and reuse projection buffers. Keep physiology in the page and supply matching inputs from lab stubs. Document units, selection IDs and the page's update calls before coding.
3. Return `node`, `cam`, `step(dt, real)`, `draw()` and `focusPart(id)`. Preserve page-specific controls, labels, keyboard navigation, reduced motion, export sizing and visibility checks.
4. Extend `lab/tests/lab-check.mjs` with that page's API, paired views and contrasting states. Apply the same desktop, throttled, phone, mesh and size budgets. Check that the motion follows the page and list changes for owner review.

Once the owner has chosen an organ, pick one observable process from its page and define its state mapping and comparison cases before opening its queue.

## Promotion (owner only)

In a normal session, on `dev`:
1. **Preserve the live deep dive.** Before editing, record the page-wide controls and which panels open by default in Simple and Full on desktop and phone. Integrate the figure in the page’s own code. Leave the shared engine unchanged.
   - Keep each page-wide scenario or condition selector in one place outside the numbered sections. Apply it across all affected sections. Keep figure controls local to their figure.
   - Preserve section order and initial visibility unless the owner requests a change. Simple can fold every child after the first beneath a section heading. Keep panels that must open together in one body so a new control cannot displace them into “More about this”.
2. Wherever 2D and 3D show the same subject, give them a single display area with a keyboard-accessible **2D / 3D** toggle. Show exactly one view at a time on desktop and mobile. Keep the inactive view out of keyboard navigation and pause its rendering.
3. Require **the same features and configuration in both views** before promotion. Use one set of controls and one simulation state. Match conditions, interventions, selectable structures, labels, layers, readouts, units, defaults and parameter ranges. Switching views changes only the presentation. Preserve all settings, selections, simulation time, playback speed and pause state.
   - Register the figure with `O.figureView({...})` (documented in `organs/_template.html`). Scenarios, "Reset all", links, settings files and the Export menu then handle both projections, the cutaway and the camera angle.
   - A scenario keeps the reader's projection and opens only the section or overlay it needs (`wants()`). Draw every sign of a condition in both projections.
   - Use the same short names on both figures, from one table where they differ from the inspector's names. Name exports "<Figure>, 2D" and "<Figure>, 3D".
   - Labels have no box behind them: text with a thin outline in the surface colour, and a line that stops at the text. Only the selected name is highlighted.
   - Camera buttons are Front, Left, Right, Back, Above, Below, Spin, in that order, in a labelled group. A single cell with no front (the neuron) uses Side, End, Spin.
   - The model follows the pointer: dragging right increases `yaw` and dragging down increases `pitch` (the top tips towards the reader). The arrow keys do the same.
4. Test switching both ways on desktop and mobile. Change a setting and select a structure in each view, then switch back. Verify that both views reflect the changes and give the same readings at the same simulation time. Check that only the active view is visible, interactive and exported.
5. **Verify the integrated page before merging.** Add or extend the organ’s browser test. Load Simple and Full separately with clean storage on desktop and phone. Before clicking anything, assert selector count and scope and check that every expected panel is rendered outside collapsed containers. Apply a scenario, switch views and reset. Verify the affected sections update together and reset restores the initial layout. Repeat the internal structure checks above.
   - For lungs, run `node tests/lung-views-check.mjs`. Require one page-wide condition selector and all nine panels in sections 1–4 visible on load (1, 3, 3 and 2 respectively).

   Run the following checks, substituting the promoted organ ID for `heart`.
   - `node tests/scenario-check.mjs heart`
   - `node tests/focus-check.mjs --page=heart`
   - `node tests/run-all.mjs`
   - `node tests/export-check.mjs heart`
   - `node tests/a11y-check.mjs heart`
   - `node tests/organ-mobile-check.mjs`
6. Check the queue's `Fact:` lines (`FACTUAL_CHECK.md`).
7. Merge to `main` only after the page, geometry and automated checks pass.
8. Mark the promoted organ live and clear its review notes. Preserve any other active queue.
