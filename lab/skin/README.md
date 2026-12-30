# Skin • surface and barrier

Open index.html from disk. Compare healthy, eczema and eczema with emollient
at noon, then during the run at 18:00. The anatomy figure and the model use
the same skinNow() snapshot from organs/skin.html's dayState(hour). P.barrier
sets TEWL (g/m²/h) and the number and speed of water markers. P.stype (I–VI)
changes the pigment caps in the basal layer. Skin blood flow (sbf, L/min)
tints the dermis and changes flow. Sweat (sw, L/h) fills the duct and bead.
The day slider samples the day, not the separate heat experiment.

Call step(dt, real) in seconds and draw() while visible. On input, update
the snapshot and draw even when paused. focusPart uses page IDs corneum,
basale, reticular, collagen, follicle, sebaceous, eccrine, capillary,
hypodermis. The reference keeps additional detail in its two insets.
Lengths, relief, colours and marker sizes are illustrative. No individual
complexion, wrinkle depth or response to a product is predicted.

## Age and UV comparison

The two patches share camera, surface hydration and lighting. The age comparison
changes dermal thickness and bundle count. The UV comparison keeps the same
age state and changes collagen continuity, elastic material and crease relief.
Lighting changes shading only. Hydration changes only the fine relief of the
outer layer. Compare the front section and the surface from above in each case.
The angles are degrees above the skin plane, and the presets have no numeric
age, hydration, exposure or treatment calibration. The colour palette is
illustrative. This model is independent of the daily inputs below it.

### Evidence for review

- See the Skin section of text/lifespan.txt for age-related thinning and
  collagen loss, and the reticular dermis and UVA entries of text/skin.txt
  for elastic fibres, UV damage and solar elastosis.
- Fisher et al. (1997), PMID 9358139, is recorded as fisher1997 in the
  fact-check ledger for UV induction of matrix metalloproteinases. Exposure
  in that study does not calibrate the illustration of cumulative damage.
- For surface dryness see the lipid entry in text/skin.txt. The creases,
  apparent roughness and lighting response are teaching examples. The
  hydration setting is independent of the water loss rate in the daily model.

## Eye and cheek

Open face.html. Compare a deeper lid–cheek groove under frontal and overhead
light with extra pigment at the same light angles. The geometric control
changes cheek projection. The pigment control changes surface absorption.
Use Skin, Fat, Muscle and Bone to inspect one side while retaining the
other for orientation. The presets do not represent ages or conditions.
The facial relief uses its own camera, with step(dt, real) in seconds,
draw() and focusPart(id) for skin, fat, muscle and bone. The light angle
is in degrees above frontal. All other inputs are ordinal illustrations.

Its case picks a hollow or pigment at random and hides every setting but
the lamp until the guess. "Both" is not a case: by eye it looks like
pigment alone.

The colour map is generated in head coordinates. It illustrates fine lines
and the dissection window on the same relief. The bone view omits orbital
contents, and the muscle view isolates orbicularis oculi. The model omits
ears, hair and individual fat compartments. Check facial anatomy and the
effect of fat distribution against the linked clinical literature before
promotion. Neither an age trajectory nor a treatment response is inferred.

## Virtual skincare lab

Open care.html. Both patches share a camera and clock. The barrier experiment
integrates the skin page’s forearm TEWL in g/m²/h, with eczema as reference.
The sun experiment compares burning-weighted exposure with and without a film,
using the page’s 1/SPF factor on covered skin. Missed areas receive the full
dose. Time in minutes is independent of animation in seconds. Water binding
inside corneocytes is qualitative. No treatment onset or age is inferred.

Sunscreen starts with a guess, SPF 50 on four fifths of the skin against
SPF 15 on all of it, answered by the same transmission formula.

Review against organs/skin.html (TEWL, sunAt and the Sunscreen,
Corneocyte and Barrier lipids entries). The hypothetical patch gets
uniform irradiance. Exposure in bare-skin equivalent minutes is elapsed
time multiplied by the area-weighted transmission. This is a relative
burning dose, not a recommended exposure time. The labelled SPF assumes
the standard test application on every covered area. The diagram shows
where light meets the film. Ray count does not measure transmission.
Neither ingredient-specific efficacy nor time to improvement was verified.

## Menopause

Open hormones.html and compare years 0 and 15 with and without a hot flush.
The time slider uses a teaching index starting at 100. The linear slopes
of −2 and −1 points per year illustrate separate estimates in text/skin.txt
(lens.reproductive.college, ledger source lephart2022) and text/lifespan.txt.
Do not add them or attribute the difference to hormones. Only the first
series drives the 3D tissue. The model compresses the dermis and narrows
bundles for visual clarity. Their dimensions do not encode measured sizes.
The flush widens vessels and activates sweat independently of texture and
collagen. focusPart accepts collagen, vessel, gland and surface.

## Pores and acne

