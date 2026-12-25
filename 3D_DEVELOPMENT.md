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
3. **Stay in `lab/`.** Create, change and delete files only under `lab/`, plus the queue and status in this file. Never edit `rides/`, `organs/`, `explore/`, `index.html`, `tests/`, `tools/`, `fact-check/`, the shared engine blocks or other docs. Copying code *out of* a page into `lab/` is fine. Work on the rides happens in `lab/rides/`, a copy of the live `rides/`: see The rides, below.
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
   node lab/copy-rides.mjs --check && node lab/rides/check.mjs --timing    # for work on a ride, instead of the line above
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
| `lab/conduction/` | The heart's conduction system beside the deep dive's 2D figure, both driven by a copy of the page's simulation |
| `lab/copy-rides.mjs`, `lab/rides/` | The script that copies the live rides into the lab, and the copy. The copy is there only while a ride is being worked on |
| `lab/<organ>/` | The same for lungs, kidneys, brain, eyes, ears, pancreas, liver, spleen and gut: `index.html`, `model.js` and a `README.md`; `closeup.html` where there is a microscopic model |
| `lab/tests/lab-check.mjs` | Headless checks and screenshots (Playwright, imported from `~/GitHubRepos/node_modules` or the runner's global install; add nothing to the repo) |

## The rides

The 3D rides are part of the main site, in `rides/`. Nothing on the site loads from `lab/` any more.

| Path | What |
|---|---|
| `rides/engine/` | The ride engine: the camera (`ride.js`), its controls, the joining of scenes, the frame a page shows a ride in (`ride-host.js`), the renderer (`r3d.js`) and the styles |
| `rides/heart/` | The rides through the heart: a red blood cell, an oxygen molecule, the electric current with its twin in complete AV block (all three open from `organs/heart.html`), and the test ride through the right heart |
| `rides/check.mjs` | The check of the rides beside it. `tests/rides-check.mjs` runs it with the site's checks, without the timing. `tests/heart-ride-check.mjs` checks the rides on the heart page |
| `rides/README.md` | How the engine works, what a new ride supplies, and what is illustrative |

**Work on a current copy.** Lab runs never edit `rides/`:

1. Merge `main`, then run `node lab/copy-rides.mjs`. It makes `lab/rides/`, or brings the one there up to date: what changed in `rides/` since is merged into the lab's version, and clashes are marked as git marks them. Do this at the start of every run. Commit the result before you change anything.
2. Build in `lab/rides/`: a new organ's ride in `lab/rides/<organ>/`, changes to the engine in `lab/rides/engine/`, and its entry in `lab/rides/check.mjs`. Don't use or change `lab/shared/r3d.js` for a ride. Link the ride from `lab/index.html`.
3. A change to the engine must leave the heart's rides as they are. Run `node lab/rides/check.mjs --timing` for all rides, not only the new one, and compare the heart's screenshots.

Promotion goes the other way (see Promotion).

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
- ≤ ~60 KB of unminified JavaScript per organ model or ride, not counting `r3d.js` or the ride view (`ride.js` and `ride-controls.js`, ≤ ~30 KB) or the full view (`ride-full.js`, ≤ ~10 KB). The ride of the electric current may use 66 KB, for its last scenes with the S and T waves.

## Checks for each queue item

Run `node lab/tests/lab-check.mjs lungs` for lung work or substitute another organ ID. Every run checks each page for errors, drawing, API, model size, mesh limits and mobile behavior. It saves paired screenshots of fixed views and contrasting states outside the repo. Each organ runs in a separate browser. A failure is reported after that organ and the remaining checks still run.

Apply both frame-time limits to the named organs and any other changed `model.js`. An unchanged organ's timing does not block this work. Run `node lab/tests/lab-check.mjs` without arguments to benchmark every organ. The rides have a check of their own: `node lab/rides/check.mjs --timing`, run with nothing else beside it. Changes under `lab/shared/`, including the renderer, automatically require all benchmarks. The runner compares the working tree with the merge base of HEAD and `origin/main`, including new files. Fetch main before checking. If comparison is unavailable, all benchmarks are required.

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

In the lab only, awaiting owner review:

| Model | Lab check | To review |
|---|---|---|
| Heart: conduction system | `lab/tests/conduction.mjs` | 2.3–2.9 / 4.9–5.9 in cloud tests, 1,870 faces on desktop and 796 under slowdown. Turn it all the way round, from above and below too. Compare Mobitz I with Mobitz II, and left with right bundle branch block. `lab/conduction/README.md` lists what is illustrative. Unlike the 2D figure, it marks where an impulse is blocked and lights the AV junction when that sets the beat. Fact: with a blocked bundle branch, that side's outer wall is reached about 0.1 s late |

The rides are on the main site, in `rides/heart/`. Notes still open for the owner:

| Ride | Check | To review |
|---|---|---|
| Ride view: right heart | `node rides/check.mjs --timing` | 1.3 / 8.6 at the slowest frame in cloud tests, 454 faces. Play it once, scrub back, look around inside the right ventricle, and try Reduce motion. Judge whether the speed is comfortable. `rides/README.md` lists what is illustrative. Fact: much of the blood in a ventricle stays behind for a later beat |
| Ride: a red blood cell | `node rides/check.mjs --timing` | 3.0 / 12.0 at the slowest frame in cloud tests, 477 faces. It sits at the limit: on a slower cloud machine the same code measured 11–17 at 4×. Play it once and watch the cell wait at each valve and turn red in the lung. Look around inside the left ventricle, open Outside, and try Reduce motion. Judge the size and number of cells, and whether the lung scene is clear. `rides/README.md` lists what is illustrative. Fact: venous blood from an arm is about 68% saturated at rest. Fact: blood takes about 5 s to cross the lungs. Fact: a red cell loads its oxygen in about the first third of the lung capillary |
| Ride: an oxygen molecule | `node rides/check.mjs --timing` | 1.3 / 7.8 at the slowest frame in cloud tests, 562 faces. Play it once. Check that the steps in scale are clear, that the blood stalls in the coronary artery while the ventricle squeezes, and that the molecule is easy to follow through the membranes. Judge the pace of the close-ups, and the turn into the septal branch, where the cell is out of view for about a second. `rides/README.md` lists what is illustrative. **Live on the heart page** (section Coronary arteries). Checked for it: coronary venous oxygen pressure is about 15–28 mmHg (pigs, PMID 30073416), and heart muscle cells hold about 10 mmHg at rest and have myoglobin (PMC4181958). Fact, still an estimate and shown only as the clock: oxygen crosses an air sac in about 0.25 ms and the barrier in about 0.1 ms, and reaches a mitochondrion some hundredths of a second after leaving the blood; blood in the left coronary artery averages about 14 cm/s; a red cell spends about 0.6 s in a heart muscle capillary |
| Ride: the electric current | `node rides/check.mjs --timing` | 2.6 / 10.9 at the slowest frame in cloud tests, 368 faces. The twin, complete AV block: 1.9 / 10.6. Play both once. Check that the pause at the AV node feels like a pause, that the first card makes clear nothing travels but the wave, and that the close-up of the membrane is clear. Judge whether the inside of the node, the bundle and the wall read as fibres, and whether the wait in the block is too long. `rides/README.md` lists what is illustrative. **Live on the heart page** (section Conduction system). Its facts are checked: sodium rushes in first (OpenStax A&P 2e, 19.2), and connective tissue insulates the bundle of His (PMC6221866). The turn of the cells through the wall, +60° to −60°, is a picture and not a stated number: one study measured +66° to −41° |

Measure Spin on a real phone for the last five of the live organs. They carry the same `3D FIGURE JS` block (renderer, labels, toggle, camera): change it in all five, and the check compares the copies.

## Queue

The full view comes first, then the two rides the owner chose, in this order: the gut, then the kidney. The gut comes first because it moves the parts that every organ needs into the engine. Each item starts with a current copy (see The rides).

### 1. The full view

The owner wants more of the animation and its explanation to show, on a phone first and on a computer too. It is built in `lab/rides/` for the red cell (`engine/ride-full.js`, see `lab/rides/README.md`) and **awaits the owner's review**, also on a real phone: is the text readable over the picture, is the pace right, does it run smoothly, and are the tap, drag and swipe easy to tell apart?

After the review:
1. Give the oxygen ride and the current ride with its twin the full view. The oxygen ride has close-ups with their own pictures. The current's ECG becomes a slim strip above the sheet or the timeline, `whole-heart.js` must draw in the free part of the picture, and rides with `slowAt` must give the paced slowdown too. Then remove the old layout from `ride-controls.js`, `ride.css` and `ride-host.js`.
2. At promotion, the ride's dialog in `organs/heart.html` fills the window and hides its own header, because the ride brings its own close button and introduction. `tests/heart-ride-check.mjs` then checks a computer and a phone in both directions, at all four levels.

3. Close the thin cracks in the right heart's walls (right ventricle at 0.74–0.87 s, looking ahead or down; conus at 1.06 s, looking right). They are in the live ride too, and are filled with the tissue's own shadow colour, so they do not stand out. `check.mjs` measures them with the page's old picture, 726 by 560 (at most 0.38% of it, limit 0.4%); in the full view they reach 0.52% on an upright phone and 0.44% on a computer.

Every later ride has the full view from the start.

### 2. Ride through the gut

The rider is a bite of bread's starch, which becomes glucose on the way. The body view's own bite journey (`BITES`, `carb`, in `index.html`) has the stops, their times and their texts, and `organs/gut.html` has the parts and the meal model.

1. **An engine without a heart in it.** Three files that every ride uses still belong to the heart. `rides/heart/stage.js` draws Outside and the map from the conduction model and `Recording`. `rooms.js` places everything through the heart's `Anatomy`. `clamp`, `lerp` and `smooth` come from its `simulation.js`, and `mulb` is repeated in every page. In `lab/rides/`, move the general part of each into `engine/`, and let a ride supply its own outside view, map, pose and recorded state. Done when the heart's rides pass, with the same pictures and no slower, and a test page with one tube runs on the engine alone, with nothing from `heart/`.
2. **The way, whole.** One ride from the swallow to the blood: oesophagus with its closing wave, lower sphincter, stomach, pylorus, duodenum, small intestine, a villus, the wall of one of its cells and the capillary behind it. The doors are the lower sphincter and the pylorus. The ampulla of Vater is passed in the duodenum and not entered. Use the rooms, scale steps and `joinScenes` as the oxygen ride does. Outside is the lab's gut model (`lab/gut/`), copied into `lab/rides/gut/`, and the map comes from it.
3. **What moves means something.** The squeeze of each stretch, the opening of the pylorus and the emptying follow a recorded stretch of `lab/gut/simulation.js`, which copies the page's models. Hours pass in minutes, so the card gives the real time and how much faster the ride runs, scene by scene. A gauge shows how much of the starch is still starch.
4. **Words.** The page's and the journey's own texts at the four levels, copied word for word, as the heart's rides do. New claims are listed as `Fact:` lines.
5. **Check.** Its entry in `lab/rides/check.mjs`: the way, holes, flashes, controls, texts, budgets, phone and Reduce motion, with a check that valves, squeeze and emptying are the simulation's. Then owner review.

A twin with diabetic gastroparesis, where the stomach lets the bite wait, is a good second ride if the first is liked. The owner decides after review.

### 3. Ride through the kidney

The rider is a water molecule. Start when the gut's ride is ready for owner review. The body view's drop journey (`URINES`, `water`, from the stop `afferent`) has the stops, times and texts, and `organs/kidneys.html` has the parts and the model (`Kid`).

1. **The way, whole.** Renal artery and afferent arteriole, glomerulus, through the filtration barrier into Bowman's space, proximal tubule, down and up the loop of Henle, distal tubule past the macula densa, collecting duct, pelvis and ureter. Outside is the whole kidney of `lab/kidneys/`, and the nephron of its close-up where the ride is inside one.
2. **The choice at the end.** With the body short of water, ADH puts aquaporins into the collecting duct and most of the water goes back to the blood. With plenty of water it goes on to the ureter. Show one rider for each: the ride in urine, and a twin that returns through the vasa recta, chosen as the current ride chooses its twin.
3. **What moves means something.** Flow, the share of the filtrate that is left and the osmolality around the tubule are the page's `Kid` at that place, on the card and as a gauge. The colour of the surroundings follows the osmolality, as on the page. The ascending limb lets no water through, so the rider can't leave there.
4. **Words and check**, as for the gut. The check compares the shares and the osmolality with the page's model. Then owner review.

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

**A ride** goes to the main site like this, in a normal session on `dev`:
1. Run `node lab/copy-rides.mjs`, then `node lab/rides/check.mjs --timing`, and check the ride's `Fact:` lines (`FACTUAL_CHECK.md`).
2. Commit, then run `node lab/copy-rides.mjs --promote`. It puts the lab's version in `rides/` and removes `lab/rides/`, so the next run starts from a fresh copy. Look at the diff: it takes everything in the copy, also changes to the engine.
3. Open the ride from the organ's page, as `organs/heart.html` does (search for `RIDE ALONG`), and give the page a check like `tests/heart-ride-check.mjs`.
4. Run `node tests/run-all.mjs`, and `node rides/check.mjs --timing` by itself.

**A model** goes into its organ's page as follows.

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
