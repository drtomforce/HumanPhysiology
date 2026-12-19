# Improvements

A roadmap of what is still to build. The README describes what exists; this file lists only what doesn't.

When something is done, delete its plan. Keep one line for each thing still open, and at most one "Simplified" line for the shortcuts a later version could replace. Don't record what was built, the facts that were checked, or the history of a section: that belongs in the commit messages.

## Where things stand

| | Done | Remaining |
|---|---|---|
| Organs on the body (close-up + phase text) | 17: brain, heart, lungs, stomach & gut, liver, pancreas, kidneys, muscles, skin, bones, eyes, ears, throat, spleen & lymph nodes, endocrine glands, blood & vessels, reproductive organs | Bladder, spinal cord ([3](#3-new-organs-for-the-body)) |
| Organ deep-dive pages (`organs/<id>.html`) | 17: every organ above | Any new organs |
| Body systems animated on the body | 10: circulatory, nervous, endocrine, respiratory, digestive, urinary, immune & lymphatic, muscles & skeleton, skin, reproductive | None planned |
| Journeys ("follow a …") | 16: red cell, nerve impulse, hormone cascade, breath, bite, drop, infection, step, heat, cycle, calcium (an ion and vitamin D), platelet, drug (propranolol, digoxin), old red cell, light (to the cortex, the pupil reflex), sound | [4.3](#43-new-journeys-on-the-body) |
| Prediction questions | 106: three on each deep-dive page (five on the spleen), twenty-two on the homeostasis page, seven on the shock page, five on the lifespan page, four on the obesity page, three each on the altitude, fasting, exercise, pharmacology and high blood pressure pages, with the hub | Three on each new page |
| Changes across pages | 88 links from one page's scenario to the same condition on another, the explore pages included | The conditions in [1.11](#111-carrying-conditions-across-pages) with nothing to set yet |
| Cross-organ explorations (`explore/<id>.html`) | 9: homeostasis loops (glucose, blood pressure, temperature, water and salt, pH, calcium), shock (haemorrhagic, cardiogenic, septic, anaphylactic, obstructive), altitude (three weeks of acclimatisation), fasting and feeding (a week after the last meal), exercise (a walk to a sprint, minute by minute), pharmacology (four drugs from the gut to the effect), a whole lifespan (the switch at birth, growing up and growing old, birth to 90), high blood pressure (forty years of target-organ damage and events, with treatment), obesity (fat as an organ and its cascade from 40 to 80, with diet, GLP-1 drugs and surgery) | The open items on those pages, and the rest of [4.2](#42-cross-organ-explorations) |
| Converging cases (run across pages) | 1: diabetic ketoacidosis | 4: cholera to shock, heart failure, the marathon wall, altitude over weeks ([6](#6-questions-predict-then-watch)) |

## Suggested order

Check and show what exists before adding more.

1. Check the facts on the eight explore pages still unchecked (`FACTUAL_CHECK.md` items 8n, 8o and 8q–8v) before building another one. A wrong number does more harm than a missing feature.
2. Getting started and decluttering ([10](#10-getting-started-and-decluttering)), with seeing what a change does ([7](#7-desktop-seeing-what-a-change-does)): the guide, the calm body view, and the calm page with focus mode on every organ and explore page are in `lab/`; next are the open items of [10.1](#101-the-guide) and [10.2](#102-a-calm-body-view), then adopting it ([10.4](#104-adopting-it)). Nothing changes on an existing page until it is adopted.
3. The *Other leg* bug ([2.2](#22-muscles--skeleton)).
4. Accessibility ([5](#5-shared-and-supporting-work)): keyboard access, reduced motion and colour-blind-safe system colours.
5. Body view scenarios ([5](#5-shared-and-supporting-work)), which unblock the converging cases and questions on the body ([6](#6-questions-predict-then-watch)).
6. The files for AI agents and search ([8.1](#81-generated-files-node-toolsbuild-agent-filesmjs---check-says-when-they-are-stale), [8.3](#83-structured-data-and-citations)), which are small and change no page.
7. Then new depth: cross-organ explorations ([4.2](#42-cross-organ-explorations)) and the extra sections on the heart, lungs and brain ([4.1](#41-more-sections-for-the-finished-pages)), each with its facts checked as it lands.
8. Last: more scenarios on the organ pages, replacing "Simplified" shortcuts only where one gives a visibly wrong result, and the 3D models ([9](#9-improve-the-3d-models-of-organs)).

## What a finished deep-dive page includes

These are the conventions the heart, lungs and brain pages set. Each new page should meet them.

1. **Built from `organs/_template.html`**, with the shared engine kept in sync by `node organs/sync-engine.mjs` (`--check` passes).
2. **Anatomy** section: a labelled figure that animates with the body's own heartbeat, breathing and hour, plus a part inspector with text at all four reading levels.
3. **Three interactive "how it works" sections**, each driven by a real (simplified) model rather than canned animation, with sliders or controls.
4. **Body-systems lens** covering all ten systems, each linking back to the body with `?live=<system>`.
5. **Changes bar** through `OrganPage.alter()`: every control registers a change, lists the sections it reaches, and adds a "Because of …" note there. Undo, reset and a shareable link all work.
6. **Scenarios** (`alter.scenarios`): 4–6 ready-made cases that set several controls at once.
7. **Healthy reference** through `OrganPage.delta()`: dashed healthy traces, ▲/▼ readouts and the healthy value in the hero stats.
8. **Wired into `index.html`**: an entry in `ORGAN_PAGES`, links in both directions that carry `level` and `hour`, and glossary terms for every new word.
9. **README** updated with a row for the page in the organ table: one line, what you can do there.
10. **Export**: every figure has an id, an `aria-label` and a `data-export-name`; canvases are sized by a helper that reads `window.__exportDpr` and sets `node.__fit`; live recordings are added to the CSV with `OrganPage.exportData()`, and `node tests/export-check.mjs <page>` passes.
11. **Facts checked** (see `FACTUAL_CHECK.md`): the page's numbers agree with the consistency registry there, the PhD / MD text names its key sources, every ledger row it approves cites sources from `fact-check/sources.json`, with `--by claude-nightly-<date>`, as `--lookup <id>:<locator> --url <the page it fetched> --quote "<text copied from that page>"` only for a passage it actually fetched and read in the session, and as `--memory <id>` otherwise, and after `node fact-check/scan.mjs --update`, `node fact-check/scan.mjs --check --page <id>` passes, or the page is listed as unchecked in `FACTUAL_CHECK.md`. Add the page's drawing and UI constants and functions to `ledger.ignore` in `fact-check/ledger.json`.
12. **European setting and SI units only**: lab values, readouts, axes, CSV headers and text use SI units alone (glucose and urea in mmol/L, bilirubin and creatinine in µmol/L), with no US conventional units in brackets. Blood pressure stays in mmHg. Where a rule differs by country (a legal limit, a guideline), show the UK value and the usual European one.
13. **Predict section**: 2–3 questions built on the page's own scenarios, in the format documented above `buildPredict()` in `organs/_template.html`, with `node explore/sync-questions.mjs` run so the hub and the body's side panel list them, and `node tests/questions-check.mjs <page>` passing.
14. **Shown gradually, never removed** (from [10](#10-getting-started-and-decluttering) once adopted): one obvious next step on every screen; content at three depths (a glance, *Read more*, everything), with disclosures that hide but never remove and that open for search and print; a focus mode while a scenario or question runs; a guide path for the page in `guide-paths`.

---

## 1. Organ deep dives: what is still open

### 1.1 Kidneys
- A Starling-based clearance calculator you fill in yourself; K⁺ handling as its own section; AKI separating prerenal, renal and postrenal injury.

### 1.2 Stomach & gut
- Open the page at the stage a bite journey has reached; an enzyme cascade you can step through; serotonin and enterochromaffin cells (IBS, anti-nausea drugs); bile acids and the enterohepatic circulation, shared with the liver page; link the oesophagus to the throat page.

### 1.3 Liver
- The enterohepatic circulation as its own section; ammonia, the urea cycle and hepatic encephalopathy; a drug of the reader's choosing through absorption, first pass, effect and clearance; regeneration over weeks; zonation beyond three zones.

### 1.4 Pancreas
- Simplified: the β-cell's bursts are drawn, not a channel model; glucagon counter-regulation is a rule; the tests run on their own clocks, not the body's hour.
- Open: an ion-channel β-cell with gap-junction coupling; exercise as a test; a day of meals with insulin doses or a pump; the body's insulin and glucagon channels driven by this model; a step-through enzyme cascade, the phases of secretion, a secretin test and faecal elastase.
- More scenarios: MODY, neonatal diabetes on a sulfonylurea, an insulinoma, gestational diabetes, type 3c diabetes, SGLT2 and DPP-4 inhibitors.

### 1.5 Muscles
- Simplified: a four-state cross-bridge scheme without strain-dependent rates (Hill's curve is drawn beside it); no fatigue inside the fibre; the run, training, bed rest, soreness and malignant hyperthermia are rules; the page's run isn't the body's run.
- Open: a Huxley-style model shared by both sections; fatigue from Pi, H⁺ and SR Ca²⁺; heat and dehydration in the run; protein turnover, ageing and feeding; the stretch reflex as a circuit (shared with the brain page); EMG; smooth and cardiac muscle side by side.
- More scenarios: Duchenne, statin myopathy, McArdle disease, hypokalaemic periodic paralysis, Lambert–Eaton, ALS, sarcopenia, a hamstring strain.

### 1.6 Bones
- Simplified: remodelling is turnover × balance with Frost's mechanostat, at the hip only; loading is one peak strain a day; calcium has no phosphate, FGF23 or albumin effect; fracture healing is a staged curve; the marrow has three lineages with simple feedback.
- Open: a RANKL/OPG/sclerostin cell model with cortical and trabecular bone and the spine; fixation choices and a child's fracture; the growth plate as a section; calcium across a day of meals; osteogenesis imperfecta, Paget's disease, metastases, joints and arthritis.
- More scenarios: hypoparathyroidism, RED-S, a teenager building peak bone mass, stopping denosumab, multiple myeloma, iron-deficiency anaemia, a hip fracture in an older person.

### 1.7 Skin
- Simplified: a two-node heat model (no limbs, so the hand and foot shunts aren't modelled); sun is UV index × minutes; the receptor responses, pain gate, wound healing and burns are rules; the body samples this page's `DAY` rather than running `thermo()`.
- Open: wet clothing, wind chill, body size and age in the heat model; a latitude and date picker and tanning; the dermatome map; open wounds, ulcers and scars; Lund & Browder for children; the body running `thermo()`.
- More scenarios: frostbite, Raynaud's, urticaria, psoriasis, a pressure ulcer, melanoma, hyperhidrosis, cystic fibrosis sweat, heat exhaustion in an older person on diuretics.

### 1.8 Eyes
- Simplified: a reduced eye with axial error only; acuity is a calibrated rule; dark adaptation is two exponentials; the field is a binary grid with all-or-nothing lesions; eye pressure is one steady state.
- Open: contact lenses, refractive surgery and binocular vision (stereopsis, squint, amblyopia); centre–surround receptive fields; the ipRGC → SCN → melatonin link as a model; a colour-confusion picture and Ishihara plates; perimetry; more glaucoma drugs.
- More scenarios: diabetic retinopathy, retinal detachment, central retinal artery occlusion, papilloedema, a third nerve palsy, Horner's syndrome, keratoconus, thyroid eye disease.

### 1.9 Ears
- Simplified: the audiogram adds rules per frequency; the middle ear uses typical air–bone gaps; the travelling wave is phenomenological; balance is the horizontal canals only.
- Open: women's ISO 7029 curves, synaptopathy, temporary threshold shift and tinnitus; a Hughson–Westlake staircase, masking, speech audiometry, OAEs and ABR; the otoliths, the caloric test and posture; sound localisation; the ascending auditory pathway (with the brain page).
- More scenarios: sudden hearing loss, a vestibular schwannoma, acute otitis media, labyrinthitis, superior canal dehiscence, a hearing aid, auditory neuropathy, vestibular migraine.

### 1.10 Throat
- Simplified: the swallow is a timeline shifted by rules; manometry is drawn from Gaussian waves; reflux is a rule over the day; the voice is a static source–filter model; sleep apnoea uses Pcrit bands without loop gain.
- Open: tongue pressure, IDDSI levels and manoeuvres; type I and III achalasia as choices; a pH trace through the body's day; a self-oscillating fold model and registers; loop gain from the lungs page and central apnoeas; choking as a timed event.
- More scenarios: Parkinson's disease, bulbar palsy, head and neck cancer after radiotherapy, eosinophilic oesophagitis, Zenker's diverticulum, scleroderma, Reinke's oedema, the voice at puberty, positional OSA, a hypoglossal nerve stimulator.

### 1.11 Carrying conditions across pages
- Simplified: only a ready-made scenario carries, to a scenario or fixed settings on the other page, not the reader's own changes or a value the first page computed (the kidneys' CKD goes to the bones as GFR 45%, not the model's GFR).
- Still to carry, each needing a control on the other page: myasthenia (muscles → lungs), enzyme capsules (pancreas → gut), burns and sweat loss (skin → heart), gentamicin and loop diuretics (ears ↔ kidneys), sleep apnoea (throat → kidneys), thyroid hormone (glands → bones), prednisolone (glands → pancreas), a prolactinoma (glands → reproductive), hypogonadal bone loss (reproductive → bones), CKD's anaemia at the kidneys page's own stage (kidneys → blood), cholera (gut → kidneys, heart).

---

## 2. Body systems on the body: what is still open

### 2.1 Immune & lymphatic
- No infection state: an `infection` channel driven by the ride could feed core temperature, the white-cell counts, IL-6 and node size.
- The ride shows one thread in sequence; in reality B- and T-cell responses overlap.
- Simplified: the cold, gut, bladder and tetanus rides have no vaccinated or first-meeting twin of their own (tetanus has no first meeting by design), the gut's IgA cells home through the brain route's vein as a stand-in for the left venous angle, and the bladder's neutrophils reach it along the leg's artery.
- Vaccinated is per ride, not a body-wide setting.
- The neck nodes sit under the throat's label, so a tap there opens the throat.
- The fat bite journey and the lymph layer draw separate chylomicron paths; they could share the lymph dots.
- The lymph and white-cell channels aren't on the vitals panel.

### 2.2 Muscles & skeleton
- Bug: the *Other leg* ride reuses the right-leg text at the motor cortex stop.
- A walking step (~1.2 × body weight), and short walks through the day.
- The cerebellum doesn't correct the next step; tendon organs, the stretch reflex, push-off and the bone's slow response aren't ridden.
- The figure never changes posture; motor sparks follow activation, not the nervous layer's pulses.
- The channels don't drive the muscles page's run or the bones page's loading, and aren't on the vitals panel.
- Not drawn: abdominal wall, hip flexors, scapulae, hands and feet, cartilage, tibialis anterior.

### 2.3 Skin
- "Follow the heat" is the run only: heat at rest, a hot humid day, and other sweat sites are not built; the ride doesn't drive the sweat or skin flow it shows.
- The heat-flow rules don't show heat stored early in the run or lost after it; running `thermo()` over the day would fix this.
- Goosebumps only in the early morning; shivering and cold or hot days need body-view scenarios.
- One skin everywhere: no regional differences, apocrine or sebaceous glands, or nails.
- Insensible water is a constant and doesn't feed the urinary water balance.
- The skin channels aren't on the vitals panel.

### 2.4 Reproductive
- A feedback model on the body (the pill, the menopause, anabolic steroids) and male LH and FSH channels.
- The body's female pulse is 90 min, the male 120 min (`lhPulseM`), but the close-up fires every 6 s (90 min) for both: align them.
- The cycle is a fixed 28-day table: a cycle-length control (21–35 days, stretching the follicular phase and the ride's stops); the luteal heart rate, plasma volume, fluid and insulin sensitivity.
- The close-up and its pins still show day 8 rather than `store.cycleDay`.
- "Follow a cycle": a pregnancy twin (hCG rescues the corpus luteum) and an anovulatory cycle; nothing for the male.
- Not drawn: the penis, vagina, breasts and placenta; puberty, pregnancy and the menopause as stages.

---

## 3. New organs for the body

Each needs a body topic, a close-up simulation, phase text, `ORGAN_SYSTEMS` entries, and later a deep-dive page.

### 3.1 Spleen & lymph nodes
On the body, with a deep-dive page (`organs/spleen.html`). Open:
- Page scenarios still to add: a reactive node, lymphoedema, glandular fever with splenic rupture risk; a child with sickle cell disease and splenic sequestration.
- Page, simplified: the slit test is a two-sphere surface-area rule with rigidity counted as lost membrane; senescence is a fixed hazard at ~120 days; the marrow's answer is one EPO curve; malaria is a fixed parasitaemia, not a 48-hour cycle; the anatomy's day uses the body's rules, not its channels; recirculation pools T and B cells into one travelling lymphocyte, with no antigen; the germinal centre is one population over affinity classes, with Tfh help waning on a fixed curve, class switching as a share of the output and a fixed extrafollicular burst.
- Page, germinal centre still open: a second dose, with memory B cells re-entering; antibody feedback masking antigen on FDCs; the T-independent marginal-zone response to capsules (linked to the asplenia scenarios); ageing and HIV; germinal-centre lymphomas.
- Page, recirculation still open: T and B cells with their own dwell times; a node swelling as cells pile up; lymphocyte traffic on the body view's immune layer.
- The close-up is one generic node: offer neck, armpit and gut nodes; a reactive node needs the infection state (2.1).
- The thymus, tonsils and marrow could get topics or tabs.

### 3.2 Endocrine glands
- The body's close-up uses its own drawn rates, not the page's models; nothing feeds back, and the parathyroids do nothing. The glands show only with the endocrine layer.
- Page, simplified: the pituitary is size-based rules; the thyroid's set point and recovery are calibrated rules; the HPA pulses are a fixed train; prednisolone suppression is dose × weeks.
- Page, open: apoplexy, surgery and radiotherapy; thyroiditis, nodules, amiodarone, radioiodine and pregnancy; a taper you can run day by day; Conn's syndrome, CAH, ectopic ACTH and an adrenal crisis.
- More scenarios: thyroid storm, myxoedema coma, subclinical hypothyroidism, post-partum thyroiditis, an incidentaloma, Sheehan's syndrome, sick day rules, a stress dose for surgery.

### 3.3 Blood & vessels
- Body topic: drawn from channels; blood groups, baroreceptors, the leg's muscle pump and plasma volume on standing aren't shown.
- Page, simplified: no Bernoulli term or collaterals; no transcapillary refill after a bleed; the baroreflex is tuned to the ATLS classes; clotting has no lysis, retraction or von Willebrand factor, and the cut's loss doesn't feed the circulation; the venous risk multipliers are illustrative; the anaemia model has one plasma volume and one baseline person.
- Page, open: the lungs page's pulmonary embolism; a fibrinolysis model; DIC; hormonal and pregnancy clotting causes; aplastic anaemia and marrow infiltration; haemolysis from an ABO mismatch; the RDW; a haematocrit and plasma-volume model over hours; atherosclerosis and hypertension over months; the venous return curve; Rh in pregnancy; the transfusion table feeding the anaemia model.

### 3.4 Reproductive organs
- Body topic: the body itself isn't sexed (one dot opens either version); the female is fixed at day 8.
- Page: the anatomy section and its chart use the body's `CYCLE` table, while the cycle section runs the model; they differ most mid-follicular (oestradiol ~430 against 250 pmol/L on day 8). Reconcile them, or have the body run the model.
- Page, axis: the feedback curves are chosen and calibrated, not fitted. Calibration: a GnRH agonist flares to LH ~6 and testosterone ~24 nmol/L in week 1 and reaches 1.7 nmol/L, with intratesticular testosterone at 8%, by week 12 (receptor availability τ 8 days); exogenous testosterone leaves serum ~48 nmol/L with LH 0.9 and intratesticular testosterone 16%; the pill gives LH 0.8, FSH 2.9, oestradiol ~40 pmol/L; a gonad at 12% gives LH ~19, FSH ~28. Open: a GnRH antagonist, hCG and SERMs, activin and follistatin, a prolactin brake, kisspeptin.
- Page, cycle: a cohort model with an FSH-threshold spread of 4.0–7.6 IU/L, the switch to positive feedback above 700 pmol/L for 1.6 days, and ovulation 36 h after the surge. It gives a 28–29 day cycle, LH 2.6 → 50 at the surge, oestradiol ~1,100 pmol/L at the peak, progesterone ~53 nmol/L mid-luteal, a 21 mm follicle, a lining of 2.4 → 14 mm and +0.38 °C after ovulation. Open: a cycle-length control, luteal deficiency, a withdrawal bleed, twins, hyperstimulation, a fertile-window readout, pregnancy beyond the luteal–placental shift, cervical mucus.
- Page, sperm: a 74-day delay line plus 5 days in the epididymis. Calibration: 150 million a day and ~82 million/mL at full function; +2 °C gives 40% after one cycle (heat as exp(−ΔT/2.2)); a vasectomy clears in about twelve weeks; Klinefelter gives 4–5 mL testes and azoospermia. Open: recovery that differs from the fall, morphology, DNA fragmentation, antisperm antibodies, TESE, chemotherapy and age, three parts of the epididymis.
- Not drawn: the breasts, external genitalia, placenta and pregnancy, puberty and the menopause, the fetal duct systems.

### 3.5 Bladder (split from the kidneys)
The micturition reflex, detrusor and sphincters, and the pontine micturition centre, with scenarios for overactive bladder and spinal cord injury.

### 3.6 Spinal cord
Tracts (dorsal columns, spinothalamic, corticospinal), reflex arcs, and lesion localisation (hemisection, Brown-Séquard) on a dermatome map. It could be a fifth section on the brain page rather than an organ of its own.

---

## 4. In-depth explorations

### 4.1 More sections for the finished pages

**Heart**
- Heart sounds, open: acute regurgitation, progression and the baroreflex; the right-heart valves; ejection clicks, Austin Flint, mixed valve disease, HCM, manoeuvres and pulse changes.
- **Cardiac output control**: a Guyton venous return vs cardiac function curve, with blood volume, venous tone and contractility.
- **Exercise testing**: a treadmill (Bruce protocol) that ramps heart rate, stroke volume and blood pressure, with ischaemic ST depression if an artery is narrowed.
- **Congenital heart disease**: ASD, VSD and tetralogy of Fallot on the heart's own models (the switch at birth is on the lifespan page).
- **Drugs**: β-blockers, nitrates, digoxin and antiarrhythmics acting on the existing models.
- A K⁺ control on the ECG (the low-K⁺ stop the DKA case wanted).

**Lungs**
- Breath sounds, open: pleural effusion and pneumothorax, a pleural rub, stridor, vocal resonance, crackles that clear on coughing, the back of the chest.
- **Pulmonary function in depth**: DLCO and the alveolar gas equation with the A–a gradient.
- **Mechanical ventilation**: volume vs pressure control, PEEP and barotrauma, on the existing compliance–resistance model.
- **Acid–base**: respiratory acidosis and alkalosis with renal compensation, shared with the kidneys page.
- **Diving and hyperbaric air**: Boyle's law in the lungs, nitrogen narcosis and decompression sickness.

**Brain**
- **Spinal cord and reflexes** (if not its own page, see 3.6).
- **Memory and learning**: long-term potentiation at the synapse model, and the hippocampus.
- **The autonomic nervous system**: sympathetic vs parasympathetic outflow, organ by organ, driving the body's heart, pupils, gut and sweat glands.
- **Neurotransmitters and drugs**: SSRIs, opioids, benzodiazepines, alcohol, nicotine, each acting on the synapse close-up.
- **EEG in disease**: a seizure (spike-and-wave) and anaesthesia.

### 4.2 Cross-organ explorations
These span several organs and are best built as their own pages (`explore/<id>.html`, from `organs/_template.html`: the engine sync and the tests pick them up) or as journeys on the body.
- **Homeostasis loops** (`explore/homeostasis.html`), open:
  - Glucose, open: a day of meals with insulin doses; in treating ketoacidosis, potassium given by the JBDS bands (none above 5.5, review below 3.5), the hyperchloraemic acidosis that saline leaves, sodium and the corrected sodium, a shocked patient's faster fluids, and the potassium on the heart page's ECG; adrenaline, cortisol and growth hormone as arms of their own, with the blunted response of repeated hypoglycaemia; in exercise, a meal bolus beforehand, the late hypoglycaemia of the following night, too little insulin (glucose and ketones rising), and insulin absorbed faster from exercising skin.
  - Facts not yet checked: the page's rows are in the ledger, unchecked (`FACTUAL_CHECK.md` item 8n).
  - pH, open: in vomiting, the urine's chloride and pH, and the volume loss on the water and pressure loops; potassium replaced as KCl, and its own loop (intake, aldosterone, the kidneys) rather than a deficit refilled by rule; lactic acid in a sprint; albumin's share of the anion gap (the calcium loop's albumin), the urine anion gap, and toxic alcohols with the osmolar gap; acetazolamide and the carotid bodies' own acclimatisation at altitude; a breath-hold over minutes (the loop's steps are hours, so the fastest challenge it shows is an hour old); oxygen-induced hypoventilation in chronic hypercapnia.
  - Calcium, open: phosphate and FGF23 (and their part in kidney disease); the pH loop's own pH (vomiting, altitude) setting calcium's binding; magnesium; treating hypoparathyroidism with calcium and alfacalcidol; cinacalcet, parathyroidectomy and hungry bones; a calcium load as a challenge; in hypercalcaemia of malignancy, the dehydration and falling GFR that hypercalciuria brings, saline and a bisphosphonate, and bone metastases; familial hypocalciuric hypercalcaemia; an adenoma's flatter curve.
  - Water and salt, open: copeptin, with a hypertonic-saline test to separate primary polydipsia from partial diabetes insipidus; a thirst set too low (dipsogenic polydipsia) as its own control; a low solute intake (beer potomania); drinking after desmopressin, with its risk of hyponatraemia; stopping the test at 3% weight loss rather than at 8 hours; sweat as a hypotonic loss; potassium with aldosterone; the water loop's lost volume feeding the pressure loop; days, not hours, for Addison's disease and SIADH's escape.
  - Simplified: each loop is proportional with fixed gains; glucose has one lumped term for counter-regulation beyond glucagon, one ketone pool with a fixed acetoacetate share and instant respiratory compensation, and an incretin arm driven by the rate glucose appears from the gut rather than by GLP-1 and GIP themselves, with a rate-matched rather than isoglycaemic infusion, and, for the pump and its treatment, one water deficit, a GFR that falls linearly with it, one potassium pool sized by the 0.3 mmol/L per 100 mmol rule with no shift from the acidosis, and insulin resistance as a lagged function of the ketones, with the treatment of a hypoglycaemia as sugar appearing from outside the loop, unlimited hepatic glycogen for injected glucagon, and re-treatment by rule rather than by the reader, and exercise as one intensity term for uptake, a sympathetic gain on the islet and a catecholamine term on the liver, with no muscle glycogen, lactate or fatigue; the baroreflex lumps the cardiopulmonary reflexes and muscle pump; temperature has one heat store and ignores humidity; water has instant osmotic equilibrium, a fixed GFR and solute load, one lumped aldosterone and pressure-natriuresis term, medullary washout as one lagged ceiling on urine osmolality, desmopressin as a fixed supramaximal V2 signal, and primary polydipsia as a fixed habitual intake, read by a rule on the starting sodium; pH has one bicarbonate pool of fixed size, a plasma potassium read off the body's deficit and one transcellular-shift coefficient per challenge, with losses sized by rule and refilled by diet alone, one chloride deficit standing for the chloride, volume and potassium lost in vomiting, a fixed CO₂ output, breathing that settles at once, a brain bicarbonate that follows the blood's completely, sedation as one fixed cut in the chemoreflex's gain and in the ventilation it produces, with the minutes the body's CO₂ stores take to fill ignored, sodium fixed at 140 with chloride set by electroneutrality, and ketoanions sharing bicarbonate's space, excreted and burned back at fixed rates; calcium has one pool whose ionised share moves at once with albumin and pH, PTH that follows calcium at once, bone fluxes sized by rule rather than by cells, and PTHrP as a fixed twice-normal PTH effect on bone and kidney that doesn't drive calcitriol.
- **Exercise, whole body** (`explore/exercise.html`), open: sex, age and body size as controls; heat acclimatisation, wind and sun; interval sessions and a ramp test you run yourself, with the ventilatory thresholds read from the gas exchange; resistance exercise; the immune cells and IL-6; urine and vasopressin as a model rather than a trickle, with the kidneys' part in hyponatraemia; the gut's absorption failing in the heat; the recovery of glycogen with food after the session; exercise in heart failure, COPD, type 1 diabetes and at altitude (shared with those pages); the body's own evening run driven by this model.
  - Simplified: the pace sets the oxygen demand by the ACSM equations; heart rate follows the oxygen-uptake reserve and cardiac output the Fick slope, with drift as two rules; each vascular bed is a rule and muscle takes the rest; fatigue above threshold is one D′ reserve, with lactate as a steady-state curve plus an excess; the crossover is one sigmoid; glycogen and glucose limits cap the pace by rule; heat is one compartment with a fixed dry and evaporative coefficient; sodium is Edelman's ratio with fixed sweat sodium and a fixed urine trickle; hormones are read out, not fed back.
  - Facts not yet checked: the page's rows are in the ledger, unchecked (`FACTUAL_CHECK.md` item 8r).
- **Fasting and feeding** (`explore/fasting.html`), open: glucagon, adrenaline, cortisol and growth hormone as hormones of their own; the fall in thyroid hormone and resting expenditure over a long fast; weeks of starvation (ketones of 6–8 mmol/L, two-thirds of the brain's fuel, nitrogen down to 4–5 g a day) and fat mass as the limit; the mild ketoacidosis with ammonium and uric acid; fasting natriuresis and the water lost with glycogen; refeeding syndrome (phosphate, potassium, magnesium, thiamine); alcohol stopping gluconeogenesis (shared with the liver page); type 1 and type 2 diabetes, and sick-day rules; Ramadan and time-restricted eating; a disorder of fatty-acid oxidation in the child; the marathon wall as exercise at the pace of a run (the converging case in [6](#6-questions-predict-then-watch)).
  - Simplified: one insulin signal stands for the insulin-to-glucagon ratio; the liver holds glucose by a proportional rule from new glucose first and glycogen for the rest; protein breakdown is two rules (falling insulin, damped by ketones, and glucose below 4.8 mmol/L); ketogenesis follows fatty acids and one hepatic capacity adapting over 80 hours, and muscle's ketone uptake one adaptation over 96 hours; fat oxidation is the energy remainder; the kidneys' share of new glucose is a rule for the figure; walking is a fixed cost at 08:00; the child and pregnancy are parameter sets.
  - Facts not yet checked: the page's rows are in the ledger, unchecked (`FACTUAL_CHECK.md` item 8q).
- **Shock** (`explore/shock.html`), open: in obstruction, pulsus paradoxus and the breath-by-breath swing, a slowly growing effusion against a sudden bleed into the pericardium, the right ventricle's interdependence with the left in a pulmonary embolism (and fluid overstretching it), noradrenaline restoring its coronary flow, and anticoagulation or surgery for the clot; the lungs (pulmonary oedema with a failing pump, bronchospasm and airway swelling in anaphylaxis) and a PaO₂ or ScvO₂ that falls; the pH loop's bicarbonate and breathing for the lactic acidosis; balanced crystalloid against saline in sepsis (needs the pH loop's chloride); vasopressin in other vasodilatory shock, fludrocortisone, and hydrocortisone's taper and its effect on the leak and the heart; in sepsis, a Predict question on the timing of antibiotics, the organism and resistance to the first antibiotic, and the days shock takes to reverse; a failing ventricle's afterload dependence, and mechanical support (balloon pump, ECMO); a fluid challenge that is given and kept, paced by reading the venous pressure; in the leg raise, the stroke volume apart from the heart rate, and raised pressure in the abdomen blunting the test.
  - Simplified: one lumped baroreflex drive with fixed gains; the unstressed volume, resistance and contractility respond as one number each; lactate is one pool whose production follows a fixed delivery threshold and whose clearance follows cardiac output; urine flow follows pressure alone; a bleed that goes on flows through a fixed hole in proportion to the mean pressure, with no clotting, and stopping it is instant; the leak is a fixed function of severity; treatments act as fixed doses at a start time; obstruction is a pressure outside the heart (scaled to the model's low ceiling on filling pressure) or a cut in one lumped pump's function, with a fall in saturation by rule, and relief on a fixed time constant; the leg raise is 300 mL added to the stressed volume at one minute with the reflex held, on a failing curve that keeps the healthy one's shape; antibiotics and source control move one infection drive towards a fixed target on one time constant of hours; vasopressin and hydrocortisone act only on resistance and vascular responsiveness, scaled by the septic insult, with hydrocortisone on one time constant of hours; titrated noradrenaline follows a fixed proportional rule every 5 min against the mean pressure alone, with a ceiling of 1 µg/kg/min and no gut or skin ischaemia at high doses.
  - Facts not yet checked: the page's rows are in the ledger, unchecked (`FACTUAL_CHECK.md` item 8o).
- **Altitude** (`explore/altitude.html`), open: acetazolamide, and supplementary oxygen; exercise at altitude (V̇O₂max is a rule here, not a model) and the fall in maximal cardiac output; sleep, periodic breathing and nocturnal desaturation, with "climb high, sleep low"; hypoxic pulmonary vasoconstriction, the right heart and high-altitude pulmonary oedema, and cerebral blood flow with acute mountain sickness scored rather than ruled; 2,3-DPG and the in-vivo P₅₀; the altitude diuresis and iron supply; highland populations' own adaptations; the summit of Everest, which needs a central bicarbonate of its own.
  - Simplified: one chemoreflex fixed point solved each hour at rest, with the rise in carotid-body sensitivity lumped into the pH restraint and the central bicarbonate following the plasma's completely; the kidney's answer is the textbook chronic rule on one time constant; the plasma volume contracts by a fixed share; EPO follows the oxygen-content deficit and red cell mass integrates it, with no iron limit; the ascent and descent are linear ramps and the sickness risk and V̇O₂max are rules.
  - Facts: the model's saturations at 5000–5300 m (ICAO atmosphere) and the plasma volume contraction are open questions (#156, #135).
- **A whole lifespan** (`explore/lifespan.html`), open:
  - Slices still to build: pregnancy as its own stage (blood volume, cardiac output, GFR and glucose, shared with the reproductive page); four ages side by side (a newborn, a child, an adult and an older person answering the same challenge).
  - At birth: the placental transfusion of deferred clamping (blood volume); oxygen therapy and a hyperoxia test; the breath-by-breath fall in PVR and the first breath's pressures (shared with the lungs page); a stretched foramen ovale with left-to-right flow; hypoplastic left heart, coarctation and transposition (duct-dependent body, mixing); a preterm baby's own haemodynamics, surfactant and its gut and kidneys after a PDA's steal; the ductus venosus closing; newborn pulse-oximetry screening as a task.
  - Puberty's hormones as a model (GnRH, LH and FSH rising from the reproductive page's HPG axis) rather than a timing shift; GnRH-analogue treatment of precocious puberty; growth charts as centiles, with weight and BMI-for-age as their own curves; thyroid hormone, undernutrition and chronic illness as causes of poor growth.
  - In ageing: strength alongside muscle mass, and falls; arterial stiffening as a model feeding the heart page; the menopause's other effects (vasomotor, lipids); the age-related decline in drug clearance driving the pharmacology page's older patient; the body page's own age switch.
  - Simplified: growth is three fixed velocity components with an illustrative rule for pubertal timing (about 2.5 cm per year earlier), growth hormone as a multiplier and catch-up as 1.6× for two years; weight is the median BMI for age; each reserve is a closed-form curve with fixed lifestyle multipliers (activity, a susceptible smoker's 80 mL/yr, untreated hypertension tripling the GFR decline, HRT deferring a fixed 6-year fast bone loss), and the thresholds are conventional; vital signs are tabulated medians; at birth, mean pressures and flows per kilogram on a linear conductance network with the arch pressure on a fixed curve, ventricles ejecting in proportion to atrial pressure, the duct's closure and the fall in PVR (and its failure in PPHN) as rules on fixed time constants, lung disease as one pulmonary venous saturation and pulmonary atresia as zero right-ventricular output.
  - Facts not yet checked: the page's rows are in the ledger, unchecked (`FACTUAL_CHECK.md` item 8t).
- **Pharmacology** (`explore/pharmacology.html`), open: more drugs (a high-extraction opioid, an aminoglycoside by infusion, warfarin with its delayed effect, levothyroxine over weeks, an antibiotic against its MIC); IV infusions, sublingual and transdermal routes, and a modified-release tablet; a dose you time against the body's day (hepatic flow, GFR and gastric emptying across 24 h, the exercise and meal phases acting on the liver's flow); a dosing history with missed and doubled doses; drug–drug interactions beyond a single inducer or inhibitor (P-glycoprotein for digoxin, CYP3A4, displacement from albumin); the enterohepatic circulation and bile (shared with the liver page); active metabolites; children, pregnancy and the older patient as parameter sets; therapeutic drug monitoring as a task (a level at a time you pick, then a dose you adjust); the body's own β-blocker and the exercise page driven by this model.
  - Simplified: a 70 kg adult only; each drug is one two-compartment model with first-order absorption and a lag, the gut wall's metabolism and transporters left out; the liver is the well-stirred model with a fixed blood flow (87 L/h) changed only by a meal's rise of up to 60%, and cirrhosis one set of three multipliers (flow, enzymes, shunt); blood and plasma are one (no blood-to-plasma ratio); renal clearance is filtration alone, proportional to GFR; binding is linear in albumin with one carrier (propranolol's α₁-acid glycoprotein folded into a 0.3 albumin dependence); phenytoin is Michaelis–Menten on the unbound drug with one Vmax and Km; the effect site is one first-order compartment with an Emax curve, and the EC50s and windows are illustrative (paracetamol has no monitored range); a bolus stands for an infusion; the effect does not feed back on the clearance (propranolol's own fall in hepatic flow, digoxin's on the kidneys).
  - Facts not yet checked: the page's rows are in the ledger, unchecked (`FACTUAL_CHECK.md` item 8s).
- **Obesity** (`explore/obesity.html`), open:
  - A habit set by food and activity in MJ a day rather than by the yearly gain, and exercise's own energy cost on the forty-year weight.
  - In the energy-balance section: a very-low-energy diet; sodium and the water outside cells in the first week's loss; protein intake and resistance exercise sparing lean tissue; glycogen, water and lean tissue in the forty-year weight.
  - A man, any height, and fat distribution (waist, visceral fat); childhood obesity; the menopause; pregnancy and PCOS.
  - The β-cell failing as its own process (shared with the pancreas page), diabetes remission after surgery or a very-low-energy diet, and steatohepatitis and fibrosis (shared with the liver page).
  - The drugs' effects beyond weight (SELECT), their side effects and lean-mass loss; the operation's risks and deficiencies; NICE and EASO eligibility as a task.
  - Hips, hands and gout; heart failure, atrial fibrillation and kidney disease; obesity-related cancers; obesity hypoventilation.
  - Simplified: weight is one compartment of 32 MJ/kg with linear expenditure and appetite feedbacks around a habit fitted to the reader's gain, a lagged appetite drive standing for leptin and ghrelin, a defended weight that never resets, drugs and surgery as a fixed lowering of it sized for the trials' plateaus, a drug's return on a time constant fitted to the STEP 1 extension rather than its washout, and adherence and the diet's effort as rules; in the energy-balance section, glycogen follows a fixed carbohydrate share of intake by Hall's square-root rule and fat and lean tissue split by Forbes's ratio alone; the adipokines, HOMA-IR, liver fat, AHI and pressure are fixed functions of BMI; the disease hazards are log-linear in a memory of BMI with illustrative baselines and fixed activity multipliers; one woman of 1.65 m.
  - Facts not yet checked: the page's rows are in the ledger, unchecked (`FACTUAL_CHECK.md` item 8v).
- **High blood pressure** (`explore/hypertension.html`), open:
  - Cognitive decline and vascular dementia, white-matter disease, and the eyes (hypertensive retinopathy) as organs of their own; peripheral arterial disease and aortic aneurysm; atherosclerosis as its own process (with cholesterol), feeding the heart attacks and strokes.
  - Antihypertensive drugs by class (ACE inhibitor or ARB, calcium-channel blocker, thiazide, spironolactone as the fourth), with their side effects, the first dip in eGFR, adherence, and the pharmacology page's model for one of them.
  - Events feeding each other (a heart attack causing heart failure, atrial fibrillation causing strokes, with anticoagulation), and death from each event.
  - A woman (her own thresholds, the steeper rise after the menopause, pre-eclampsia), and the lifespan page's untreated hypertension kept consistent with this page's kidney model.
  - Secondary causes (primary aldosteronism, renal artery stenosis from the kidneys page, sleep apnoea) and resistant hypertension worked up; exercise, weight and alcohol as controls beside salt; the daily rhythm and night-time pressure; malignant hypertension.
  - Simplified: one usual systolic pressure per year built from a rule on the mean pressure and a pulse pressure in proportion to pulse wave velocity; drugs as about 10 mmHg each, titrated by rule; each organ follows a fixed-time-constant memory of the pressure; the event hazards are log-linear in pressure with illustrative baselines and fixed multipliers for smoking and diabetes; a man only.
  - Facts not yet checked: the page's rows are in the ledger, unchecked (`FACTUAL_CHECK.md` item 8u).

### 4.3 New journeys on the body
- The drug ride's other drugs (paracetamol, phenytoin), an intravenous dose, and the pharmacology page's model driving the ride's times and the body's heart rate.
- Light and sound from the other side, focusing on something near (accommodation), and the vestibular system as a ride of its own.
- Simplified: the calcium rides read no calcium, PTH or vitamin D channels (the body has none) and change nothing on it; the ion reaches bone after one lap and its years there are one stop; vitamin D is always made in midday summer sun, whatever the season.
- Simplified: the drug, old red cell, light and sound rides read no channels and change nothing on the body (the heart doesn't slow on propranolol); each drug's times are fixed from the pharmacology page's numbers, not run by its model; the red cell's gallbladder wait and the meal that empties it are fixed hours, not the body's meals; the light and sound rides follow one fibre, with the retina's and the cochlea's work as stops in place.
- Simplified: the platelet ride reads no platelet count, clotting or wound channels (the body has none) and changes nothing on it; the cut happens at whatever hour the ride starts; the spleen's pool and the days on patrol are one stop each, and the plug, the thrombin burst and the fibrin are stops in sequence rather than the overlapping events they are; the blood page's clotting model doesn't drive it.

---

## 5. Shared and supporting work

- **Changes across pages**: carry the reader's own changes, not only a scenario; carry a condition back onto the body view.
- **Body view scenarios**: bring the organ pages' scenarios (an asthma attack, a heart attack, dehydration, heat stroke, a cold day) to the whole body, so every vital, system and journey responds.
- **Export**: the body's overlays (labels, clock, journey cards) in the export; embedded font subsets; canvas traces as SVG; the gut's meal-clock traces and the body's ECG strip in the CSV; stable ids for controls in settings files; check the files in Inkscape, PowerPoint and Keynote and the menu in Safari and Firefox. MP4 depends on Safari's `MediaRecorder`.
- **Phones**: labels for the live system's organs; fact pins that keep their size when zoomed; ride cards folded into the clock bar; a test on a real iPhone and Android phone; a "head to hips" crop if readers need a bigger body. On a 1280 × 800 desktop the vitals cards cover the Liver, Kidneys and Bones labels.
- **Accessibility**: keyboard access to every figure and slider, text alternatives for the animated figures, a reduced-motion mode, and colour-blind-safe system colours.
- **Performance**: `index.html` is ~1.4 MB. Consider splitting it into modules, keeping the no-build, open-in-a-browser promise.
- **Pixelated blocks during rides on phones**: the ride's camera (`Camera.apply`) changes the body SVG's `viewBox` every frame, so the whole figure is redrawn each frame, and the phone's browser shows square blocks of it at low resolution until it catches up (seen following a red blood cell). Lighten the redraw: coarser zoom steps or fewer frames while the camera moves, the static anatomy drawn once into its own layer apart from the moving cells, or a CSS transform for the zoom with a sharp redraw when it settles.
- **Glossary**: add every new term from the pages above, with its match forms.

## 6. Questions: predict, then watch

The format is documented above `buildPredict()` in `organs/_template.html`; `node tests/questions-check.mjs` checks it. Open:
- **Converging cases still to build**, each needing scenarios on other pages and, to carry state, "Changes across pages" ([5](#5-shared-and-supporting-work)):
  - Cholera to shock: the gut's water loss carried to the kidneys, and a low-blood-volume scenario on the heart page.
  - Heart failure: a pulmonary-oedema scenario on the lungs page.
  - The marathon wall: the exercise page's marathon scenarios, the liver's fasting model at the pace of a run, and exercise as a test on the pancreas page.
  - Altitude: a respiratory-alkalosis scenario on the kidneys page and a hypoxia scenario on the bones page.
- **The DKA case**: each stop applies its own scenario, so nothing carries over; no question at each stop; a fifth stop for the low-K⁺ ECG after insulin.
- **Format**: a question runs only one scenario (two side by side would need a list); `expect` compares the settled readouts with the healthy page, not the shape of a trace; `watch` reaches readouts and figures, not a single line in a chart.
- **Answers** are kept per browser, in `localStorage`.

### 6.7 Later
- **Predicting a number**: a slider ("GFR will fall to about … mL/min"), judged against the model's result within a margin, with an explanation for too high, too low and close.
- **On the body**: questions on the body view once body view scenarios exist, so a converging case can end on the whole body.
- **New pages**: each new page gets a Predict section (convention 13) and opens the converging cases that were waiting for it.

## 7. Desktop: seeing what a change does

On a 1440 × 900 screen the heart page is ~12,200 px tall (about 13½ screens). A scenario is chosen in the changes bar but acts in sections up to 7,500 px further down, one screen at a time. A Predict result (at ~9,000 px) shows only numbers: its watched figures (12-lead ECG, bullseye, PV loop) are text tiles whose links scroll away from the question.

### 7.1 A parallel heart page (`lab/heart.html`)
Try the ideas on a copy, so `organs/heart.html` and the shared engine stay as they are.
- **Outside `organs/`**: `sync-engine.mjs`, `sync-questions.mjs` and the organ tests take every `organs/*.html`, so a copy there would have its engine overwritten and list the heart's questions twice on the hub. `lab/` is at the same depth, so the `../` links keep working.
- **Built, not hand-edited**: `node lab/build.mjs` makes `lab/heart.html` from `organs/heart.html` and adds the lab's scripts and styles (`organ.js`, `focus.js` and their CSS), so the copy never drifts; `--check` says when it is stale.
- **An add-on, not an engine fork**: `focus.js` uses the public `OrganPage` API (`predict.find`, `predict.questions`, `subscribe`, `visible`, `get`) and the DOM the engine renders, so what works can move into the template's engine block later.
- **Unlisted**: nothing on the body or the hub links to it until it is adopted. It shares the heart's question ids, so answers are shared too.

### 7.2 What to try there
- Built in `lab/` on every organ and explore page as focus mode ([10.3](#103-organ-and-explore-pages)): live copies of readouts and figures, Predict results with live copies of the watched figures, an effects dock (a column at ≥ 1280 px, a tray below that), a scenario tour in the changes bar, and the question pinned in the dock after *Run it*, which scrolls to the answer just below the question.
- Open: `watch` hints where the fallback (the changed readouts and the first figure of each section a scenario reaches) misses the figure that matters; only three heart scenarios have one, and `tests/lab-check.mjs` checks only that every dock shows a figure.
- Not for the lab: a tabbed or two-column layout of the whole page, which would redesign all 17 pages and the phone layout.

### 7.3 Adopting it
- Built: `tests/lab-check.mjs` checks the hints and focus mode for every scenario and question of every lab page at 1440 × 900 and 390 × 844 (`--page=<id>` for one).
- Move what works into `_template.html` and run `sync-engine.mjs`; move the hints' `watch` onto `alter.scenarios`, adding it where `delta` picks the wrong things; update the README and the conventions above; then delete `lab/`.

## 8. Readable by AI agents and search

An agent that fetches the site sees almost none of it. `index.html` is ~1.4 MB, more than most agent fetchers read, and its text sits in `<script type="application/json">` blocks, which many of them drop. The vitals are computed in JavaScript, so they appear nowhere as plain text. The fix is small files beside the app, built from the sources that already exist, never written by hand.

### 8.1 Generated files (`node tools/build-agent-files.mjs`, `--check` says when they are stale)
- **`data/*.json`**: `#body-content`, `#body-glossary` and `#body-hours` from `index.html`, and each organ page's JSON blocks, copied out as they are, with a short schema note.
- **`data/vitals.json`**: the vitals model run at fixed times (every 30 min over the day, at rest and in the run), with units and reference ranges per channel (`heart_rate_bpm`, `stroke_volume_ml`, `cardiac_output_l_min`, `blood_pressure_mmhg`, `spo2_pct`, `glucose_mmol_l`, `core_temp_c`, the hormones). Reuse the CSV export's code rather than a second model.
- **`llms-full.txt`**: all the text as markdown, organ by organ and system by system, each part of the day at all four reading levels, with the baselines and the glossary. One fetch, no JavaScript.
- **`llms.txt`**: what the site is, the organ pages, Questions, Fact check, and links to the files above and to `fact-check/ledger.json` and `fact-check/sources.json`.
- **`sitemap.xml`**: the body, the 17 organ pages, the hub, Fact check and the data files. On a project site (`drtomforce.github.io/HumanPhysiology/`) crawlers don't find it on their own: submit it in Google Search Console.
- Not `robots.txt`: crawlers read it only at the domain root, so one in this folder is ignored, and without one everything may be crawled.

### 8.3 Structured data and citations
- **JSON-LD**: a `LearningResource` (with `educationalLevel` for the four reading levels) on the body and each organ page, linking to `data/` and the fact-check sources.
- **Citations beside the claims**: each number in the data files carries its ledger key, so an agent can find its sources in `fact-check/ledger.json` without opening the Fact check page.
- **Tests**: the build's `--check` among the quick checks in `tests/run-all.mjs`.
- Simplified: the readout cards stay as they are (a `<dl>` per card with units would help screen readers, but agents never reach them).

## 9. Improve the 3D-models of organs
The heart is the first, rather rough, 3D-model of an organ. Wee need to make a plan on how to formalize the 3D-modeling of organs. Try the ideas on a copy, so `organs/*.html` and the shared engine stay as they are.Use the `lab/` folder. 

### 9.1 Create a plan for further development
- **Improve the heart 3D-model**: Try improving the heart furher for a more aesthetic experience, while still anatomically and functionally correct.
- **Create a blueprint**: Create a blueprint for further development that can be scheduled for the remaining organs on Claude Code on the web

## 10. Getting started and decluttering

The first view shows too much and nothing says where to start: about 70 controls on the body's first desktop screen; on a phone the intro sits ~1,500 px below the body and the organ pages' sticky chrome takes ~300 of 844 px. Seven explore pages are reachable only through chips on other pages. Nothing is to be removed: show it gradually, lead a beginner by the hand, and focus the page on the task at hand. Tried in `lab/` first (`node lab/build.mjs`, as in [7.1](#71-a-parallel-heart-page-labhearthtml)).

### 10.1 The guide
- Built in `lab/`: a welcome card on the first visit (reading level, *Take the tour* or *Explore on my own*), a **Guide** button, paths as JSON (`#guide-paths`) whose steps advance when the reader does the action, a coach card in the guide's own blue so it never blends in with the page (a bottom sheet on phones), cross-page steps by `?guide=<path>&step=<n>`, and a guide panel with *Continue where you left off*, path progress (*Again* reruns a tour), the Simple / Full switch and *Start over*. Steps can make a body system live first (`live`) or wait for one more of something (`more`). Paths: *Your first day* (body) and *Inside the heart*.
- Open: a way to reach the seven explore pages that only chips on other pages link to (a site map in the Guide panel was tried and judged too much).
- Open: *When things go wrong* (the DKA case), *Keeping the balance* (homeostasis), a path for each explore page; *What next* suggestions after a path, a Predict answer and at the foot of each section; the questions done in the guide panel.
- Open: `data/guide.json` from the same paths and a link in `llms.txt` ([8.1](#81-generated-files-node-toolsbuild-agent-filesmjs---check-says-when-they-are-stale)), so an AI tutor leads the same route.

### 10.2 A calm body view
- Built in `lab/`: *Simple* by default and *Full* (today's layout), with a *Simple view* button in Full's header; the reading level as one button with the current level and a menu (also on the lab's heart page); a **⋯ More** menu that holds Fact check, Videos, Report a problem and Export; heart, breathing and glucose with *More vitals*; the systems switched on with *All 10 systems*; the numbered fact pins with *Show numbered facts*; the side panel's intro and text clamped with *Read more*; on phones a one-line intro and *Start the tour* above the body. Disclosures remember their state; printing shows everything.
- Open: a system card's first journey with *more journeys*; *Today's plan* (it repeats the timeline's bands) and *Look closer* folded; the vitals as a swipeable strip on phones; Ctrl+F doesn't find what Simple hides (`hidden="until-found"` would).
- Simple shows 54 controls on the first desktop screen against 72 in Full (phone 26 against 34); 17 are organ dots and 10 the timeline, so a lower budget needs the side panel folded further.

### 10.3 Organ and explore pages
- Built in `lab/` on every organ and explore page (`lab/<id>.html`; `lab/organ.js`, `lab/organ.css`, with `lab/page-hints.json` for each page's start section, starter scenarios and groups): *Simple* by default and *Full* (today's page). Simple has:
  - a one-row header: back, title, a Sections menu naming the section in view, the reading level, Guide, **View** (part of day and speed), Export. It shrinks from 141 to 51 px and hides on scroll down on phones.
  - the changes bar on one line;
  - *On this page* cards with *Start here*, and the related-page chips in *Related pages* at the end;
  - intros clamped with *Read more*, and each section's later figures behind *More about this*. The figures are hidden until found, open for any link, scroll or watch link into them and for print, and start open at PhD / MD.
  - the lens's three main partners first;
  - three starter scenarios, with *Show all* by group.
- Simplified: Export stays in the header row rather than in View, since its menu is placed from its button.
- Focus mode, built in `lab/` on every organ and explore page (`lab/focus.js`, `lab/focus.css`, `watch` in `lab/page-hints.json`): with a scenario on in Simple, sections it doesn't reach fold to their title (hidden until found), the ones it does open, with the dock and the tour of [7.2](#72-what-to-try-there); *Leave focus* unfolds the page and keeps the scenario.

### 10.4 Adopting it
- Built: `tests/guide-check.mjs` (1440 × 900 and 390 × 844) follows both tours by doing what each step asks, checks every target, the cross-page step and the site map, that Simple with every disclosure open has the same words as Full on the body, and that `lab/` is up to date. On every organ and explore page it checks the one-row header, On this page, Related pages, the starter and grouped scenarios, the same words in Simple and Full, and ≤ 120 px of chrome on a phone; on the heart page also the folds (opened by a link, a watch link and at PhD / MD) and the View popover.
- Move `guide.js`, `organ.js` and `focus.js` into `index.html` and the template's engine block, the hints onto `alter.scenarios` as `starter: true`, `group:` and `watch:`, sync `guide-paths` beside `sync-questions.mjs`, update the README and convention 14, then delete the lab's copies.