Open acne.html. Compare the surface illustration with the cut face at the
same androgen setting. The clear state moves oil through the follicular
exit. Open and closed comedones and an inflamed papule show oil meeting
a plug. The states are examples, not successive stages. A raised stimulus
changes the animation speed and number of markers without changing lesion
type. step(dt,real) takes seconds and focusPart accepts gland, pore, plug
and hair. The upper follicle is enlarged. The anterior half is removed.

The site's skin chapter covers sebaceous glands, androgens and bacterial
lipase. The fact-check ledger entry guide-paths:paths.13.steps.12.text.ms
cites Williams et al. (2012, PMID 21880356) for the interacting contributors
to acne. The linked DermNet page is further reading. The specific appearance
claims in Status still need medical review against the original sources.

## Pigmentation and uneven skin tone

Open pigment.html. Switch between baseline, delayed tanning, melasma
and a flat mark after acne. Keep starting pigmentation fixed and compare
the face with the front and top of the cheek section. The slider changes
pigment load while keeping the branching cell count constant. Step takes
seconds. focusPart accepts source (melanocyte) or target (keratinocyte).

Six projected faces carry generated maps. Pigment packets move along
schematic branches. The teaching colours inside the block stay fixed so
nuclei and pigment remain visible across the five starting tones. Granule
counts, speed, patch shapes and shade increments are arbitrary. The broad
patch and focal mark represent epidermal examples. The face is a pattern
guide at a different scale. No individual UV dose, fading time, dermal
pigment or treatment response is calculated.

See the skin chapter's Melanocyte and Keratinocyte sections for pigment
transfer and UV signalling. The two linked DermNet topics are further
reading. The additional clinical descriptions are listed for review in
3D_DEVELOPMENT.md before promotion.

## Redness and sensitive skin

Open redness.html. Compare Baseline with heat on and off, then repeat
with Rosacea and Irritated barrier. Hide the epidermis and rotate the
two rows of capillary loops. Select Barrier to restore the front view.

While a prediction is open, the three examples are the answers and choosing
one turns the heat off.

The heat switch compares snapshots. It changes the feeding arteriole
width and the speed of markers through each loop. The rosacea example
retains visible fine vessels at rest. The irritation example retains
gaps in the illustrated outer layer. The starting tone changes surface
colours independently of flow. The cutaway makes dermal tissue transparent
and uses simplified vessel paths. Neither the marker speed nor the vessel
width is calibrated. The model omits immune cells and sensory nerves.
step(dt,real) takes seconds and focusPart accepts flow or barrier.

The skin chapter covers heat, vasodilation, free nerve endings and barrier
permeability. The linked DermNet topics are further reading. Additional
clinical descriptions in 3D_DEVELOPMENT.md need review before promotion.

## Radiance and texture

Open radiance.html. More oil holds water constant. More water holds oil
constant and sets the lamp low to reveal relief. Dry and shiny combines
low water with high oil. Use B as reference copies both settings without
moving the camera or lamp. Both patches share the same pore positions,
directional light and viewing angle. The lamp elevation is measured from
the plane of the skin. Use Profile to inspect the displaced top edge.

Match the patch hides a random mixture in A. Medium is never the answer,
which is where B starts.

The stratum corneum and sebaceous gland sections of the skin chapter
supply the anatomical context. This qualitative optics demonstration
models water as a change in fine relief and oil as a change in specular
strength. A deterministic normal map adds fine grooves to the strip mesh.
Diffuse and Blinn–Phong terms are evaluated on the upper surface. The
simplified cut faces use fixed lighting. The slider scales, pore spacing
and highlights are illustrative. No individual hydration, oil output
or skin health can be inferred. See Status for claims to review.

radianceModel shares cam, draw and step(dt,real) in seconds between
left and right. focusPart accepts top, edge or angle.

## Elasticity and firmness

Open elasticity.html. Firmness applies the same illustrative pull to
samples with different resistance. The fractional recovery is identical.
Ageing and Sun exposure hold initial lift constant and vary the fraction
of delayed recovery. The age comparison uses fewer collagen bundles in B.
The UV example uses fragmented bundles and disorganised elastic material.
These are teaching examples, with no numerical prediction for an individual.

Mix them up hides which sample is the older adult and shuffles their order
until the guess. The curves stay hidden, because they would give it away.

The geometry is a pinched ridge across a strip. Points move upwards and
inwards. Fibres follow the displaced boundaries and their waviness decreases
near the peak. The model omits deeper attachments and does not solve tissue
stress or enforce volume conservation. A weighted sum of two normalised
exponentials drives the graph and geometry. Both terms start at one and
end at zero. The weights and playback duration are illustrative. No rate
is calibrated to human skin. See the skin chapter's Reticular dermis and
Collagen fibres sections and the age and UV comparison for context.

elasticityModel shares cam, draw and step(dt,real) in seconds between
left and right. focusPart accepts front, top or angle. Use the recovery
slider for a static comparison at any point in the cycle.

## Facial expressions and wrinkles

