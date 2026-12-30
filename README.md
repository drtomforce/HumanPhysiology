# HumanPhysiology
A day in the life of the human body: a fun, standalone educational web app about human physiology, with a deep-dive page for each organ.

**Videos:** screen recordings of the site are on [YouTube](https://www.youtube.com/@DrTomForce/playlists), and short videos on [Instagram](https://www.instagram.com/drtomforce/) and [TikTok](https://www.tiktok.com/@drtomforce).

Open `index.html` in any modern browser. No build step and no dependencies (Google Fonts are optional).

Values are typical for a healthy adult and simplified for teaching. This is not medical advice.

## The body (`index.html`)

- **Scrub through 24 hours** (or press play): sleep, breakfast, lunch, an evening run, dinner. The see-through body changes as you go: the heart beats, the lungs breathe, blood flows, food travels down, sweat drips and Zzz float.
- **Heart–lung circulation**: red blood cells travel two circuits in series (heart → lungs → heart → an organ → heart), turn red in the lungs and give up oxygen in each organ. Organs are chosen in proportion to their share of the cardiac output, so in the run most blood goes to the legs.
- **Real sleep stages**: five 90-minute cycles of N1, N2, N3 and REM, shown as a hypnogram above the timeline, with slow waves, spindles, darting eyes and limp limbs where they belong.
- **Live vitals**: heart rate with a scrolling ECG (including respiratory sinus arrhythmia), stroke volume, breathing, blood glucose, core temperature, blood pressure, cardiac output, arterial and venous O₂, and the main hormones.
- **Everyday questions** ("Why do marathon runners hit the wall?"): pick one in the side panel and the exploration or organ page that answers it opens at the right section, with its scenario on.
- **Four reading levels**: Middle school, High school, College and PhD / MD, with a glossary that links terms and shows their definitions as tooltips.

### Ten body systems
Show any combination; one at a time is *live* (animated) and the rest are drawn faded and still. The live system has numbered fact pins on the body and a card in the side panel for the current part of the day. Its physiology channels are exported with the other vitals, and each organ page's lens card for it links back here (`?live=<system>`).

| System | What it animates |
|---|---|
| Circulatory | Red cells on both circuits, flow surging with each beat and venous return with each in-breath. |
| Nervous | Action potentials driven by the hour: motor and sympathetic traffic in the run, vagal volleys at rest, gut traffic after meals, slow waves in sleep. |
| Endocrine | Melatonin, growth hormone, thyroid hormone, cortisol, adrenaline, insulin, glucagon and GLP-1 riding the blood to their targets (islet and gut hormones through the liver first). |
| Respiratory | Air in and out with each breath's volume, the dead space, and the diaphragm firing with the phrenic nerves. |
| Digestive | Gastric waves about three a minute after meals, bile and pancreatic juice, mixing in the small intestine, the portal vein, mass movements in the colon, and the migrating motor complex when fasting. |
| Urinary | Filtrate at the GFR down a nephron, urine pale by day and dark at night or in the run, the bladder filling and emptying at six voids, renin in the run. |
| Immune & lymphatic | Lymph moving in steps through the nodes to the thoracic duct, milky after a meal and faster in the run; white-cell rhythms, IL-6, and lymphocytes homing into the nodes in deep sleep. |
| Muscles & skeleton | The skeleton and big muscle groups glowing with effort: tone awake, atonia in REM, and in the run the stride, motor units, ground-reaction force and bone strain. |
| Skin | Skin temperature and blood flow, and heat leaving by radiation, convection and evaporation, sized in watts, from warm hands at sleep onset to sweating in the run. |
| Reproductive | GnRH pulses, LH and FSH riding to the ovaries or testes, and the steroids riding back as negative feedback, with a Female / Male switch (`?sex=`). With the female shown, a *Day of the cycle* box sets or plays the 28-day cycle (`?day=`), which drives the hormones, the follicle and lining, and the luteal rise in temperature. |

### Journeys
Tap something on the body (or the button in a system's card) and the camera rides along, slowed down or sped up to fit. A card shows the stop and real elapsed time, and the side panel explains each stop at the chosen reading level.

| Journey | What you follow |
|---|---|
| A red blood cell | One lap through the right heart, lungs, left heart, an organ and back, with its O₂ saturation. |
| A nerve impulse (bullet time) | One action potential along nine pathways, from motor commands and the knee jerk to the vagus and sympathetic nerves to the heart. |
| A hormone cascade (time-lapse) | Signals from seconds (adrenaline) to weeks (thyroxine, EPO), with the day clock really moving. |
| A breath | Oxygen to a mitochondrion, CO₂ out, the chemoreflex, and dust swept up by cilia, locked to the body's own breathing. |
| A bite (time-lapse) | Starch, fat, protein or fibre from the mouth to where it ends up. |
| A drop (time-lapse) | Water, urea, glucose or the renin–angiotensin–aldosterone chain through the kidney. |
| An infection (time-lapse) | A splinter or a flu virus from the first germ to immune memory, each with a vaccinated twin; a cold that leaves memory for one strain only; Salmonella through a Peyer's patch to IgA in the gut; E. coli in the bladder, washed out but little remembered; and a garden thorn whose tetanus toxin is caught by the antitoxin of childhood jabs. |
| A step (bullet time) | One stride of the run, from the motor cortex to the strain in the shin bone. |
| The heat | Heat made in a running thigh, carried to the brain's thermostat and out through a sweat gland. |
| A cycle (time-lapse) | One 28-day menstrual cycle in twelve stops, from one period to the next. |
| Calcium (time-lapse) | A calcium ion from lunch through the gut wall, the parathyroids and the kidney into the thigh bone for ten years; or sunlight to vitamin D, from the skin through the liver and kidney to the gut. |
| A platelet (time-lapse) | One platelet from the hip's marrow, through the spleen and days on patrol, to a cut in the forearm: the plug, the thrombin burst, fibrin, the clot pulling tight and a week of repair. |
| A drug (time-lapse) | A propranolol or digoxin tablet from the mouth through the gut wall and the liver's first pass to the heart, and out by the liver or the kidneys, timed like the pharmacology page's model. |
| An old red cell (time-lapse) | A 120-day-old red cell caught in the spleen's slits: its iron back to the marrow, its haem to bilirubin, through the liver, bile and gut to brown stool and yellow urine. |
| Light (bullet time) | A photon from a lamp through the cornea and lens to one cone, the retina's cascade, the chiasm and the thalamus to the visual cortex in about 0.1 s; or the pupil reflex, narrowing both pupils. |
| A sound (bullet time) | A spoken word through the ear canal, eardrum, ossicles and cochlea to a hair cell, and up the brainstem, crossing to the auditory cortex on the other side. |

### Seventeen organs
Brain, heart, lungs, stomach & gut, liver, pancreas, kidneys, muscles, skin, bones, eyes, ears, throat, spleen & lymph nodes, endocrine glands, blood & vessels and the reproductive organs. Each has a close-up and text for each phase of the day (Sleep, Rest, Meal, Exercise). The close-ups are live simulations driven by the same heartbeat, breathing and physiology as the body, and some panels offer a journey.

## 3D figures and rides

- **3D figures**: the main figure can be switched between 2D and 3D on the heart (coronary arteries and conduction system), lungs, brain, kidneys, liver, pancreas, spleen, ears, eyes and gut pages. Both views run from the same model, controls and settings. Drag or use the arrow keys to turn it.
- **Hands-on** (3D experiments): one button on the skin page opens 12 experiments (sunscreen, acne, pigmentation, ageing and more), and one on the brain page opens 18 about cognition (attention, memory, habits, sleep and more). Links under the figures open the one on that topic. They load only when opened ([how they work](experiments/README.md)).
- **3D rides**: buttons on seven organ pages open a ride through the inside of the organ, with a map, a view from outside and a timeline you can scrub both ways. Several have two endings to compare.

| Page | Rides |
|---|---|
| Heart | A red blood cell, carbon dioxide, an oxygen molecule, the electric current (healthy or in complete AV block), a growing plaque, adrenaline |
| Stomach & gut | A bite of bread, fat from butter, an amino acid |
| Kidneys | A drop of water (after a litre or 12 hours without), a medicine (propranolol or digoxin), glucose, sodium, urea |
| Pancreas | Insulin |
| Liver | Cholesterol |
| Muscles | A calcium ion |
| Spleen & lymph nodes | An ageing red blood cell |

[`rides/README.md`](rides/README.md) says how they work and what in them is illustrative.

## Organ deep dives (`organs/`)
Each page opens from its organ's card on the body and links back at the same reading level and time of day. Every page has a labelled anatomy figure that follows the body's day, a part inspector at four reading levels, interactive sections driven by real (simplified) models, a lens card for each of the ten body systems, ready-made scenarios, and at least three *Predict* questions.

| Page | What you can do |
|---|---|
| [Heart](organs/heart.html) | A live Wiggers diagram and pressure–volume loop from an elastance model; heart sounds and murmurs with four valve lesions; block a coronary artery on a 3D heart; pick a rhythm on the conduction system, in 2D or on a see-through 3D heart. |
| [Lungs](organs/lungs.html) | Pleural and alveolar pressure, flow and volume from a compliance–resistance model; spirometry; breath sounds; the O₂ cascade and dissociation curve; a chemoreflex for breath-holds, CO₂, altitude and metabolic acidosis. |
| [Brain](organs/brain.html) | A Hodgkin–Huxley neuron; myelinated against unmyelinated conduction; a sleep-lab recording with the two-process model; the circle of Willis with stroke territories and autoregulation. |
| [Kidneys](organs/kidneys.html) | A live nephron; glomerular Starling forces and autoregulation; a countercurrent multiplier; water balance with ADH; acid–base on a Davenport diagram. |
| [Stomach & gut](organs/gut.html) | A meal moving through the tract minute by minute; slow waves and motility patterns; acid secretion and its defences; an enterocyte; gut hormones, appetite and the microbes. |
| [Liver](organs/liver.html) | Portal hypertension as the liver scars; a lobule by zone; the fuel map through a day or three days of fasting; paracetamol and its antidote; bilirubin and the three kinds of jaundice. |
| [Pancreas](organs/pancreas.html) | The β-cell from glucose to insulin granules; an extended Bergman minimal model through an OGTT, IV glucose or a clamp; pancreatic juice and cystic fibrosis. |
| [Muscles](organs/muscles.html) | A muscle zoomed to one sarcomere; excitation–contraction and the cross-bridge cycle; length–tension and force–velocity; 120 motor units; the biceps, pectoralis major and quadriceps in 3D, with their lever arms; the run's fuel, training and bed rest. |
| [Bones](organs/bones.html) | Ten years of the hip with loading, the menopause, steroids and five treatments; one remodelling unit; fracture healing; 90 days of calcium; blood formation. |
| [Skin](organs/skin.html) | A two-node heat-balance model in any weather; four touch receptors, two-point discrimination and the pain gate; sunburn and vitamin D; wound healing; burns by the rule of nines. |
| [Eyes](organs/eyes.html) | Pressure in the eye; ray-traced focus with glasses, age and cataract; phototransduction, dark adaptation and colour vision; visual pathway lesions and their field defects. |
| [Ears](organs/ears.html) | Noise doses and the middle ear's conductive losses; the travelling wave and the cochlear amplifier; an audiogram builder; six balance tests with the VOR and BPPV. |
| [Throat](organs/throat.html) | A swallow in slow motion with manometry; the voice as source and filter (with sound); the airway in sleep scored like a sleep study. |
| [Endocrine glands](organs/glands.html) | A pituitary tumour growing against the chiasm; twenty weeks of the thyroid on a day-by-day model; a minute-by-minute HPA axis with the tests a doctor would order. |
| [Blood & vessels](organs/blood.html) | Flow and swelling in one calf; the circulation standing up or bleeding, with the baroreflex; clotting and a calf-vein clot; two years of red cells for anaemia. |
| [Reproductive organs](organs/reproductive.html) | Either sex (`?sex=f` or `?sex=m`). The HPG axis as a working model on two time scales; the cycle as a model of follicle selection and the surge; the 74-day production line for sperm. |
| [Spleen & lymph nodes](organs/spleen.html) | Inside the spleen, a lymph node and the lymphatic tree through the body’s day; red cells squeezing through the spleen’s slits with spherocytosis, sickle cell disease or malaria, and a spleen removed or swollen; lymphocytes on their daily round between the blood, the nodes, the spleen and the marrow, with fingolimod to lock them in; a germinal centre over three weeks after a vaccine, with T-cell help, hypermutation and the antigen dose to change. |

On every page:
- **Changes bar**: everything you change is listed with the sections it reaches, each of which explains the knock-on effect in a "Because of …" note. Undo one change, reset them all, or copy a link that reopens the page with the same changes.
- **Scenarios and a healthy reference**: a *Scenarios* menu sets several controls at once for a ready-made case (`?scenario=<id>`), and *Show the change* plays it from healthy. Once anything is changed, an untouched healthy organ runs alongside: dashed traces, ▲/▼ readouts, and the healthy value in the hero stats.
- **Across pages**: when a scenario reaches another organ (cirrhosis swelling the spleen, a stroke's aspiration pneumonia), a strip links to that page with the condition set, and the page it opens says where it came from, with the way back. A heart attack, sepsis or a heavy bleed on the organ pages also opens as six hours of shock on the shock page, and back.
- **Predict, then watch**: each question describes a person without naming the diagnosis and offers three or four outcomes. *Run it* applies one of the page's scenarios and lights up the readouts to watch. The explanation is written for the choice you made. There's no score, answers are remembered in this browser, and each answer suggests what to do next.

**The questions page** (`explore/questions.html`, the *Questions* button in the header) lists every question by organ, plus cases that follow one person across organs. Diabetic ketoacidosis runs: the pancreas, then the kidneys, the lungs and the brain, with a strip under the changes bar to move between the stops. Four more cases are sketched.

**Homeostasis loops** (`explore/homeostasis.html`, linked from the organ cards that take part). Six live loops, each with a sensor, a control centre and an effector: glucose, blood pressure, temperature, water and salt, pH, and calcium. Break a part and watch the loop's gain fall. Scenarios include glucose by mouth or by vein, a hypo and its treatments, exercise with and without type 1 diabetes, ketoacidosis and its treatment, the water-deprivation test, acute and compensated respiratory acidosis, potassium shifts, the anion gap, vomiting, low albumin, overbreathing and a PTHrP tumour. It has *Predict* questions like an organ page.

**Shock** (`explore/shock.html`, linked from the heart, blood & vessels, lungs, kidneys, skin and spleen cards). Six hours of shock from bleeding, a failing pump, sepsis, anaphylaxis or an obstruction, at a severity and body response you set. Treat it at a time you pick (fluids, blood, pressors, inotropes, relieving the obstruction, antibiotics and source control, or noradrenaline titrated to a target), raise the legs to test fluid responsiveness, and compare the five kinds side by side. Pressure, cardiac output, lactate and urine are plotted against the curve where the heart meets the veins, with scenarios and *Predict* questions.

**Altitude** (`explore/altitude.html`, linked from the lungs, kidneys, blood & vessels, bones and brain cards). Set a sleeping altitude up to 6000 m, how many days the ascent takes and how strongly the body answers, then watch three weeks go by: breathing rises within minutes, the kidneys give up bicarbonate over days so the breathing can rise further, and erythropoietin and new red cells arrive over weeks. Four heights run side by side, with scenarios and *Predict* questions like an organ page.

**Fasting and feeding** (`explore/fasting.html`, linked from the liver, pancreas, muscles, brain, stomach & gut and kidneys cards). Follow up to a week without food, then the meal that breaks it, for an adult, a five-year-old or a woman late in pregnancy, with any diet beforehand, any amount of walking and a glucose drink or drip. A fuel map shows who burns what, hour by hour: the liver's glycogen carries the first day, new glucose from protein, glycerol and lactate the second, and ketones build over the week until they feed half the brain, while urinary nitrogen shows the protein spared. Four people run side by side, with scenarios and *Predict* questions like an organ page.

**Exercise, whole body** (`explore/exercise.html`, linked from the heart, lungs, muscles, skin, kidneys, liver, blood & vessels and brain cards). Pick an untrained, active or trained person, a pace from a stroll to a sprint and how long to keep it up, then the weather, what they drink and eat on the way, and whether they take a β-blocker. A map of the body shows where the blood goes minute by minute, and the charts show heart, lactate, heat, water and fuel over the session, so you can see what gives out first: the reserve above threshold, the glycogen (the wall), the cooling or the sodium. Four people go from a walk to a sprint side by side, with scenarios and *Predict* questions like an organ page.

**Pharmacology, one drug through the body** (`explore/pharmacology.html`, linked from the stomach & gut, liver, kidneys, blood & vessels, heart and brain cards). Choose paracetamol, propranolol, digoxin or phenytoin, by mouth or into a vein, with or without a meal, at any dose and interval, for up to four weeks. A map follows one dose from the gut through the liver's first pass into the blood, the tissues, the kidneys and the place where it acts; the charts show the level building to a steady state against the window where the drug works, and the effect lagging behind the level. Set the kidneys, the liver (cirrhosis, an enzyme inducer or inhibitor) and the albumin, and see the same regimen in four patients side by side, with scenarios and *Predict* questions like an organ page.

**A whole lifespan** (`explore/lifespan.html`, linked from the bones, muscles, lungs, kidneys, endocrine glands, reproductive organs and heart cards). Watch the circulation switch over at birth, from the placenta to the lungs, as the fetal shunts close (or fail to, in PPHN, a preterm duct or a heart that depends on the duct), with probes on the hand and the foot. Set an age from birth to 90, or play a whole life: watch the body grow on three engines (infancy, childhood and the pubertal spurt) until its growth plates close, then its reserves of fitness, lungs, kidneys, muscle and bone run down towards the line where each is no longer enough, and see what puberty's timing, growth hormone and a life's habits change, with scenarios and *Predict* questions like an organ page.

**High blood pressure** (`explore/hypertension.html`, linked from the heart, blood & vessels, kidneys, brain and eyes cards). Set one man's pressure at 45, his salt, smoking and diabetes, then follow him to 85: the arteries stiffen and the pulse pressure widens, the heart wall thickens, the kidneys lose filtration and leak albumin, and the chances of a stroke, a heart attack, heart failure and atrial fibrillation add up year by year. Start treatment at any age and to any target, and compare four plans side by side, with scenarios and *Predict* questions like an organ page.

**Obesity** (`explore/obesity.html`, linked from the pancreas, liver, throat, bones, heart, endocrine glands and stomach & gut cards). Set one woman's BMI at 40, how much she gains each year and whether she exercises, then follow her to 80: her fat sends out more leptin and less adiponectin, her body resists insulin, her liver fills with fat, her airway closes at night and her knees wear, and the chances of type 2 diabetes, osteoarthritis and a heart attack or stroke add up. Treat her with diet and exercise, semaglutide, tirzepatide or a gastric bypass, see each act on her appetite as her body pushes back, stop the drug and watch the weight return, and compare four plans side by side. Put her on a diet day by day and see how much of the first week's loss is glycogen and water, how much of the rest is lean tissue, and why the weight levels off and comes back as her appetite pushes back, with scenarios and *Predict* questions like an organ page.

## Everywhere

- **Simple and Full**: every page opens in *Simple*, which shows the essentials and puts the rest one click away. On the body, three vitals are shown with *More vitals* (on a phone, all of them in a strip to swipe), the systems that are on with *All 10 systems*, a system's first journey with *more journeys*, *Today's plan*, *Everyday questions* and *Look closer* fold in the side panel, and Fact check, Videos, Report and Export sit in a *⋯ More* menu. On an organ or explore page there is a one-row header with a Sections menu and *View* (part of the day and speed), *On this page* cards with *Start here*, intros and later figures behind *Read more* and *More about this*, and three starter scenarios with *Show all*. *Full* shows the whole page at once. Nothing is removed: Ctrl+F, a link and printing open what Simple folds.
- **Search and all pages** (the *Search* button on every page, or the `/` key): with nothing typed it lists every page; typing finds pages, sections, parts, scenarios, everyday and Predict questions, journeys, tours, Hands-on experiments and glossary words, in British or American spelling, everyday words and small typos included. `?q=<words>` on any page opens it with the results. A result opens at the reader's level: a part with its text open (`?part=<id>`), an experiment in its window (`?hands=<file>`).
- **Guide** (the *Guide* button): guided tours whose steps go on when you do what they ask (*Your first day* on the body, *Inside the heart*, *Keeping the balance* on the homeostasis page, *When things go wrong*, one illness followed from the pancreas through the kidneys, lungs and nerves to its treatment, *Losing blood* on the shock page, *Going for a run* on the exercise page, *The silent pressure* on the high blood pressure page, *Why weight comes back* on the obesity page, *The right dose* on the pharmacology page, *Thin air* on the altitude page, *Days without food* on the fasting page, *A whole life* on the lifespan page, and three that start from a goal and are listed first: *Build muscle* from the muscles to the bones and the testis, *Understand my skin* on the skin page, *Think clearly* from the brain to the high blood pressure page), with *Continue where you left off*, the questions done so far and one to go on with, the Simple / Full switch and *Start over*. The body offers the tour on the first visit.
- **Focus mode**: with a scenario on in Simple, the sections it changes open and the rest fold to their titles, a dock (a column on wide screens, a tray on narrow ones) shows live copies of what changed, and the changes bar steps through each section it reaches. A *Predict* answer shows live copies of the figures it watches.
- **Show the change**: every scenario has one line saying what to watch, and a button that plays it from healthy in about five seconds: switches flip one at a time, sliders glide, and the figures and readouts follow the model. *Skip*, or using any other control, goes straight to the scenario. The line and the button are in focus mode's dock, or under the changes bar in Full. A scenario that only flips switches moves in steps. With *Reduce motion* the button switches between before and after instead.
- **Export** (the *Export* button in the top bar): any figure as SVG or PNG with a caption; a heartbeat, a breath, a few seconds or a whole journey as WebM, GIF or PNG frames; the view as a settings file (*Save settings* / *Open a file…*), a link, the readouts and each section's curves as CSV, or a ZIP of everything. Each file carries a hidden record of the site version, page, figure, time and link that made it: an `iTXt` chunk in a PNG, `<metadata>` in an SVG, a comment in a GIF, a `COMMENT` tag in a WebM, `metadata.json` in a ZIP, `build` in a settings file. A single CSV, and a video from a browser without WebCodecs, have the version in the file name instead. Drop a file on any page, or use *Open a file…* in the menu, to read the record and open its view.
- **Accessibility**: every control and slider works from the keyboard and has a name, and a slider reads its value with its unit; a figure's parts, and a paragraph's glossary words, are one tab stop, with the arrow keys moving between them; a screen reader is told what a figure shows now, the body itself included, from its readouts or in a sentence that follows the model; the body systems' colours are tuned to stay as far apart as ten colours can for colour-blind readers, and always carry the system's name, and the colours inside each layer stay apart for them too. *Reduce motion*, in the Guide panel on every page (and the body's *⋯ More* menu), starts the figures paused with no transitions; the device's own reduced-motion setting does the same.
- **Units**: SI by default, or US units on screen (glucose and other lab values in mg/dL, temperature in °F, blood gases in mmHg, weight in lb, height in feet and inches, altitude in feet), from the Guide panel, the body's *⋯ More* menu or `?units=us`; a browser set to US English starts in US units. The models, the fact check, CSV exports and the text and data files stay in SI; an exported picture shows the units on screen.
- **On phones**: the body fills the screen, organ labels become tap targets, organs open in a bottom sheet (a side sheet in landscape), and you can pinch to zoom. On an organ or explore page, a figure whose labels would be too small to read has an *Enlarge* button: it draws the figure wider than the screen, live and tappable as before, to swipe across, and *Whole figure* puts it back.
- **Report a problem**: select any text and press *Report this*, or use the flag button. The form opens a GitHub issue filled in with the text, its JSON key, the settings on screen and a link that reopens the page as you saw it.
- **For AI agents and search**: [`llms.txt`](llms.txt) maps the site for an agent; `search/<letter>.txt` leads from a word to everything about it, for agents that only fetch files (in a browser there is `?q=`, and `HPSearch.find()` for scripts); `llms-contents.txt` lists what every organ and explore page offers (sections with their anchors, scenarios with their ids, prediction questions), and each `text/<page>.txt` starts with its own part of it; `llms-full.txt` (the body) and `text/<page>.txt` (each organ and explore page) hold all the text at the four reading levels as markdown; `data/<page>.json` holds each page's JSON blocks, whose keys are the fact-check ledger's; `data/vitals.json` the body's vitals every 30 minutes, with units, adult reference ranges and ledger keys; `sitemap.xml` lists the pages; and each page's head links its text and data files and carries a JSON-LD `LearningResource`. `llms.txt` also says how to operate the pages in a browser, and *For AI agents* links to it (in the body's *⋯ More* menu and the footer of every organ and explore page).
- **Tutor skill**: [`.claude/skills/physiology-site-tutor/SKILL.md`](.claude/skills/physiology-site-tutor/SKILL.md) turns an AI assistant (Claude, ChatGPT or another) into a tutor for the site: it answers only from the site's fact-checked text and demonstrates with its simulations, vitals and organ pages. Claude Code picks it up automatically in a clone of this repo. The site offers it at [`skills/`](skills/index.html) (*Tutor skill for AI assistants* in the body's *⋯ More* menu and every page's footer, and in `llms.txt`), as a copy to read (any assistant can just follow its link; every page's head and the body's side panel point to it) and a zip to upload as a skill in Claude or ChatGPT; `tools/build-agent-files.mjs` builds both from the SKILL.md, so edit only that.
- **Fact check**: the shield button opens `fact-check.html`, which explains how the facts are checked (see [FACTUAL_CHECK.md](FACTUAL_CHECK.md)) and shows how far the check has got, one square per ledger row.

## Development

The structure follows the Oak Year template (a separate project, not in this repository). See the architecture notes at the top of `index.html`.

- **Adding an organ**: copy `organs/_template.html` to `organs/<id>.html`, set its `<title>` and share tags (replace "the organ" and `ORGAN_ID`), fill in its JSON blocks (text at four levels, parts, body-systems lens), draw its figures, and add it to `ORGAN_PAGES` in `index.html`. Register controls with `OrganPage.alter()` for the changes bar, notes, scenarios (`alter.scenarios`, with `starter: true` on the three Simple shows first, a `group` heading for the rest, a `look` line that starts with Watch, and a `watch` list where focus mode's dock should show particular figures) and links, and use `OrganPage.delta()` for the healthy reference. Give each figure an id, an `aria-label` and a `data-export-name`. The checklist for a finished page is in [IMPROVEMENTS.md](IMPROVEMENTS.md#what-a-finished-deep-dive-page-includes).
- **Shared code**: the organ engine (`ORGAN ENGINE`), the export menu (`EXPORT ENGINE`), the reporter (`REPORTER`), the guide with Simple and Full (`GUIDE`), the calm organ page (`CALM`) and focus mode (`FOCUS`) live between markers in `organs/_template.html`. Edit them there, then run `node organs/sync-engine.mjs` to copy them into every page (organ pages, explore pages built on the engine) and `index.html`, which gets the export menu, the reporter and the guide (`--check` reports pages that are out of date). The guide's tours are written in `organs/guide-paths.json`, and the same command copies them into every page.
- **Questions**: a page's questions live in its content JSON under `questions` and name a scenario by id. `node explore/sync-questions.mjs` copies them into the questions page and the main page's side panel.
- **The body's text**: `index.html` holds the text of its first view (organ names and blurbs, body systems, sleep stages); every organ's texts, the rides' texts and the glossary are in `static/body-text.js`, loaded right after the body is drawn (or first, for a link to an organ or a ride). It is a script rather than a `.json` file so that `index.html` still opens from a folder. Links for AI agents stay at the top of `index.html`'s `<head>`.
- **Search**: the button and window are `static/search.js`, one file that every page loads (a new page needs its `<script>` tag, which copies of the template have). It looks through `static/search-index.js`, loaded when search is first opened and written by `node tools/build-agent-files.mjs` from the pages' own content. Everyday words that the pages say differently are in its `ALIAS` list.
- **Agent files**: after changing any page's JSON blocks or `static/body-text.js`, adding a page or editing `organs/guide-paths.json`, run `node tools/build-agent-files.mjs` to rebuild `static/search-index.js`, `search/`, `llms.txt`, `llms-contents.txt`, `llms-full.txt`, `text/`, `data/`, `skills/physiology-site-tutor.txt` and `.zip`, `sitemap.xml` and the JSON-LD in each page's head (`--check` lists what is out of date). Run it too after editing the tutor skill. After changing the vitals model (`PHYSIO`, `Physio`, `EXPORT_VITALS` or the reference ranges in `VITAL_RANGES`), run `node tools/build-vitals.mjs`, which runs the page in Chromium for `data/vitals.json`. They are generated: don't edit them by hand.
- **Links**: the main page reads `?level=&hour=&topic=&shown=&live=&ride=<kind>:<id>&sex=&day=&play=1`, and keeps the address bar in step with the view (all but `play`), so a copied link reopens it. Every page also reads `?view=simple|full` and `?units=si|us`. Organ pages read `?scenario=<id>`, `?part=<id>`, `?hands=<file>` and `fig.<id>=` (a figure's 2D or 3D view, cutaway and camera angle), a condition carried from another page adds `from=<page>.<scenario>` and `ftitle`, and a case stop adds `case`, `ctitle`, `stop` and `route` (`<page>.<scenario>~…`).
- **Version number**: every page ends with a small `vYYYY.MM.DD.HHMM` (for example `v2026.12.23.0840`), the UTC time GitHub Pages built the site. It updates itself on each push to `main`: Jekyll fills it in when it builds `static/version.css`, whose first rule also has the commit. Pages opened from a local copy show `dev`. A new page links that stylesheet in its head (copies of the template have it, and the 3D rides and lab pages get it from `rides/engine/style.css` and `lab/shared/style.css`).
- **3D models**: new 3D organ models are built in `lab/` (unlisted, not scanned by the tools above) on `3Ddevelopment-<model>` branches; the rules and queue are in [3D_DEVELOPMENT.md](3D_DEVELOPMENT.md).
- **3D experiments**: `experiments/` holds copies of the lab's skin and cognition experiments, written by `node tools/promote-experiments.mjs`. Change them in the lab, not there.
- **3D rides**: the rides that open from an organ page, and the engine they share, live in `rides/` ([how they work](rides/README.md)). They have their own pages, shown in a frame. New ones are built on a copy in the lab, made by `node lab/copy-rides.mjs`.
- **Checks** (in `tests/`, most with Playwright): `node tests/run-all.mjs` runs them all (`--quick` for the checks without a browser, a name to pick checks, `-j <n>` for how many browsers at a time), or run one with `node tests/<name>.mjs`.

| Check | Covers |
|---|---|
| `run-all` | The whole suite: first `sync-engine --check`, `sync-questions --check`, `build-agent-files --check`, `fact-check/scan.mjs --in-step` and the offline fact-check checks, then every other `tests/*-check.mjs`. The checks of the whole page open it in Full (`tests/full-view.mjs`); `?view=full` or `?view=simple` picks the view by hand |
| `body-text-check` | The body is drawn before `static/body-text.js` arrives, links for AI agents come first, organs and rides opened early wait for their text, a failed load can be retried, and it all works from a folder |
| `vitals-check` | `data/vitals.json` matches the body's model (`tools/build-vitals.mjs --check`) |
| `a11y-check` | Every page: no figure clickable only with a mouse, every slider named and reading its value, no unnamed control, no image hiding focusable parts, canvas figures named, a figure's parts and a paragraph's glossary words one tab stop with the arrow keys, every figure described, in every scenario; and Reduce motion holding a page still (`a11y-check <page>` for one) |
| `layer-colours-check` | The colours inside each body layer stay apart in typical vision and in three kinds of colour blindness (no browser) |
| `version-check` | Every page ends with the version number, once, and it fits the page at desktop and phone sizes |
| `header-check` | The body's header on one row, inside the window, from 861 px up, in Full and Simple (`fitHeader()` drops labels step by step) |
| `search-check` | Search on every page: the header from 360 px up, All pages, what people type, a link of every type followed, every link in the index, from a folder, and after a failed load |
| `url-state-check` | The body view's address keeping the view, and reopening it |
| `systems-check` | Each body system and its journey, the `?live=` link (`systems-check <system>` for one) |
| `topics-check` | Every organ close-up at each phase and reading level |
| `scenario-check` | The scenarios and the changes bar on every organ page |
| `carry-check` | Every scenario carried to another page, the strip and the way back |
| `case-check` | The converging cases that can be run |
| `questions-check` | Every question's scenario, text, readouts and memory, and the questions page |
| `export-check` | Every figure as SVG and PNG, video, GIF, frames, settings and CSV, and the hidden record in each read back |
| `guide-check` | The welcome card, the tours followed step by step, Simple against Full (the same words), and the calm page on every organ and explore page, at desktop and phone sizes |
| `focus-check` | Focus mode for every scenario and question of every organ and explore page, at desktop and phone sizes (`--page=<id>` for one; about 20 min) |
| `show-change-check` | *Show the change* on every scenario of every organ and explore page: it starts from the page with nothing changed, moves, leaves the changes bar and the address alone, and ends exactly on the scenario; any other control ends it; Reduce motion, Full and a phone (`show-change-check <page>` for one) |
| `mobile-check`, `organ-mobile-check` | Phone sizes, tap targets, sheets and pinch-zoom (`--shots <dir>` saves screenshots) |
| `touch-view-check` | Every 3D view, on the organ pages and the rides, turns the same way under a finger: real touches at a phone's size (`lab/tests/lab-check.mjs` does the same for the lab) |
| `figure-zoom-check` | *Enlarge* on a phone, for every figure with small labels: readable labels, both ends in reach, the figure put back as it was, and no button on a desktop (`--shots <dir>` saves screenshots) |
| `figure-view-check` | Every figure drawn in 2D and 3D: scenarios and links keep the reader's view, *Reset all* restores it, and both views export (`figure-view-check liver` for one page) |
| `lung-views-check`, `kidney-views-check`, `brain-views-check`, `liver-views-check`, `conduction-views-check`, `organ3d-views-check` | Switching one page's figure between 2D and 3D keeps the simulation, the settings and the selected part (`organ3d-views-check` covers the pancreas, spleen, ears, eyes and gut) |
| `willis-check` | The brain's 3D arteries join where the circle of Willis does, on the page and in the lab |
| `units-check` | US units on every page, and back to SI (`--report` lists the values still in SI) |
| `ride-panels-check` | While a journey runs: see-through, foldable panels (only the card and its steps open; on phones no vitals or systems), the phone sheet of steps, the rider kept in view |
| `experiments-check` | The skin and cognition experiments as their pages open them: nothing is loaded before, one at a time, the page behind draws nothing, and closing leaves it as it was |
| `rides-check`, `heart-ride-check`, `organ-rides-check`, `ride-buttons-check` | The 3D rides themselves (the way, holes, flashes, controls, texts, phone), and as the organ pages open them. `node rides/check.mjs --timing` adds the frame times: run it alone |
| `heart-sounds-check`, `heart-ecg-check`, `breath-sounds-check`, `glands-check`, `blood-check`, `throat-check`, `reproductive-check`, `spleen-check`, `homeostasis-check`, `shock-check`, `altitude-check`, `fasting-check`, `exercise-check`, `pharmacology-check`, `lifespan-check`, `hypertension-check`, `obesity-check` | One page's models and controls |
| `factcheck-check`, `factcheck-scan-check`, `factcheck-fetch-check`, `factcheck-net-check` | `fact-check.html` and the fact-check tools |

## Reporting problems

Reader reports arrive as GitHub issues labelled `report`, through the issue form `.github/ISSUE_TEMPLATE/report.yml`. Each one ends with a JSON block, filled in by the app, that holds:
- where the text comes from, as a JSON key such as `body-content:topics.heart.phases.exercise.college`;
- the section and heading it sits under;
- the settings on screen;
- a `repro` link that reopens the page as the reader saw it.

One-time setup: create a label named `report` (Issues → Labels). GitHub only applies a form's labels if they already exist.

The form's code is the `REPORTER` block in `organs/_template.html`. To file reports without a GitHub account later, set its `ENDPOINT` to a relay that creates the issue.