Open expression.html. Raise the brows or squint. Compare Contract and
Relax at each resting-line setting. Show muscle maps the approximate
frontalis or orbicularis oculi fibre direction onto the same surface.
Repeat movement cycles through contraction and relaxation without changing
the resting-line setting. The skin chapter describes UV damage and the
eye and cheek lab illustrates orbicularis oculi. Additional claims on
movement and persistent lines are listed for review in 3D_DEVELOPMENT.md.

The upper face is a closed horizontal section with flat end caps. A
procedural relief mesh carries smooth displacement fields for the brows
and lids, with local furrows and a matching colour map. Iris positions
are sampled in deformed head coordinates. The muscle view is a schematic
overlay. The model omits the rest of the head, other muscles, individual
asymmetry and remodelling over time. Slider levels and the animation
period are arbitrary. No rate of wrinkle formation is inferred.
expressionModel exposes node, mesh, cam, draw, step(dt,real) in seconds
and focusPart("brow" or "eye").

## Facial ageing beneath the skin

Open support.html. Both faces use the same head surface, camera, fixed
light and expression. Use Match reference and adjust one variable on B.
Compare the skin surface with a unilateral window in each layer. Return
to Surface before judging the full contour. The reference is an arbitrary
starting point. The examples represent possible combinations of changes
and have no chronological scale.

The deep fat control changes mid-cheek projection and the illustrated
extent of a deeper compartment within a superficial fat window. Bone
changes the anterior midface while leaving the mandible fixed. Soft
tissue support shifts the cheek and lower facial contour. The attachment
pattern is schematic. The coloured windows are displaced regions of a
single mesh, with no separate segmented skull, ligaments or fat volumes.
The model omits muscles, teeth and individual variation. No deformation
is calibrated to human measurements. Status lists the medical claims
for review. The further reading link is a literature search.

head.js supplies geometry, texture and rasterisation to both face.html
and support.html. supportModel exposes left, right, cam, draw, step(dt,real)
in seconds and focusPart with skin, fat, tissue or bone.

Hair and neck are part of the head's own surface: hairline() sets where the
hair starts at each angle, and finish() lifts the scalp and draws the last
rows in to a neck. The ears are two small shells at the end of the same mesh.
draw() makes a small image that is quick to turn. draw(true) makes a sharper
one, which both pages use once the face is still.

## Skincare ingredients

Open ingredients.html. Choose an ingredient, turn Show mechanism off
and on, then compare the joined and separated layers. Teal outlines
identify tissues involved in the illustrated process. The top slab is
part of the epidermis. The spaces separate the layers for teaching.
Marker counts and colours are arbitrary. They do not measure clinical
benefit, penetration depth or treatment timing.

The skin chapter covers corneocytes, keratinocytes, collagen and vitamin C.
The ingredient-specific evidence and precautions need medical review.
The page links to PubMed searches for Sitohang, Humbert, Hakozaki,
Pavičić and Stiller, and regulatory guidance from the FDA and EMA.
Verify the original papers and guidance before promotion. The evidence
summaries are outcome-specific and are not formal systematic ratings.

ingredientModel exposes node, layers, cam, draw and step(dt,real) in
seconds. focusPart accepts retinoid, ascorbic, b3, ha or aha.

## True or myth?

myths.js adds a small deck above the figure in acne.html, pigment.html,
ingredients.html and hormones.html. A card is a statement, whether it is
true, why, and a function that sets the page's own controls to show it.
A new card needs a source in experiments/FACTS.md. The last card on three
pages asks for a part instead: [question, selector of its button, why].

## Touching the figures

touch.js names the part under a finger and presses its button. Each page's
spots() lists what is visible, front first. Each action also has a button
or slider. In pigment.js that is After UV, which sends the same UV.

- Acne: tapping the oil gland squeezes it. The surface swells from one
  example to the next. Pale cells round an inflamed follicle are immune
  cells. Their number and movement are illustrative.
- Pigmentation: violet rays end in gold above a nucleus when pigment stops
  them and in pink when they get past. More starting pigment stops more.
  The share is illustrative and never reaches all of them.
- Redness: discs are red cells, darker after the capillary bend. Wisps
  stand for heat leaving the surface while heat is on.
- Menopause: pale dots show blood moving, faster during a flush.
- Elasticity: the round handle pulls the fold on both samples at once and
  letting go releases it. Pulling sets state.load between slider steps.

## A shared look

look.js paints what the tissue blocks have in common: skin with fine furrows
and pores, rounded cells with a nucleus, fat, tubes lit from the upper left, a
shadow on the ground and a zoom that fills the canvas at every angle. relief()
is computed once, and textures are painted when a setting changes. Turning a
figure only draws images. Furrows, cell sizes and shading are decoration and
carry no data. In redness.js and hormones.js the pale box is the dermis, shown
clear. expression.js draws a sharper image once the face is still, as head.js does.

Every block has something to show from every side; `checkTouch` fails if one is a flat colour. From behind, the dermis of the acne block is clear. From below, the pigment block leaves the dermis out to show each melanocyte with its pool of keratinocytes.
