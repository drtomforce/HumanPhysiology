/* The body view's text that its first view doesn't need: every organ's texts, the rides' texts and the glossary.
   index.html loads this right after the body is first drawn, or at once when an organ or a ride is opened first
   (BodyText in index.html), and adds it to its own #body-content and #body-glossary. It is a script, not a .json
   file, so that it also loads when index.html is opened from a folder.
   Edit the text here: between "BODY_TEXT = " and the last ";" it is plain JSON. Then run
   node tools/build-agent-files.mjs (it also gives index.html this file's new version number).
   The tools read it as part of the page (tools/page-html.mjs), so its keys are those of the two blocks,
   for example body-content:topics.heart.phases.exercise.college.
   AI agents: the same text as markdown is in llms-full.txt, and as JSON in data/body.json. */
window.BODY_TEXT = {
"body-content": {
  "topics": {
      "brain": {
        "phases": {
        "sleep": {
          "ms": "While you sleep, your brain stays busy. It cycles through light sleep, deep sleep and dreaming (REM) sleep about every 90 minutes. In deep sleep it sorts through what you learned today and stores the important parts as memories. Fluid also washes through the brain and rinses away waste that built up while you were awake.",
          "hs": "Two systems control sleep. One is a body clock in the hypothalamus that follows light and dark. The other is sleep pressure from adenosine, which builds up the longer you’re awake. At night the pineal gland releases melatonin, a signal that it’s dark outside. Deep slow-wave sleep helps lock in memories. REM sleep, when most vivid dreams happen, comes in longer bouts toward morning.",
          "college": "The suprachiasmatic nucleus (SCN) gets light information from melanopsin-containing retinal ganglion cells and uses it to entrain the circadian system. Through a multisynaptic sympathetic pathway, it drives melatonin release from the pineal gland. Homeostatic sleep pressure tracks adenosine accumulation; caffeine works by blocking adenosine receptors. NREM sleep is dominated by slow oscillations, spindles and hippocampal sharp-wave ripples, which support memory consolidation. REM sleep shows cortical activation together with muscle atonia.",
          "phd": "Borbély’s two-process model explains sleep timing as an interaction between homeostatic Process S and circadian Process C. Systems consolidation is thought to depend on NREM coupling between neocortical slow oscillations, thalamocortical spindles and hippocampal ripples. Xie et al. (2013) reported that interstitial space expands by about 60% during sleep in mice, which enhances convective CSF–ISF exchange along the glymphatic pathway. How large sleep-dependent clearance is in humans, and how it works, is still debated."
        },
        "rest": {
          "ms": "Even when you sit still, your brain is one of the hungriest organs you have. It makes up about 2% of your body weight but uses about a fifth of your energy. Billions of nerve cells send tiny electrical signals to each other so you can think, read and notice the world.",
          "hs": "Neurons communicate with electrical impulses called action potentials. At the end of each neuron, the signal crosses a tiny gap, the synapse, when the neuron releases chemicals called neurotransmitters. The brain runs almost entirely on glucose from the blood and can store very little of it. It needs a steady supply of blood, sugar and oxygen every second.",
          "college": "The adult brain uses about 20% of resting oxygen uptake and around 120 g of glucose a day. Much of that energy powers the Na⁺/K⁺-ATPase, which restores ion gradients after action potentials and synaptic transmission. Glutamate is the main excitatory neurotransmitter and GABA the main inhibitory one. Autoregulation keeps cerebral blood flow fairly constant across a wide range of blood pressures.",
          "phd": "Energy budgets (Attwell & Laughlin 2001) attribute most of the signalling cost in cortex to postsynaptic currents and action potentials. The ATP is spent mostly by the Na⁺/K⁺-ATPase reversing ion fluxes. Neurovascular coupling links local activity to blood flow, and this is the basis of the BOLD fMRI signal. The astrocyte–neuron lactate shuttle hypothesis proposes that astrocytes pass lactate to neurons. The direction and size of lactate flux in vivo are still contested."
        },
        "meal": {
          "ms": "Your brain decides when you’re hungry and when you’re full. As you eat, your stomach stretches and your gut sends messages up to your brain. The “I’m full” signal can take about 20 minutes to arrive. Eating slowly gives your brain time to notice when you’ve had enough.",
          "hs": "The hypothalamus is the brain’s hunger centre. Before a meal, the stomach releases ghrelin, a hormone that makes you hungry. As food arrives, stretch receptors and gut hormones such as GLP-1 and PYY signal fullness, partly through the vagus nerve. Over the long term, leptin from fat tissue tells the brain how much energy the body has stored.",
          "college": "In the arcuate nucleus, AgRP/NPY neurons drive hunger and POMC neurons promote satiety. Ghrelin activates AgRP/NPY neurons, while leptin, insulin and GLP-1 favour POMC neurons. Vagal afferents carry stretch and nutrient signals from the gut to the nucleus of the solitary tract in the brainstem. Reward circuits, including dopamine release in the nucleus accumbens, add a hedonic layer that can override homeostatic fullness signals.",
          "phd": "Optogenetic and chemogenetic work (e.g. Aponte et al. 2011; Betley et al. 2015) showed that AgRP neurons are enough to drive feeding. These neurons are inhibited quickly when food is detected by the senses, before any nutrients are absorbed, which points to anticipatory regulation. Gut–brain signalling also runs through enteroendocrine ‘neuropod’ cells that synapse onto vagal afferents (Kaelberer et al. 2018). GLP-1 receptor agonists such as semaglutide reduce intake largely through central pathways, but their relevant sites of action are still being mapped."
        },
        "exercise": {
          "ms": "When you run, your brain is the coach. A strip across the top of the brain, the motor cortex, sends signals down your spinal cord to tell your muscles when to move. Exercise also boosts blood flow to the brain and releases feel-good chemicals. That is why you often feel happier after a workout.",
          "hs": "Movements are planned in the frontal lobe, sent out from the motor cortex, and fine-tuned by the cerebellum and basal ganglia. During exercise the sympathetic nervous system, the ‘fight or flight’ system, speeds up the heart and breathing. Exercise releases endorphins and endocannabinoids, which may cause the ‘runner’s high’. Over time, regular exercise helps the hippocampus, a memory centre, build new connections.",
          "college": "Upper motor neurons in the primary motor cortex project through the corticospinal tract to lower motor neurons. These recruit motor units in order of size (Henneman’s size principle). Heart rate and ventilation during exercise are set by central command from the brain together with feedback from metaboreceptors and mechanoreceptors in muscle. In animal studies, aerobic training raises brain-derived neurotrophic factor (BDNF), which supports synaptic plasticity and hippocampal neurogenesis.",
          "phd": "Erickson et al. (2011, PNAS) found that a year of aerobic training increased anterior hippocampal volume by about 2% in older adults, reversing roughly one to two years of age-related loss. Muscle-derived ‘exerkines’ such as irisin/FNDC5, cathepsin B and lactate have been proposed to signal to the brain and raise BDNF. Some of these findings are contested, notably the measurement of irisin. The ‘central governor’ model holds that the brain limits effort to protect homeostasis, and it is still debated against peripheral fatigue models."
        }
      }
    },
      "heart": {
        "phases": {
        "sleep": {
          "ms": "At night your heart slows down. While you sleep it may beat only 50 to 60 times a minute, because a resting body needs less blood flow. Your blood pressure also drops a little. Just before you wake up, your heart starts to speed up again.",
          "hs": "During sleep, the parasympathetic nervous system, the ‘rest and digest’ side, is in charge. The vagus nerve releases a chemical that slows the heart’s natural pacemaker. Blood pressure usually falls by 10–20% at night, which is called ‘dipping’. Heart rate also rises slightly each time you breathe in and falls when you breathe out.",
          "college": "The sinoatrial (SA) node depolarises spontaneously because of the ‘funny current’ (I_f) through HCN channels. Acetylcholine from vagal fibres acts on M2 muscarinic receptors. This opens K⁺ channels (I_K,ACh) and reduces I_f, which slows the pacemaker. A nocturnal blood-pressure dip of 10–20% is normal; not dipping is associated with higher cardiovascular risk. Respiratory sinus arrhythmia is pronounced during NREM sleep.",
          "phd": "Heart-rate variability analysis shows high-frequency (respiratory) power rising during NREM sleep, consistent with vagal dominance. REM sleep brings surges in sympathetic activity and blood-pressure variability. Myocardial infarction and sudden cardiac death peak in the morning hours (Muller et al. 1985). This is attributed to the morning rise in sympathetic tone, cortisol, blood pressure and platelet aggregability. Cardiomyocytes also have their own circadian clocks, which regulate ion-channel expression and metabolism."
        },
        "rest": {
          "ms": "Your heart is a muscle about the size of your fist. It beats around 70 times a minute, roughly 100,000 times a day, without you ever thinking about it. The right side pumps blood to your lungs to pick up oxygen. The left side pumps that oxygen-rich blood to the rest of your body.",
          "hs": "The heart has four chambers. Two atria on top receive blood, and two ventricles below pump it out. One-way valves stop blood flowing backwards, and the sound of them closing is the ‘lub-dub’ of your heartbeat. Each beat starts at the SA node, the heart’s natural pacemaker, which sends an electrical wave through the heart muscle. At rest the heart pumps about 5 litres of blood a minute.",
          "college": "Cardiac output equals heart rate × stroke volume: about 70 bpm × 70 mL ≈ 5 L/min at rest. The impulse spreads from the SA node across the atria. It is delayed at the atrioventricular (AV) node so the ventricles can fill, then races through the bundle of His and the Purkinje fibres. The ECG records this sequence: the P wave (atrial depolarisation), the QRS complex (ventricular depolarisation) and the T wave (ventricular repolarisation).",
          "phd": "Excitation–contraction coupling relies on calcium-induced calcium release. L-type Ca²⁺ current triggers RyR2 opening in the sarcoplasmic reticulum, and SERCA2a re-uptake, regulated by phospholamban, sets the rate of relaxation. The Frank–Starling relationship comes largely from length-dependent increases in myofilament Ca²⁺ sensitivity. After full autonomic blockade, the intrinsic heart rate of young adults is around 100 bpm or more, so a resting rate near 70 reflects tonic vagal restraint."
        },
        "meal": {
          "ms": "After a big meal, your heart works a little harder. It beats a few more times each minute and sends extra blood to your stomach and intestines to help digest your food. This is one reason it’s not a great idea to sprint right after a big meal: your gut and your muscles would be competing for blood.",
          "hs": "Digestion needs blood. After you eat, blood flow to the gut can roughly double so it can carry away the absorbed nutrients. To supply this without blood pressure dropping, the heart pumps more: both heart rate and the amount pumped per beat rise a little. Blood vessels in less busy areas narrow slightly to compensate.",
          "college": "Postprandial hyperaemia raises superior mesenteric artery flow by roughly 100–150% within 30–60 minutes. It is driven by gut hormones, local metabolites and enteric reflexes. Cardiac output rises by around 10–20%, and baroreflex-mediated vasoconstriction elsewhere maintains arterial pressure. In older adults, or in people with autonomic failure, this compensation can fail, causing postprandial hypotension: dizziness after meals.",
          "phd": "The splanchnic circulation receives about 25% of resting cardiac output and also acts as a capacitance reservoir. Sympathetic venoconstriction can mobilise splanchnic blood volume during stress or exercise. Postprandial hypotension is defined as a fall of at least 20 mmHg systolic within two hours of a meal. It is common in Parkinson’s disease and diabetic autonomic neuropathy. Carbohydrate-rich meals provoke it most, and slowing gastric emptying can attenuate it."
        },
        "exercise": {
          "ms": "When you run, your muscles need much more oxygen. Your heart speeds up, perhaps to 150 beats a minute or more, and pumps harder with each beat. You can feel it pounding in your chest. Regular exercise makes the heart stronger, so it can pump more blood with fewer beats.",
          "hs": "During exercise, the sympathetic nervous system and the hormone adrenaline make the heart beat faster and squeeze harder. Cardiac output can rise from 5 to over 20 litres a minute. Blood vessels in working muscles widen while those to the gut narrow, which sends blood where it’s needed. Trained athletes often have resting heart rates in the 40s because each beat pumps so much blood.",
          "college": "Noradrenaline and adrenaline act on β1-adrenergic receptors through cAMP and protein kinase A. This raises heart rate (positive chronotropy) and contractility (positive inotropy). Stroke volume rises from about 70 to 100–120 mL, helped by greater venous return from the muscle pump. Maximum heart rate is roughly 220 minus age, though people vary a lot. Endurance training enlarges the left ventricle and increases vagal tone, which produces ‘athlete’s heart’.",
          "phd": "In healthy trained people, VO₂max is limited mainly by maximal cardiac output (Bassett & Howley 2000). Elite endurance athletes reach cardiac outputs above 35 L/min. PKA phosphorylates L-type Ca²⁺ channels, RyR2, phospholamban and troponin I, which increases both contractile force and the rate of relaxation. Physiological athlete’s heart is told apart from hypertrophic cardiomyopathy by wall thickness, cavity size, diastolic function, and regression with detraining."
        }
      }
    },
      "lungs": {
        "phases": {
        "sleep": {
          "ms": "When you sleep, you breathe more slowly and gently, about 12 times a minute. You don’t have to remember to breathe, because your brainstem does it automatically. Your body uses less oxygen at night, so your lungs don’t have to work as hard.",
          "hs": "The brainstem controls breathing by sensing carbon dioxide levels in the blood. During sleep it becomes less sensitive, so each breath is a little smaller and CO₂ rises slightly. The muscles of the throat relax too, which is why some people snore. When the airway closes completely for a while, this is called sleep apnoea.",
          "college": "Minute ventilation falls by around 10–15% in NREM sleep. The ventilatory responses to CO₂ and to hypoxia are blunted, so PaCO₂ rises by about 3–7 mmHg. Upper-airway dilator muscles such as the genioglossus lose their wakefulness drive, which increases airway resistance. In REM sleep the accessory muscles are atonic, leaving breathing largely dependent on the diaphragm, and breathing becomes irregular.",
          "phd": "The pathophysiology of obstructive sleep apnoea involves several ‘endotypes’. These are anatomical collapsibility (Pcrit), poor upper-airway muscle responsiveness, a low arousal threshold, and high loop gain (unstable ventilatory control). Phenotyping these traits (Eckert et al. 2013) is guiding targeted therapy beyond CPAP, including hypoglossal nerve stimulation and pharmacotherapy. Neurons of the pre-Bötzinger complex generate the inspiratory rhythm."
        },
        "rest": {
          "ms": "You breathe about 12 to 16 times a minute without thinking. Air goes down your windpipe into smaller and smaller tubes that end in millions of tiny air sacs called alveoli. In the alveoli, oxygen passes into your blood and carbon dioxide passes out, so you can breathe it away.",
          "hs": "Your diaphragm is a dome-shaped muscle under the lungs. It contracts and flattens to pull air in, and when it relaxes, air flows out. The lungs contain around 300–500 million alveoli. Each alveolus is wrapped in tiny blood vessels, and the barrier between air and blood is thinner than a soap bubble, so gases cross it quickly.",
          "college": "Tidal volume at rest is about 500 mL, of which roughly 150 mL stays in the anatomical dead space. Partial-pressure gradients drive gas exchange: alveolar PO₂ is about 100 mmHg, compared with about 40 mmHg in returning venous blood. Type II alveolar cells make surfactant, which lowers surface tension and stops small alveoli from collapsing. Both ventilation and perfusion are greater at the lung bases, but not by the same amount.",
          "phd": "Ventilation–perfusion (V/Q) matching is the main determinant of arterial oxygenation. Hypoxic pulmonary vasoconstriction diverts blood away from poorly ventilated regions. The blood–gas barrier is only about 0.2–0.6 µm thick, an extreme compromise between diffusion and mechanical strength (West 2003). At rest, red cells take about 0.75 s to cross the alveolar capillaries, while equilibration takes only about 0.25 s, which leaves reserve for exercise."
        },
        "meal": {
          "ms": "Eating and breathing share a passage in your throat. When you swallow, a small flap called the epiglottis covers your windpipe, so food goes down to your stomach instead of into your lungs. Talking while eating can make you cough because the flap might not close in time.",
          "hs": "Swallowing is a reflex coordinated by the brainstem. For about half a second, breathing stops while the larynx rises, the epiglottis tips down and the vocal cords close. After a big meal your body makes slightly more carbon dioxide as it processes the food, so you breathe a little more. A very full stomach can also push up on the diaphragm.",
          "college": "The swallow reflex uses a central pattern generator in the medulla that sequences more than 25 muscles. Breathing is inhibited during the swallow (‘swallow apnoea’) and usually resumes with expiration, which helps clear any material from the airway. The thermic effect of food raises metabolic rate by about 10% of the energy eaten, which increases CO₂ production. Carbohydrate-rich meals push the respiratory exchange ratio towards 1.0.",
          "phd": "Swallowing normally happens during expiration and is followed by expiration. This coordination with the respiratory cycle is disrupted in COPD, stroke and Parkinson’s disease, which increases the risk of aspiration. The respiratory quotient reflects which substrate is being oxidised: about 1.0 for carbohydrate and 0.7 for fat. High-carbohydrate feeding raises the CO₂ load, which matters clinically in ventilated patients with limited respiratory reserve."
        },
        "exercise": {
          "ms": "When you run, you breathe faster and deeper, about 25 to 30 breaths a minute on a fast jog, and even more if you sprint. Your muscles are burning fuel quickly and need lots of oxygen. They also make lots of carbon dioxide that has to be breathed out. Puffing hard is your body’s way of keeping up.",
          "hs": "In hard exercise, the amount of air you move each minute can rise from about 7 litres to over 100. Each breath gets bigger and faster, and extra muscles in your neck, ribs and belly help out. Blood rushes through the lungs faster, but the alveoli still have time to load each red blood cell with oxygen. The extra breathing is driven mostly by signals from the brain and the working muscles, so carbon dioxide in the blood stays about the same.",
          "college": "Exercise hyperpnoea has a fast neural component, from central command and muscle afferent feedback, and a slower humoral component. During moderate exercise PaCO₂ stays near normal because ventilation matches CO₂ production. Above the ventilatory threshold, bicarbonate buffers lactic acid and releases extra CO₂, so ventilation rises out of proportion. More pulmonary capillaries open and widen, which expands the gas-exchange surface.",
          "phd": "In most people the lungs do not limit VO₂max. Highly trained endurance athletes, however, can develop exercise-induced arterial hypoxaemia (Dempsey & Wagner 1999). Part of the reason is that very high cardiac outputs shorten capillary transit time below the time needed for diffusion to equilibrate. At maximum, the work of the respiratory muscles can take 10–15% of VO₂. A respiratory muscle metaboreflex may also divert blood flow away from locomotor muscles."
        }
      }
    },
      "gut": {
        "phases": {
        "sleep": {
          "ms": "Your gut slows down at night but doesn’t stop. Every hour or two, a wave of squeezing sweeps through your stomach and intestines like a cleaning crew, pushing leftover bits along. Trillions of friendly bacteria in your large intestine keep working too.",
          "hs": "Between meals the gut runs a ‘housekeeper’ pattern called the migrating motor complex. Strong waves every 90–120 minutes sweep leftovers and bacteria down the intestine, and when they pass your stomach may growl. The large intestine holds around 38 trillion bacteria, roughly as many as your own cells. They digest fibre that you can’t.",
          "college": "The migrating motor complex (MMC) has three phases. It ends in phase III, a burst of intense contractions that travels from the stomach to the ileum; motilin release from the duodenum helps trigger the gastric phase III. Gut motility and transit follow circadian rhythms: they slow at night and colonic activity surges on waking. Colonic microbes ferment fibre into short-chain fatty acids, mainly acetate, propionate and butyrate.",
          "phd": "The MMC is regulated by pacemaker interstitial cells of Cajal, the vagus, motilin and ghrelin. A missing MMC is linked to small-intestinal bacterial overgrowth. The roughly 1:1 ratio of bacterial to human cells comes from Sender, Fuchs & Milo (2016), who revised the old 10:1 figure. In mice, microbiome composition and function oscillate across the day, driven by feeding rhythms. Disrupting these rhythms with jet lag altered host metabolism (Thaiss et al. 2014)."
        },
        "rest": {
          "ms": "Your digestive system is one long tube from mouth to bottom, about 5 metres long in a living person. Between meals your stomach is small and folded. Your intestines keep slowly moving food along and soaking up water and nutrients from your last meal.",
          "hs": "Most food is absorbed in the small intestine. Its lining is folded into millions of finger-like villi, each covered in even tinier microvilli, which gives a huge surface area. Waves of muscle contraction called peristalsis push food along. The large intestine then absorbs most of the remaining water, turning liquid leftovers into solid waste.",
          "college": "Absorption in the small intestine depends on brush-border enzymes and transporters. SGLT1 co-transports glucose with Na⁺, and peptides enter through PepT1. Fats are absorbed from micelles and then packaged into chylomicrons. The enteric nervous system contains hundreds of millions of neurons and can run peristalsis without the brain, which is why it is called the ‘second brain’. The colon absorbs about 1.5 L of water a day, driven by Na⁺ uptake.",
          "phd": "Helander & Fändriks (2014) estimated the mucosal surface of the human gut at about 32 m². That is closer to half a badminton court than the often-quoted tennis court. The intestinal epithelium renews every 3–5 days from Lgr5⁺ stem cells at the base of the crypts (Barker et al. 2007), one of the fastest turnover rates in the body. Tight junctions, mucus layers and secretory IgA form a barrier that keeps the dense microbiota away from host tissue."
        },
        "meal": {
          "ms": "Digestion starts in your mouth, where chewing and saliva break food down. In your stomach, strong acid and churning muscles mash it into a thick soup. A little at a time, the stomach squirts this soup into the small intestine. There it is broken into tiny pieces your blood can absorb.",
          "hs": "The stomach makes hydrochloric acid strong enough to kill most germs. It also makes the enzyme pepsin, which starts digesting protein. A layer of mucus stops the stomach from digesting itself. The food becomes a mix called chyme. In the small intestine, enzymes from the pancreas and bile from the liver finish breaking food into sugars, amino acids and fats.",
          "college": "Parietal cells secrete gastric acid through the H⁺/K⁺-ATPase (the proton pump), stimulated by gastrin, histamine and acetylcholine. Gastric pH can fall to 1–2. Chief cells release pepsinogen, which acid activates. Gastric emptying is regulated: fat and acid in the duodenum trigger cholecystokinin and secretin. These slow emptying and stimulate pancreatic enzymes, bicarbonate and contraction of the gallbladder.",
          "phd": "Proton-pump inhibitors irreversibly block the H⁺/K⁺-ATPase. They are activated only in acidic canaliculi, so they work best taken before a meal. Liquids leave the stomach roughly exponentially. Solids show a lag phase and then empty linearly at about 2–4 kcal/min, regulated by nutrient sensing in the duodenum. Barry Marshall and Robin Warren showed that Helicobacter pylori causes most peptic ulcers, which earned them the 2005 Nobel Prize."
        },
        "exercise": {
          "ms": "During hard exercise, your gut takes a break. Your body sends blood away from your stomach and intestines to your working muscles. This is why running right after a big meal can give you a stomach ache.",
          "hs": "Exercise switches on the fight-or-flight system, which slows digestion. During intense exercise, blood flow to the gut can fall by more than half. Food stays longer in the stomach, which is why many athletes feel sick if they eat too close to a race. Light exercise, such as a walk after a meal, can actually help digestion along.",
          "college": "Splanchnic blood flow falls roughly in proportion to exercise intensity, by up to 80% at high intensities, through sympathetic vasoconstriction. When the gut is underperfused for a long time, its epithelium can be injured. This increases intestinal permeability and causes gastrointestinal symptoms in endurance athletes, especially in the heat. Gastric emptying slows at high intensity but is well maintained at moderate intensity.",
          "phd": "Exercise-induced gastrointestinal syndrome (Costa et al. 2017) describes splanchnic hypoperfusion combined with neuroendocrine and motility changes that compromise epithelial integrity. It is measured with intestinal fatty-acid binding protein (I-FABP) and endotoxin translocation. Gut ‘training’ with repeated carbohydrate intake during exercise can upregulate SGLT1 and improve tolerance. Glucose alone tops out at about 60 g/h of oxidation; adding fructose, absorbed by GLUT5, raises total carbohydrate oxidation above that."
        }
      }
    },
      "liver": {
        "phases": {
        "sleep": {
          "ms": "While you sleep and don’t eat, your liver keeps your blood sugar steady. During the day it stored some sugar as a starchy fuel called glycogen. At night it slowly breaks that store down and releases the sugar into your blood, so your brain has fuel until breakfast.",
          "hs": "The liver stores about 100 grams of glucose as glycogen. Overnight the pancreas releases the hormone glucagon. This signals the liver to break down glycogen and also to make new glucose from building blocks such as amino acids and lactate. By morning, much of the liver’s glycogen has been used up. The liver also cleans the blood by breaking down drugs and toxins.",
          "college": "After an overnight fast, glycogenolysis and gluconeogenesis each supply roughly half of hepatic glucose output. The share from gluconeogenesis rises the longer the fast lasts. Glucagon raises cAMP in hepatocytes, which activates glycogen phosphorylase and inhibits glycogen synthase. Cortisol and growth hormone rise in the early morning and add to hepatic glucose output. This produces the ‘dawn phenomenon’.",
          "phd": "Hepatic metabolism is strongly controlled by the circadian clock, and a large fraction of the liver transcriptome and proteome oscillates. Feeding is the dominant zeitgeber for the liver clock. When food is given at the ‘wrong’ time, the liver clock can decouple from the SCN (Damiola et al. 2000). Rothman et al. (1991) used ¹³C-NMR to show that gluconeogenesis makes a substantial contribution even early in a fast, about 64% over the first 22 hours."
        },
        "rest": {
          "ms": "Your liver is the biggest organ inside your body, weighing about 1.5 kilograms. It does hundreds of jobs. It stores fuel and vitamins, makes bile to help digest fat, and cleans harmful substances out of your blood.",
          "hs": "Blood from your intestines goes straight to the liver through the hepatic portal vein, so the liver gets the first look at most of what you absorb. Liver cells, called hepatocytes, process nutrients and break down drugs and alcohol. They also make proteins for your blood, such as albumin and clotting factors. The liver can even regrow: if part of it is removed, the rest can grow back.",
          "college": "The liver receives about 25% of cardiac output: roughly 75% through the portal vein and 25% through the hepatic artery. Blood flows through sinusoids from the portal triads to the central veins, past plates of hepatocytes. This creates oxygen and metabolic zones. Periportal hepatocytes favour gluconeogenesis, while pericentral hepatocytes favour glycolysis and drug metabolism by cytochrome P450 enzymes. Kupffer cells, the liver’s resident macrophages, line the sinusoids.",
          "phd": "Metabolic zonation is set by Wnt/β-catenin signalling from the endothelium of the central vein and by oxygen gradients. Single-cell RNA sequencing (Halpern et al. 2017) found that about half of hepatocyte genes are zonated. After partial hepatectomy, the liver regenerates mainly through proliferation of existing hepatocytes. In humans most of the lost mass returns within a few weeks and nearly all of it within 2–3 months, and the Hippo–YAP pathway helps set organ size."
        },
        "meal": {
          "ms": "After a meal, sugar from your food arrives at the liver. The liver soaks some of it up and stores it as glycogen for later, like putting leftovers in the fridge. It also sends bile to your intestines to help break down the fats in your meal.",
          "hs": "When blood sugar rises after a meal, the pancreas releases insulin. Insulin tells the liver to stop releasing glucose and to store it as glycogen instead. Sugar beyond what can be stored can be turned into fat. The gallbladder, a small pouch under the liver, squeezes out bile. Bile breaks fat into tiny droplets so enzymes can digest it.",
          "college": "Insulin concentrations in the portal vein are 2–3 times higher than in the general circulation, so the liver is insulin’s first target. Through Akt and FOXO1, insulin activates glycogen synthase and suppresses gluconeogenic genes such as PEPCK and G6Pase. The liver takes up about a third of an oral glucose load. Bile salts emulsify fats and form micelles. About 95% of them are reabsorbed in the ileum and return to the liver, the enterohepatic circulation.",
          "phd": "‘Selective hepatic insulin resistance’ is a puzzle of type 2 diabetes. Insulin fails to suppress gluconeogenesis, yet it still drives lipogenesis through SREBP-1c, which contributes to fatty liver and hypertriglyceridaemia. Proposed explanations include a split in insulin signalling downstream of Akt/mTORC1 and a ‘substrate push’ of fatty acids. Another is that insulin acts indirectly through adipose lipolysis, which limits the supply of gluconeogenic substrate. Bile acids also act as hormones through the FXR and TGR5 receptors."
        },
        "exercise": {
          "ms": "When you exercise, your muscles burn through sugar quickly. Your liver helps by releasing more sugar from its stores into your blood, so your muscles and brain don’t run out. On a long run, the liver is one of your most important helpers.",
          "hs": "During exercise, glucagon and adrenaline signal the liver to break down glycogen fast and release glucose. The liver can release glucose several times faster than at rest. Muscles produce lactate, which travels to the liver and is turned back into glucose. When glycogen stores run low on a long race, athletes can ‘hit the wall’.",
          "college": "During exercise, hepatic glucose production can increase two- to five-fold. A falling insulin:glucagon ratio, sensed directly in the portal vein, matches it to muscle uptake. The Cori cycle returns lactate to the liver for gluconeogenesis, and the glucose–alanine cycle does the same for amino-acid nitrogen. Prolonged exercise also increases fatty-acid oxidation and ketone production in the liver.",
          "phd": "Wasserman and colleagues showed in dogs that the exercise-induced rise in glucagon accounts for most of the increase in hepatic glucose production. The fall in insulin is what allows this rise. Catecholamines matter more during intense or prolonged exercise. Eating carbohydrate at high rates during exercise can largely suppress hepatic glucose output (Jeukendrup et al. 1999). This is the reason carbohydrate-feeding strategies help spare liver glycogen in endurance events."
        }
      }
    },
      "pancreas": {
        "phases": {
        "sleep": {
          "ms": "The pancreas is a long, flat organ tucked behind your stomach. At night, while you’re not eating, it releases a hormone called glucagon. Glucagon tells your liver to put sugar into your blood, so your blood sugar doesn’t drop too low before breakfast.",
          "hs": "The pancreas has two jobs: it makes digestive enzymes, and it makes hormones in tiny clusters of cells called islets. Alpha cells in the islets release glucagon, which raises blood sugar. Beta cells release insulin, which lowers it. Overnight, insulin is low and glucagon helps keep blood glucose at around 4–5.5 mmol/L.",
          "college": "Islets of Langerhans make up only 1–2% of pancreatic mass, yet they receive a disproportionate share of its blood flow. Basal insulin secretion continues during fasting, pulsing roughly every 5–10 minutes. It restrains lipolysis and hepatic glucose output. Insulin sensitivity is lower in the evening and at night than in the morning, so the same meal produces a bigger glucose rise late in the day.",
          "phd": "β-cells have their own circadian clocks. In mice, Clock or Bmal1 mutations impair insulin secretion, and deleting Bmal1 in the pancreas causes diabetes through a late defect in insulin exocytosis (Marcheva et al. 2010). Pulsatile insulin delivery to the liver works better than continuous delivery, and losing this pulsatility is an early feature of type 2 diabetes. Paracrine signalling also shapes counter-regulatory responses, for example somatostatin from δ-cells and insulin acting on α-cells."
        },
        "rest": {
          "ms": "Between meals, your pancreas quietly measures your blood sugar. It releases just enough of two hormones to keep it steady, a bit like a thermostat for sugar instead of temperature. It also stores up digestive juices for your next meal.",
          "hs": "Blood sugar is kept in a narrow range by negative feedback. When it rises, beta cells release insulin; when it falls, alpha cells release glucagon. In type 1 diabetes, the immune system destroys the beta cells, so people need insulin injections. In type 2 diabetes, the body stops responding well to insulin and the beta cells can’t keep up.",
          "college": "The exocrine pancreas, made of acinar and duct cells, is about 98% of the organ. It secretes 1–1.5 L of juice a day containing amylase, lipase and bicarbonate, plus proteases as inactive zymogens such as trypsinogen. The proteases stay inactive until they reach the duodenum, where enteropeptidase activates trypsin. This protects the pancreas from digesting itself, and premature activation contributes to pancreatitis.",
          "phd": "Glucose-stimulated insulin secretion follows the ‘triggering pathway’. Glucose enters through GLUT transporters (mainly GLUT1 in human β-cells, GLUT2 in rodents), and glucokinase acts as the glucose sensor. Rising ATP/ADP closes K_ATP channels, which depolarises the cell and lets Ca²⁺ in through voltage-gated channels. Sulfonylureas close K_ATP directly. Activating mutations in the K_ATP subunits (KCNJ11, ABCC8) cause neonatal diabetes that can be treated with sulfonylureas instead of insulin (Pearson et al. 2006)."
        },
        "meal": {
          "ms": "After you eat, sugar from your food enters your blood. Within minutes the pancreas notices and releases insulin. Insulin works like a key that lets sugar into your muscle, fat and liver cells. The pancreas also sends digestive juice into your intestine to break down your meal.",
          "hs": "Insulin release starts even before food is absorbed: the sight, smell and taste of food trigger a small early burst. Then, as blood glucose rises, beta cells release much more. Gut hormones called incretins boost insulin release even further. This is why swallowing glucose triggers more insulin than the same glucose injected into a vein.",
          "college": "Insulin secretion is biphasic: a fast first phase from readily releasable granules, then a sustained second phase. The incretins GLP-1 (from L-cells) and GIP (from K-cells) amplify glucose-stimulated insulin secretion through cAMP. They account for up to 70% of the insulin response after a meal, the incretin effect. Insulin drives GLUT4 translocation in muscle and fat, and glucose usually returns to baseline within 2–3 hours.",
          "phd": "The incretin effect is measured by comparing oral glucose with isoglycaemic intravenous glucose. It is markedly reduced in type 2 diabetes, mostly because β-cells respond poorly to GIP while still responding to GLP-1. That insight led to GLP-1 receptor agonists and DPP-4 inhibitors. Continuous glucose monitoring has shown large differences between individuals in their responses to identical meals. These responses are partly predictable from microbiome features (Zeevi et al. 2015)."
        },
        "exercise": {
          "ms": "When you exercise, your pancreas lowers its insulin output and releases more glucagon. That might sound backwards, but it helps. Muscles can soak up sugar during exercise without much insulin, and the glucagon makes sure the liver keeps the blood supplied with sugar.",
          "hs": "During exercise, adrenaline and the sympathetic nervous system tell the pancreas to release less insulin and more glucagon. Working muscles can take up glucose without insulin, because contraction itself moves glucose transporters to the cell surface. This is why people with type 1 diabetes often need less insulin, or extra snacks, when they exercise.",
          "college": "Exercise suppresses insulin secretion through α2-adrenergic receptors on β-cells, while sympathetic and β-adrenergic input raise glucagon. Contraction stimulates GLUT4 translocation independently of insulin signalling, through pathways involving AMPK, Ca²⁺/calmodulin and Rac1. Insulin sensitivity in the trained muscle stays raised for 24–48 hours after exercise, which helps refill glycogen.",
          "phd": "Contraction-stimulated glucose uptake bypasses proximal insulin signalling, so it is preserved in insulin-resistant muscle. This underpins exercise as a therapy for type 2 diabetes. The insulin sensitisation after exercise is local to the exercised muscle and involves AMPK-dependent phosphorylation of TBC1D4 (AS160). In type 1 diabetes, circulating insulin cannot be lowered during exercise, and this is a key cause of exercise-associated hypoglycaemia."
        }
      }
    },
      "kidneys": {
        "phases": {
        "sleep": {
          "ms": "At night your kidneys make less urine, so you usually don’t need to get up to pee. A hormone tells your kidneys to save water while you sleep. The urine they do make is darker and more concentrated, which is why your first pee in the morning is often a deeper yellow.",
          "hs": "At night the brain releases more antidiuretic hormone (ADH, also called vasopressin). ADH makes the kidneys put more water back into the blood, so urine becomes concentrated. Kidney blood flow and filtration also follow a daily rhythm and are lower at night. Children who wet the bed sometimes don’t yet make enough ADH at night.",
          "college": "ADH from the posterior pituitary binds V2 receptors on the principal cells of the collecting duct. This inserts aquaporin-2 water channels into the apical membrane. Water then moves by osmosis into the hypertonic medullary interstitium, so urine can reach about 1200 mOsm/kg. GFR, urine flow and sodium excretion have circadian rhythms with a low point at night. Desmopressin, a synthetic ADH analogue, treats bedwetting and nocturia.",
          "phd": "Clock genes in the kidney regulate transporter expression, for example ENaC through Per1 (Gumz et al. 2009). This creates day–night differences in sodium handling, and disrupting it alters blood-pressure rhythms in mice. In older adults, nocturnal polyuria comes from loss of the night-time ADH rise, altered natriuresis, and fluid moving out of the legs when lying down. Nephrogenic diabetes insipidus is caused by mutations in AVPR2 or AQP2."
        },
        "rest": {
          "ms": "You have two bean-shaped kidneys near your back, each about the size of your fist. Together they filter all the liquid part of your blood about 60 times a day, removing waste and extra water. The waste leaves your body as urine. Your kidneys also help control your blood pressure and how many red blood cells you make.",
          "hs": "Each kidney has about a million tiny filtering units called nephrons. Each nephron starts with a glomerulus, a ball of capillaries that filters the blood. The filtered fluid then flows through a long tube that takes back useful things like glucose, salt and most of the water. What is left, about 1–2 litres a day, becomes urine.",
          "college": "The glomerular filtration rate (GFR) is about 125 mL/min, or 180 L/day, and over 99% of it is reabsorbed. The proximal tubule takes back about two-thirds of the filtered Na⁺ and water, plus essentially all the glucose through SGLT2 and SGLT1. The loop of Henle builds an osmotic gradient in the medulla by countercurrent multiplication. The kidneys also release renin to regulate blood pressure, and erythropoietin (EPO) when oxygen delivery falls.",
          "phd": "SGLT2 inhibitors such as empagliflozin were developed to lower glucose. They also reduce hospitalisation for heart failure and slow CKD progression, even in patients without diabetes (EMPA-KIDNEY, DAPA-CKD). A plausible mechanism is restored tubuloglomerular feedback and less glomerular hyperfiltration. Nephron number varies about tenfold between people, from roughly 200,000 to over 2 million per kidney. A low nephron endowment is linked to hypertension (the Brenner hypothesis)."
        },
        "meal": {
          "ms": "After a meal, especially a salty or protein-rich one, your kidneys get to work balancing things out. They filter away extra salt and the waste made when your body breaks down protein. If you drink a lot with your meal, they will soon make more urine to get rid of the extra water.",
          "hs": "When you eat protein, your body breaks down the extra amino acids, and the liver turns their nitrogen into urea. The kidneys filter urea out of the blood. A protein-rich meal increases kidney blood flow and filtration for a few hours. Salty food makes you thirsty, and the kidneys get rid of the extra sodium over the next day or so.",
          "college": "A protein load raises GFR by around 20–40%, which is called ‘renal functional reserve’. This is mediated partly by glucagon, by amino-acid-stimulated proximal reabsorption, and by reduced tubuloglomerular feedback. Urea is recycled in the inner medulla through UT-A1 transporters and contributes to the concentrating gradient. A gut–kidney signalling axis may help the kidneys anticipate the sodium in a meal.",
          "phd": "Hyperfiltration from chronically high protein intake has been proposed to speed decline in CKD, so protein restriction is considered in advanced disease; benefits in healthy people are unproven. Studies by Titze and colleagues challenged classical sodium balance. In long-term controlled-intake studies, sodium excretion showed infradian rhythms (Rakova et al. 2013). Osmotically inactive sodium can also be stored in skin and muscle."
        },
        "exercise": {
          "ms": "When you exercise, you lose a lot of water as sweat, so your kidneys save water. Less blood goes to your kidneys, and they make less urine. Drinking water after exercise helps your kidneys and the rest of your body get back to normal.",
          "hs": "During exercise blood is sent to the muscles, and blood flow to the kidneys can drop by half or more. Hormones such as ADH and aldosterone tell the kidneys to hold on to water and salt, which makes up for sweat losses. Very hard exercise in the heat can stress the kidneys, especially if you become dehydrated.",
          "college": "Renal blood flow falls with exercise intensity, by up to 50–75% at maximal effort, through sympathetic renal vasoconstriction. GFR falls proportionally less, because constriction of the efferent arterioles raises the filtration fraction. The renin–angiotensin–aldosterone system is activated, which increases Na⁺ reabsorption in the distal nephron. Rhabdomyolysis from extreme exertion can release myoglobin, which damages the tubules.",
          "phd": "Ultra-endurance events often produce transient rises in serum creatinine that meet the criteria for acute kidney injury. Whether this reflects true tubular injury or altered creatinine kinetics is debated, although biomarkers such as NGAL and KIM-1 suggest some subclinical injury. Exercise-associated hyponatraemia comes mainly from drinking more than is lost in sweat, combined with non-osmotic ADH secretion. Sodium loss alone does not cause it."
        }
      }
    },
      "muscles": {
        "phases": {
        "sleep": {
          "ms": "While you sleep, your muscles relax and repair. Tiny bits of damage from the day get fixed, and muscles grow a little stronger. During dream sleep most of your muscles go completely limp, so you don’t act out your dreams.",
          "hs": "Growth hormone is released in big pulses during deep sleep, and it helps muscles repair and build protein. During REM sleep, signals from the brainstem paralyse most skeletal muscles; only the diaphragm and the eye muscles keep moving. Muscle protein is always being built and broken down. Over the night breakdown slightly outweighs building, because you aren’t eating.",
          "college": "The largest growth-hormone pulse of the day usually follows sleep onset and is associated with slow-wave sleep. REM atonia is produced by glycinergic and GABAergic inhibition of motor neurons, driven from the sublaterodorsal nucleus through the medulla. When it fails, the result is REM sleep behaviour disorder. Overnight fasting leaves muscle in negative protein balance, and eating protein before sleep can partly reverse this.",
          "phd": "Res et al. (2012) showed that 40 g of casein taken before sleep was digested and absorbed overnight. After evening resistance exercise, it increased overnight muscle protein synthesis. REM sleep behaviour disorder is a strong prodromal marker of α-synucleinopathies. Most patients eventually develop Parkinson’s disease, dementia with Lewy bodies or multiple system atrophy. Clocks in skeletal muscle regulate glucose uptake and mitochondrial function across the day."
        },
        "rest": {
          "ms": "You have more than 600 muscles, and together they make up around a third of your body weight. Even when you sit still, some muscles are working to keep you upright and hold your head up. Muscles also make heat, which is why you shiver when you’re cold.",
          "hs": "Skeletal muscle is made of long cells called muscle fibres. Inside them, protein filaments called actin and myosin slide past each other to make the muscle shorter. ATP, the cell’s energy currency, powers this sliding. At rest, muscles burn mostly fat and store sugar as glycogen, ready for action.",
          "college": "Each sarcomere contains thick myosin filaments and thin actin filaments. In the sliding filament theory, myosin heads bind actin, perform a power stroke, and use ATP to detach. An action potential in the motor neuron releases acetylcholine at the neuromuscular junction, which triggers Ca²⁺ release from the sarcoplasmic reticulum. Ca²⁺ binds troponin, which moves tropomyosin off the binding sites on actin. A typical adult holds roughly 400–500 g of glycogen in muscle.",
          "phd": "Huxley & Niedergerke and Huxley & Hanson independently proposed the sliding filament mechanism in 1954. A.F. Huxley’s 1957 cross-bridge model is still foundational. At rest, skeletal muscle accounts for about 20% of energy expenditure, but after meals it becomes the main site of insulin-stimulated glucose disposal. Fibre types differ in their myosin heavy chain isoforms (I, IIa, IIx) and in mitochondrial density. Their plasticity is driven by PGC-1α and calcineurin signalling."
        },
        "meal": {
          "ms": "After you eat, your muscles act like a big storage cupboard for sugar. Insulin tells them to take sugar out of the blood and store it as glycogen, ready for your next run. Protein in your food gives muscles the building blocks they need to repair and grow.",
          "hs": "After a meal, muscles are the biggest user of glucose: they take up most of the sugar that insulin clears from the blood. Insulin moves glucose transporters called GLUT4 to the surface of the muscle cell. Amino acids from protein, especially leucine, switch on muscle building. This is why eating protein after exercise helps muscles recover.",
          "college": "In clamp studies, skeletal muscle accounts for about 70–80% of insulin-stimulated glucose uptake. Insulin acts through the insulin receptor, IRS-1, PI3K and Akt to trigger translocation of GLUT4 vesicles. Leucine activates mTORC1, the master switch for protein synthesis. In young adults, about 20–25 g of high-quality protein maximally stimulates muscle protein synthesis; older adults may need more.",
          "phd": "Insulin resistance in skeletal muscle is one of the earliest defects in type 2 diabetes. A leading mechanism is intramyocellular diacylglycerol and ceramides activating novel PKCs, which impair IRS-1 signalling (Samuel & Shulman). After a meal, muscle protein synthesis shows a ‘muscle full’ effect. It peaks 45–90 minutes after a protein drink and then falls back to baseline, even though amino acids stay high in the blood (Atherton et al. 2010). Anabolic resistance blunts these responses with ageing."
        },
        "exercise": {
          "ms": "When you run, your muscles work hard. They burn sugar and fat to make energy, and they get warm. If you go really fast, you might feel a burning feeling as acids and other chemicals build up. Afterwards your muscles rebuild a bit stronger, so the next run feels easier.",
          "hs": "Muscles get their energy from ATP but only store a few seconds’ worth. They remake it in three ways. Creatine phosphate is instant. Breaking down glucose without oxygen is fast but limited. Aerobic respiration in mitochondria is slower but lasts a long time. During a steady run, most energy comes from burning glycogen and fat aerobically. Training adds more mitochondria and capillaries to your muscles.",
          "college": "ATP is regenerated by the phosphocreatine system, glycolysis and oxidative phosphorylation, and their shares shift with intensity and duration. As intensity rises, fuel use shifts from fat towards carbohydrate (the crossover concept). Lactate is not a waste product but a fuel and a gluconeogenic precursor. The burn of intense exercise comes mainly from H⁺, Pi and other metabolites stimulating group III/IV afferents. Endurance training increases mitochondrial density through PGC-1α.",
          "phd": "Brooks’ lactate shuttle theory recast lactate as a central metabolic intermediate. It is oxidised by the heart, oxidative muscle and the brain, and used for gluconeogenesis. Fatigue during high-intensity work has many causes. Pi accumulation reduces cross-bridge force and Ca²⁺ sensitivity, while acidosis inhibits less at physiological temperatures than was once thought. Exercise signalling through AMPK, CaMKII and p38 MAPK converges on PGC-1α to drive mitochondrial biogenesis."
        }
      }
    },
      "skin": {
        "phases": {
          "sleep": {
            "ms": "While you sleep, your skin does its repairs. Cells in the bottom layer of your skin keep dividing through the night, making new cells to replace the ones that flake off the top. As you fall asleep, your hands and feet get warmer. Their blood vessels open to let heat out, which cools the rest of your body down for sleep.",
            "hs": "The epidermis is renewed from stem cells in its bottom layer. How fast they divide follows a daily rhythm. Each new cell takes about a month to move up to the surface, flatten, fill with keratin and flake off. As you fall asleep, blood vessels in your hands and feet widen. Heat leaks out through the skin, and your core temperature drops by about half a degree, which helps you fall asleep.",
            "college": "Basal keratinocytes divide on a daily rhythm. In mice S-phase peaks at night; in people the peak is less certain, and one account puts it in the late afternoon, near the hours of strongest UV (Geyfman et al. 2012). Transepidermal water loss and skin temperature are higher in the evening, and cortisol is low; this is one reason itch is often worse at night. At sleep onset, sympathetic vasoconstrictor tone falls and arteriovenous anastomoses in the hands and feet open. The distal–proximal skin temperature gradient rises, and a larger gradient predicts faster sleep onset (Kräuchi et al. 1999).",
            "phd": "Epidermal stem cells carry their own circadian clock (Janich et al. 2011). In mice, S-phase in the epidermis peaks at night, and UVB given at 2 am, when more cells are replicating DNA, causes more DNA damage than the same dose at 2 pm (Geyfman et al. 2012). Distal vasodilation at sleep onset is a heat-loss mechanism: warming the feet shortens sleep latency, which ties thermoregulation to the circadian gating of sleep."
          },
          "rest": {
            "ms": "Your skin is your biggest organ. Spread out, it would cover about 2 square metres, and it weighs around 4 kilograms. It keeps water in and germs out. It feels touch, heat, cold and pain. When sunlight shines on it, it even makes vitamin D.",
            "hs": "Skin has three layers. The epidermis on top is a waterproof barrier made of tough, flat, dead cells filled with keratin. Below it, the dermis holds blood vessels, nerve endings, hair follicles, oil glands and sweat glands. The deepest layer is fat that insulates and cushions you. Melanocytes make melanin, a pigment that blocks UV light. UVB light turns a cholesterol-like molecule in the skin into vitamin D.",
            "college": "The stratum corneum is only about 10–20 µm thick but forms the main barrier: flattened corneocytes (the ‘bricks’) set in lipid layers of ceramides, cholesterol and free fatty acids (the ‘mortar’). Even so, a few hundred millilitres of water a day diffuse through it. At rest, skin blood flow is roughly 250 mL a minute, far more than skin cells need, because its job is heat exchange. Different mechanoreceptors sense light touch (Meissner), pressure (Merkel), vibration (Pacinian) and stretch (Ruffini). UVB converts 7-dehydrocholesterol to previtamin D₃.",
            "phd": "Loss-of-function variants in filaggrin, carried by about 10% of Europeans, weaken the barrier and are the strongest genetic risk factor for atopic dermatitis (Palmer et al. 2006). Skin is also a major immune organ: it holds Langerhans cells, dermal dendritic cells and an estimated 2 × 10¹⁰ resident memory T cells, about twice as many as circulate in the blood (Clark et al. 2006)."
          },
          "meal": {
            "ms": "Eating doesn’t change your skin much, but a big hot meal can make you feel warm, and spicy food can make your face sweat. Your skin also needs good food. Protein, vitamins and healthy fats are the building blocks for new skin cells.",
            "hs": "Digesting food uses energy and makes a little extra heat, so skin blood vessels may open slightly. Chilli contains capsaicin, which switches on the same heat-sensing nerve endings that respond to real heat. Your brain reacts as if you were hot, so your face flushes and sweats. Skin needs vitamin C to build collagen: without it, as in scurvy, skin bruises easily and wounds heal badly.",
            "college": "Capsaicin activates TRPV1 channels on trigeminal sensory nerves, which triggers reflex gustatory sweating and facial vasodilation. The thermic effect of food raises heat production by about 10% of the energy eaten, but skin blood flow changes little, while splanchnic flow roughly doubles. Vitamin C is a cofactor for the prolyl and lysyl hydroxylases that stabilise the collagen triple helix. High-glycaemic meals raise insulin and IGF-1, which stimulate oil production in sebaceous glands; low-glycaemic diets modestly reduce acne in trials.",
            "phd": "Chronically high glucose glycates long-lived dermal collagen, forming advanced glycation end-products that cross-link and stiffen it. Skin autofluorescence from these AGEs predicts complications in diabetes. In Frey syndrome, parasympathetic fibres to the parotid regrow after surgery into the skin’s sweat glands and vessels, so eating makes the cheek sweat and flush. Insulin and IGF-1 signal through mTORC1 to drive sebocyte lipogenesis, a proposed link between diet and acne."
          },
          "exercise": {
            "ms": "When you run, your body heats up fast. Your skin is your radiator. Blood vessels in it open wide so warm blood can lose heat, which is why you go red. Sweat glands pour out sweat, and as the sweat dries it cools you down.",
            "hs": "Working muscles turn about three-quarters of their energy into heat. The hypothalamus, your body’s thermostat, opens skin blood vessels and switches on your 2–4 million sweat glands. When a litre of sweat evaporates it carries away about 2,400 kJ of heat. In hot weather you can sweat 1–2 litres an hour, so you need to drink.",
            "college": "Running is only about 20–25% mechanically efficient, so most of the metabolic energy becomes heat. In severe heat stress, skin blood flow can reach 6–8 L/min. Sympathetic cholinergic nerves release acetylcholine onto M3 receptors on eccrine glands. The gland coil secretes a plasma-like fluid, and the duct reabsorbs Na⁺ and Cl⁻, so sweat is dilute. At high sweat rates there is less time for reabsorption, so sweat gets saltier.",
            "phd": "Chloride reabsorption in the sweat duct depends on CFTR, so sweat chloride above 60 mmol/L is the diagnostic test for cystic fibrosis. Heat acclimatisation over 7–14 days brings earlier and heavier sweating, more dilute sweat (via aldosterone) and a larger plasma volume. Evaporation fails as ambient vapour pressure approaches that of the skin; the theoretical wet-bulb limit of 35 °C (Sherwood & Huber 2010) may be nearer 31 °C in practice (Vecellio et al. 2022)."
          }
        }
      },
      "bones": {
        "phases": {
          "sleep": {
            "ms": "While you sleep, your bones are being rebuilt. Some cells break down old bone and others lay down new bone, so your skeleton is always being renewed. In children and teenagers, growth hormone released in deep sleep helps bones grow longer. All night, the marrow inside your bones keeps making new blood cells.",
            "hs": "Bone is living tissue that is always being remodelled. Osteoclasts dissolve old bone and osteoblasts build new bone. Bone breakdown is highest at night and in the early morning, partly because you aren’t eating, so the body draws calcium from your bones. In young people, the pulses of growth hormone in deep sleep make the growth plates add length to the bones.",
            "college": "Markers of bone resorption, such as serum CTX, follow a strong daily rhythm. They peak in the early morning and fall by about half to an afternoon low. Much of this rhythm comes from meals, because it is blunted when people fast. Parathyroid hormone also rises overnight. Growth hormone, acting directly and through IGF-1, drives chondrocyte proliferation in the epiphyseal plate.",
            "phd": "Osteoblasts and osteoclasts carry their own circadian clocks, and deleting Bmal1 changes bone mass in mice. In humans, three weeks of sleep restriction with circadian disruption lowered the formation marker P1NP while CTX was unchanged, uncoupling formation from resorption (Swanson et al. 2017). This may help explain the link between shift work and lower bone density."
          },
          "rest": {
            "ms": "You have 206 bones. They hold you up, protect soft organs like your brain and heart, and work with your muscles to move you. Bones are alive: they have blood vessels and nerves, they store calcium, and the soft marrow inside them makes your blood cells.",
            "hs": "Bones have a hard outer shell of compact bone and a light, spongy inside, like a honeycomb. They are made of collagen fibres, which make them slightly bendy, hardened with calcium phosphate crystals. Red marrow in the hips, ribs, spine and breastbone makes about 2 million new red blood cells every second. Bones are also a calcium bank: about 99% of the body’s calcium is in the skeleton.",
            "college": "About 10% of the adult skeleton is replaced each year by remodelling units. Osteoclasts resorb a pit over 2–3 weeks, then osteoblasts refill it over about 3 months. Osteocytes are former osteoblasts buried in the matrix and make up more than 90% of bone cells. Linked through tiny channels (canaliculi), they steer remodelling with RANKL and sclerostin. Parathyroid hormone and calcitriol keep blood calcium within about 2.2–2.6 mmol/L.",
            "phd": "Osteoblast-lineage cells and osteocytes express RANKL, which drives osteoclast formation through RANK; osteoprotegerin is a decoy receptor that blocks it. Denosumab (anti-RANKL) and romosozumab (anti-sclerostin) target this system. Bone is also an endocrine organ: osteocyte FGF23 controls renal phosphate excretion and calcitriol synthesis. Mouse studies suggest a role for osteocalcin in glucose metabolism (Lee et al. 2007), but the evidence in humans is disputed."
          },
          "meal": {
            "ms": "When you eat, calcium from foods like milk, cheese, yogurt and green vegetables goes into your blood, and your bones store it. Eating also tells the bone-dissolving cells to slow down, so less bone is broken down after a meal.",
            "hs": "Calcium is absorbed in the small intestine with the help of vitamin D. Within a few hours of a meal, bone breakdown drops by up to half. Gut hormones released when you eat, such as GLP-2, seem to tell osteoclasts to slow down. The body stops borrowing calcium from bone, and some can be deposited back.",
            "college": "After a meal, serum CTX falls by about 50%. Active calcium uptake in the duodenum depends on calcitriol (TRPV6, calbindin and the basolateral Ca²⁺ pump); further down the gut it is mostly passive, between cells. Typically only 25–35% of dietary calcium is absorbed. Rising blood calcium is sensed by the calcium-sensing receptor on the parathyroid glands, which lowers PTH.",
            "phd": "Henriksen et al. (2003) found that glucose, fat and protein each lower resorption (serum CTX) by 39–52% within hours, and that injected GLP-2 lowers it in a dose-dependent way. GIP and GLP-1 given by vein did not. In a later trial, though, a GIP infusion did lower CTX in healthy people (Nissen et al. 2014), so more than one gut hormone may carry the signal of this ‘gut–bone axis’. Mouse work proposed that gut-derived serotonin inhibits bone formation through LRP5 (Yadav et al. 2008), but later genetic studies did not reproduce this (Cui et al. 2011)."
          },
          "exercise": {
            "ms": "Running is great for your bones. Every time your foot hits the ground, your bones bend a tiny bit. Cells inside the bone feel this and tell the bone to get stronger. That’s why running and jumping build strong bones.",
            "hs": "Each running stride sends a force of 2–3 times your body weight through your leg bones. Osteocytes, cells buried inside the bone, sense the tiny bending as fluid is squeezed through the channels around them. They signal osteoblasts to add bone where the load is greatest. Astronauts without this loading lose about 1–1.5% of the bone in their hips and spine each month. Bone you build as a child and teenager lasts for life.",
            "college": "In Frost’s mechanostat theory, bone adapts to keep strain within a set range. Tibial strains in running are around 1,000–2,000 microstrain. Osteocytes sense fluid shear in the lacunar–canalicular network, and loading lowers their output of sclerostin, which releases Wnt/β-catenin signalling to drive bone formation. Fast, varied, high-impact loads build more bone than slow or static ones. Bone also becomes less responsive after a few dozen cycles, so short bouts with rest in between work best.",
            "phd": "In the isolated turkey ulna, Rubin & Lanyon (1984) found that just 4 loading cycles a day prevented disuse bone loss, 36 a day added bone, and 1,800 added no more. Loading lowers osteocyte sclerostin (Robling et al. 2008), and Piezo1 is one of the osteocyte’s mechanosensors. Repeated loading without enough recovery lets microdamage build up, causing stress fractures. Low energy availability (RED-S) adds to this by lowering oestrogen and impairing bone formation."
          }
        }
      },
      "eyes": {
        "phases": {
          "sleep": {
            "ms": "When you sleep, your eyelids close and your eyes rest from light. But in dreaming sleep, called REM sleep (Rapid Eye Movement), your eyes dart quickly from side to side under your lids. Your eyes make hardly any tears at night, and your closed lids stop them drying out.",
            "hs": "Sleep comes in cycles of about 90 minutes. In REM sleep the eyes make fast, jerky movements behind the closed lids, while most other muscles are switched off. Tear production nearly stops, and the lids keep the eye surface moist. In the dark, the retina relies on rods, which work in very dim light. Getting fully used to the dark takes about 30 minutes.",
            "college": "REM sleep is named for bursts of rapid conjugate saccades generated by pontine circuits, which come with ponto-geniculo-occipital (PGO) waves. Basal tear secretion falls sharply in sleep, and the eyes roll up as the lids close (Bell’s phenomenon). In darkness, rhodopsin is regenerated through the visual cycle in the retinal pigment epithelium, and dark adaptation raises sensitivity up to a million-fold over 30–40 minutes.",
            "phd": "Rods use more oxygen in the dark than in light, because the dark current keeps cGMP-gated channels open and Na⁺/K⁺ pumps busy; the outer retina is among the most metabolically active tissues in the body. This led to the idea that night-time retinal hypoxia drives diabetic retinopathy (Arden et al. 2005), but a trial of light masks worn during sleep (CLEOPATRA, Sivaprasad et al. 2018) found no useful benefit for diabetic macular oedema."
          },
          "rest": {
            "ms": "Your eyes work like cameras. Light goes in through the clear front of the eye and the black hole in the middle, called the pupil. The lens focuses it onto the retina at the back. The retina turns light into nerve signals that travel to your brain, which makes the picture you see.",
            "hs": "The cornea does most of the focusing, and the lens fine-tunes it by changing shape. Muscles in the iris make the pupil smaller in bright light and bigger in dim light. The retina has about 90 million rods for dim light and 4.6 million cones for colour and sharp detail. A few special cells in the retina don’t help you see at all. They measure how bright it is and tell the brain’s body clock that it’s daytime.",
            "college": "The cornea provides about two-thirds of the eye’s roughly 60 dioptres of focusing power; the lens adds accommodation through the ciliary muscle, which is parasympathetic. Cones are packed into the fovea, which has no rods. Photoreceptors hyperpolarise in light: rhodopsin activates transducin, PDE6 breaks down cGMP and the cation channels close. About 1–2% of retinal ganglion cells are intrinsically photosensitive (ipRGCs). They contain melanopsin and project through the retinohypothalamic tract to the suprachiasmatic nucleus, setting the circadian clock.",
            "phd": "Melanopsin is most sensitive near 480 nm, so blue-enriched light shifts the clock and suppresses melatonin most. ipRGCs also drive the pupillary light reflex, and they keep working in mice that lack rods and cones (Berson et al. 2002; Hattar et al. 2002). Some people blinded by outer-retinal disease still suppress melatonin in response to light (Czeisler et al. 1995). Myopia now affects over 80% of school leavers in some East Asian cities; time outdoors is protective, possibly through light-driven dopamine release in the retina."
          },
          "meal": {
            "ms": "Eating doesn’t change your eyes much, but your eyes need good food too. Carrots, eggs and leafy greens have vitamin A, which your eyes use to see in dim light. Without enough vitamin A, people can’t see well at night.",
            "hs": "Rods and cones need vitamin A to make their light-catching pigments. Too little vitamin A causes night blindness and, if it goes on, damages the cornea. It is still a leading cause of preventable blindness in children worldwide. Leafy greens contain lutein and zeaxanthin, yellow pigments that build up in the centre of the retina and filter blue light.",
            "college": "Retinol reaches the eye bound to retinol-binding protein. The retinal pigment epithelium converts it to 11-cis-retinal, which binds the opsins. Light flips it to all-trans-retinal and the pigment bleaches, and the visual cycle recycles it. Gram for gram, the retina is one of the body’s biggest users of glucose, so it depends on a steady supply. After years of high blood glucose in diabetes, the retinal capillaries leak and close (diabetic retinopathy).",
            "phd": "Photoreceptors run aerobic glycolysis, like many tumours (the Warburg effect), and export lactate that the retinal pigment epithelium burns, while the RPE passes glucose on to them (Kanow et al. 2017). Rod-derived cone viability factor boosts glucose uptake in cones, which may explain why cones die after rods in retinitis pigmentosa (Aït-Ali et al. 2015). Large swings in blood glucose change the lens’s water content and focus, so vision can blur when diabetes is first treated."
          },
          "exercise": {
            "ms": "When you run, your pupils get a bit bigger. Your head bounces with every step, but the world doesn’t look bumpy. That’s because your eyes automatically move the opposite way to your head, keeping the picture steady.",
            "hs": "Adrenaline and the sympathetic nervous system widen the pupils during hard exercise. The vestibulo-ocular reflex uses the balance organs in your inner ear to turn your eyes against each movement of your head within about 10 milliseconds, so the image on the retina stays still while you run. Exercise also lowers the pressure inside the eye for a while.",
            "college": "Sympathetic fibres to the dilator pupillae (α₁ receptors) widen the pupil as parasympathetic tone to the sphincter falls. The vestibulo-ocular reflex runs through a three-neuron arc (vestibular ganglion, vestibular nuclei, eye-muscle motor nuclei) with a latency of about 10 ms, far faster than visual tracking at about 100 ms. Dynamic exercise lowers intraocular pressure by a few mmHg for up to an hour.",
            "phd": "The cerebellar flocculus calibrates VOR gain, learning from retinal image slip; wearing magnifying spectacles changes the gain within hours. People who lose vestibular function see the world jump with each step (oscillopsia). Regular aerobic exercise is linked to a lower risk of glaucoma progression, though causation is unproven, while head-down yoga postures can sharply raise intraocular pressure."
          }
        }
      },
      "ears": {
        "phases": {
          "sleep": {
            "ms": "Your ears never switch off, even when you’re asleep. They keep sending sounds to your brain, which decides whether a sound matters. That’s why you can sleep through traffic but wake up when someone says your name.",
            "hs": "Ears have no lids, so sound reaches the brain all night. The thalamus filters it, and quiet, familiar sounds rarely wake you. Your own name or a baby crying wakes you more easily than other sounds of the same loudness. People are hardest to wake from deep sleep, early in the night.",
            "college": "In NREM sleep, thalamocortical gating, spindles and K-complexes limit how much sound reaches awareness, yet the auditory cortex still responds and tells meaningful sounds apart: your own name evokes larger brain responses than other names, even asleep (Perrin et al. 1999). Arousal thresholds are highest in slow-wave sleep. Night-time noise raises heart rate and blood pressure even without waking you, one link between traffic noise and cardiovascular disease.",
            "phd": "People with more sleep spindles stay asleep at higher noise levels (Dang-Vu et al. 2010). Early cortical responses to sound are largely preserved in NREM sleep, but higher-order prediction-error responses are lost (Strauss et al. 2015). The WHO (2018) recommends keeping night-time road-traffic noise below 45 dB L_night."
          },
          "rest": {
            "ms": "Your ear has three parts. The outer ear catches sound and funnels it to the eardrum, which shakes. Three tiny bones, the smallest in your body, pass the shaking on to the cochlea, a snail-shaped tube full of fluid. Hair cells inside it turn the shaking into nerve signals. Your inner ear also has three looped tubes that help you balance.",
            "hs": "The three ear bones (hammer, anvil and stirrup) work as a lever and funnel. They focus sound onto the small oval window of the cochlea and boost the pressure about 20 times. Inside the cochlea, the basilar membrane vibrates: high notes near the base and low notes near the tip. About 3,500 inner hair cells send signals to the brain, while 12,000 outer hair cells amplify quiet sounds. Young people hear from about 20 to 20,000 Hz.",
            "college": "Without the middle ear, about 99.9% of sound energy would bounce off the boundary between air and the fluid of the inner ear. The 17:1 area ratio of eardrum to oval window and the 1.3:1 ossicular lever give about a 22-fold pressure gain. Hair bundles sit in K⁺-rich endolymph at +80 mV (the endocochlear potential). Bending the stereocilia toward the tallest row opens mechanotransduction channels, K⁺ flows in and the cell depolarises. Outer hair cells change length with voltage (electromotility, via prestin), sharpening tuning and adding about 40 dB of gain.",
            "phd": "Tip links of cadherin-23 and protocadherin-15 pull open transduction channels formed by TMC1/2 within microseconds. The cochlea makes sounds of its own (otoacoustic emissions), which newborn hearing screening detects. Mammalian cochlear hair cells do not regenerate. In mice, moderate noise can destroy up to half of the synapses between inner hair cells and auditory nerve fibres even when hearing thresholds recover, so-called hidden hearing loss (Kujawa & Liberman 2009)."
          },
          "meal": {
            "ms": "Crunchy food sounds really loud to you but not to the people around you. That’s because the sound travels straight through the bones of your head to your inner ear. Each time you swallow, a little tube between your throat and your ear pops open to even out the air pressure.",
            "hs": "Chewing sounds reach the cochlea mainly by bone conduction, through the skull rather than the air. That’s also why your voice sounds strange on a recording. The Eustachian tube links the middle ear to the back of the throat. It is normally shut, but swallowing or yawning opens it for a moment, evening out the pressure on both sides of the eardrum. That’s the pop you feel in a plane.",
            "college": "Swallowing contracts the tensor veli palatini, which pulls the Eustachian tube open for a fraction of a second to ventilate and drain the middle ear. Chewing and speaking also contract the middle-ear muscles (stapedius and tensor tympani), damping loud, low-pitched sound. The brainstem also predicts and partly cancels the sounds you make yourself, such as chewing.",
            "phd": "The dorsal cochlear nucleus works like a cerebellum-like adaptive filter: granule-cell inputs carrying motor and somatosensory signals cancel predictable self-made sounds, as shown for licking in mice (Singla et al. 2017). Children’s Eustachian tubes are shorter, more horizontal and floppier, one reason middle-ear infections are so common in early childhood. In a patulous (stuck-open) Eustachian tube, people hear their own breathing; rapid weight loss, which shrinks the fat around the tube, is a known cause."
          },
          "exercise": {
            "ms": "When you run, your inner ears help you keep your balance. Tiny fluid-filled loops feel every turn and bounce of your head. They tell your brain and eyes how to move so you stay steady and the world doesn’t look shaky.",
            "hs": "The balance organ has three semicircular canals, which sense your head turning, and two otolith organs, which sense gravity and moving up, down, forward and back. When your head bobs with each stride, the fluid inside lags behind and bends hair cells. Your brain combines this with what your eyes and leg muscles report to keep you upright.",
            "college": "The semicircular canals sense angular acceleration: endolymph lags behind, bending the gelatinous cupula over the hair cells of the crista. The utricle and saccule carry calcium carbonate crystals (otoconia) on a gel layer, so gravity and linear acceleration shear their hair bundles. Each footstrike jolts the head vertically, which the saccule senses, and vestibulospinal and vestibulo-ocular reflexes steady posture and gaze.",
            "phd": "Vestibular afferents fire at a high resting rate of about 100 spikes/s, so each canal can signal rotation in both directions. During active movement, vestibular nucleus neurons cancel the expected self-generated signal and respond mostly to unexpected head motion (Cullen 2012). Loose otoconia drifting into a canal cause benign paroxysmal positional vertigo, the most common cause of vertigo, which repositioning manoeuvres cure."
          }
        }
      },
      "throat": {
        "phases": {
          "sleep": {
            "ms": "When you sleep, the muscles in your throat relax. Your airway gets a little narrower, and if it gets too narrow the air makes the soft parts flutter and you snore. You also make much less spit at night and swallow far less often.",
            "hs": "Your throat is a soft tube with no bones to hold it open, so muscles do the job. In sleep, especially REM sleep, these muscles relax and the airway narrows. Air rushing through a narrow throat makes the soft palate vibrate, which is snoring. In obstructive sleep apnoea, the airway closes completely for 10 seconds or more, many times a night. Saliva flow almost stops during sleep.",
            "college": "The pharynx is a collapsible tube held open by dilator muscles such as genioglossus, whose activity falls at sleep onset and further in REM sleep, so upper-airway resistance rises. Obstructive sleep apnoea affects nearly a billion people worldwide (Benjafield et al. 2019). Each obstruction brings a fall in blood oxygen, a surge of sympathetic activity and a brief arousal. Swallowing drops from about once a minute awake to a few times an hour asleep.",
            "phd": "Sleep apnoea has several endotypes: a highly collapsible airway (high Pcrit), poorly responsive dilator muscles, a low arousal threshold and unstable breathing control (high loop gain) (Eckert et al. 2013). Treatments can now be matched to these beyond CPAP. Hypoglossal nerve stimulation drives genioglossus during sleep, and tirzepatide roughly halved the apnoea–hypopnoea index in people with obesity (SURMOUNT-OSA, Malhotra et al. 2024)."
          },
          "rest": {
            "ms": "Your throat is a busy crossroads. Air goes from your nose and mouth down your windpipe to your lungs. Food and drink go down a different tube, the food pipe, to your stomach. Your voice box is here too, and so is your thyroid, a butterfly-shaped gland that sets how fast your body runs.",
            "hs": "Air and food share the pharynx. Below it, the larynx (voice box) sits on top of the trachea (windpipe). Air from the lungs makes the vocal folds vibrate, around 100 times a second in men and 200 in women, which makes your voice. The windpipe is lined with tiny hairs called cilia under a layer of sticky mucus. The cilia sweep the mucus, with trapped dust and germs, up to the throat, where you swallow it.",
            "college": "The larynx’s first job is protecting the airway; making sound came later. The vocal folds vibrate passively as air flows past them (the myoelastic–aerodynamic theory), and the cricothyroid muscle sets pitch by tensing them. C-shaped cartilage rings hold the trachea open. Its ciliated lining beats 10–15 times a second and moves mucus up about 5 mm a minute: the mucociliary escalator. The recurrent laryngeal nerves, branches of the vagus, loop down around the aorta on the left and the subclavian artery on the right before climbing back to the larynx.",
            "phd": "Cilia beat in metachronal waves: a fast, upright power stroke whose tips reach into the mucus gel, and a slow recovery stroke low in the watery periciliary layer. The periciliary layer is a dense brush of tethered mucins that keeps mucus out (Button et al. 2012). In cystic fibrosis, faulty CFTR dehydrates the airway surface, mucus squashes the cilia and clearance fails. In primary ciliary dyskinesia, defective dynein arms stop the cilia, causing chronic airway infection and, in about half of patients, mirror-image organs (Kartagener syndrome)."
          },
          "meal": {
            "ms": "Swallowing is a clever trick. When you swallow, a flap called the epiglottis folds down over your windpipe so food goes the right way. If something goes the wrong way, you cough it back out. You make about half a litre to one and a half litres of spit a day, which helps food slide down.",
            "hs": "You start a swallow on purpose, but then a reflex takes over. The soft palate seals off the nose, the larynx rises, the vocal folds close and the epiglottis tips over the airway. Breathing stops for about a second. The top of the food pipe relaxes, and a wave of muscle squeezes the food down to the stomach in about 8–10 seconds.",
            "college": "The pharyngeal phase of swallowing is run by a central pattern generator in the medulla (nucleus tractus solitarius and nucleus ambiguus) and lasts under a second. Lifting the hyoid and larynx pulls open the upper oesophageal sphincter as the cricopharyngeus relaxes, and the epiglottis tips down. Breathing pauses (swallow apnoea), and swallows usually fall during breathing out, so breathing restarts with an out-breath. Healthy adults swallow more than 500 times a day.",
            "phd": "Up to half of people have trouble swallowing after a stroke, and silent aspiration is a major cause of pneumonia; videofluoroscopy and endoscopic evaluation are the reference tests. In COPD, more swallows are followed by an in-breath, raising aspiration risk. With age, swallowing slows and the tongue weakens (presbyphagia). Substance P supports the swallow and cough reflexes, which may be why ACE inhibitors, which raise substance P, lower pneumonia risk in older Asian patients."
          },
          "exercise": {
            "ms": "When you run hard, you breathe through your mouth to get more air in. Your throat opens wide, but all that air dries it out, which is why your throat can feel dry and scratchy after a race.",
            "hs": "At rest you breathe about 7 litres of air a minute. In a hard run it can be over 100. Your nose can’t carry that much, so you switch to mouth breathing at around 35 litres a minute. Muscles hold your throat and voice box wide open. Air coming in through the mouth is less warmed and moistened, so your throat and airways dry out and can get irritated.",
            "college": "The switch from nose to mouth breathing typically happens at a ventilation of about 35–40 L/min (Niinimaa et al. 1980). The posterior cricoarytenoid muscles widen the glottis with each in-breath, and pharyngeal dilator activity rises with ventilation to hold the airway open against larger suction pressures. Drying and cooling of the airway lining are what trigger exercise-induced bronchoconstriction.",
            "phd": "In exercise-induced laryngeal obstruction (EILO), the tissues above the vocal folds or the folds themselves are drawn inward during hard in-breaths, causing a harsh inspiratory noise (stridor) that is often mistaken for asthma. It affects about 5–7% of adolescents (Christensen et al. 2011) and is diagnosed by laryngoscopy during exercise. In asthma, by contrast, airway drying raises surface osmolarity, which releases mast-cell mediators and narrows the bronchi."
          }
        }
      },
      "spleen": {
        "phases": {
          "sleep": {
            "ms": "While you sleep, many of your white blood cells leave the blood and slip into your lymph nodes. There they check bits of germs brought in from all over your body. Your spleen does the same job for germs in the blood, and all night it keeps recycling old red blood cells.",
            "hs": "At night the stress hormone cortisol is low, and T cells and B cells drift out of the blood into the lymph nodes through special small veins. Each node is a meeting place: dendritic cells arrive in the lymph carrying pieces of germs, and the few lymphocytes that recognise those pieces are switched on. Sleep helps: people who slept the night after a vaccine made more antibodies than people kept awake.",
            "college": "Naive lymphocytes enter a node across high endothelial venules (HEVs) in the paracortex, using L-selectin and the chemokine receptor CCR7, and spend up to about a day there before leaving in the efferent lymph if they meet no antigen. Blood lymphocyte counts peak around midnight and fall as cortisol rises in the morning, as cells move into the lymphoid tissues and the marrow. In one study, people who slept the night after a hepatitis A vaccine had almost twice the antibody level four weeks later as people kept awake (Lange et al. 2003).",
            "phd": "Exit from a node is gated by sphingosine-1-phosphate (S1P): it is high in lymph and low inside the node, and lymphocytes re-express its receptor, S1PR1, after some hours there. Fingolimod, used in multiple sclerosis, traps lymphocytes in the nodes by removing S1PR1 from their surface. Adrenergic nerves set daily rhythms in leukocyte trafficking (Scheiermann et al. 2012). Key sources: Janeway’s Immunobiology, 10th ed.; Besedovsky, Lange & Born 2012; Lange et al. 2003."
          },
          "rest": {
            "ms": "Your spleen is a soft, purple organ about the size of your fist, tucked under your ribs on the left. It is a filter for your blood: it pulls out old red blood cells and catches germs. Your lymph nodes are smaller filters, about the size of beans, strung along your lymph vessels like beads on a string.",
            "hs": "You have about 600 lymph nodes. Lymph flows into each one through several small vessels and leaves through one. Inside, it trickles past crowds of white blood cells, which grab any germs it carries. The spleen filters blood instead of lymph. In its red pulp, red blood cells must squeeze through tiny slits; old, stiff ones, about 120 days old, get stuck and are eaten. Its white pulp is packed with white blood cells.",
            "college": "A lymph node has an outer cortex of B-cell follicles, a deeper paracortex where T cells meet dendritic cells, and a medulla of cords (with plasma cells) and sinuses. The spleen receives about 5% of the cardiac output. In the red pulp, blood runs open into the cords, and red cells must deform through slits in the sinus walls to rejoin the circulation, so rigid, old or parasitised cells are held back and eaten by macrophages, which recycle their iron. The white pulp sheathes each central arteriole: T cells around it, B-cell follicles beside it, and a marginal zone at the edge.",
            "phd": "Splenic retention tests deformability: red cells must pass interendothelial slits about 0.25–1.2 µm wide, and the cell’s surface-to-volume ratio sets whether it fits (Pivkin et al. 2016). About 1% of red cells, some 2 × 10¹¹ a day, are removed, mostly by macrophages in the spleen and liver. In the nodes, a conduit network built by fibroblastic reticular cells carries molecules smaller than about 70 kDa from the lymph straight into the T-cell zone. Key sources: Janeway’s Immunobiology, 10th ed.; Pivkin et al. 2016."
          },
          "meal": {
            "ms": "After a fatty meal, the lymph from your gut turns milky with fat. It flows through lymph nodes in your belly on its way to your blood. These nodes, and patches in your gut wall, also check the bacteria and food going by, so your body can fight germs without attacking your food.",
            "hs": "The mesenteric nodes, in the sheet of tissue that holds the intestines, receive the gut’s lymph. After a fatty meal it is full of fat particles called chylomicrons. Dendritic cells from the gut wall bring in samples of food and gut bacteria. Here the body learns to leave food alone, which is called oral tolerance, while staying ready to fight harmful germs.",
            "college": "The mesenteric nodes drain the intestine. Dendritic cells migrating from the lamina propria present antigen there and imprint gut-homing receptors (α4β7 and CCR9) on the T and B cells they activate, so these cells return to the gut wall. The nodes favour regulatory T cells and IgA-making B cells. Chyle passes through them on its way to the cisterna chyli and the thoracic duct.",
            "phd": "CD103⁺ dendritic cells make retinoic acid, which imprints gut homing and supports the induction of regulatory T cells in the mesenteric nodes. These nodes also act as a firewall that stops gut bacteria carried in by dendritic cells from reaching the rest of the body. The splenic vein joins the portal vein, so blood leaving the spleen passes through the liver. Key source: Janeway’s Immunobiology, 10th ed."
          },
          "exercise": {
            "ms": "When you run, your spleen squeezes and gets a bit smaller, pushing some extra red blood cells into your blood. Your working muscles squeeze your lymph vessels too, so lymph rushes through your lymph nodes much faster.",
            "hs": "In hard exercise the sympathetic nerves make the spleen contract, shrinking it by around a quarter and adding some stored red cells to the blood. Lymph flow through the nodes rises several times, pumped by the working muscles and deep breathing. Adrenaline also frees white blood cells from the walls of blood vessels and from the spleen, so for a while more of them circulate.",
            "college": "The splenic capsule and trabeculae contract through α-adrenergic receptors. The human spleen is a small reservoir compared with a horse’s or a dog’s, so haemoglobin rises by only a few per cent, and part of the rise in a run comes from plasma moving into the muscles. Adrenaline acting on β2 receptors mobilises natural killer cells and CD8⁺ T cells into the blood; afterwards many leave it for the tissues.",
            "phd": "Ultrasound shows spleen volume falling by roughly 20–40% in maximal exercise and in a series of breath-holds, and recovering within minutes. Bajau breath-hold divers have larger spleens, linked to variants near PDE10A (Ilardo et al. 2018). The cells mobilised by exercise are mainly effector-memory cells with many β2-adrenergic receptors (Campbell & Turner 2018). Key sources: Janeway’s Immunobiology, 10th ed.; Campbell & Turner 2018."
          }
        }
      },
      "glands": {
        "phases": {
          "sleep": {
            "ms": "Soon after you fall asleep, the pea-sized pituitary gland under your brain sends out its biggest burst of growth hormone of the day, which helps you grow and repair your body. It also sends out a hormone that tells your kidneys to save water, so you don’t need the toilet all night. Your adrenal glands rest, then start to wake up in the early morning, before you do.",
            "hs": "In the first deep sleep of the night, the pituitary releases its largest pulse of growth hormone. The back part of the pituitary releases ADH (vasopressin), which makes the kidneys keep water, so less urine is made at night. TSH, the pituitary hormone that drives the thyroid, is highest around bedtime. Cortisol from the adrenal glands is lowest around midnight and starts to climb in the early hours, getting the body ready to wake.",
            "college": "Growth hormone release is tied to slow-wave sleep: the largest pulse comes with the first slow-wave episode, and in young men it makes up a large share of the day’s total (Takahashi et al. 1968). GHRH from the hypothalamus drives it and somatostatin holds it back. TSH rises in the evening and peaks around sleep onset; sleep itself restrains it, so a night awake makes the TSH rise larger. ACTH and cortisol reach their low point around midnight and climb from about 2–3 a.m., timed by the suprachiasmatic nucleus.",
            "phd": "Cortisol is not released as a smooth curve but in roughly hourly pulses, driven by ACTH pulses that arise from the delay in the loop’s own negative feedback; the daily rhythm is mostly a change in pulse size. Glucocorticoid receptors bind and leave their gene targets with each pulse, so the pattern, not just the mean level, shapes gene expression (Stavreva et al. 2009). The adrenal cortex has its own clock, and the splanchnic nerve tunes its sensitivity to ACTH through the day. Key sources: Endotext; Takahashi et al. 1968; Stavreva et al. 2009."
          },
          "rest": {
            "ms": "Endocrine glands send chemical messages, called hormones, through your blood. The pituitary under your brain is the boss of several other glands. The thyroid in your neck sets how fast your body burns energy, and the adrenal glands on top of your kidneys make cortisol, which is highest just after you wake up, and adrenaline for emergencies.",
            "hs": "The hypothalamus at the base of the brain controls the pituitary through a tiny set of blood vessels. The front part of the pituitary then sends out hormones such as TSH to the thyroid and ACTH to the adrenal glands. The thyroid makes its hormones, T4 and T3, from iodine in food. In each adrenal gland, the outer cortex makes cortisol and aldosterone, and the inner medulla makes adrenaline. Cortisol jumps by about half in the first half hour after waking.",
            "college": "Each axis is a feedback loop: a hypothalamic releasing hormone (CRH, TRH) → an anterior pituitary hormone (ACTH, TSH) → the target gland’s hormone (cortisol, T4), which feeds back on both the pituitary and the hypothalamus. Thyroid follicles trap iodide through the sodium–iodide symporter, attach it to tyrosines on thyroglobulin and store enough hormone in their colloid for 2–3 months; the gland releases about 100 µg of T4 a day and a little T3, and T4 lasts about a week in the blood. The adrenal cortex has three zones: glomerulosa (aldosterone), fasciculata (cortisol) and reticularis (androgens such as DHEA).",
            "phd": "The cortisol awakening response, a rise in free cortisol of 50–75% within the first 30 minutes after waking (Pruessner et al. 1997), sits on top of the circadian rise. About 80% of the body’s T3 is made outside the thyroid, by type 1 and type 2 deiodinases; type 3 inactivates both hormones. Most cortisol in the blood is bound to corticosteroid-binding globulin and albumin, and only about 5–10% is free. In the kidney, 11β-HSD2 turns cortisol into cortisone, so the mineralocorticoid receptor, which binds both hormones equally well, answers to aldosterone. Key sources: Guyton & Hall 14th ed.; Endotext; Pruessner et al. 1997."
          },
          "meal": {
            "ms": "Around lunchtime your adrenal glands give a small extra burst of cortisol. Your thyroid keeps working steadily whatever you eat, as long as your food has enough iodine, which is found in fish, milk, eggs and iodised salt.",
            "hs": "Many people have a small rise in cortisol after lunch. The thyroid can’t make its hormones without iodine, and an adult needs about 150 micrograms a day. Without enough, the thyroid grows bigger and can make a swelling in the neck called a goitre. A meal is also when the gut and the pancreas become the busiest hormone makers, and growth hormone stays low while blood sugar is high.",
            "college": "A midday meal raises cortisol in many people, more after a protein-rich meal. The thyroid concentrates iodide about 30-fold over plasma; the recommended intake is 150 µg a day for adults (WHO, and EFSA in Europe), and 250 µg in pregnancy (WHO). A rise in blood glucose suppresses growth hormone, which is why a glucose load that fails to lower it is the test for acromegaly, and fasting raises it.",
            "phd": "A large dose of iodide briefly stops hormone synthesis (the Wolff–Chaikoff effect), and a normal thyroid escapes within a few days; this is used, after an antithyroid drug, to calm a thyroid storm and to prepare Graves’ disease for surgery. In iodine deficiency TSH rises and the gland makes relatively more T3, which carries more effect per iodine atom. Worldwide, iodine deficiency is still the leading preventable cause of intellectual disability. Key sources: Guyton & Hall 14th ed.; Endotext."
          },
          "exercise": {
            "ms": "When you run, your adrenal glands pour out adrenaline, which makes your heart race. Your pituitary sends out more growth hormone, and more of the hormone that helps you hold on to water while you sweat.",
            "hs": "In a hard run, sympathetic nerves tell the adrenal medulla to release adrenaline, which rises about tenfold. Cortisol rises too once the effort is hard enough, and helps free fuel. ADH rises as sweating makes the blood saltier, and renin from the kidneys calls up aldosterone from the adrenal cortex, so the body keeps both water and salt.",
            "college": "The adrenal medulla is a modified sympathetic ganglion: splanchnic fibres release acetylcholine onto chromaffin cells, and about 80% of what they release is adrenaline. Catecholamines rise steeply with intensity. Cortisol rises above about 60% of VO₂max (below that it may even fall), growth hormone within 10–20 minutes of moderate to hard exercise, ADH with plasma osmolality and the fall in plasma volume, and aldosterone with angiotensin II.",
            "phd": "Cortisol-rich blood that drains from the cortex through the medulla switches on PNMT, the enzyme that turns noradrenaline into adrenaline, which is why the adrenaline-making cells sit inside the cortex. Chromaffin cells release their granules when Ca²⁺ enters through nicotinic channels. A phaeochromocytoma, a tumour of these cells, causes bursts of headache, sweating and palpitations with very high blood pressure, and is diagnosed by measuring plasma metanephrines. Key sources: Guyton & Hall 14th ed.; Boron & Boulpaep 3rd ed.; Endotext."
          }
        }
      },
      "blood": {
        "phases": {
          "sleep": {
            "ms": "While you sleep, your heart beats more slowly and your blood pressure drops a little, so your blood flows more gently. Lying down, it doesn’t have to fight gravity to get back from your feet. Deep inside your bones, the bone marrow keeps making new blood: about 2 million new red blood cells every second.",
            "hs": "Asleep, blood pressure falls by about 10–20%, the ‘nocturnal dip’, because the sympathetic nerves that squeeze the small arteries calm down. Lying flat, blood no longer pools in the legs, so it returns to the heart easily. Red blood cells live for about 120 days, so the bone marrow replaces about 1% of them every day, around 2 million a second.",
            "college": "A nocturnal fall in blood pressure of 10–20% is normal; on 24-hour ambulatory monitoring, people whose pressure doesn’t dip have more heart attacks and strokes. Standing moves about 500–800 mL of blood into the legs and pushes plasma out into the tissues, so plasma volume is about 10–15% lower standing than lying. That is why a blood sample taken lying down has a slightly lower haematocrit and albumin.",
            "phd": "Haemostasis has a daily rhythm: plasminogen activator inhibitor-1 (PAI-1), which holds back the breakdown of clots, peaks in the early morning, and platelets are easier to activate after waking. Together with the morning surge in blood pressure, this may help explain why heart attacks are most common in the morning hours (Muller et al. 1985). A non-dipping or rising night-time pressure is linked with kidney disease, sleep apnoea and autonomic failure. Key sources: Guyton & Hall 14th ed.; Muller et al. 1985; the 2023 ESH guidelines."
          },
          "rest": {
            "ms": "Your blood is a red river. Its liquid part, plasma, is mostly water and carries food, salt and hormones. In it float red blood cells that carry oxygen, white blood cells that fight germs and tiny platelets that plug leaks. Arteries carry blood away from your heart, tiny capillaries let things in and out of your body’s cells, and veins bring the blood back.",
            "hs": "An adult has about 5 litres of blood. Red blood cells make up about 40–45% of it (the haematocrit), and most of the rest is plasma. Pressure is highest in the arteries and falls most across the arterioles, small arteries whose muscle sets how much blood each organ gets. In the capillaries, red cells pass in single file, and oxygen, glucose and water cross the thin walls. The veins hold about two-thirds of the blood at low pressure, and valves inside them stop it from running backwards.",
            "college": "Flow through a tube is proportional to the fourth power of its radius (Poiseuille’s law), so an arteriole that narrows by about 16% halves its flow; that is how arterioles share out the cardiac output. They take mean pressure from about 90 mmHg down to about 35 mmHg at the start of the capillaries, which falls to about 15 mmHg at their venous end. Blood pressure pushes fluid out through the capillary walls, and the plasma proteins, mostly albumin, hold it back with their oncotic pressure (about 25–28 mmHg). Whatever isn’t taken back returns to the blood as lymph.",
            "phd": "The revised Starling principle: the semipermeable layer is the endothelial glycocalyx, and the oncotic pressure that opposes filtration is the one just beneath it, not that of the tissue fluid as a whole. In most capillaries, at steady state, fluid is filtered along their whole length, little is reabsorbed, and the lymph returns it; lasting reabsorption is limited to special beds such as the kidney’s peritubular capillaries and the gut mucosa, or is brief, as after a haemorrhage (Levick & Michel 2010). Red cells, about 8 µm across, fold to pass capillaries about 5–6 µm wide. Key sources: Levick & Michel 2010; Guyton & Hall 14th ed."
          },
          "meal": {
            "ms": "After a meal, your blood picks up food from your gut and carries it all round your body. More blood flows to your gut to collect it. After a fatty meal, the plasma can even look a little cloudy, from tiny drops of fat.",
            "hs": "Blood flow to the gut roughly doubles after a meal, and the heart pumps about 10% more to supply it. Sugars and amino acids travel from the gut to the liver in the portal vein, while fats travel in the lymph as chylomicrons, which make the plasma cloudy for a few hours after a fatty meal. That is one reason some blood tests are taken fasting. Food also brings iron, which the marrow needs to make haemoglobin.",
            "college": "The body absorbs only about 1–2 mg of iron a day, matching what it loses. Most of the 20–25 mg used each day to make new haemoglobin is recycled from old red cells by macrophages in the spleen and liver. Hepcidin, a hormone from the liver, sets how much is absorbed: it blocks ferroportin, the channel that lets iron out of gut cells and macrophages into the blood. Vitamin B12 and folate are needed for the marrow’s cells to copy their DNA, so a lack of either gives large, few red cells.",
            "phd": "Hepcidin rises with iron stores and inflammation (through IL-6) and falls when the marrow is busy (through erythroferrone, from erythroblasts); in the anaemia of inflammation, high hepcidin traps iron in macrophages. Vitamin K from food is needed to γ-carboxylate clotting factors II, VII, IX and X and proteins C and S. Warfarin blocks the enzyme that recycles vitamin K, so a sudden change in green vegetables in the diet can shift the INR. Key sources: Ganz 2013; Guyton & Hall 14th ed."
          },
          "exercise": {
            "ms": "When you run, your heart pumps your blood much faster. The small arteries in your leg muscles open wide to let lots of blood in, and the ones in your skin open too, to get rid of heat. Each time your leg muscles squeeze, they push blood in your veins back up towards your heart, and little valves stop it from falling back down.",
            "hs": "In the run the heart pumps more than three times as much blood. Chemicals from working muscle (carbon dioxide, acid, potassium and others) relax the arterioles there, and more capillaries open, while the vessels to the gut and kidneys narrow. Systolic pressure rises to about 165 mmHg, but diastolic pressure barely changes, because so many vessels are open. The muscle pump squeezes the leg veins with each stride. Fluid also moves out of the blood into the working muscles, so the blood gets a little thicker.",
            "college": "Total peripheral resistance falls to about a third of its resting value, as metabolic vasodilation in the working muscle overrides the sympathetic drive there (functional sympatholysis), while sympathetic constriction redirects flow away from the gut and kidneys. Mean pressure rises only modestly. Plasma volume falls by about 10–15% in hard exercise as filtration into the muscle rises, so the haematocrit rises by a few points; the spleen adds a little too.",
            "phd": "Shear stress on the endothelium switches on endothelial nitric oxide synthase, and over weeks of training it drives the remodelling of arteries and the growth of new capillaries (with VEGF). Endurance training expands plasma volume by about 10% within days, more than the red cell mass at first, so the haematocrit falls: the ‘athlete’s pseudoanaemia’ (Convertino 1991). Hard exercise also briefly activates both clotting and clot breakdown (tPA). Key sources: Convertino 1991; Rowell 1993; Guyton & Hall 14th ed."
          }
        }
      },
      "reproductive": {
        "phases": {
          "sleep": {
            "ms": "Your reproductive organs are the ovaries and womb (uterus) in girls and women, and the testes in boys and men. They make sex cells (eggs or sperm) and sex hormones. A part of the brain called the hypothalamus controls them, through the pituitary gland just below it. While you sleep, the hypothalamus keeps sending out little bursts of a signal. When puberty starts, these bursts grow bigger, at first only during sleep. In boys and men, testosterone, the main male sex hormone, rises through the night and is highest in the morning.",
            "hs": "The hypothalamus releases GnRH (gonadotropin-releasing hormone) in pulses, roughly one every 1–2 hours. Each pulse makes the pituitary release LH and FSH, which travel in the blood to the ovaries or testes. Puberty begins when these pulses grow larger, at first only during sleep. In young men, testosterone climbs through the night and peaks in the early morning, roughly 20–30% higher than in the evening, which is why it is measured in a morning blood sample. A week of sleeping only 5 hours a night lowered young men’s daytime testosterone by 10–15%.",
            "college": "The pituitary reads the pattern of GnRH, not just its amount: faster pulses favour LH, slower ones FSH, and a steady level switches LH and FSH off by desensitising the GnRH receptors. That is why long-acting GnRH agonists, given continuously, are used to shut the axis down in prostate cancer and in puberty that starts too early. The pulses come from KNDy neurons in the arcuate nucleus of the hypothalamus (named for kisspeptin, neurokinin B and dynorphin), which also carry the sex steroids’ negative feedback, because GnRH neurons themselves have almost no oestrogen receptor α. In early puberty, LH pulses appear first in sleep, giving a night-time rise in testosterone or oestradiol.",
            "phd": "Kisspeptin acts on KISS1R (GPR54) on GnRH neurons; neurokinin B, through NK3R, is thought to start each pulse and dynorphin, through κ-opioid receptors, to end it (Herbison 2016). Loss-of-function variants in KISS1R, TAC3 or TACR3 cause hypogonadotropic hypogonadism, and in Kallmann syndrome the GnRH neurons fail to migrate from the olfactory placode, so the sense of smell is lost as well. Sleep acts differently at different ages: in pubertal children it raises LH pulses, while in women in the early follicular phase it slows them. In men, the night-time rise of testosterone is tied to sleep itself, not only to the body clock, and a week of 5-hour nights lowered daytime testosterone by 10–15% (Leproult & Van Cauter 2011). Key sources: Herbison 2016; Leproult & Van Cauter 2011; Guyton & Hall 14th ed.; Endotext."
          },
          "rest": {
            "ms": "In the ovaries, eggs grow inside tiny bubbles called ovarian follicles. About once a month one egg is released and travels down a tube towards the womb. The lining of the womb thickens to get ready, and if no pregnancy starts, the lining comes away as a period. In the testes, sperm are made all the time inside long, thin, coiled tubes, and testosterone is made by cells in between them. The testes hang outside the belly because sperm need to be made a little cooler than the rest of the body.",
            "hs": "A typical menstrual cycle lasts about 28 days, and anything from about 21 to 35 days is normal in adults. In the first half, FSH makes a group of ovarian follicles grow; one takes the lead and makes oestradiol, which thickens the lining of the womb. Around day 14 a surge of LH releases the egg (ovulation), and the empty follicle becomes the corpus luteum, which makes progesterone. In men, LH tells the Leydig cells to make testosterone, and FSH and testosterone together let the Sertoli cells nurse the developing sperm. Making a sperm takes about 2–2½ months, and the testes make more than a thousand sperm a second.",
            "college": "The follicle works by the two-cell, two-gonadotropin model: LH makes the theca cells produce androgens, and FSH makes the granulosa cells turn them into oestradiol with aromatase. Rising oestradiol and inhibin B hold FSH down, so only the follicle with the most FSH receptors survives. Oestradiol normally feeds back negatively, but once it stays high (above about 700 pmol/L for about 2 days) the feedback turns positive and triggers the LH surge; ovulation follows about 36 hours after the surge begins. In the testis, Sertoli cells join with tight junctions into the blood–testis barrier, and their inhibin B feeds back on FSH, while testosterone feeds back on LH and GnRH. Testosterone inside the testis is about 50–100 times its level in the blood.",
            "phd": "Follicles take months to grow: the step from a small preantral follicle to ovulation alone takes about three months, and only the last two weeks or so depend on FSH, so the small rise in FSH as the previous corpus luteum fails recruits each cycle’s cohort. Of about 1–2 million oocytes at birth, about 300,000–400,000 remain at puberty, and only about 400 are ovulated in a lifetime. In the testis, spermatogonial stem cells divide at the base of the tubule, meiosis and spermiogenesis take place above the blood–testis barrier, and one cycle of the seminiferous epithelium lasts about 16 days in humans. Key sources: Guyton & Hall 14th ed.; Boron & Boulpaep 3rd ed.; Endotext."
          },
          "meal": {
            "ms": "Your reproductive organs need energy, like the rest of your body. The brain keeps track of how much food and fat the body has. If someone eats much too little for a long time, for example while training very hard, the brain turns down its signals to the ovaries or testes, and periods can stop. Eating enough keeps them working.",
            "hs": "Making sex cells and sex hormones costs energy, and the hypothalamus only runs the reproductive axis fully when the body has enough. Leptin from fat cells and insulin after meals tell it that energy is available. When someone eats too little for their training (relative energy deficiency in sport, RED-S), GnRH pulses slow, LH and oestradiol or testosterone fall, and periods can stop; the low oestrogen also weakens the bones. Body fat makes some oestrogen too, from androgens, with the enzyme aromatase.",
            "college": "LH pulses in regularly menstruating women are disrupted once energy availability (intake minus the energy used in exercise) falls below about 125 kJ per kilogram of fat-free mass a day (Loucks & Thuma 2003). Leptin acts on other hypothalamic neurons rather than on the GnRH neurons themselves, which have no leptin receptors. Testosterone and oestradiol travel in the blood mostly bound to sex hormone-binding globulin (SHBG) and albumin, and only about 1–3% is free. The liver makes SHBG, and insulin lowers it, so obesity and insulin resistance lower SHBG and total testosterone.",
            "phd": "Functional hypothalamic amenorrhoea is a diagnosis of exclusion: low or normal LH and FSH with low oestradiol, often with a low T3 and a higher cortisol, after under-eating, heavy training or stress. In men, obesity lowers testosterone through a low SHBG and, with more aromatase in fat, more oestradiol feeding back on the hypothalamus; weight loss reverses much of it. In the IOC’s model of relative energy deficiency in sport, low energy availability affects menstrual function, bone, metabolism and more, in men as well as women (Mountjoy et al. 2018). Key sources: Loucks & Thuma 2003; Mountjoy et al. 2018; Endotext."
          },
          "exercise": {
            "ms": "When you run, your heart sends most of its extra blood to your leg muscles and your skin, and for a while less to organs like the gut and the reproductive organs. Being active is good for them in the long run and helps keep hormones balanced. In boys and men, the testes stay cooler than the rest of the body even as it warms up, because the blood going to them is cooled by the blood coming back.",
            "hs": "In the run, the sympathetic nerves narrow the blood vessels to the gut, the kidneys and the pelvic organs, so more of the cardiac output reaches the working muscles. Hard exercise raises testosterone a little for up to about an hour. The testes work best about 2–4 °C below the core temperature: in the spermatic cord, a mesh of veins called the pampiniform plexus cools the incoming arterial blood like a heat exchanger, and the cremaster muscle raises or lowers the testes.",
            "college": "The short rise in testosterone after hard exercise is thought to come from less clearance by the liver, a slightly more concentrated blood and some sympathetic stimulation of the testis, rather than from more LH (Kraemer & Ratamess 2005). Long, hard endurance training with too little food can lower LH pulses and testosterone in men and, in women, disturb the cycle, from a short luteal phase to no periods at all. A fever or a hot scrotum lowers sperm production for weeks afterwards, because a sperm takes about 2–2½ months to make.",
            "phd": "In the luteal phase, progesterone raises core temperature by about 0.3–0.5 °C and stimulates breathing, so the resting PaCO₂ is a little lower; oestradiol favours fat use in exercise, but the effects of the cycle phase on performance are small and inconsistent. Regular moderate exercise improves insulin sensitivity and ovulation in polycystic ovary syndrome. In energy-deficient athletes, the menstrual disturbance, low bone density and low energy availability make up the female athlete triad, now part of the wider model of relative energy deficiency in sport (Mountjoy et al. 2018). Key sources: Kraemer & Ratamess 2005; Mountjoy et al. 2018; Guyton & Hall 14th ed."
          }
        }
      }
  },
  "conditions": {
   "asthma": {
    "name": "Asthma attack",
    "blurb": "The airways tighten, swell and fill with mucus",
    "note": "No run today: an attack is hard work even at rest.",
    "look": "Watch the breathing: quicker, smaller breaths and a longer out-breath.",
    "ms": "The muscle around the small airways squeezes, their lining swells and sticky mucus fills what is left. Air gets in, but it is hard to push out again, so the breaths are quick and small. The heart races too. A bad attack is an emergency: someone who can’t finish a sentence needs help at once.",
    "hs": "Narrow airways slow the out-breath, so the next breath starts before the lungs have emptied and air is trapped. Some parts of the lung get blood but little fresh air, and the oxygen saturation slips to about 95%. Breathing faster washes out carbon dioxide, so its level falls. Adrenaline and the work of breathing push the heart rate up by about 25 beats a minute.",
    "college": "Bronchoconstriction, mucosal oedema and mucus plugging raise airway resistance, most of all in expiration: gas trapping, a prolonged expiratory phase and a smaller tidal volume. V/Q mismatch widens the A–a gradient to about 30 mmHg and PaO₂ falls to about 76 mmHg, while extra drive lowers PaCO₂ to about 34 mmHg. A PaCO₂ that climbs back to normal means a tiring patient.",
    "phd": "A moderate attack (British guidelines call it acute severe from 25 breaths or 110 beats a minute, and life-threatening when PaCO₂ is normal or SpO₂ is below 92%). Hypoxaemia here comes from low V/Q units, not shunt, so it corrects with modest oxygen. Ventilation rises through vagal airway receptors and the sense of load more than through hypoxia, which explains the hypocapnia. The state is held still here; a real attack changes within minutes.",
    "systems": {
     "circulatory": { "ms": "The heart beats faster, and the blood leaves the lungs carrying a little less oxygen.", "college": "Sinus tachycardia with a slightly smaller stroke volume; arterial saturation about 95%. Big swings in pleural pressure make the systolic pressure drop with each in-breath (not drawn)." },
     "nervous": { "ms": "The fight-or-flight nerves are busy, and the signals that make you breathe come faster.", "college": "Sympathetic tone is up and the heart’s vagal tone is down, while vagal fibres to the airways tighten them: the vagus doesn’t act as one." },
     "endocrine": { "ms": "Adrenaline rises. It opens the airways a little, which is why asthma medicines copy it.", "college": "Adrenaline acts on β₂ receptors in airway smooth muscle; cortisol rises with the stress. Salbutamol and steroid tablets use the same two routes." },
     "respiratory": { "ms": "More breaths, each smaller, with a longer, harder out-breath.", "college": "About 22 breaths of 400 mL: minute ventilation is up by more than a quarter, much of it wasted on dead space, and expiration takes a larger share of each breath." },
     "digestive": { "ms": "The gut carries on much as usual.", "college": "Little changes, though a stomach pressed by overfull lungs leaves less room for a meal." },
     "urinary": { "ms": "The kidneys work as usual.", "college": "Filtration holds. Over hours fast breathing and too little drinking can dry a person out (not modelled)." },
     "immune": { "ms": "In many people the attack is started by immune cells reacting to pollen, dust mites or a cold.", "college": "In allergic asthma IgE on mast cells triggers histamine and leukotriene release; eosinophils sustain the swelling. The blood counts drawn here stay normal." },
     "musculoskeletal": { "ms": "Neck and chest muscles join in to help with breathing.", "college": "The accessory muscles join the diaphragm, which overfull lungs have flattened and put at a disadvantage; whole-body oxygen use rises by about a tenth here." },
     "integumentary": { "ms": "The skin stays much the same. Blue lips would be a danger sign.", "college": "Little change at a saturation of 95%; central cyanosis appears only at far lower values and marks a life-threatening attack." }
    }
   },
   "infarct": {
    "name": "Heart attack",
    "blurb": "An artery of the heart is blocked, and part of the pump stops squeezing",
    "note": "No run today: the heart can hardly serve a body at rest.",
    "look": "Watch the ECG: the line after each tall spike no longer comes back down.",
    "ms": "A clot blocks one of the arteries that feed the heart itself, and the muscle behind it stops squeezing within a minute or so. Each beat now pushes out less blood, so the heart beats faster to make up for it. The skin turns cold, pale and sweaty. Minutes count: call the emergency number, and the artery can often be opened again.",
    "hs": "The main artery down the front of the heart is blocked. The starved part of the wall no longer contracts, so each beat pumps about a third less blood. Pain and falling blood pressure switch on the sympathetic nerves: the heart speeds up, the skin’s vessels close and cold sweat appears. On the ECG, the stretch after the spike rises above the baseline.",
    "college": "A proximal LAD occlusion stuns the anterior wall: stroke volume falls by about a third, and only tachycardia keeps the cardiac output within about 10–15% of normal. Tissues take more oxygen from each litre, so venous saturation falls. Adrenaline and cortisol raise glucose and lactate, and neutrophils climb over the first hours. ST elevation marks transmural ischaemia.",
    "phd": "The trace is drawn as a chest lead (V3) would see it: lead II may show no elevation in an anterior infarct. Contraction fails within seconds to a minute of occlusion; necrosis spreads from the endocardium outwards over hours, which is the case for primary PCI within 120 minutes of diagnosis. The reflex tachycardia that protects output also raises the oxygen demand of the surviving wall. With a larger infarct output falls further, towards cardiogenic shock. Here the state is held still.",
    "systems": {
     "circulatory": { "ms": "Each beat moves less blood, so the heart beats faster, and the blood comes back with less oxygen left in it.", "college": "Stroke volume about 45 mL, rate about 95/min, pressure about 15 mmHg lower; the Fick relation shows the smaller output as a wider arteriovenous difference." },
     "nervous": { "ms": "Alarm nerves fire hard: that is the racing heart and the cold sweat.", "college": "Cardiac afferents and unloaded baroreceptors drive sympathetic outflow. In an inferior infarct the vagus can win instead, and the heart slows." },
     "endocrine": { "ms": "Stress hormones surge, and they push blood sugar up.", "college": "Adrenaline, cortisol and glucagon rise and insulin falls: stress hyperglycaemia, seen in people without diabetes too." },
     "respiratory": { "ms": "Breathing is faster: fluid starts to back up into the lungs.", "college": "A stiff, failing left ventricle raises the pulmonary venous pressure; slight congestion widens the A–a gradient and quickens breathing." },
     "digestive": { "ms": "Feeling sick is common, and the gut gets less blood.", "college": "Splanchnic vasoconstriction and slowed motility. Upper abdominal pain or nausea can be the only complaint, more often in women, older people and people with diabetes." },
     "urinary": { "ms": "The kidneys get less blood, hold on to water and release renin.", "college": "Renal flow and GFR fall, renin and ADH rise: salt and water are kept, which refills the circulation but loads the failing ventricle." },
     "immune": { "ms": "White cells pour into the blood and head for the injured muscle.", "college": "Neutrophils rise within hours and peak in the first days; IL-6 drives the liver’s CRP. Lymphocytes fall as cortisol rises." },
     "musculoskeletal": { "ms": "The muscles get less blood, so you feel weak.", "college": "A smaller output is shared among the same tissues, and muscle turns partly to anaerobic glycolysis: lactate rises to about 2 mmol/L." },
     "integumentary": { "ms": "Cold, pale and damp: its blood has gone to the heart and brain.", "college": "α-adrenergic vasoconstriction halves skin blood flow while sympathetic cholinergic fibres make it sweat: cold, clammy skin." }
    }
   },
   "bleed": {
    "name": "A heavy bleed",
    "blurb": "A litre and a half lost, and nothing replaced yet",
    "note": "No run today: a third of the blood is gone.",
    "look": "Watch the pulse pressure: the top number falls much further than the bottom one.",
    "ms": "About a litre and a half of blood has been lost \u2014 nearly a third of it. There is less to pump, so each beat moves much less, and the heart beats fast to make up for it. The body shuts the blood off from the skin, the gut and the kidneys to keep the brain and the heart supplied, so the skin goes cold, pale and clammy and hardly any urine is made. This is an emergency: pressure on the wound, and call for help.",
    "hs": "Losing 1.5 L leaves less blood coming back to the heart, so the stroke volume falls by more than half. Sensors in the neck and chest notice the drop and switch on the sympathetic nerves: the heart speeds up to about 110 and the small arteries narrow. Narrowing holds the diastolic pressure up while the systolic falls, so the gap between them closes \u2014 often the first sign. Tissues take more oxygen from each litre that does arrive, so the blood coming back is much darker, and the muscles make lactate.",
    "college": "A class III haemorrhage (1.5\u20132 L, 30\u201340% of blood volume), untreated about half an hour in: stroke volume about 28 mL, rate about 110/min, cardiac output near 3 L/min and mean pressure about 76 mmHg. The baroreflex raises systemic vascular resistance and venous tone, narrowing the pulse pressure; splanchnic, renal and cutaneous beds give up flow; mixed venous saturation falls towards 55% and lactate rises to about 2.5 mmol/L. Urine falls below 0.5 mL/kg/h. Arterial saturation stays normal: this is a delivery problem, not a gas-exchange one.",
    "phd": "Oxygen delivery is falling towards the critical point below which uptake becomes supply-dependent; lactate and base deficit track that better than pressure does, which is why a normal blood pressure does not exclude significant haemorrhage, least of all in the young. Haemoglobin is near normal at this stage and falls over hours as interstitial fluid refills the circulation, so an early value says little about how much has been lost. The ATLS classes are a teaching scheme rather than a measured progression; real patients overlap them. Here the state is held still, the bleeding has stopped, and nothing has been given.",
    "systems": {
     "circulatory": { "ms": "There is far less blood to pump, so the heart races and the blood comes back almost empty of oxygen.", "college": "Stroke volume about 28 mL at a rate of 110/min: output near 3 L/min with a mean pressure of about 76 mmHg, a narrow pulse pressure and a low central venous pressure." },
     "nervous": { "ms": "The alarm nerves are at full volume: that is the racing heart and the cold, clammy skin.", "college": "Unloaded arterial and cardiopulmonary baroreceptors release the sympathetic outflow; restlessness and confusion come from falling cerebral delivery, and a vagal slowing can appear late in a severe bleed." },
     "endocrine": { "ms": "Stress hormones surge, and the water-saving hormone is at its maximum.", "college": "Adrenaline, cortisol, renin\u2013angiotensin\u2013aldosterone and ADH all rise; stress hyperglycaemia follows as glucagon rises and insulin is held back." },
     "respiratory": { "ms": "Breathing is fast, partly to blow off the acid the starved tissues make.", "college": "About 24 breaths a minute: respiratory compensation takes PaCO\u2082 to around 32 mmHg. Saturation stays normal, since the lungs are healthy and the blood that passes them is fully loaded." },
     "digestive": { "ms": "The gut is one of the first places the blood is taken from.", "college": "Splanchnic vasoconstriction halves gut flow and stops motility: the gut tolerates it for a while, but a long low-flow state damages the mucosal barrier." },
     "urinary": { "ms": "Almost no urine is made: the kidneys are holding on to every drop of fluid.", "college": "Renal flow and GFR fall, renin and aldosterone hold sodium, and urine drops below 0.5 mL/kg/h. Urine output is the simplest bedside measure of whether organs are being perfused." },
     "immune": { "ms": "White cells pour into the blood within minutes of the injury.", "college": "Neutrophils demarginate at once and IL-6 rises with the tissue injury; lymphocytes fall as cortisol rises." },
     "musculoskeletal": { "ms": "The muscles get less oxygen than they need, so they make lactic acid and feel weak.", "college": "Muscle delivery falls below demand even at rest: lactate rises to about 2.5 mmol/L, and the base deficit it causes is one of the best guides to how bad a bleed is." },
     "integumentary": { "ms": "Cold, pale and damp skin is the body sending its blood somewhere more important.", "college": "Intense cutaneous vasoconstriction with sympathetic cholinergic sweating: skin flow about a third of normal, mean skin temperature 2\u20133 \u00b0C lower, and a capillary refill time over 2 seconds." }
    }
   },
   "dka": {
    "name": "Diabetic ketoacidosis",
    "blurb": "A day without insulin in type 1 diabetes",
    "note": "No run today: no insulin since yesterday.",
    "look": "Watch the breathing: deep as well as fast, blowing off acid the body can\u2019t get rid of any other way.",
    "ms": "This body has type 1 diabetes, and no insulin has reached it since yesterday. Without insulin, sugar can\u2019t get into most cells, so it piles up in the blood \u2014 three or four times the usual \u2014 and spills into the urine, dragging litres of water with it. The body burns fat instead, and the liver turns the fat into ketones, which are acids. To get rid of the acid the lungs take long, deep breaths. This needs hospital treatment: insulin, fluid and potassium into a vein.",
    "hs": "With almost no insulin, the liver pours out glucose and fat is broken down without limit. The liver turns the fatty acids into ketones, which use up the blood\u2019s bicarbonate, so the blood turns acid. Breathing goes deep and fast \u2014 Kussmaul breathing \u2014 to blow off carbon dioxide and hold the acidity back. Meanwhile, sugar in the urine takes water with it, so the urine is heavy even though the body is drying out: about three litres short by now, which is why the heart is fast and the kidneys filter less.",
    "college": "Near-absolute insulin deficiency with a high glucagon-to-insulin ratio: unrestrained lipolysis, hepatic ketogenesis and glucose output give glucose of about 18\u201321 mmol/L, \u03b2-hydroxybutyrate near 7 mmol/L, bicarbonate about 11 mmol/L and pH about 7.28 (JBDS: ketones \u2265 3.0 mmol/L with bicarbonate < 15 or venous pH < 7.3). Kussmaul breathing takes PaCO\u2082 to roughly 24 mmHg, close to Winters\u2019 prediction. An osmotic diuresis passes about 3 L of dilute-for-its-ADH urine: volume depletion lowers GFR, which then limits glucose loss and raises the glucose further.",
    "phd": "Plasma potassium is often normal or high on arrival while total body potassium is 300\u2013600 mmol down, because acidaemia, hyperosmolality and insulin deficiency all hold potassium outside cells; insulin uncovers the deficit within hours, so potassium is replaced alongside it and measured often. The anion gap and the ketones fall before bicarbonate recovers, and saline leaves a hyperchloraemic acidosis behind, which is why resolution is judged by ketones and pH. Leucocytosis here is part of the state, not proof of infection. Ketones, potassium and pH aren\u2019t channels of this body: the pancreas and homeostasis pages model them.",
    "systems": {
     "circulatory": { "ms": "Litres of water lost in the urine leave less blood to pump, so the heart beats faster.", "college": "Volume depletion lowers stroke volume; rate rises by about 20 beats a minute with a modest fall in pressure. Severe cases reach shock, and the acidaemia itself blunts the response to catecholamines." },
     "nervous": { "ms": "Thirst is constant, and as it gets worse a person becomes drowsy.", "college": "Osmoreceptors drive thirst and ADH. Conscious level falls with rising osmolality rather than with the acidosis itself; cerebral oedema is the feared complication of treatment, above all in children." },
     "endocrine": { "ms": "There is almost no insulin, and the hormones that raise blood sugar are all high.", "college": "Insulin near zero with glucagon, cortisol and adrenaline raised: the ratio, not insulin alone, drives ketogenesis, which is why ketoacidosis is the hazard of type 1 rather than type 2 diabetes." },
     "respiratory": { "ms": "Deep, sighing breaths blow out as much carbon dioxide as possible.", "college": "Kussmaul breathing: tidal volume up by about 70% as well as a faster rate, taking PaCO\u2082 to about 24 mmHg. A rising PaCO\u2082 means a tiring patient, not an improving one." },
     "digestive": { "ms": "Feeling sick, vomiting and stomach pain are common, and they make the water loss worse.", "college": "Gastroparesis and nausea are usual, and abdominal pain can mimic a surgical abdomen; vomiting adds to the fluid and potassium losses." },
     "urinary": { "ms": "Lots of urine, full of sugar: that is where the water is going.", "college": "Glucose beyond the tubules\u2019 capacity to reabsorb carries water and electrolytes out: about 3 L a day, more concentrated than this ADH alone would make it. Falling GFR limits the loss and pushes the glucose higher." },
     "immune": { "ms": "White cells are high, which doesn\u2019t by itself mean there is an infection.", "college": "Neutrophilia of 10\u201315 \u00d7 10\u2079/L is part of the state; infection is still the commonest trigger, so it is looked for rather than assumed." },
     "musculoskeletal": { "ms": "The muscles are being broken down for fuel, which is why it feels exhausting.", "college": "Without insulin, muscle protein and glycogen are broken down and amino acids feed hepatic gluconeogenesis; phosphate and potassium leave the cells with them." },
     "integumentary": { "ms": "The skin is dry and the mouth parched: there is not enough water left to sweat.", "college": "Dry mucous membranes and reduced skin turgor reflect the water deficit; the skin is typically warm and dry rather than clammy, unlike in a bleed." }
    }
   },
   "dehydration": {
    "name": "Dehydration",
    "blurb": "About two litres of water short",
    "note": "Two litres short of water, and thirsty.",
    "look": "Watch the urine: a small, dark trickle, however healthy the kidneys are.",
    "ms": "This body has lost about two litres of water and hasn’t replaced it. The blood is a little saltier, so the brain calls for a drink and tells the kidneys to save water: the urine turns dark and there is little of it. With less blood to pump, the heart beats faster.",
    "hs": "Losing 3% of body weight as water makes the blood more concentrated. Sensors in the hypothalamus notice, and ADH stays high day and night, so the kidneys make a small amount of strong urine. Less blood returns to the heart, so each beat is smaller and the heart rate goes up. In the run the body gets hotter than usual, because less blood can be spared for the skin.",
    "college": "A hypertonic loss of about 2 L: osmoreceptors and low-volume signals hold ADH near its maximum, and urine reaches about 1,050 mOsm/kg at under 0.5 mL/min. Plasma volume falls, and with it venous return and stroke volume; the baroreflex raises rate and resistance, and renin rises. In exercise, core temperature runs about 0.1–0.2 °C higher for each 1% of body mass lost.",
    "phd": "Water lost in excess of sodium is shared across all compartments, so plasma bears only about a twelfth of a pure water deficit; sweat also takes sodium, and plasma volume then falls more. Skin blood flow and sweating are set lower at a given core temperature, by the volume and by the osmolality. Urine can’t go beyond about 1,200 mOsm/kg, so the day’s solute still costs at least half a litre of water. Here the deficit stays at 2 L all day.",
    "systems": {
     "circulatory": { "ms": "There is less blood, so each beat is smaller and the heart beats faster.", "college": "Lower venous return cuts stroke volume by about 15%; rate rises by about 10 beats a minute. Standing up would show the gap more." },
     "nervous": { "ms": "Thirst is the brain’s own alarm, and it has gone off.", "college": "Osmoreceptors around the third ventricle drive thirst and ADH; unloaded baroreceptors raise sympathetic tone." },
     "endocrine": { "ms": "ADH, the water-saving hormone, is high all day, not just at night.", "college": "ADH near its maximum, with renin, angiotensin II and aldosterone raised to keep sodium." },
     "respiratory": { "ms": "Breathing stays the same, and each breath out still loses a little water.", "college": "Ventilation is unchanged; respiratory water loss goes on whatever the body’s balance." },
     "digestive": { "ms": "Spit gets thick, and the gut soaks up what water it can.", "college": "Salivary flow falls early, and a drier colon absorbs more water from its contents (the channels here show only the lower gut blood flow)." },
     "urinary": { "ms": "A little dark urine: the kidneys are saving every drop they can.", "college": "Urine about 1,050 mOsm/kg and under 0.5 mL/min; GFR is slightly lower, held up by angiotensin II on the efferent arteriole." },
     "immune": { "ms": "Less lymph flows back to the blood.", "college": "Lower capillary pressure and a higher oncotic pressure filter less fluid, so there is less lymph to return." },
     "musculoskeletal": { "ms": "The evening run feels harder than usual.", "college": "Endurance falls once the loss passes about 2% of body mass, more in the heat; maximal strength is little affected." },
     "integumentary": { "ms": "The skin gets less blood and sweats less, so the body runs hotter.", "college": "Skin flow and sweating are both reduced at a given core temperature: less heat leaves, and the core climbs further in the run." }
    }
   },
   "heatstroke": {
    "name": "Heat stroke",
    "blurb": "The evening run on a hot, humid, sunny day",
    "note": "34 °C and humid: sweat drips instead of drying.",
    "look": "Watch the core temperature pass 40 °C by the end of the run.",
    "ms": "It is 34 °C, sunny and sticky, and this runner isn’t used to it. Sweat only cools you when it dries, and in damp air it just drips. Heat piles up inside until the core passes 40 °C, when the brain and other organs start to fail. Heat stroke is an emergency: stop, call for help, and cool the person fast with cold water.",
    "hs": "Running muscles make about 690 watts of heat. On a cool evening sweat carries it away, but humid air can take up only part of the sweat, and air at 34 °C takes hardly any heat directly. So the core climbs past 40 °C. The heart must feed both the legs and a wide-open skin: it races, blood pressure sags, and the gut and kidneys go short.",
    "college": "Uncompensable heat stress: the evaporation needed is more than the air’s maximum, so sweat drips at about 1.7 L/h and heat is stored. Skin blood flow reaches nearly 4 L/min, splanchnic and renal flow are cut, and pressure falls as resistance drops. Core above 40 °C with confusion or collapse defines exertional heat stroke. After the run this body is being cooled.",
    "phd": "Exertional heat stroke is as much an inflammatory as a thermal injury: a hot, underperfused gut turns leaky (how much endotoxin gets past the liver is debated), cytokines rise, and endothelial injury, coagulopathy, rhabdomyolysis and acute kidney injury may follow. Sweating usually persists, unlike in the classic form. Outcome depends on the time spent above about 40.5 °C, so cold-water immersion comes before transport. This curve comes from the skin page’s two-node model; the later organ injury isn’t modelled.",
    "systems": {
     "circulatory": { "ms": "The heart races to send blood to the legs and the skin at once.", "college": "Rate about 20 beats a minute above the usual run with a smaller stroke volume; vasodilated skin and legs compete for the output, and the pressure falls." },
     "nervous": { "ms": "The brain is the organ that heat harms first: confusion is the warning sign.", "college": "Confusion, collapse or seizures separate heat stroke from heat exhaustion. Cholinergic sympathetic fibres drive the sweat glands at full rate." },
     "endocrine": { "ms": "Stress hormones are higher than in an ordinary run.", "college": "Adrenaline, cortisol and ADH rise above their usual exercise levels as core temperature climbs and water is lost." },
     "respiratory": { "ms": "Breathing is faster than the run alone needs.", "college": "Hyperthermia drives ventilation beyond the CO₂ made, so PaCO₂ falls by about 5 mmHg." },
     "digestive": { "ms": "The gut gives up its blood to the skin, and feels sick.", "college": "Splanchnic vasoconstriction plus heat loosens the epithelial barrier; nausea and vomiting are common." },
     "urinary": { "ms": "The kidneys get little blood and make little urine.", "college": "Renal flow, GFR and urine output fall. Myoglobin from damaged muscle can add to the injury (not modelled)." },
     "immune": { "ms": "The heat sets off inflammation through the whole body.", "college": "IL-6 rises well above the usual exercise level, part of a systemic inflammatory response." },
     "musculoskeletal": { "ms": "Hard-working legs are the furnace that makes all this heat.", "college": "Most of the 690 W comes from the legs. Lactate rises as their flow falls short; very hot muscle can break down." },
     "integumentary": { "ms": "The skin is red, hot and streaming, but the sweat drips instead of drying.", "college": "Skin near 38 °C, flow nearly 4 L/min, sweat about 1.7 L/h, of which the air can evaporate only part." }
    }
   },
   "cold": {
    "name": "Cold day outdoors",
    "blurb": "Out at 5 °C in a coat, from morning to bedtime",
    "note": "5 °C outside: pale skin, goosebumps and shivering.",
    "look": "Watch the skin cool while the core hardly moves: the body gives up its edges to keep its middle warm.",
    "ms": "It is 5 °C and this body stays outside all day in a coat. The vessels in the skin squeeze shut, so less warm blood reaches the cold air. The hairs stand up, and the muscles shiver to make extra heat. The skin gets cold, but the core stays close to 37 °C. In the evening run the working legs make plenty of heat, and the shivering stops.",
    "hs": "Cold sensors in the skin warn the hypothalamus before the core cools. Sympathetic nerves narrow the skin’s vessels and halve its blood flow, so the skin drops to about 28 °C and loses less heat. Shivering nearly doubles the heat the body makes at rest. Blood pushed out of the skin raises the blood pressure, and the kidneys answer by passing more urine.",
    "college": "Cutaneous vasoconstriction and shivering hold the core within about 0.2 °C. Oxygen uptake rises by about 220 mL/min, and cardiac output and ventilation follow. Blood pressure rises by about 15/8 mmHg, a reason strokes and heart attacks are commoner in winter. Central pooling suppresses ADH: cold diuresis. Asleep indoors, the night is the healthy one.",
    "phd": "Skin thermoreceptors (TRPM8) feed forward through the parabrachial nucleus to the preoptic area, so effectors act on a small or absent core error. Vasoconstriction is noradrenergic with a neuropeptide Y co-signal; shivering can reach about five times resting heat production, far above the ~75 W here. Adults also have a little thermogenic brown fat (not modelled). The numbers come from the skin page’s two-node model, which has no separate hands and feet: real fingers would be much colder than the mean.",
    "systems": {
     "circulatory": { "ms": "Blood leaves the cold skin for the warm middle, and the pressure goes up.", "college": "Vasoconstriction raises resistance and shifts blood centrally; shivering muscle takes the extra cardiac output." },
     "nervous": { "ms": "Cold sensors in the skin warn the brain before the middle of the body cools.", "college": "Sympathetic noradrenergic fibres close the skin’s vessels and raise the hairs, while shivering runs through ordinary motor neurons." },
     "endocrine": { "ms": "A little more adrenaline speeds up heat-making.", "college": "Noradrenaline and adrenaline rise modestly; in adults a day’s cold changes thyroid hormone little." },
     "respiratory": { "ms": "Shivering needs oxygen, so you breathe more.", "college": "Ventilation rises in step with CO₂ output, so PaCO₂ holds; cold, dry air costs extra heat and water." },
     "digestive": { "ms": "The gut works as usual.", "college": "Meals are handled as usual, and the heat made in digesting them is welcome." },
     "urinary": { "ms": "Cold makes you need the toilet: the kidneys let more water go.", "college": "Cold diuresis: central blood volume and pressure rise, ADH falls, and urine flow is higher and more dilute." },
     "immune": { "ms": "Cold by itself doesn’t give you a cold: a virus does.", "college": "The blood counts hardly change here. Colds are commoner in winter, when people crowd indoors and the viruses last longer in cold, dry air." },
     "musculoskeletal": { "ms": "Shivering muscles do no useful work, so all their fuel becomes heat.", "college": "Involuntary, out-of-step motor units: about 75 W extra at rest, and none in the run, when exercise makes more than enough." },
     "integumentary": { "ms": "Cold, pale skin with goosebumps works like an extra layer of clothing.", "college": "Skin near 28 °C and half its blood flow narrow the gradient to the air. Goosebumps add almost nothing in a species with so little hair." }
    }
   }
  },
  "journey": {
    "pa": {
      "name": "Right heart → lungs",
      "ms": "Our cell has just come back from the body, dark and low on oxygen. The right side of the heart squeezes it out to the lungs.",
      "hs": "The right ventricle pumps oxygen-poor blood into the pulmonary artery. It is the only artery in the adult body that carries oxygen-poor blood. The lung circuit runs at low pressure, about 25/10 mmHg.",
      "college": "Over time the right ventricle pumps the same volume as the left, but the pulmonary circulation is a low-pressure, low-resistance bed: mean pulmonary artery pressure is about 15 mmHg. In exercise, extra capillaries open and the open ones widen, so flow can rise several-fold with little rise in pressure.",
      "phd": "Pulmonary vascular resistance falls as cardiac output rises, through capillary recruitment and distension. Hypoxic pulmonary vasoconstriction diverts flow away from poorly ventilated alveoli to match ventilation to perfusion. When it is global, as at altitude, it raises pulmonary artery pressure."
    },
    "lung": {
      "name": "Lung capillaries",
      "ms": "In the lungs the cell squeezes through a tiny blood vessel wrapped around an air sac. Oxygen jumps on board and the cell turns bright red.",
      "hs": "Gas exchange happens in the capillaries around the alveoli. Oxygen diffuses from the air into the blood and binds to haemoglobin, and carbon dioxide diffuses the other way to be breathed out. At rest a red cell spends only about 0.75 s here.",
      "college": "Each haemoglobin molecule carries up to four O₂. Blood normally equilibrates with alveolar PO₂ (about 100 mmHg) in roughly a third of the 0.75 s transit time. That reserve matters in exercise, when transit can shorten to about 0.25 s.",
      "phd": "At rest O₂ uptake is perfusion-limited. Diffusion limitation appears only with very short transit times, low alveolar PO₂ (altitude) or a thickened barrier, which is why some elite athletes develop exercise-induced arterial hypoxaemia. The Haldane effect helps unload CO₂ as haemoglobin takes up O₂."
    },
    "pv": {
      "name": "Lungs → left heart",
      "ms": "Now full of oxygen, the cell rides back to the heart, this time to the left side.",
      "hs": "The pulmonary veins carry oxygen-rich blood to the left atrium and on into the left ventricle. They are the only veins that carry oxygen-rich blood.",
      "college": "Blood leaving the lungs is about 97–98% saturated. A little oxygen-poor blood from the bronchial veins and the smallest cardiac (Thebesian) veins mixes in (a physiological shunt), so arterial PO₂ ends up slightly below alveolar PO₂.",
      "phd": "The normal alveolar–arterial gradient of about 5–15 mmHg comes from this anatomical shunt plus ventilation–perfusion mismatch. It widens with age and in lung disease; breathing 100% O₂ separates true shunt from V/Q mismatch."
    },
    "artery": {
      "name": "Left heart → an organ",
      "ms": "The strong left side of the heart blasts our cell into the aorta, the body’s biggest artery, and off to an organ.",
      "hs": "The left ventricle pumps blood into the aorta at high pressure, about 120/80 mmHg. The arteries branch again and again. Which organ our cell reaches depends on how much blood each organ is getting right now.",
      "college": "Cardiac output is shared between organ circuits that run in parallel, in proportion to their conductance, which the arterioles adjust. At rest the gut and liver, the kidneys, the resting muscles and the brain each take roughly 15–25%. In a hard run the working muscles can take over 80%.",
      "phd": "Flow distribution reflects local metabolic vasodilation (adenosine, K⁺, H⁺, NO) opposed by sympathetic vasoconstriction. In exercise, functional sympatholysis blunts α-adrenergic constriction in active muscle while constriction is maintained in the gut and kidneys."
    },
    "cap": {
      "name": "Capillaries: giving up oxygen",
      "ms": "In the capillaries the cell slows right down and hands its oxygen to the hungry cells around it. It turns darker as it lets go.",
      "hs": "Capillary walls are just one cell thick. Oxygen leaves the haemoglobin and diffuses into the tissue, and carbon dioxide comes back. How much oxygen is taken depends on how hard the organ is working.",
      "college": "Unloading follows the oxygen–haemoglobin dissociation curve. Working muscle is warmer and more acidic, with more CO₂. All three shift the curve to the right (the CO₂ and acid part is the Bohr effect), so more O₂ is released at the same PO₂.",
      "phd": "Fick principle: O₂ consumption = flow × (CaO₂ − CvO₂). Whole-body extraction is about 25% at rest but can exceed 80% in exercising muscle, helped by capillary recruitment, a right-shifted curve and myoglobin-facilitated diffusion. The kidney extracts little despite its huge flow, because its flow serves filtration, not metabolism."
    },
    "vein": {
      "name": "Veins → right heart",
      "ms": "Now dark and low on oxygen, the cell travels back through the veins to the right side of the heart, ready for another lap.",
      "hs": "Veins carry blood back at low pressure. Valves stop it flowing backwards, and squeezing muscles and each in-breath help push it home. A full lap of the body takes about a minute at rest.",
      "college": "Veins hold about two-thirds of the blood volume. Venous return is helped by the skeletal-muscle pump and the respiratory pump: each in-breath lowers the pressure in the chest and draws blood into the right atrium.",
      "phd": "In Guyton’s model, venous return equals mean systemic filling pressure minus right atrial pressure, divided by the resistance to venous return. In exercise, sympathetic venoconstriction mobilises blood from the splanchnic reservoir and raises filling pressure."
    }
  },
  "impulse": {
    "journeys": {
      "motorLeg": { "name": "Brain → thigh muscle", "group": "Motor",
        "blurb": "A ‘move!’ command from the motor cortex runs down the spinal cord, jumps to a motor neuron and races down the leg to make the thigh muscle contract.",
        "effect": "The thigh muscle contracts" },
      "motorArm": { "name": "Brain → arm muscle", "group": "Motor",
        "blurb": "The same kind of command, to the arm. The trip is shorter, so it arrives sooner than a command to the leg.",
        "effect": "The biceps contracts" },
      "kneeJerk": { "name": "Knee-jerk reflex", "group": "Reflex",
        "blurb": "A tap below the kneecap stretches the thigh muscle. Its stretch sensor fires, and the spinal cord sends a kick straight back out. The brain is not involved.",
        "effect": "The leg kicks, before the brain even knows about the tap" },
      "sensoryFoot": { "name": "Touch: foot → brain", "group": "Sensory",
        "blurb": "Something brushes the sole of the foot. The signal climbs the leg and the spinal cord, crosses over in the brainstem and is relayed by the thalamus to the sensory cortex.",
        "effect": "The touch reaches the sensory cortex" },
      "gutFull": { "name": "‘I’m full’: stomach → brainstem", "group": "Sensory",
        "blurb": "As a meal stretches the stomach, slow sensory fibres in the vagus nerve report it to the brainstem. This is one of the signals that make you feel full.",
        "effect": "The brainstem registers a stretched stomach" },
      "vagusHeart": { "name": "Vagus → heart", "group": "Autonomic",
        "blurb": "The vagus nerve is the heart’s brake. One volley from the brainstem delays the very next heartbeat.",
        "effect": "The next heartbeat comes late" },
      "sympHeart": { "name": "Sympathetic → heart", "group": "Autonomic",
        "blurb": "The sympathetic nerves are the heart’s accelerator. Their slow, thin fibres take much longer to arrive and to act than the vagus.",
        "effect": "Over the next few seconds the heart speeds up" },
      "adrenal": { "name": "Sympathetic → adrenal gland", "group": "Autonomic",
        "blurb": "A sympathetic fibre runs straight to the adrenal gland, where nerve signal turns into hormone: adrenaline poured into the blood.",
        "effect": "Adrenaline is released into the blood" },
      "vagusGut": { "name": "Vagus → stomach", "group": "Autonomic",
        "blurb": "The vagus nerve talks to the gut’s own nervous system, which then tells the stomach muscle to squeeze.",
        "effect": "The stomach wall squeezes" }
    },
    "stops": {
      "m1": {
        "name": "Motor cortex",
        "ms": "It starts in the motor cortex, a strip across the top of the brain. A nerve cell there fires an electrical pulse that means ‘move!’.",
        "hs": "Large nerve cells in the motor cortex send their long fibres all the way down to the spinal cord. The left side of the brain controls the right side of the body, so this command for the right leg starts on the left.",
        "college": "Upper motor neurons in layer V, including giant Betz cells, fire an action potential that starts at the axon initial segment. Their axons form the corticospinal tract, about a million fibres on each side.",
        "phd": "Only a few percent of corticospinal axons are large, fast Betz-cell fibres; most are thin and conduct far more slowly. Transcranial magnetic stimulation over the leg area evokes a muscle response after about 25–30 ms.",
        "leftLeg": {
          "hs": "Large nerve cells in the motor cortex send their long fibres all the way down to the spinal cord. The right side of the brain controls the left side of the body, so this command for the left leg starts on the right."
        }
      },
      "decussation": {
        "name": "Crossing over in the brainstem",
        "ms": "At the bottom of the brain the signal crosses to the other side. That is why each half of the brain moves the opposite half of the body.",
        "hs": "In the lowest part of the brainstem, the medulla, most motor fibres cross the midline. This crossing is called the pyramidal decussation.",
        "college": "About 85–90% of corticospinal fibres cross in the pyramidal decussation and descend in the lateral corticospinal tract. The rest stay on the same side in the anterior tract and mostly control trunk muscles.",
        "phd": "Because of the crossing, a stroke in the left internal capsule weakens the right side of the body. Mirror movements in some congenital disorders reflect abnormal, uncrossed corticospinal projections."
      },
      "cst": {
        "name": "Down the spinal cord",
        "ms": "The signal zooms down the spinal cord, inside your backbone, towards the part of the cord that controls the legs.",
        "hs": "The fibre is wrapped in myelin, a fatty insulation, so the signal jumps from gap to gap instead of creeping along. This makes it about 50 times faster than a bare fibre.",
        "college": "Myelinated axons conduct by saltatory conduction: the action potential is regenerated only at the nodes of Ranvier, about 1 mm apart, where voltage-gated Na⁺ channels cluster. Conduction velocity rises roughly in proportion to fibre diameter.",
        "phd": "Nodes are enriched in Nav1.6, anchored by ankyrin-G and βIV-spectrin, with Kv7 and Kv1 channels at the node and juxtaparanode. Demyelination in multiple sclerosis slows or blocks conduction, and heat makes block worse (Uhthoff’s phenomenon)."
      },
      "ventralHorn": {
        "name": "Synapse onto a motor neuron",
        "ms": "Now the message must jump to a new nerve cell. There is a tiny gap, and the message crosses it as a chemical.",
        "hs": "In the front (ventral) part of the spinal cord the fibre meets a motor neuron at a synapse. It releases glutamate, which excites the motor neuron so it fires its own pulse. The crossing takes about half a millisecond.",
        "college": "Glutamate opens AMPA receptors and causes an excitatory postsynaptic potential. A single input rarely fires an α-motor neuron by itself, so many inputs add up (spatial and temporal summation) until threshold is reached at the axon initial segment.",
        "phd": "Most synaptic delay is the time for presynaptic Ca²⁺ entry to trigger vesicle fusion through synaptotagmin. In primates, direct corticomotoneuronal connections are densest for hand muscles; leg motor neurons get more input through spinal interneurons."
      },
      "motorNerve": {
        "name": "Out along a motor nerve",
        "ms": "The new signal leaves the spinal cord and races along a nerve to the muscle. Motor nerves are some of the fastest wires in your body.",
        "hs": "Motor nerve fibres are thick and wrapped in myelin, so signals travel at up to about 120 m/s in the fastest fibres. Each motor neuron controls a group of muscle fibres, called a motor unit.",
        "college": "α-motor axons are large Aα fibres, 12–20 µm across. Clinical nerve conduction studies measure about 45–60 m/s in the legs, a bit slower than in the arms, because leg fibres are longer and cooler.",
        "phd": "Motor units are recruited in order of size (Henneman’s principle). Conduction slows by about 1–2 m/s per °C of cooling, and loss of myelin in conditions like Guillain–Barré syndrome shows up as slowing and conduction block."
      },
      "nmj": {
        "name": "Neuromuscular junction",
        "ms": "At the end of the nerve, the signal is passed to the muscle with a chemical messenger called acetylcholine.",
        "hs": "The nerve ending releases acetylcholine onto the muscle fibre. It opens channels in the muscle, which starts a pulse in the muscle itself. An enzyme then breaks the acetylcholine down within a millisecond, so the muscle is ready for the next signal.",
        "college": "Each nerve action potential releases about 20–30 vesicles of acetylcholine at a human junction, onto nicotinic receptors at the end-plate. The end-plate potential is about twice what is needed to reach threshold (3–5 times in mammals generally). This safety factor makes transmission almost failure-proof.",
        "phd": "In myasthenia gravis, antibodies against acetylcholine receptors (or MuSK) eat into the safety factor, so transmission fails with repeated use and weakness gets worse with effort. Acetylcholinesterase inhibitors help by letting acetylcholine act for longer."
      },
      "muscleFiber": {
        "name": "Muscle fibre contracts",
        "ms": "The pulse sweeps along the muscle fibre and dives inside it. Calcium is released and the fibre squeezes.",
        "hs": "The muscle fibre carries its own action potential, more slowly than a nerve. It travels down tiny tubes into the fibre and releases calcium, which lets the protein filaments slide past each other.",
        "college": "The muscle action potential spreads at about 3–5 m/s and enters the T-tubules. Voltage sensors there (dihydropyridine receptors) pull open ryanodine receptors in the sarcoplasmic reticulum, and Ca²⁺ binding to troponin starts cross-bridge cycling.",
        "phd": "In skeletal muscle, excitation–contraction coupling is mechanical: DHPR (Cav1.1) is linked directly to RyR1 and needs no Ca²⁺ entry. The electromechanical delay from EMG onset to measurable force is about 10 ms or more."
      },
      "iaAfferent": {
        "name": "Stretch sensor fires",
        "ms": "The tap stretches the thigh muscle. Tiny stretch sensors inside it fire, and the signal shoots up the nerve to the spinal cord.",
        "hs": "Muscle spindles are stretch sensors inside the muscle. When the tendon below the kneecap is tapped, the thigh muscle is stretched for a moment and the spindles send a burst of signals along the fastest nerve fibres in the body.",
        "college": "Primary (annulospiral) endings on intrafusal fibres signal how fast and how far a muscle is stretched. Their Ia afferents conduct at up to about 120 m/s. Gamma motor neurons keep the spindle taut so it stays sensitive.",
        "phd": "Stretch opens mechanosensitive channels (PIEZO2 is required) in the Ia endings. Without PIEZO2, people lose stretch reflexes and limb position sense. Fusimotor (γ) drive sets the spindle’s gain in a task-dependent way."
      },
      "monosynaptic": {
        "name": "One synapse in the spinal cord",
        "ms": "In the spinal cord the sensory nerve connects straight to a motor nerve. No brain needed, which is why the reflex is so fast.",
        "hs": "The knee-jerk is a monosynaptic reflex: only one synapse sits between the sensor and the muscle. At the same time, the signal also switches off the muscles on the back of the thigh so they don’t fight the kick.",
        "college": "Ia afferents synapse directly on α-motor neurons of the same muscle at spinal levels L2–L4. Collaterals excite Ia inhibitory interneurons that inhibit the antagonist hamstrings (reciprocal inhibition).",
        "phd": "The electrical analogue is the H-reflex. Reflex size is set by presynaptic inhibition of Ia terminals and by the excitability of the motor neuron pool. That is why the Jendrassik manoeuvre (clenching the hands) makes a weak reflex bigger."
      },
      "sensoryNerve": {
        "name": "Touch sensor → up the leg",
        "ms": "Something touches the sole of the foot. A touch sensor in the skin fires and the signal starts its long climb up the leg.",
        "hs": "Different sensors in the skin respond to light touch, pressure and vibration. Touch signals travel along thick, myelinated fibres at around 50 m/s, so they reach the spinal cord in about 20 ms.",
        "college": "Low-threshold mechanoreceptors (Meissner, Merkel, Pacinian and Ruffini endings) send signals along Aβ fibres at about 35–75 m/s. Pain and temperature use thinner Aδ and C fibres, which are much slower.",
        "phd": "Touch transduction depends on PIEZO2. Aβ afferents also feed spinal circuits that can shut the gate on pain, which is why rubbing a bump helps (gate control)."
      },
      "drg": {
        "name": "Dorsal root ganglion",
        "ms": "Just outside the spinal cord the signal passes the nerve cell’s body, tucked in a little knot. It doesn’t have to stop there.",
        "hs": "The cell bodies of sensory neurons sit in the dorsal root ganglia, beside the spinal cord. The cell is shaped like a T, so the signal runs straight past the cell body without a synapse.",
        "college": "Dorsal root ganglion neurons are pseudounipolar: one axon splits into a peripheral branch and a central branch, and the action potential runs from one to the other without going through the soma.",
        "phd": "The DRG lies outside the blood–brain barrier, which makes it a target for drugs and toxins. Varicella-zoster virus lies dormant in DRG neurons for decades and can return as shingles in one dermatome."
      },
      "dorsalColumn": {
        "name": "Up the back of the spinal cord",
        "ms": "The signal climbs all the way up the back of the spinal cord to the brain, on the same side as the foot.",
        "hs": "Touch and vibration travel up the dorsal columns at the back of the spinal cord. These fibres stay on the same side until they reach the brainstem.",
        "college": "The central branch enters the dorsal column and ascends in the fasciculus gracilis (from the leg) without synapsing. The fibres are arranged in layers by body part, with the legs nearest the midline.",
        "phd": "Because the dorsal columns stay on the same side while pain and temperature fibres cross within the cord, a cord hemisection causes Brown-Séquard syndrome. Touch is lost on the same side, and pain is lost on the other."
      },
      "dcn": {
        "name": "Relay and crossing in the brainstem",
        "ms": "In the brainstem the message is handed to a new nerve cell, which carries it across to the other side.",
        "hs": "In the medulla, the signal crosses a synapse onto a second neuron. Its fibre crosses the midline, so touch from the right foot ends up on the left side of the brain.",
        "college": "First-order fibres synapse in the nucleus gracilis. Second-order axons cross as the internal arcuate fibres and ascend as the medial lemniscus.",
        "phd": "The dorsal column nuclei are not simple relays. They receive descending cortical input and inhibitory interneurons that sharpen receptive fields and filter what reaches the thalamus."
      },
      "lemniscus": {
        "name": "Up to the thalamus",
        "ms": "The signal rides up through the brainstem towards the middle of the brain.",
        "hs": "The fibres climb through the brainstem in a ribbon-shaped bundle called the medial lemniscus, heading for the thalamus, the brain’s relay station.",
        "college": "The medial lemniscus runs through the medulla, pons and midbrain to the ventral posterolateral (VPL) nucleus of the thalamus, keeping its body map all the way.",
        "phd": "Brainstem strokes can hit the medial lemniscus separately from the corticospinal tract. Medial medullary syndrome, for example, combines weakness and loss of touch on the opposite side with a tongue that deviates to the side of the lesion."
      },
      "thalamus": {
        "name": "Thalamus: the relay station",
        "ms": "The thalamus, deep in the middle of the brain, passes the message on to the outer layer of the brain.",
        "hs": "Almost all sensations, except smell, go through the thalamus on their way to the cortex. In sleep the thalamus partly closes the gate, which is one reason you don’t notice every touch at night.",
        "college": "VPL relay neurons project to primary somatosensory cortex. In NREM sleep they shift into burst firing and transmission to the cortex is reduced, the same thalamocortical machinery that makes sleep spindles.",
        "phd": "Relay neurons switch between tonic and burst modes through T-type Ca²⁺ channels, controlled by the thalamic reticular nucleus and brainstem modulators. Lesions here can cause central pain (Dejerine–Roussy syndrome)."
      },
      "s1": {
        "name": "Sensory cortex: touch felt",
        "ms": "The signal arrives in the sensory cortex, just behind the motor strip. Now you feel the touch on your foot.",
        "hs": "The sensory cortex holds a map of the body, the ‘homunculus’. The foot area is near the top, where the two halves of the brain meet. Body parts with lots of touch sensors, like lips and fingertips, get the biggest areas.",
        "college": "The first cortical response to stimulating the tibial nerve at the ankle arrives after about 40 ms (the P40 evoked potential). The foot is represented on the medial surface, in the paracentral lobule.",
        "phd": "Arrival in S1 is not the same as awareness. Conscious report seems to need recurrent activity that builds over a few hundred milliseconds, so in clinical tests the brain responds to stimuli the person does not notice."
      },
      "gutAfferent": {
        "name": "Stretch signal up the vagus",
        "ms": "Food stretches the stomach. Sensors in its wall notice and send a slow message up the vagus nerve to the brain.",
        "hs": "Most vagus nerve fibres actually carry information up to the brain. These ones report stretch. They have no myelin, so they travel at only about 1 m/s, slower than a brisk walk.",
        "college": "Vagal mechanoreceptors in the stomach wall (intraganglionic laminar endings) signal tension. Most gut vagal afferents are unmyelinated C fibres conducting at about 0.5–2 m/s, so it takes about half a second for a signal to reach the brainstem.",
        "phd": "Single-cell work has mapped distinct vagal sensory types. GLP1R-expressing afferents detect stomach stretch and GPR65-expressing afferents detect nutrients in the intestine (Williams et al., 2016), and activating the stretch afferents alone is enough to stop feeding (Bai et al., 2019)."
      },
      "nodose": {
        "name": "Nodose ganglion in the neck",
        "ms": "In the neck the signal passes the cell bodies of these nerve cells, in a small knot, and keeps going into the brainstem.",
        "hs": "The vagal sensory neurons have their cell bodies in the nodose ganglion, just below the skull. Like the dorsal root ganglia, the signal passes by without a synapse.",
        "college": "Nodose neurons are pseudounipolar, like DRG neurons. Their central branches enter the medulla and run in the solitary tract.",
        "phd": "Nodose neurons express receptors for CCK, GLP-1, serotonin and leptin. Hormones from the gut can therefore change their sensitivity, which links nerve and hormone satiety signals."
      },
      "nts": {
        "name": "Brainstem: ‘that’s enough’",
        "ms": "The message reaches the brainstem. Together with other signals, it tells you that you are getting full.",
        "hs": "The signal arrives in the nucleus of the solitary tract (NTS) in the brainstem, which collects reports from the heart, lungs and gut. From there it travels to the hypothalamus, which controls hunger.",
        "college": "Vagal afferents release glutamate onto NTS neurons. The NTS relays to the parabrachial nucleus, the hypothalamus and the dorsal motor nucleus of the vagus, closing vago-vagal reflexes such as receptive relaxation of the stomach.",
        "phd": "Calcitonin gene-related peptide (CGRP) neurons in the parabrachial nucleus and GLP-1-producing neurons in the NTS help end a meal. GLP-1 drugs act partly in this hindbrain circuit, which is linked to both appetite loss and nausea."
      },
      "vagalEfferent": {
        "name": "Down the vagus nerve",
        "ms": "A signal leaves the brainstem and travels down the vagus nerve to the heart. Its message is ‘slow down’.",
        "hs": "Vagal nerve fibres to the heart start in the brainstem. They are thin and only lightly insulated with myelin, so they travel at about 10 m/s, far slower than motor nerves.",
        "college": "Cardiac vagal preganglionic neurons sit mainly in the nucleus ambiguus. Their thinly myelinated B fibres conduct at about 3–15 m/s. They fire in bursts locked to breathing and blood pressure, mostly in expiration.",
        "phd": "Cardiac vagal motor neurons are inhibited during inspiration through inputs from the inspiratory network, and are driven by the baroreflex via the NTS. This gating is the main mechanism of respiratory sinus arrhythmia."
      },
      "cardiacGanglion": {
        "name": "Synapse in a heart ganglion",
        "ms": "On the surface of the heart the message jumps to a second, short nerve cell.",
        "hs": "Like all autonomic pathways, this one has two nerve cells in a row. The first hands over to the second in a small ganglion on the back of the heart, using acetylcholine.",
        "college": "Preganglionic fibres release acetylcholine onto nicotinic receptors on neurons in the ganglionated plexuses, in fat pads on the back of the atria.",
        "phd": "The intrinsic cardiac nervous system is a real processing network, sometimes called the ‘little brain on the heart’. Ganglionated plexus ablation is studied as an add-on treatment for atrial fibrillation."
      },
      "vagalPost": {
        "name": "To the pacemaker",
        "ms": "The short second nerve cell carries the message the last few millimetres to the heart’s pacemaker.",
        "hs": "The second nerve cell is very short. It has no myelin, so it is slow, but it only has a few millimetres to go.",
        "college": "Postganglionic vagal fibres are short, unmyelinated C fibres running from the ganglia to the SA and AV nodes.",
        "phd": "Because the ganglia sit right on the heart, postganglionic vagal fibres are short. Sympathetic postganglionic fibres instead run from the stellate ganglia, so the two branches have very different conduction times."
      },
      "saVagal": {
        "name": "SA node: brake on",
        "ms": "The nerve releases acetylcholine onto the pacemaker cells, and they slow down. The next heartbeat comes a bit late.",
        "hs": "Acetylcholine makes the pacemaker cells of the SA node take longer to reach their firing point. The effect starts within a fraction of a second and fades just as fast, so the vagus can change heart rate from one beat to the next.",
        "college": "Acetylcholine acts on M2 receptors. Their Gβγ subunits open GIRK channels (I_KACh), which hyperpolarise the cell, and less cAMP reduces the funny current (I_f). Both slow diastolic depolarisation.",
        "phd": "The direct Gβγ–GIRK link and fast acetylcholinesterase breakdown give a latency of about 200–400 ms and a fast recovery. That is why vagal control dominates the high-frequency (respiratory) band of heart rate variability."
      },
      "sympCentral": {
        "name": "Brainstem → spinal cord",
        "ms": "A ‘get ready!’ signal starts in the brainstem and runs down the spinal cord.",
        "hs": "Sympathetic commands start in the brainstem and hypothalamus and travel down the spinal cord to special neurons in the chest and upper belly part of the cord.",
        "college": "Bulbospinal neurons in the rostral ventrolateral medulla (RVLM) and the paraventricular nucleus project to sympathetic preganglionic neurons in the intermediolateral cell column, from T1 to L2.",
        "phd": "Glutamatergic presympathetic neurons in the RVLM, many of them C1 cells, set much of the resting sympathetic tone and blood pressure. Their activity follows respiratory and cardiac rhythms, so sympathetic outflow is bursty, not steady."
      },
      "lateralHorn": {
        "name": "Synapse in the spinal cord",
        "ms": "In the spinal cord the signal is handed to the first nerve cell of the sympathetic pathway.",
        "hs": "In the lateral horn of the spinal cord, the descending fibre excites a sympathetic preganglionic neuron.",
        "college": "Sympathetic preganglionic neurons sit in the intermediolateral cell column. They receive descending inputs from the brainstem and hypothalamus as well as segmental inputs from spinal interneurons.",
        "phd": "After spinal cord injury above T6, preganglionic neurons below the lesion lose brainstem control. A full bladder can then trigger dangerous unopposed sympathetic surges (autonomic dysreflexia)."
      },
      "preganglionic": {
        "name": "Out to the sympathetic chain",
        "ms": "The signal leaves the spinal cord and travels a short way to a chain of nerve knots beside the spine.",
        "hs": "Sympathetic preganglionic fibres leave the cord and reach the sympathetic chain, a row of ganglia on either side of the backbone.",
        "college": "Myelinated B fibres leave in the ventral root and enter the chain through the white rami communicantes. Fibres for the heart synapse in the upper thoracic and stellate ganglia.",
        "phd": "One preganglionic neuron diverges onto many postganglionic neurons, which spreads and amplifies the signal. Sympathetic outflow is still organ-specific: skin, muscle and kidney nerves can fire very differently."
      },
      "chainGanglion": {
        "name": "Synapse in the chain ganglion",
        "ms": "In the nerve knot the message jumps to a second nerve cell that will go all the way to the heart.",
        "hs": "In the chain ganglion, acetylcholine passes the signal to a postganglionic neuron, which carries it on to the organ.",
        "college": "Ganglionic transmission uses acetylcholine on nicotinic (α3β4) receptors. The cardiac nerves come from the stellate and upper thoracic ganglia.",
        "phd": "Stellate ganglion block or left cardiac sympathetic denervation reduces arrhythmias in long-QT syndrome and electrical storm, which shows how much sympathetic drive matters to arrhythmia."
      },
      "sympPost": {
        "name": "Slow fibre to the heart",
        "ms": "This last nerve has no insulation, so it is slow. The message crawls the last 10 cm to the heart at about walking speed.",
        "hs": "Postganglionic sympathetic fibres have no myelin and travel at only about 1 m/s. That is about 100 times slower than a motor nerve.",
        "college": "Unmyelinated C fibres conduct at about 0.5–2 m/s. The cardiac nerves branch over the atria and ventricles and end in varicosities, which release noradrenaline along their length.",
        "phd": "Noradrenaline is released from varicosities without classic synapses (volume transmission), together with neuropeptide Y, which can blunt vagal acetylcholine release for some time after strong sympathetic activity."
      },
      "saSymp": {
        "name": "SA node: accelerator on",
        "ms": "Noradrenaline from the nerve tells the pacemaker to fire faster. It takes a few seconds to work fully.",
        "hs": "Noradrenaline acts on β₁ receptors on the pacemaker cells and the heart muscle. The heart beats faster and squeezes harder, but the effect builds over several seconds, much more slowly than the vagal brake.",
        "college": "β₁ receptors act through Gs, adenylyl cyclase and cAMP. That increases I_f and L-type Ca²⁺ current, so diastolic depolarisation is steeper. The response needs second messengers, so it builds over several seconds and peaks after about 5–10 s.",
        "phd": "Slow onset and offset limit sympathetic control to the low-frequency band of heart rate variability, which is why LF/HF ratios are a poor index of sympathetic tone. The quick changes from beat to beat are almost all vagal."
      },
      "splanchnic": {
        "name": "Splanchnic nerve to the adrenal",
        "ms": "This fibre runs straight past the nerve chain and on to the adrenal gland on top of the kidney.",
        "hs": "Unusually, fibres to the adrenal gland do not stop in the sympathetic chain. They run all the way to the gland in the splanchnic nerves.",
        "college": "Preganglionic fibres from the lower thoracic cord (about T5–L1) pass through the chain without synapsing, travel in the splanchnic nerves and end directly on the adrenal medulla.",
        "phd": "Adrenal sympathetic outflow can be controlled separately from other outflows. Hypoglycaemia, for example, drives adrenaline release far more strongly than it drives noradrenaline release from nerves."
      },
      "chromaffin": {
        "name": "Adrenal medulla: nerve → hormone",
        "ms": "The nerve tells special cells in the adrenal gland to squirt adrenaline into the blood. Now the message travels as a hormone.",
        "hs": "The chromaffin cells of the adrenal medulla are really nerve cells that never grew fibres. When stimulated, they release adrenaline into the blood, so the whole body gets the message within a minute.",
        "college": "Chromaffin cells are modified postganglionic neurons. Acetylcholine on nicotinic receptors triggers Ca²⁺-dependent exocytosis, and about 80% of what they release is adrenaline. Blood from the adrenal cortex brings cortisol, which induces PNMT, the enzyme that turns noradrenaline into adrenaline.",
        "phd": "Strong splanchnic firing also releases PACAP, which sustains catecholamine secretion during prolonged stress, when acetylcholine signalling fades. Phaeochromocytomas are tumours of these cells that cause bursts of hypertension."
      },
      "gutEfferent": {
        "name": "Down the vagus to the stomach",
        "ms": "A ‘rest and digest’ signal leaves the brainstem and travels down the vagus nerve to the stomach.",
        "hs": "Vagal motor fibres to the gut start in the dorsal motor nucleus of the vagus. They carry the brain’s instructions, but the gut’s own nerve network decides the details.",
        "college": "Preganglionic neurons of the dorsal motor nucleus send thin B and C fibres down the vagus. They end on neurons of the myenteric plexus, not on muscle.",
        "phd": "The DMV has excitatory (cholinergic) and inhibitory (nitrergic, VIP) pathways to the stomach, which control both its tone and its emptying. Cutting the vagus (vagotomy) delays the emptying of solids, while liquids can empty faster because the stomach no longer relaxes to hold them."
      },
      "entericGanglion": {
        "name": "Synapse in the gut’s own nervous system",
        "ms": "In the stomach wall the vagus hands its message to the gut’s ‘second brain’.",
        "hs": "The enteric nervous system is a web of neurons in the gut wall. The vagus excites some of its neurons with acetylcholine, and they take it from there.",
        "college": "Vagal fibres excite myenteric neurons through nicotinic receptors. Each vagal fibre contacts many enteric neurons, so a few thousand fibres can influence millions.",
        "phd": "The vagus contains far fewer efferent fibres than there are enteric neurons, so it acts more like a modulator of enteric circuits than a direct controller."
      },
      "myenteric": {
        "name": "Through the myenteric plexus",
        "ms": "Gut nerve cells pass the message along the stomach wall, slowly and steadily.",
        "hs": "The myenteric plexus lies between the muscle layers of the gut. Its neurons pass signals along the wall to coordinate the squeezing.",
        "college": "Excitatory motor neurons of the myenteric plexus release acetylcholine and substance P onto smooth muscle. Inhibitory motor neurons release NO and VIP, which relax it.",
        "phd": "Enteric motor neurons act together with interstitial cells of Cajal, which set the stomach’s slow-wave rhythm (about 3 per minute). The nerves change how strongly each slow wave makes the muscle contract."
      },
      "smoothMuscle": {
        "name": "Stomach muscle squeezes",
        "ms": "The muscle in the stomach wall squeezes, mixing and pushing the food along.",
        "hs": "Gut smooth muscle contracts slowly and for a long time. The squeezes come in waves about three times a minute, and the nerve signal makes each wave stronger.",
        "college": "Acetylcholine on M3 receptors raises intracellular Ca²⁺, activates myosin light-chain kinase and makes the slow-wave plateau potentials stronger, so each wave of contraction is more powerful.",
        "phd": "In smooth muscle, force also depends on Ca²⁺ sensitisation through RhoA/ROCK. Gastroparesis, as in diabetes, often involves loss of interstitial cells of Cajal and damage to nitrergic neurons."
      }
    }
  },
  "cascade": {
    "journeys": {
      "adrenaline": { "name": "Adrenaline: adrenal gland → heart", "group": "Seconds",
        "blurb": "A sympathetic nerve tells the adrenal gland to pour out adrenaline. In about 20 seconds it has been through the heart and lungs and is speeding up the heart.",
        "effect": "The heart speeds up and beats harder" },
      "insulin": { "name": "Insulin after breakfast", "group": "Minutes",
        "blurb": "Food in the gut sets off GLP-1, which helps the pancreas release insulin. Insulin goes to the liver first, then to the muscles, where it opens the doors for glucose. The whole cascade takes about 45 minutes.",
        "effect": "Muscles soak up glucose and blood sugar starts to fall" },
      "glucagon": { "name": "Glucagon in the run", "group": "Minutes",
        "blurb": "As the run starts, insulin falls and glucagon rises. Glucagon tells the liver to break down glycogen, and the glucose rides the blood to the working legs.",
        "effect": "Glucose from the liver fuels the running legs" },
      "stress": { "name": "Stress axis: CRH → ACTH → cortisol", "group": "Hours",
        "blurb": "On waking, the hypothalamus starts a relay: CRH → ACTH → cortisol. Cortisol switches on genes in the liver for hours, then tells the brain to turn the relay down.",
        "effect": "Cortisol turns down its own relay: negative feedback" },
      "melatonin": { "name": "Melatonin at nightfall", "group": "Hours",
        "blurb": "As the light fades, the body clock lets a nerve pathway (down the spinal cord and back up through the neck) switch on the pineal gland. Melatonin builds over a couple of hours and tells the brain it is night.",
        "effect": "The brain gets the message: it’s night, time to sleep" },
      "thyroid": { "name": "Thyroid hormone", "group": "Days & weeks",
        "blurb": "TRH → TSH → thyroxine. Thyroxine lasts about a week in the blood. Cells turn it into active T3, which works slowly through genes, so its effects build over days.",
        "effect": "Metabolism has edged up, and thyroid hormone turns down TSH" },
      "epo": { "name": "EPO: kidney → bone marrow", "group": "Days & weeks",
        "blurb": "Say you gave blood or went up a mountain. The kidney senses less oxygen and sends EPO to the bone marrow. About a week later, new red blood cells arrive.",
        "effect": "New red cells carry more oxygen, and the kidney eases off EPO" }
    },
    "stops": {
      "splanchnic": {
        "name": "Sympathetic nerve to the adrenal",
        "ms": "Something exciting is happening: the run is starting! The brain sends a fast nerve signal down the spinal cord to the adrenal gland, which sits on top of the kidney.",
        "hs": "The sympathetic nervous system reaches the adrenal gland through the splanchnic nerves. Unlike other sympathetic nerves, this one runs straight to the gland with no relay on the way, so the signal arrives in a few hundredths of a second.",
        "college": "Preganglionic sympathetic fibres from the lateral horn (about T5–T11) run in the splanchnic nerves, mainly the greater splanchnic, directly to the adrenal medulla. The medulla is in effect a sympathetic ganglion whose postganglionic cells have no axons and release their transmitter into the blood.",
        "phd": "Adrenaline output scales roughly with splanchnic firing rate. Besides acetylcholine, the terminals release PACAP, which sustains catecholamine secretion and synthesis during prolonged stress (Stroth and Eiden)."
      },
      "chromaffin": {
        "name": "Adrenal medulla releases adrenaline",
        "ms": "Special cells in the middle of the adrenal gland are packed with tiny bags of adrenaline. The nerve signal makes them empty the bags into the blood.",
        "hs": "Acetylcholine from the nerve makes the chromaffin cells release adrenaline (about 80%) and noradrenaline (about 20%) straight into the blood. It takes about a second.",
        "college": "Acetylcholine acts on nicotinic receptors and depolarises the chromaffin cell. Voltage-gated Ca²⁺ entry triggers exocytosis of dense-core granules, which hold catecholamines at very high concentration together with ATP and chromogranins.",
        "phd": "Chromaffin cells are a classic model of exocytosis: amperometry resolves single-granule release, and fusion pores that flicker before full fusion. Cortisol from the surrounding cortex induces PNMT, the enzyme that turns noradrenaline into adrenaline."
      },
      "adrenalineRide": {
        "name": "Through the heart and lungs",
        "ms": "The adrenaline rides the blood up the big vein to the heart, round the lungs and back into the heart. Then it is pumped out to the whole body, including the heart’s own muscle.",
        "hs": "From the adrenal vein it reaches the vena cava and the right heart in a few seconds, crosses the lungs and returns to the left heart. Some of the first blood pumped out goes into the coronary arteries, which feed the heart muscle itself. The trip takes about 15 seconds at rest, less in exercise.",
        "college": "Circulation time from a vein to the systemic arteries is roughly 10–20 s and shortens as cardiac output rises. Plasma adrenaline has a half-life of only about 2 minutes, because tissues take it up quickly and COMT and MAO break it down, so blood levels follow release closely.",
        "phd": "The lungs clear little adrenaline, unlike noradrenaline and serotonin, which the pulmonary endothelium takes up. Plasma adrenaline rises from about 0.2 nmol/L at rest to several nmol/L in intense exercise; the coronary circulation gets about 4–5% of the cardiac output."
      },
      "beta1": {
        "name": "β1 receptors speed up the heart",
        "ms": "Adrenaline reaches the heart’s pacemaker. It works like pressing the accelerator: the heart beats faster and harder.",
        "hs": "Adrenaline fits into β1 receptors on heart cells. This sets off a chain of messages inside the cell that makes the pacemaker fire sooner and each beat stronger. The effect starts within seconds.",
        "college": "β1 receptors couple to Gs, which raises cAMP and activates protein kinase A. In the SA node, cAMP speeds the funny current (HCN channels) and PKA boosts Ca²⁺ cycling, so diastolic depolarisation is steeper. In ventricular cells PKA phosphorylates L-type channels, phospholamban and troponin I, so beats are stronger and relax faster.",
        "phd": "Phosphodiesterases and A-kinase anchoring proteins keep cAMP in separate compartments, so β1 and β2 receptors have different effects even though they share a second messenger. In heart failure, constant β-stimulation desensitises the receptors through GRKs and β-arrestin, which is part of why β-blockers help."
      },
      "lcell": {
        "name": "L-cells sense the meal",
        "ms": "Breakfast reaches the small intestine. Special cells in the gut lining taste the sugar and fat and send out a hormone called GLP-1.",
        "hs": "L-cells in the lining of the intestine release GLP-1 when they sense nutrients. GLP-1 starts rising about 10–15 minutes after you start eating, before much food reaches the lower gut where most L-cells live, partly thanks to nerve and hormone signals from higher up.",
        "college": "L-cells sense glucose through SGLT1 (sodium-coupled uptake depolarises the cell), fatty acids through FFAR1 and GPR120, and bile acids through TGR5. GLP-1 is cut from proglucagon by prohormone convertase 1/3. With GIP from K-cells it explains the incretin effect: glucose by mouth triggers about twice as much insulin as the same glucose given into a vein.",
        "phd": "L-cells are not one type: many also make PYY, neurotensin or GIP, and their hormone mix changes along the gut. Some have basal processes (neuropods) that contact vagal sensory fibres, linking gut sensing to the brain within milliseconds (Bohórquez and colleagues)."
      },
      "glp1Ride": {
        "name": "GLP-1 rides to the pancreas",
        "ms": "GLP-1 is carried by the blood through the liver, the heart and the lungs, then to the pancreas. Most of it gets chopped up on the way!",
        "hs": "GLP-1 is very short-lived. An enzyme called DPP-4 on the blood vessel walls starts chopping it up within a minute or two. Only a small share reaches the pancreas intact, but that is enough to give the insulin cells a strong push.",
        "college": "DPP-4 on capillary endothelium cleaves active GLP-1 to an inactive form, and the liver removes more. Only about 10–15% of secreted GLP-1 reaches the systemic circulation intact, and its plasma half-life is under 2 minutes. That is why some of its effects probably act locally, on vagal nerves in the gut wall.",
        "phd": "DPP-4 inhibitors (gliptins) and DPP-4-resistant GLP-1 receptor agonists such as semaglutide exploit this weakness. The agonists reach plasma levels far above natural GLP-1 and act on receptors in the hindbrain and hypothalamus, which explains their strong effects on appetite and weight."
      },
      "betaCell": {
        "name": "β-cells release insulin",
        "ms": "In the pancreas, tiny groups of cells notice the sugar in the blood and the GLP-1 message. They let out insulin.",
        "hs": "β-cells in the islets sense rising blood glucose. GLP-1 makes them more sensitive, so they release more insulin for the same sugar. A quick first burst comes within a few minutes, followed by a slower, longer second phase.",
        "college": "Glucose enters β-cells through GLUT transporters and is phosphorylated by glucokinase, the glucose sensor. Rising ATP/ADP closes K-ATP channels, the cell depolarises, Ca²⁺ enters and insulin granules fuse with the membrane. GLP-1 acts through Gs and cAMP (PKA and Epac2) to amplify this, but only when glucose is high.",
        "phd": "Because GLP-1 only amplifies glucose-triggered secretion, GLP-1 drugs rarely cause hypoglycaemia, unlike sulfonylureas, which close K-ATP channels directly. First-phase secretion comes from a readily releasable pool of docked granules and is the first to be lost in type 2 diabetes."
      },
      "liverFirstPass": {
        "name": "Into the liver first",
        "ms": "Insulin goes to the liver before anywhere else. The liver keeps about half of it.",
        "hs": "Blood from the pancreas drains into the portal vein, so insulin reaches the liver first. The liver takes up about half the insulin. It tells liver cells to stop making glucose and to store sugar as glycogen.",
        "college": "Portal insulin is 2–3 times higher than in the rest of the circulation. In the liver, insulin inhibits glycogenolysis and gluconeogenesis and activates glycogen synthase. The liver removes about 50–80% of insulin in a single pass, which sets how much reaches muscle and fat.",
        "phd": "Hepatic insulin clearance through CEACAM1-mediated receptor endocytosis falls in obesity, which contributes to high insulin levels. Injected insulin enters the systemic, not the portal, circulation, so treated patients have the portal–systemic gradient the wrong way round."
      },
      "insulinRide": {
        "name": "Out to the muscles",
        "ms": "The insulin that gets through the liver travels to the heart, round the lungs and out to the big muscles in the legs.",
        "hs": "From the liver, insulin rides the blood through the heart and lungs and is pumped out to the whole body. Muscles take up most of the sugar after a meal, so they are insulin’s most important target.",
        "college": "Insulin’s plasma half-life is only 4–6 minutes, so its level follows secretion closely. After a mixed meal, skeletal muscle takes up about a third of the glucose, the liver about a third and other tissues the rest. Insulin also widens muscle arterioles through endothelial NO, so more capillaries open.",
        "phd": "Insulin-induced capillary recruitment (Barrett and colleagues) enlarges the endothelial surface available for insulin delivery. It is blunted in insulin resistance, so delivery itself becomes a bottleneck."
      },
      "capillaryWall": {
        "name": "Crossing the capillary wall",
        "ms": "Insulin has to get out of the blood vessel and into the muscle. This is slow, like squeezing through a crowded door.",
        "hs": "Insulin is a big molecule. It has to cross the capillary wall to reach the muscle cells, and this is the slowest step of the whole trip. Insulin’s effect on muscle lags behind its blood level by 10–20 minutes.",
        "college": "Insulin crosses muscle capillary endothelium mainly by transcytosis. Insulin in the fluid around muscle cells is about half the plasma level and lags it by 10–20 min. That delay, not signalling inside the cell, limits how fast glucose uptake rises.",
        "phd": "Whether transport across the endothelium is saturable and receptor-mediated is still debated; mice lacking endothelial insulin receptors show delayed insulin action in muscle. Impaired transport is part of whole-body insulin resistance in obesity."
      },
      "glut4": {
        "name": "GLUT4 opens the doors for glucose",
        "ms": "Insulin knocks on the muscle cell. The cell moves sugar doors called GLUT4 to its surface, and sugar flows in.",
        "hs": "Insulin binds receptors on the muscle cell. A chain of messages inside the cell moves GLUT4 glucose transporters from inside the cell to its surface, so glucose can flow in. Blood sugar then starts to fall.",
        "college": "The insulin receptor is a tyrosine kinase. It phosphorylates IRS-1, which activates PI3K and Akt. Akt inhibits the Rab GAP TBC1D4 (AS160), which frees GLUT4 storage vesicles to fuse with the membrane. Glucose uptake rises up to tenfold, and much of the glucose is stored as muscle glycogen.",
        "phd": "Exercise moves GLUT4 by a separate, insulin-independent route (AMPK, Ca²⁺/CaMKII, Rac1). That is why muscle contraction lowers glucose even in insulin-resistant people, and why exercise boosts insulin sensitivity for up to 48 h."
      },
      "alphaCell": {
        "name": "α-cells release glucagon",
        "ms": "The run starts. Cells in the pancreas notice that the muscles will need fuel and send out glucagon.",
        "hs": "α-cells in the islets release glucagon when blood sugar falls or when you exercise. Falling insulin, the sympathetic nerves and the adrenaline of the run all push them to release more.",
        "college": "Glucagon secretion rises when insulin, zinc and GABA from neighbouring β-cells fall (paracrine control), and with sympathetic nerves and adrenaline acting on β2 receptors. In exercise, the glucagon-to-insulin ratio in the portal vein can rise several-fold.",
        "phd": "How α-cells sense glucose directly is still debated; K-ATP channels, SGLT2 and somatostatin from δ-cells have all been proposed. In type 1 diabetes, the glucagon response to hypoglycaemia is lost, a major cause of dangerous lows."
      },
      "glucagonPortal": {
        "name": "Down the portal vein to the liver",
        "ms": "Glucagon goes straight to the liver through a special vein.",
        "hs": "Like insulin, glucagon goes from the pancreas into the portal vein, so the liver gets the strongest dose. Much of it is used up there, so blood tests elsewhere underestimate what the liver sees.",
        "college": "The liver removes about a quarter to a half of portal glucagon in one pass. Glucagon’s plasma half-life is about 5 minutes.",
        "phd": "Because portal levels are what count, peripheral glucagon measurements underestimate what the liver is exposed to. The portal glucagon-to-insulin ratio is the main regulator of glucose output from the liver in exercise."
      },
      "liverGlucagon": {
        "name": "Liver breaks down glycogen",
        "ms": "Glucagon tells the liver to unlock its sugar store. The liver lets glucose out into the blood.",
        "hs": "Glucagon binds receptors on liver cells and sets off a chain of messages that breaks glycogen down into glucose. Glucose release from the liver rises within minutes and can double or triple during a run.",
        "college": "The glucagon receptor couples to Gs, cAMP and PKA. PKA activates phosphorylase kinase, which activates glycogen phosphorylase, and it switches glycogen synthase off. This enzyme cascade amplifies the signal enormously: one hormone molecule can free millions of glucose molecules. Over longer times glucagon also drives gluconeogenesis.",
        "phd": "This amplifying kinase cascade was worked out by Sutherland (Nobel 1971, the discovery of cAMP) and by Krebs and Fischer (Nobel 1992, reversible phosphorylation). In exercise the liver’s glucose output matches muscle uptake so closely that blood glucose barely changes for the first hour."
      },
      "glucoseRide": {
        "name": "Glucose rides to the legs",
        "ms": "Sugar from the liver travels through the heart and lungs and out to the running leg muscles.",
        "hs": "Glucose leaves the liver in the hepatic vein, passes through the heart and lungs and is pumped out to the working legs, which get most of the blood during a run.",
        "college": "During running, leg blood flow can rise more than tenfold, so most of the glucose the liver releases goes to working muscle. Muscle glucose uptake can rise 20-fold even as insulin falls, because contraction moves GLUT4 to the surface.",
        "phd": "In moderate exercise, blood glucose is held almost constant by feedforward nerve signals (central command) and by feedback through glucagon and adrenaline. Only in long, hard exercise does the liver’s output fall behind, so that hypoglycaemia develops."
      },
      "muscleFuel": {
        "name": "Muscles burn the glucose",
        "ms": "The leg muscles take in the glucose and burn it to keep running.",
        "hs": "Working muscles use both their own glycogen and glucose from the blood. Together with fat, this fuels the run.",
        "college": "In moderate exercise, blood glucose supplies about 10–40% of the carbohydrate muscle burns, more as muscle glycogen runs low. Contraction moves GLUT4 to the membrane without needing insulin.",
        "phd": "Fuel selection follows the crossover concept: the share of carbohydrate rises with intensity. Liver glycogen depletion limits endurance in events longer than about 90 minutes, which is why athletes take in carbohydrate during them."
      },
      "crh": {
        "name": "Hypothalamus releases CRH",
        "ms": "You wake up! A small part of the brain called the hypothalamus starts a relay race of hormones. It sends the first message, CRH.",
        "hs": "Nerve cells in the hypothalamus release CRH (corticotropin-releasing hormone). Waking up, stress and the body clock all switch them on. This is the start of the stress axis.",
        "college": "Parvocellular neurons of the paraventricular nucleus (PVN) release CRH, along with vasopressin, at the median eminence. The cortisol awakening response adds a rise of about 50% within 30–45 min of waking on top of the circadian rhythm. It is driven partly by the SCN and partly by the act of waking itself.",
        "phd": "CRH neurons combine inputs from the SCN, from brainstem catecholamine neurons (physical stress) and from limbic regions (psychological stress). Cortisol comes in roughly hourly pulses, which arise from the delays in the feed-forward and feedback loop between the pituitary and the adrenal (Walker, Terry and Lightman)."
      },
      "portalHypophyseal": {
        "name": "A private link to the pituitary",
        "ms": "The message travels a tiny distance through special blood vessels to the pituitary, just below.",
        "hs": "The hypothalamus and the pituitary are linked by tiny blood vessels, the hypophyseal portal system. Releasing hormones go straight to the pituitary without being diluted in all the body’s blood.",
        "college": "Hypothalamic releasing hormones enter fenestrated capillaries at the median eminence and run down the pituitary stalk in portal veins to a second capillary bed in the anterior pituitary. Concentrations there are far higher than in the general circulation.",
        "phd": "Because portal concentrations are so much higher, releasing hormones are barely measurable in ordinary blood samples. Cutting the pituitary stalk raises prolactin, because hypothalamic dopamine no longer reaches it, but lowers the other anterior pituitary hormones."
      },
      "corticotroph": {
        "name": "Pituitary releases ACTH",
        "ms": "The pituitary gets the message and sends out the next one, ACTH, into the blood.",
        "hs": "Cells in the pituitary called corticotrophs answer CRH by releasing ACTH. ACTH in the blood rises within a few minutes.",
        "college": "CRH binds CRHR1 (Gs, cAMP, PKA), which releases stored ACTH and switches on the gene for its precursor, POMC. Vasopressin, acting on V1b receptors, strongly amplifies the response. ACTH has a plasma half-life of about 10 minutes.",
        "phd": "In corticotrophs, prohormone convertase 1/3 cuts POMC into ACTH, but other cells cut it further into α-MSH and β-endorphin. Pituitary tumours that make ACTH cause Cushing’s disease."
      },
      "acthRide": {
        "name": "ACTH rides to the adrenal glands",
        "ms": "ACTH travels down the veins to the heart, round the lungs and out to the adrenal glands on top of the kidneys.",
        "hs": "ACTH leaves the pituitary in the veins of the head, reaches the heart, crosses the lungs and is pumped down the aorta to the adrenal glands. The trip takes about 20 seconds.",
        "college": "For their size, the adrenal glands have one of the richest blood supplies in the body, with three arteries on each side. ACTH binds the melanocortin-2 receptor (MC2R), which needs the helper protein MRAP to reach the cell surface.",
        "phd": "Mutations in MC2R or MRAP cause familial glucocorticoid deficiency: no cortisol despite very high ACTH. Adrenal blood flows from the cortex inwards to the medulla, so the medulla bathes in cortisol-rich blood."
      },
      "zonaFasciculata": {
        "name": "Adrenal cortex makes cortisol",
        "ms": "The outer part of the adrenal gland gets the ACTH message and starts making cortisol. This takes a while, because cortisol is made fresh, not stored.",
        "hs": "Cortisol is a steroid, made from cholesterol. The adrenal cortex can’t store it, so it makes it when ACTH says so. Cortisol starts rising within 10–15 minutes and peaks 30–45 minutes after waking.",
        "college": "ACTH acts through cAMP and PKA to activate StAR, which moves cholesterol into the mitochondria: the rate-limiting step. A chain of enzymes, mostly cytochrome P450s, then turns cholesterol into cortisol in about five steps, and cortisol diffuses out as it is made. Over days, ACTH also makes the cortex grow.",
        "phd": "Fast StAR-mediated cholesterol transport explains how output can rise within minutes. In congenital adrenal hyperplasia, most often 21-hydroxylase deficiency, the pathway is blocked. Low cortisol removes feedback, so ACTH and adrenal androgens surge."
      },
      "cortisolRide": {
        "name": "Cortisol rides to the liver",
        "ms": "Cortisol travels through the heart and lungs to the whole body, including the liver.",
        "hs": "Most cortisol in the blood rides on a carrier protein, like a taxi, so it lasts longer. Only the free part can get into cells. Cortisol lasts about an hour in the blood.",
        "college": "About 90% of cortisol is bound, mainly to cortisol-binding globulin (CBG) and some to albumin; only free cortisol is active. The plasma half-life is 60–90 minutes. As a steroid, cortisol passes through cell membranes and needs no receptor on the surface.",
        "phd": "Inside cells, 11β-HSD2 in the kidney turns cortisol into inactive cortisone, so it doesn’t flood the mineralocorticoid receptor; 11β-HSD1 in the liver and fat regenerates cortisol locally. Liquorice blocks 11β-HSD2 and can cause high blood pressure."
      },
      "grGenes": {
        "name": "Cortisol switches on liver genes",
        "ms": "Inside liver cells, cortisol goes all the way into the control centre, the nucleus, and turns on genes for making sugar. This takes hours.",
        "hs": "Cortisol binds a receptor inside the cell. Together they move into the nucleus and switch genes on or off. That is why cortisol’s effects take hours to build: the cell has to make new proteins. In the liver it boosts making glucose from other fuels.",
        "college": "Cortisol binds the glucocorticoid receptor (GR), which sheds its chaperone proteins, pairs up and enters the nucleus. There it binds glucocorticoid response elements and induces enzymes such as PEPCK and glucose-6-phosphatase, raising gluconeogenesis over 1–3 h. Cortisol is also ‘permissive’: it lets glucagon and adrenaline work fully.",
        "phd": "GR also represses genes by tethering to NF-κB and AP-1, the basis of glucocorticoid anti-inflammatory action. Some fast, non-genomic effects happen within minutes through membrane receptors. Clock proteins (CRY) dampen GR activity, which links cortisol and the circadian clock."
      },
      "toBrain": {
        "name": "Round the body and back to the brain",
        "ms": "The hormone rides the blood through the heart and lungs again, and some of it reaches the brain.",
        "hs": "Hormones go round and round the body. From the veins they return to the heart, cross the lungs and are pumped out again, and some reach the brain through the arteries in the neck. Hormones that dissolve in fat can slip into the brain easily.",
        "college": "One full circulation takes about a minute at rest. Lipid-soluble hormones such as steroids and melatonin, and thyroid hormones (with the help of transporters), cross the blood–brain barrier. Peptide hormones mostly act where the barrier is leaky, at the circumventricular organs, or on the pituitary, which lies outside it.",
        "phd": "P-glycoprotein in the blood–brain barrier pumps out cortisol and synthetic dexamethasone, one reason the brain sees less glucocorticoid than the plasma level suggests. Thyroid hormone needs transporters such as MCT8 to get in; MCT8 mutations cause severe neurological disease (Allan–Herndon–Dudley syndrome)."
      },
      "feedbackCort": {
        "name": "Negative feedback turns the relay down",
        "ms": "Cortisol tells the brain and the pituitary: ‘That’s enough!’ They make less CRH and ACTH, so the cortisol level doesn’t keep climbing.",
        "hs": "This is negative feedback, like a thermostat. Cortisol acts on the hypothalamus and the pituitary to slow down CRH and ACTH. That keeps cortisol in a healthy range and lets it fall again through the day.",
        "college": "Fast feedback, within minutes, responds to how quickly cortisol is rising. Delayed feedback over hours works through GR repressing the POMC and CRH genes. Steroid drugs suppress the whole axis, so stopping them suddenly after weeks of use can cause adrenal insufficiency.",
        "phd": "The dexamethasone suppression test relies on this loop. Feedback is weaker in chronic stress and depression, and it depends on the balance of MR and GR in the hippocampus (de Kloet). The delay in the loop is what turns steady drive into hourly cortisol pulses."
      },
      "ipRGC": {
        "name": "Fading light at the retina",
        "ms": "The sun is setting. Special light-sensing cells in your eyes notice it getting darker and send a message to the body clock.",
        "hs": "A few cells in the retina, called ipRGCs, measure overall brightness instead of making pictures. They send their signal along a nerve straight to the body clock in the hypothalamus.",
        "college": "Intrinsically photosensitive retinal ganglion cells contain melanopsin, which is most sensitive to blue light near 480 nm. Their axons form the retinohypothalamic tract to the SCN, where they release glutamate and PACAP. Rods and cones feed into them as well.",
        "phd": "Melanopsin responses are slow and sustained and add up light over minutes, which suits a clock signal. Some blind people without working rods and cones still have their melatonin suppressed by light, because their ipRGCs survive (Czeisler et al., 1995)."
      },
      "scnGate": {
        "name": "The body clock opens the gate",
        "ms": "The body clock in your brain knows it’s evening. As darkness falls, it stops holding back the melatonin signal.",
        "hs": "The SCN is the body’s master clock. During the day it blocks the pathway to the pineal gland. In the evening, in the dark, it lets the signal through.",
        "college": "SCN neurons fire most in the biological day and release GABA onto PVN neurons, which holds back the pineal pathway. At night their firing falls. Light at night re-inhibits the pathway at once, which is why light suppresses melatonin.",
        "phd": "The SCN clock runs on a transcription–translation feedback loop of CLOCK/BMAL1 and PER/CRY (Nobel Prize 2017: Hall, Rosbash and Young). Coupling between SCN neurons through VIP makes the network far more robust than any of its single cells."
      },
      "sympRoute": {
        "name": "A detour down the cord and up the neck",
        "ms": "Strangely, the message goes all the way down into the spinal cord and back up the neck to reach the pineal gland.",
        "hs": "The path from the clock to the pineal gland is a detour: from the hypothalamus down the spinal cord to the chest, out to the chain of nerve-cell clusters beside the spine and back up to a ganglion in the neck.",
        "college": "PVN neurons project to preganglionic sympathetic neurons in the intermediolateral column of the upper thoracic cord. Their axons climb the sympathetic chain to the superior cervical ganglion (SCG).",
        "phd": "Because of this route, a high spinal cord injury abolishes the melatonin rhythm, and so does removing the SCGs. The detour probably reflects the pineal gland’s origin, in early vertebrates, as a light-sensing organ on top of the head."
      },
      "scgPost": {
        "name": "Neck ganglion → pineal gland",
        "ms": "From the neck, a thin nerve climbs up to the pineal gland, deep in the middle of the brain.",
        "hs": "Nerve fibres from the ganglion in the neck travel along blood vessels up to the pineal gland and release noradrenaline there.",
        "college": "Unmyelinated postganglionic fibres from the SCG reach the pineal gland along its blood vessels (the nervi conarii) and release noradrenaline at night.",
        "phd": "Noradrenaline release from these terminals happens mostly at night, gated by the SCN. Pinealocytes also get peptide and central inputs, but in mammals the sympathetic input is needed for the rhythm."
      },
      "pinealocyte": {
        "name": "The pineal gland makes melatonin",
        "ms": "The pineal gland starts making melatonin from serotonin. The level rises slowly over a couple of hours.",
        "hs": "Noradrenaline switches on the enzymes that turn serotonin into melatonin. Melatonin isn’t stored: it leaks out as soon as it is made. Levels start rising about two hours before your usual bedtime and peak in the middle of the night.",
        "college": "Noradrenaline acts on β1 receptors (boosted by α1) to raise cAMP and activate PKA, which switches on and stabilises AANAT, the rate-limiting enzyme. Its activity rises tenfold or more at night. Dim-light melatonin onset (DLMO) is used to measure a person’s internal clock time.",
        "phd": "After PKA phosphorylates AANAT, 14-3-3 proteins bind it and protect it from the proteasome. Light at night removes the phosphate and AANAT is destroyed within minutes, which explains how fast melatonin drops. Melatonin also enters the third ventricle, so levels in the CSF are higher than in plasma."
      },
      "mt1mt2": {
        "name": "Melatonin tells the brain it’s night",
        "ms": "Melatonin reaches the brain’s clock and tells your whole body that it’s night. You start to feel sleepy and your body cools a little.",
        "hs": "Melatonin doesn’t knock you out like a sleeping pill. It is a signal of darkness. It acts on the body clock and on blood vessels in the skin, which open up to lose heat. A falling core temperature makes it easier to fall asleep.",
        "college": "Melatonin acts on MT1 and MT2 receptors, which are Gi-coupled. In the SCN, MT1 lowers neuronal firing and MT2 shifts the clock. Blood vessels in the hands and feet widen and dump heat, and the fall in core temperature predicts sleep onset.",
        "phd": "Melatonin taken in the evening moves the clock earlier and in the morning moves it later: the opposite of light’s phase-response curve. Its half-life is only about 30–50 minutes, so its direct sleep effect is modest. It is most useful for shifting the clock, as in jet lag and in blind people whose rhythms drift."
      },
      "trh": {
        "name": "Hypothalamus releases TRH",
        "ms": "The hypothalamus sends out TRH, the first message in the thyroid relay.",
        "hs": "Nerve cells in the hypothalamus release TRH (thyrotropin-releasing hormone). It is a tiny hormone, only three amino acids long. It tells the pituitary to make TSH.",
        "college": "PVN neurons make TRH and release it at the median eminence. Its output is set mainly by thyroid hormone feedback, and also by leptin and by cold. TRH is a tripeptide: pGlu-His-Pro-NH₂.",
        "phd": "Tanycytes lining the third ventricle take up T4, convert it to T3 with type 2 deiodinase and also break down TRH with pyroglutamyl peptidase II. This gives the brain several local brakes on the axis."
      },
      "thyrotroph": {
        "name": "Pituitary releases TSH",
        "ms": "The pituitary answers by releasing TSH, which tells the thyroid gland to get to work.",
        "hs": "Thyrotroph cells in the pituitary release TSH (thyroid-stimulating hormone). Doctors measure TSH to check the thyroid: a high TSH means the thyroid is underactive.",
        "college": "TRH binds Gq-coupled receptors on thyrotrophs, which raises Ca²⁺ and releases TSH, a glycoprotein. TSH comes in pulses and peaks at night. The pituitary is so sensitive that a twofold change in free T4 shifts TSH about a hundredfold, which makes TSH the best single test of thyroid function.",
        "phd": "The log-linear relation between TSH and free T4 is individual: each person has a narrow set-point inside the wide population range. TSH also carries different sugar chains in health and disease, which changes how active it is."
      },
      "tshRide": {
        "name": "TSH rides to the thyroid",
        "ms": "TSH goes down the veins to the heart, round the lungs and back up the neck arteries to the thyroid gland.",
        "hs": "The thyroid sits in the neck, not far from the pituitary, but TSH still has to go all the way round through the heart and lungs to get there. That takes less than half a minute.",
        "college": "The thyroid gets about 5 mL of blood per gram per minute, one of the highest flows in the body. TSH has a plasma half-life of about an hour.",
        "phd": "Thyroid blood flow rises with TSH stimulation. In Graves’ disease, antibodies that mimic TSH make the gland so full of blood vessels that its flow can sometimes be heard as a bruit."
      },
      "follicle": {
        "name": "Thyroid follicles release thyroxine",
        "ms": "In the thyroid, tiny hollow balls of cells store thyroid hormone. TSH tells them to release some into the blood.",
        "hs": "The thyroid is unusual: it stores two to three months’ worth of hormone outside its cells, in a gel called colloid. TSH makes the cells swallow colloid and cut thyroxine (T4) out of a big storage protein. Iodine from food is built into the hormone.",
        "college": "Thyroglobulin in the colloid carries iodinated tyrosines. TSH (through Gs and cAMP) drives endocytosis of colloid, its breakdown in lysosomes and release of T4 with a little T3. It also drives iodide uptake (NIS) and iodination by thyroid peroxidase. The gland makes about 100 µg of T4 a day.",
        "phd": "The sodium–iodide symporter concentrates iodide about 30-fold, which radioactive iodine treatment exploits. The Wolff–Chaikoff effect, a short shutdown of iodination when iodide is in excess, protects against overproduction."
      },
      "t4Ride": {
        "name": "Thyroxine rides the blood for days",
        "ms": "Thyroxine travels slowly around the body for days, carried by special proteins in the blood.",
        "hs": "Almost all the T4 in the blood rides on carrier proteins. It lasts about a week, so the blood holds a big, steady reserve. That’s why thyroid hormone levels barely change from hour to hour, and why thyroid treatment takes weeks to settle.",
        "college": "Over 99.9% of T4 is bound to thyroxine-binding globulin (TBG), transthyretin and albumin; only about 0.03% is free. T4 has a half-life of about 7 days and T3 about 1 day. A change in levothyroxine dose takes about 6 weeks (5–6 half-lives) to reach a new steady state.",
        "phd": "Binding proteins buffer the free hormone and spread it evenly through the tissues. In pregnancy, oestrogen raises TBG and total T4, but free T4 stays normal once the thyroid has adapted."
      },
      "deiodinase": {
        "name": "Cells turn T4 into T3",
        "ms": "Inside the cells, thyroxine has one iodine removed. That turns it into T3, the strong form of the hormone.",
        "hs": "T4 is mostly a storage form. Cells remove one iodine atom with an enzyme called deiodinase, turning it into T3, which is about four times as powerful. Each tissue can decide how much to activate.",
        "college": "Transporters (MCT8, MCT10, OATP1C1) carry T4 into cells. Type 1 and type 2 deiodinases remove an outer-ring iodine to make T3; type 3 removes an inner-ring iodine to make inactive reverse T3. About 80% of the T3 in the blood comes from this conversion outside the thyroid.",
        "phd": "Deiodinases are selenoproteins. Serious illness raises D3 and lowers D1, which causes low T3 (non-thyroidal illness syndrome). Cold, and bile acids acting through TGR5 and cAMP, switch on D2 in brown fat and muscle."
      },
      "trGenes": {
        "name": "T3 changes genes over days",
        "ms": "T3 goes into the nucleus and turns on genes that make the cell burn more fuel. This is slow: it takes days.",
        "hs": "T3 binds receptors in the cell nucleus and switches on genes, for example for the pumps that move sodium and potassium, and for more mitochondria. The cell slowly turns up its energy use, so the metabolic rate rises over days.",
        "college": "T3 binds thyroid hormone receptors (TRα and TRβ) on thyroid response elements, which swaps corepressors for coactivators. Targets include Na⁺/K⁺-ATPase, SERCA, β1 receptors and genes for new mitochondria, raising basal metabolic rate and heat production. A dose of T3 raises metabolic rate after some hours, with the peak 2–3 days later; T4 is slower.",
        "phd": "In resistance to thyroid hormone (TRβ mutations), T4 and T3 are high but TSH is not suppressed. TRα dominates in heart and bone and TRβ in liver and pituitary, which liver-selective TRβ agonists such as resmetirom now use to treat fatty liver disease."
      },
      "feedbackThy": {
        "name": "Thyroid hormone turns down TSH",
        "ms": "The thyroid hormone reaches the brain and the pituitary and says: ‘That’s enough!’ Less TSH is made, and the system stays balanced.",
        "hs": "This is negative feedback again. T4 and T3 slow down TRH and TSH release. If the thyroid fails, the feedback is lost and TSH rises; if the thyroid is overactive, TSH falls almost to zero.",
        "college": "In thyrotrophs, D2 converts T4 into T3, which represses the TSHβ and TRH genes through TRβ2. Because the pituitary senses mostly T3 it makes itself from T4, TSH tracks free T4 closely.",
        "phd": "This feedback acts over days to weeks, not minutes, matching the slow kinetics of T4. After treatment for an overactive thyroid, TSH can stay suppressed for months while the thyrotrophs recover."
      },
      "hypoxiaSense": {
        "name": "The kidney senses less oxygen",
        "ms": "Imagine you gave blood, or went up a high mountain. Your blood carries less oxygen, and the kidneys notice.",
        "hs": "Cells in the kidney act as the body’s oxygen sensor. When the blood brings less oxygen, they start making erythropoietin, or EPO.",
        "college": "Fibroblast-like interstitial cells around the tubules of the renal cortex make EPO. Low O₂ stabilises the transcription factor HIF-2α, which switches on the EPO gene. Blood EPO rises within hours, and in severe anaemia it can go up a hundred- to a thousandfold.",
        "phd": "With enough O₂, prolyl hydroxylases (PHD2) mark HIF-α for destruction by the von Hippel–Lindau protein; Kaelin, Ratcliffe and Semenza shared the 2019 Nobel Prize for this. The kidney makes a good sensor because its O₂ use rises with filtration, and so with blood flow, so its tissue PO₂ reflects the oxygen content of the blood rather than the flow."
      },
      "epoRide": {
        "name": "EPO rides to the bone marrow",
        "ms": "EPO travels in the blood through the heart and lungs and out to the bone marrow inside your big bones.",
        "hs": "EPO leaves the kidney in the renal vein, goes through the heart and lungs and is pumped to the bone marrow, where red blood cells are made. In adults, that is mainly in flat bones such as the hips and in the ends of long bones such as the thigh bone.",
        "college": "EPO is a glycoprotein hormone with a plasma half-life of about 5–8 hours. Its sugar chains protect it from removal; man-made versions with extra sugar chains (darbepoetin) last longer.",
        "phd": "The marrow itself removes part of the EPO by receptor-mediated uptake, so removal rises as the marrow grows: built-in negative feedback. Doping with EPO can be detected because its sugar chains differ from those of natural EPO."
      },
      "marrowEpoR": {
        "name": "EPO rescues young red cells",
        "ms": "In the bone marrow, EPO tells young cells: ‘Keep going and become red blood cells!’",
        "hs": "The marrow is always making red-cell precursors, but many of them die. EPO keeps them alive and makes them divide, so more grow into red blood cells. This takes several days.",
        "college": "EPO binds its receptor on CFU-E cells and early erythroblasts. This activates JAK2 and STAT5, which block apoptosis and drive cell division and haemoglobin synthesis. Getting from CFU-E to reticulocyte takes about 5 days.",
        "phd": "The JAK2 V617F mutation switches EPO signalling on permanently and causes polycythaemia vera. EPO also makes erythroblasts release erythroferrone, which suppresses hepcidin in the liver and frees iron for new haemoglobin."
      },
      "reticulocyte": {
        "name": "New red cells leave the marrow",
        "ms": "After a few days, the new red blood cells push out their nucleus and squeeze out of the bone marrow into the blood.",
        "hs": "Developing red cells fill up with haemoglobin and then throw out their nucleus. These young cells, called reticulocytes, squeeze through the walls of the marrow’s blood vessels into the blood. More reticulocytes in a blood test shows the marrow is responding.",
        "college": "Orthochromatic erythroblasts lose their nucleus and leave the marrow as reticulocytes, which still contain some RNA. Under EPO drive, extra reticulocytes appear in the blood after about 3–4 days, and the count peaks around days 7–10. About 2 million red cells are made every second.",
        "phd": "Under strong EPO drive, larger ‘stress reticulocytes’ are released earlier and stay reticulocytes longer in the blood. A blood donation lowers haemoglobin by about 14 g/L. With iron supplements, 80% of the loss is made back in about a month; without them it takes about 2½ to 5 months (Kiss et al., 2015)."
      },
      "reticToKidney": {
        "name": "More oxygen reaches the kidney",
        "ms": "The new red cells travel round the body, pick up oxygen in the lungs and deliver more of it everywhere, including to the kidneys.",
        "hs": "Reticulocytes mature into ordinary red cells in about a day. With more red cells, the blood carries more oxygen, and the sensors in the kidney notice.",
        "college": "In the blood and spleen, reticulocytes lose their last RNA and remodel their membrane within 1–2 days. Each red cell then lives about 120 days.",
        "phd": "The haemoglobin level the kidney defends shifts with altitude acclimatisation and chronic lung disease. In kidney disease, EPO production fails and anaemia results."
      },
      "feedbackEpo": {
        "name": "The kidney eases off EPO",
        "ms": "The kidneys sense that there is enough oxygen again, so they make less EPO. The loop is closed.",
        "hs": "This is negative feedback: as oxygen delivery recovers, EPO falls back to normal. The number of red blood cells stays just right.",
        "college": "Once O₂ delivery recovers, the prolyl hydroxylases mark HIF-2α for destruction again, and EPO production falls within hours. Normal plasma EPO is about 10–20 mU/mL.",
        "phd": "Drugs that block the prolyl hydroxylases (daprodustat, roxadustat) mimic low oxygen and raise the body’s own EPO in the anaemia of kidney disease. When EPO keeps overshooting, as with EPO-secreting tumours, the result is secondary polycythaemia."
      }
    }
  },
  "breath": {
    "journeys": {
      "oxygenIn": { "name": "Oxygen: air → thigh muscle", "group": "Gas exchange",
        "blurb": "One oxygen molecule rides an in-breath down to an air sac, slips into a red cell and is carried to a working thigh muscle, where a mitochondrion turns it into water.",
        "effect": "The oxygen becomes water, and the mitochondrion makes ATP" },
      "co2Out": { "name": "Carbon dioxide: muscle → out", "group": "Gas exchange",
        "blurb": "Carbon dioxide made in the thigh muscle hides in the blood as bicarbonate, is set free again in the lungs, then waits for an out-breath to carry it away.",
        "effect": "Out it goes, in a puff of breath" },
      "chemoreflex": { "name": "Too much CO₂ → a deeper breath", "group": "Control",
        "blurb": "Carbon dioxide reaches the brainstem and makes the fluid there more acidic. Sensors tell the breathing centre, which fires the phrenic nerve, and the diaphragm pulls in a bigger breath.",
        "effect": "A deeper breath blows off the extra CO₂" },
      "dust": { "name": "A speck of dust: caught and swept out", "group": "Defence",
        "blurb": "A speck of dust is breathed in and sticks to the mucus lining an airway. Beating cilia carry it slowly up the windpipe to the throat, where it is swallowed.",
        "effect": "Swallowed: stomach acid takes care of it" }
    },
    "stops": {
      "nose": {
        "name": "In through the nose",
        "ms": "Our oxygen molecule is sucked into a nostril as the diaphragm pulls down. Inside, the air is warmed and wetted.",
        "hs": "The nasal cavity warms, humidifies and filters the air. Adding water vapour dilutes the oxygen slightly, so its partial pressure drops from about 159 to 149 mmHg.",
        "college": "Air is about 21% oxygen, so at sea level PO₂ = 0.21 × 760 ≈ 159 mmHg. Saturated with water vapour at 37 °C (47 mmHg), inspired PO₂ becomes 0.21 × (760 − 47) ≈ 149 mmHg.",
        "phd": "Turbinate airflow and the nasal cycle shape heat and water exchange; nasal nitric oxide, mostly from the paranasal sinuses, may improve V̇/Q̇ matching when it is inhaled."
      },
      "mouth": {
        "name": "In through the mouth",
        "ms": "Running hard, you gulp air through your mouth. Our oxygen molecule rushes in with it.",
        "hs": "Above about 35 litres a minute we switch to mouth breathing, because the mouth offers far less resistance than the nose. The air is less warmed and filtered, so the windpipe has to finish the job.",
        "college": "Oronasal breathing halves upper-airway resistance at high flows. Humidification is completed deeper in the airways, which is why cold, dry air can trigger exercise-induced bronchoconstriction.",
        "phd": "Water loss from the airway surface during high ventilation raises its osmolarity, triggering mast-cell mediator release; this is the mechanism behind exercise-induced bronchoconstriction."
      },
      "windpipe": {
        "name": "Down the windpipe",
        "ms": "The molecule zooms down the windpipe, a tube held open by rings of cartilage.",
        "hs": "The trachea is about 12 cm long and 2 cm wide. Air moves fastest here, several metres a second in a deep breath, because the tube is narrow.",
        "college": "Flow in the trachea is often turbulent, which contributes much of total airway resistance. The cartilage rings keep it from collapsing when pressure falls.",
        "phd": "Most airway resistance lies in the large and medium airways, not the small ones, so small-airway disease can progress a long way before spirometry changes (the ‘quiet zone’)."
      },
      "bronchialTree": {
        "name": "Through the bronchial tree",
        "ms": "The tubes split again and again, like the branches of an upside-down tree, getting tinier each time.",
        "hs": "After about 16 branchings the airways become small enough to have air sacs on their walls. Fresh air mixes with the air already in the lungs, so oxygen’s partial pressure falls towards 100 mmHg.",
        "college": "Only part of each breath reaches the alveoli: the last 150 mL or so stays in the conducting airways (anatomical dead space) and is breathed straight out again.",
        "phd": "Bulk flow brings gas only to about the terminal bronchioles. Beyond that, the total cross-section is so large that gas mixes mainly by diffusion, the stationary diffusion front sitting in the acinus."
      },
      "alveolarAir": {
        "name": "In an alveolus",
        "ms": "The molecule arrives in a tiny air sac, thinner than a soap bubble, with blood flowing all around it.",
        "hs": "Alveolar air has less oxygen than outside air, about 100 mmHg, because each breath only replaces part of it and the blood keeps taking oxygen out.",
        "college": "Alveolar gas equation: PAO₂ = PiO₂ − PACO₂ / R = 149 − 40 / 0.8 ≈ 100 mmHg. Alveolar PO₂ swings only a few mmHg through each breath because functional residual capacity is a large buffer.",
        "phd": "The alveolar gas equation assumes a steady state; during hyperventilation or with a changing respiratory exchange ratio, the simplified form misestimates PAO₂."
      },
      "barrier": {
        "name": "Across the air–blood barrier",
        "ms": "In a flash, the molecule slips through the wall of the air sac and into the blood.",
        "hs": "The barrier is less than a thousandth of a millimetre thick. Oxygen moves across by diffusion, from higher pressure in the air to lower pressure in the blood, in well under a millisecond.",
        "college": "Fick’s law: diffusion ∝ area × (P₁ − P₂) / thickness. With a barrier of about 0.5 µm, blood arriving at 40 mmHg equilibrates with alveolar gas in about 0.25 s, a third of the time it spends in the capillary.",
        "phd": "Diffusing capacity (DLCO) has a membrane component and a blood component (θ·Vc); in health, the uptake reaction with haemoglobin limits transfer about as much as the membrane does (Roughton–Forster)."
      },
      "haemoglobin": {
        "name": "Onto haemoglobin",
        "ms": "The molecule jumps into a red blood cell and sticks to haemoglobin, the red protein that carries oxygen.",
        "hs": "Each haemoglobin carries up to four oxygen molecules. Once one binds, the others bind more easily, so blood fills up with oxygen quickly in the lungs.",
        "college": "Cooperative binding gives the sigmoid dissociation curve: at 100 mmHg haemoglobin is about 97% saturated. Over 98% of the oxygen in blood rides on haemoglobin, less than 2% is dissolved.",
        "phd": "Allosteric T→R transitions explain cooperativity (Monod–Wyman–Changeux). Loss of CO₂ and H⁺ in the lung shifts the curve left, aiding loading: the Bohr effect working in reverse."
      },
      "toLeftHeart": {
        "name": "Pulmonary vein → left heart",
        "ms": "Riding in its red cell, the molecule travels back to the heart, this time to the strong left side.",
        "hs": "Blood leaving the lungs is about 97% saturated. A little oxygen-poor blood mixes in on the way, so arterial PO₂ ends up near 95 mmHg.",
        "college": "Bronchial and Thebesian veins add a small physiological shunt, and V̇/Q̇ mismatch lowers PaO₂ further, giving the normal alveolar–arterial gradient of 5–15 mmHg.",
        "phd": "Intrapulmonary arteriovenous anastomoses may open during exercise and hypoxia (Lovering et al.), though their contribution to gas exchange is debated."
      },
      "toThigh": {
        "name": "Aorta → thigh artery",
        "ms": "The left side of the heart pumps the molecule out into the aorta and down the leg to a thigh muscle.",
        "hs": "In the run the legs get most of the heart’s output, so our molecule is quite likely to end up in a working thigh muscle.",
        "college": "Oxygen delivery = cardiac output × arterial O₂ content ≈ 5 L/min × 200 mL/L ≈ 1 L/min at rest, rising about fourfold in hard exercise.",
        "phd": "Convective delivery to muscle is regulated by local vasodilators (NO, ATP from desaturating red cells, adenosine, K⁺) that override sympathetic constriction in working muscle."
      },
      "unload": {
        "name": "Let go in a muscle capillary",
        "ms": "In a tiny blood vessel inside the muscle, the haemoglobin lets go of our molecule.",
        "hs": "Working muscle is warmer and more acidic and has more carbon dioxide. All three make haemoglobin let go of oxygen more easily. The part caused by acid and CO₂ is called the Bohr effect.",
        "college": "End-capillary PO₂ is about 40 mmHg at rest and can fall near 20 mmHg in exercising muscle, where extraction exceeds 80%. Rightward shift of the dissociation curve lets more O₂ unload at the same PO₂.",
        "phd": "Capillary transit time, recruitment and red cell spacing set diffusive O₂ conductance in muscle (DmO₂); training raises capillary density and DmO₂. VO₂max is set by convective delivery and DmO₂ acting together: Wagner finds no single limiting step, while others see delivery as the main limit in healthy people (Bassett & Howley, 2000)."
      },
      "myoglobin": {
        "name": "Handed along by myoglobin",
        "ms": "Inside the muscle cell, a cousin of haemoglobin called myoglobin passes the molecule along.",
        "hs": "Myoglobin is a red protein in muscle that grabs oxygen even at very low pressure and helps carry it to where it is used.",
        "college": "Myoglobin is half-saturated at about 2–3 mmHg, so it stores and shuttles O₂ across the cell. Intracellular PO₂ in working muscle is only a few mmHg.",
        "phd": "Magnetic resonance spectroscopy shows that intracellular PO₂ falls within about 20 s of starting exercise to about 3 mmHg and then stays flat, so the steep gradient is across the capillary wall, not inside the fibre (Richardson et al., 1995)."
      },
      "cytochrome": {
        "name": "Mitochondrion: turned into water",
        "ms": "Our molecule reaches a mitochondrion, the cell’s power station. There it is used to make energy, and it ends up as water.",
        "hs": "At the end of the electron transport chain, oxygen grabs electrons and hydrogen ions and becomes water. The energy released is used to make ATP, the cell’s fuel.",
        "college": "Cytochrome c oxidase (complex IV) reduces O₂ to 2 H₂O with four electrons and four protons, pumping more protons that drive ATP synthase. About 2.5 ATP are made per pair of electrons from NADH.",
        "phd": "Complex IV’s high O₂ affinity (Km below 1 mmHg) lets mitochondria work at very low PO₂. Nitric oxide competes with O₂ at this site, linking blood flow signals to oxygen use."
      },
      "krebs": {
        "name": "Made in a mitochondrion",
        "ms": "A muscle cell burns fuel for energy. Carbon dioxide is left over, like smoke from a fire.",
        "hs": "Mitochondria break down sugar and fat in the Krebs cycle and release carbon dioxide. A hard-working muscle makes a lot of it, so its partial pressure is highest here.",
        "college": "CO₂ comes from decarboxylation steps in pyruvate dehydrogenase and the citric acid cycle. Burning glucose makes one CO₂ per O₂ (RQ = 1); fat makes about 0.7.",
        "phd": "During heavy exercise extra non-metabolic CO₂ is released as bicarbonate buffers lactic acid, raising the respiratory exchange ratio above 1 and stimulating ventilation."
      },
      "carbonicAnhydrase": {
        "name": "Into a red cell: bicarbonate",
        "ms": "The carbon dioxide slips into a red blood cell, where it is changed into a form that dissolves easily in blood.",
        "hs": "Inside red cells, the enzyme carbonic anhydrase turns CO₂ and water into bicarbonate and hydrogen ions. About 70% of CO₂ travels in the blood this way.",
        "college": "CO₂ + H₂O ⇌ H₂CO₃ ⇌ HCO₃⁻ + H⁺. Bicarbonate leaves the cell in exchange for chloride (the chloride shift, through band 3), and haemoglobin buffers the H⁺. About 20% rides on haemoglobin as carbamino compounds.",
        "phd": "Carbonic anhydrase II is one of the fastest enzymes known (about 10⁶ reactions a second). Band 3 also anchors glycolytic enzymes and links red-cell metabolism to oxygenation state."
      },
      "venousReturn": {
        "name": "Veins → right heart",
        "ms": "Hidden as bicarbonate, it rides up the leg veins back to the right side of the heart.",
        "hs": "Venous blood has a partial pressure of CO₂ of about 46 mmHg, compared with 40 in arterial blood. It looks dark because it has given up much of its oxygen.",
        "college": "Venous blood carries about 520 mL CO₂ per litre, only about 40 mL/L more than arterial blood; most CO₂ is a buffer store that is never exchanged.",
        "phd": "The steep CO₂ dissociation curve (much steeper than for O₂) means small PCO₂ changes move large CO₂ volumes, which is why PaCO₂ is so tightly linked to ventilation."
      },
      "toLungs": {
        "name": "Pulmonary artery → lungs",
        "ms": "The right side of the heart pumps the blood to the lungs.",
        "hs": "The pulmonary artery carries oxygen-poor, CO₂-rich blood to the lung capillaries at low pressure.",
        "college": "Mixed venous blood reaching the lungs has PCO₂ about 46 mmHg and PO₂ about 40 mmHg at rest; in hard exercise PvO₂ can fall below 25 mmHg.",
        "phd": "Mixed venous PCO₂ rises in exercise but arterial PCO₂ is held constant, so the alveolar-capillary gradient driving CO₂ out widens in step with production."
      },
      "haldane": {
        "name": "Set free in the lung",
        "ms": "In the lung, oxygen jumps on to haemoglobin and pushes the carbon dioxide off. It turns back into CO₂ gas.",
        "hs": "As haemoglobin picks up oxygen it holds less CO₂ and fewer hydrogen ions (the Haldane effect). Carbonic anhydrase now works in reverse, and CO₂ gas diffuses out.",
        "college": "Bicarbonate re-enters red cells in exchange for chloride, combines with H⁺ released by oxygenated haemoglobin, and carbonic anhydrase converts it back to CO₂ within the 0.75 s capillary transit.",
        "phd": "The Haldane effect accounts for nearly half of CO₂ exchange at rest. CO₂ diffuses about 20 times faster than O₂ through tissue, so CO₂ exchange is rarely diffusion-limited."
      },
      "intoAlveolus": {
        "name": "Into the alveolus",
        "ms": "The CO₂ slips out of the blood into an air sac. Now it has to wait for a breath out.",
        "hs": "Alveolar air holds CO₂ at about 40 mmHg. The CO₂ stays in the alveolus until the next out-breath carries it away.",
        "college": "Alveolar PCO₂ ≈ 0.863 × VCO₂ / VA: double the alveolar ventilation and PACO₂ halves. This is why CO₂ is controlled so precisely by breathing.",
        "phd": "Alveolar PCO₂ oscillates through the breath, rising during expiration and the pause; at slow rates these oscillations are a signal the carotid bodies can sense."
      },
      "bronchiOut": {
        "name": "Out through the bronchial tree",
        "ms": "Now the lungs spring back and push the air out. The CO₂ rides out with it.",
        "hs": "Breathing out at rest is passive: the stretched lungs simply recoil. The air from the alveoli comes out last, after the dead-space air from the airways.",
        "college": "A capnogram plots CO₂ through the out-breath: dead-space gas first (no CO₂), then a rising mix, then an alveolar plateau whose end value (end-tidal CO₂) tracks PaCO₂.",
        "phd": "The slope of the capnographic alveolar plateau reflects sequential emptying of units with different V̇/Q̇ ratios; it steepens in COPD and asthma."
      },
      "windpipeOut": {
        "name": "Up the windpipe",
        "ms": "Up the windpipe it goes, back the way the fresh air came in.",
        "hs": "Exhaled air is warm and wet and holds about 4% carbon dioxide, a hundred times more than fresh air.",
        "college": "Mixed expired PCO₂ (about 28 mmHg) is lower than alveolar PCO₂ because dead-space gas dilutes it; the ratio gives the dead-space fraction (Bohr–Enghoff equation).",
        "phd": "Physiological dead space fraction (VD/VT) is about 0.3 at rest and falls in exercise as tidal volume grows; a high VD/VT predicts mortality in ARDS."
      },
      "noseOut": {
        "name": "Out of the nose",
        "ms": "And out it goes through the nose, in a warm breath.",
        "hs": "Breathing out through the nose lets it recapture some heat and moisture from the air, saving water.",
        "college": "The nose acts as a counter-current heat and moisture exchanger, recovering about a third of the water added on inspiration.",
        "phd": "Respiratory water loss is about 250–400 mL a day at rest and rises steeply with ventilation, especially in cold, dry air."
      },
      "mouthOut": {
        "name": "Out of the mouth",
        "ms": "Puffing hard, the runner blows the CO₂ out of the mouth.",
        "hs": "In hard exercise the body makes ten times as much CO₂ as at rest, and fast, deep breaths blow it all away.",
        "college": "VCO₂ can exceed 3 L/min in hard exercise; ventilation follows it closely, so arterial PCO₂ hardly changes until the respiratory compensation point.",
        "phd": "Above respiratory compensation, ventilation outpaces VCO₂ and PaCO₂ falls, partly compensating the metabolic acidosis of heavy exercise."
      },
      "co2Brain": {
        "name": "CO₂ rides to the brain",
        "ms": "Breathing has slowed a little, so some extra carbon dioxide builds up in the blood and flows up to the brain.",
        "hs": "When you breathe a little too little, CO₂ in the blood rises. Brain blood vessels widen as CO₂ rises, so more of it reaches the brain.",
        "college": "Cerebral blood flow rises about 3–4% per mmHg increase in PaCO₂. A rise of just 1–2 mmHg is enough to drive a measurable increase in ventilation.",
        "phd": "Cerebrovascular CO₂ reactivity also stabilises breathing: by washing CO₂ out of the brain, it damps the central chemoreflex; when reactivity is low, loop gain rises and periodic breathing is more likely."
      },
      "bbb": {
        "name": "Through the blood–brain barrier",
        "ms": "Carbon dioxide slips easily into the fluid around the brain and makes it slightly more acidic.",
        "hs": "Hydrogen ions can’t cross the blood–brain barrier, but CO₂ can. Inside, it forms acid again, so the brain fluid’s acidity tracks the CO₂ in the blood.",
        "college": "CSF has little protein to buffer acid, so a given rise in PCO₂ changes CSF pH more than blood pH. It takes tens of seconds for brain tissue PCO₂ to follow a step in PaCO₂.",
        "phd": "Over days, active bicarbonate transport resets CSF pH, which blunts the CO₂ drive of chronic CO₂ retainers. Oxygen-induced hypercapnia in them comes mainly from worsened V̇/Q̇ matching and the Haldane effect, not from losing a ‘hypoxic drive’."
      },
      "chemoreceptors": {
        "name": "Central chemoreceptors",
        "ms": "Special sensing cells in the brainstem notice the acid and raise the alarm: breathe more!",
        "hs": "Chemoreceptors near the surface of the medulla sense acidity from CO₂. They do most of the work of keeping CO₂ steady, much more than the sensors in your neck.",
        "college": "The retrotrapezoid nucleus (RTN) and medullary raphe neurons are the main central CO₂ sensors, providing about two thirds of the steady-state ventilatory response to CO₂.",
        "phd": "RTN neurons express the proton-sensing TASK-2 channel and GPR4 receptor; PHOX2B mutations cause congenital central hypoventilation syndrome, and mice carrying one lack these neurons and do not respond to CO₂ (Dubreuil et al., 2008)."
      },
      "preBotC": {
        "name": "Breathing centre",
        "ms": "The brainstem’s rhythm-maker gets the message and makes the next breath bigger.",
        "hs": "A small group of neurons in the medulla, the pre-Bötzinger complex, sets the rhythm of every breath. Input from the chemoreceptors makes it fire harder.",
        "college": "The pre-Bötzinger complex generates the inspiratory rhythm; premotor neurons in the ventral respiratory group relay the drive down the spinal cord to motor neurons of the diaphragm and intercostals.",
        "phd": "Rhythm generation in the preBötC relies on recurrent excitation among Dbx1-derived glutamatergic neurons, with burst amplitude set by a distinct pattern-forming layer (Del Negro et al., 2018)."
      },
      "bulbospinal": {
        "name": "Down the spinal cord",
        "ms": "The ‘breathe in’ command races down the top of the spinal cord to the neck.",
        "hs": "Nerve fibres from the brainstem carry the command to motor neurons in the neck, at spinal levels C3 to C5.",
        "college": "Bulbospinal premotor neurons in the rostral ventral respiratory group project to the phrenic motor nucleus at C3–C5 through the ventrolateral spinal cord.",
        "phd": "Spinal cord injury above C3 abolishes diaphragm drive; partial injuries can recover through crossed phrenic pathways, a target for intermittent-hypoxia therapy (Mitchell)."
      },
      "phrenicNerve": {
        "name": "The phrenic nerve",
        "ms": "The phrenic nerve carries the signal down past the heart to the diaphragm, in a few thousandths of a second.",
        "hs": "There are two phrenic nerves, one for each half of the diaphragm. They run down through the chest beside the heart.",
        "college": "Phrenic motor axons are large myelinated Aα fibres conducting at about 50–60 m/s, so the 30 cm trip takes about 6 ms.",
        "phd": "Phrenic nerve conduction studies and diaphragm ultrasound help diagnose diaphragm paralysis; pacing the phrenic nerves can free some high-tetraplegic patients from ventilators."
      },
      "diaphragmFires": {
        "name": "The diaphragm contracts",
        "ms": "The diaphragm tightens and moves down, like a piston, and the chest gets bigger.",
        "hs": "When the diaphragm contracts it flattens, making the chest taller. The pressure in the lungs falls below the air outside, and air flows in.",
        "college": "Diaphragm descent of 1–2 cm at rest (up to 10 cm in a deep breath) lowers pleural pressure. Alveolar pressure dips about 1 cmH₂O below atmospheric, enough to drive the tidal flow.",
        "phd": "The diaphragm’s zone of apposition lets it lift the lower ribs as well as descend; hyperinflation in COPD shortens this zone and flattens the dome, weakening each contraction."
      },
      "deepBreath": {
        "name": "A deeper breath in",
        "ms": "A bigger breath of fresh air rushes in. It dilutes the carbon dioxide in the lungs, and the levels return to normal.",
        "hs": "More fresh air in the alveoli means CO₂ diffuses out of the blood faster, so blood CO₂ falls back towards 40 mmHg. That is negative feedback.",
        "college": "Ventilation rises about 2–3 L/min for every 1 mmHg rise in PaCO₂. Because alveolar PCO₂ is inversely proportional to alveolar ventilation, a modest increase corrects the error.",
        "phd": "The gain and delay of this loop determine stability: high chemoreflex gain or long circulation delay (as in heart failure) produce Cheyne–Stokes breathing."
      },
      "dustIn": {
        "name": "Breathed in",
        "ms": "A tiny speck of dust floats in with an in-breath. It is too small to be caught by the hairs in the nose.",
        "hs": "Large particles stick in the nose and throat, but particles of a few thousandths of a millimetre can be carried deeper into the airways.",
        "college": "Particles above about 10 µm impact in the nose; 2–10 µm particles deposit by impaction in the bronchi; below about 2 µm they settle by sedimentation and diffusion in small airways and alveoli.",
        "phd": "Fine particulate matter (PM2.5) reaching the alveoli is cleared by macrophages, not cilia, and is linked to cardiovascular and respiratory mortality at population level."
      },
      "dustLands": {
        "name": "Lands in a bronchus",
        "ms": "Where the airway bends, the speck can’t turn as quickly as the air, so it crashes into the wall.",
        "hs": "At each branch the air turns but heavy particles keep going straight and hit the airway wall. This is called impaction.",
        "college": "Inertial impaction is greatest where flow is fast and changes direction, at the carina and the large bronchial branchings.",
        "phd": "Deposition models (such as ICRP) predict regional dose from particle size, density and breathing pattern; mouth breathing in exercise shifts more deposition into the lungs."
      },
      "mucusTrap": {
        "name": "Stuck in mucus",
        "ms": "The wall is covered with a thin layer of sticky mucus, and the speck is trapped.",
        "hs": "Goblet cells and glands make a layer of mucus that floats on a thinner watery layer. Dust, pollen and germs stick to it.",
        "college": "Airway mucus is a gel of mucins (MUC5AC and MUC5B) about 5–10 µm thick, resting on a periciliary layer in which cilia beat.",
        "phd": "The periciliary layer is a dense brush of tethered mucins that keeps mucus from penetrating; when it dehydrates, the brush compresses cilia and clearance fails (Button et al., 2012)."
      },
      "ciliaBeat": {
        "name": "Cilia start sweeping",
        "ms": "Under the mucus, millions of tiny hairs called cilia beat back and forth and push the mucus along.",
        "hs": "Each cell has about 200 cilia. They beat together in waves, about 10–15 times a second, always pushing towards the throat.",
        "college": "The effective stroke is fast and upright, contacting the mucus; the recovery stroke is low and slow inside the watery layer. Neighbouring cilia coordinate into metachronal waves.",
        "phd": "Primary ciliary dyskinesia, from mutations in dynein arm genes, abolishes this clearance and causes chronic bronchiectasis; half of patients also have situs inversus."
      },
      "escalator": {
        "name": "Up the mucus escalator",
        "ms": "Very slowly, the mucus carries the speck up the windpipe, like a moving walkway.",
        "hs": "The mucus moves about a centimetre a minute, so it takes about 15–20 minutes to get from the bronchi to the throat. This is called the mucociliary escalator.",
        "college": "Tracheal mucus velocity is about 5–10 mm/min. Cough clears mucus when cilia can’t keep up, using high-velocity airflow to shear it off the walls.",
        "phd": "Cigarette smoke shortens cilia and slows beating; e-cigarette aerosols also impair mucociliary transport in airway cultures, though long-term human data are limited."
      },
      "swallowDust": {
        "name": "Reaches the throat",
        "ms": "At the top of the windpipe the mucus spills into the throat. You swallow it without even noticing.",
        "hs": "We swallow the mucus from our airways, nose and sinuses all day without realising it. A throat-clearing or cough helps if there is a lot.",
        "college": "Mucus delivered to the larynx triggers swallowing; the epiglottis and vocal cords close to keep it out of the airway on the way down.",
        "phd": "Laryngeal sensory input (through the superior laryngeal nerve) triggers both swallowing and coughing; its impairment raises the risk of silent aspiration."
      },
      "toStomach": {
        "name": "Down to the stomach",
        "ms": "The speck slides down the food pipe into the stomach, where strong acid destroys any germs it was carrying.",
        "hs": "Waves of muscle squeezing (peristalsis) carry the mucus down the oesophagus in about 8 seconds. Stomach acid kills most bacteria.",
        "college": "Gastric pH of 1–2 inactivates most swallowed microbes, completing the airway’s defence system that began in the nose.",
        "phd": "Airway and gut immunity are linked: swallowed airway antigens are sampled in the gut, and the gut–lung axis may shape allergic airway disease."
      }
    }
  },
  "bite": {
    "journeys": {
      "carb": {
        "name": "Starch → glucose → muscle",
        "group": "Fuel",
        "blurb": "A bite of bread: its starch is cut into glucose by saliva and pancreatic enzymes, absorbed in the small intestine, checked by the liver and finally taken up by a thigh muscle.",
        "effect": "The muscle stores the glucose as glycogen, or burns it"
      },
      "fat": {
        "name": "Fat → chylomicron → muscle",
        "group": "Fuel",
        "blurb": "A drop of butter: bile breaks it up, lipase splits it, and the gut repackages it into chylomicrons that take the slow road through the lymph, skipping the liver.",
        "effect": "Fatty acids freed, for muscle to burn or fat tissue to store"
      },
      "protein": {
        "name": "Protein → amino acids → muscle",
        "group": "Building blocks",
        "blurb": "A bite of egg: stomach acid unfolds the protein, pepsin and pancreatic enzymes cut it into amino acids, and the liver passes many of them on to muscle to build new protein.",
        "effect": "New muscle protein is built"
      },
      "fibre": {
        "name": "Fibre → gut bacteria → out",
        "group": "Gut bacteria",
        "blurb": "A piece of fibre from an apple: we can’t digest it ourselves, so it travels all the way to the colon, where bacteria ferment it. What is left leaves the body a day or so later.",
        "effect": "Out it goes, about a day after the meal"
      }
    },
    "stops": {
      "chew": {
        "name": "Chewing and saliva",
        "ms": "Teeth cut the food up and saliva wets it. Saliva already starts digesting starch, which is why bread tastes sweeter the longer you chew it.",
        "hs": "Chewing breaks food into small pieces with a large surface for enzymes. Salivary amylase starts cutting starch into maltose, and mucus binds everything into a soft bolus. Fat and protein leave the mouth almost unchanged.",
        "college": "Salivary flow rises from about 0.3 to several mL a minute with food, driven by parasympathetic nerves acting on muscarinic receptors. α-Amylase cuts α-1,4 links between glucose units; lingual lipase matters little in adults. Taste and smell also start the cephalic phase of acid, pancreatic and insulin secretion.",
        "phd": "Cephalic-phase insulin release, within minutes of tasting food and before glucose rises, is small but improves glucose tolerance; sham-feeding studies show it is carried by the vagus (Teff, 2011)."
      },
      "swallow": {
        "name": "Swallowed down the oesophagus",
        "ms": "Your tongue pushes the food back, a flap covers the windpipe, and muscles squeeze the food down to your stomach in a few seconds.",
        "hs": "Swallowing starts on purpose and then becomes an automatic reflex. Breathing pauses, the epiglottis covers the larynx, and a wave of peristalsis carries the bolus down the oesophagus in about 8 seconds.",
        "college": "The swallowing centre in the medulla sequences the oral, pharyngeal and oesophageal phases. Primary peristalsis travels at 2–4 cm/s; the lower oesophageal sphincter relaxes as the swallow begins and closes once the bolus has passed.",
        "phd": "High-resolution manometry maps oesophageal peristalsis, and the Chicago Classification uses its pressure patterns to diagnose disorders such as achalasia, in which inhibitory neurons are lost and the sphincter fails to relax."
      },
      "stomachCarb": {
        "name": "Churned in the stomach",
        "ms": "In the stomach the bread is mixed with acid and churned into a thick soup called chyme. Starchy food is among the first to leave.",
        "hs": "Acid stops salivary amylase, but inside the swallowed bolus it keeps working for a while. The stomach grinds the food and lets carbohydrate-rich chyme out fastest, so blood sugar starts rising within 15–30 minutes of a meal.",
        "college": "Gastric emptying is regulated by energy rather than volume: duodenal receptors keep delivery at roughly 2–4 kcal a minute. Carbohydrate-rich meals empty faster than fatty ones, and the rate of emptying is a major driver of the post-meal glucose peak.",
        "phd": "Glycaemic index depends on gastric emptying and on starch structure: amylose-rich and retrograded (cooked then cooled) starches resist digestion. Emptying rate is a major determinant of post-meal glucose in both health and type 2 diabetes (Horowitz and colleagues)."
      },
      "duodenumCarb": {
        "name": "Pancreatic amylase in the duodenum",
        "ms": "In the first part of the small intestine, juice from the pancreas pours in and cuts the starch into tiny sugar pieces.",
        "hs": "Pancreatic amylase is much stronger than the saliva version. It cuts starch into maltose and short chains of glucose. Bicarbonate from the pancreas neutralises the stomach acid so the enzymes can work.",
        "college": "Secretin, released by duodenal S-cells when acid arrives, drives bicarbonate secretion from pancreatic duct cells through CFTR, bringing duodenal pH to about 6–7. Pancreatic α-amylase digests starch to maltose, maltotriose and α-limit dextrins.",
        "phd": "The pancreas makes its enzymes in great excess: fat and protein maldigestion appear only when more than about 90% of its output is lost (DiMagno et al., 1973)."
      },
      "brushBorder": {
        "name": "Finished at the brush border",
        "ms": "On the tiny fingers lining the small intestine, enzymes snip the last sugar pieces into single glucose molecules.",
        "hs": "The surface of the villi is covered in microvilli, called the brush border. Enzymes fixed to it, such as maltase and sucrase, finish the job, turning maltose and table sugar into single sugars like glucose.",
        "college": "Brush-border disaccharidases (sucrase-isomaltase, maltase-glucoamylase, lactase) sit in the apical membrane, so the last step happens right next to the transporters. Lactase falls after weaning in most of the world’s adults, causing lactose intolerance.",
        "phd": "Lactase persistence arose independently in dairying populations through regulatory variants upstream of LCT, such as −13910*T (Enattah et al., 2002), one of the strongest signals of recent selection in humans."
      },
      "sglt1": {
        "name": "Into the cell with sodium",
        "ms": "Glucose is pulled into the gut lining cells together with salt, then let out the other side towards the blood.",
        "hs": "A transporter called SGLT1 carries glucose into the cell together with sodium. On the other side, GLUT2 lets glucose out into the capillaries of the villus. This is why rehydration drinks contain both salt and sugar.",
        "college": "SGLT1 is secondary active transport, coupling 2 Na⁺ to each glucose and using the Na⁺ gradient kept up by the basolateral Na⁺/K⁺-ATPase. Fructose enters through GLUT5 instead. Glucose leaves through GLUT2, which may also move to the apical side when gut glucose is high.",
        "phd": "Coupled sodium–glucose transport, and the water that follows it, is the basis of oral rehydration solution, credited with saving tens of millions of lives from cholera and other diarrhoeas. SGLT1 on L-cells also senses glucose and triggers GLP-1 release."
      },
      "portalCarb": {
        "name": "Portal vein to the liver",
        "ms": "The sugary blood doesn’t go straight to the heart. It goes to the liver first.",
        "hs": "Blood from the gut gathers in the portal vein, which leads to the liver. After a meal its glucose can be much higher than in the rest of the body.",
        "college": "Portal glucose can exceed 10 mmol/L after a carbohydrate meal. Glucose sensors in the portal vein signal the meal to the brain through vagal afferents and help switch the liver from releasing glucose to taking it up.",
        "phd": "Hepatic glucose uptake depends on a portal-to-arterial glucose gradient (the ‘portal signal’) as well as insulin: the same glucose given into a peripheral vein is taken up less by the liver (Cherrington and colleagues)."
      },
      "liverGlycogen": {
        "name": "The liver keeps a share",
        "ms": "The liver grabs some of the glucose and stores it as glycogen, to let out later when you are hungry or asleep.",
        "hs": "Insulin, arriving in the same portal blood, tells the liver to store glucose as glycogen. The rest passes on into the general circulation.",
        "college": "The liver keeps roughly a quarter to a third of the glucose from a meal. Glucokinase, with a low affinity and no product inhibition, lets hepatocyte uptake rise in step with portal glucose.",
        "phd": "During fasting, glucokinase is held in the nucleus by its regulatory protein (GKRP) and is released by glucose and fructose-1-phosphate, so a little fructose actually boosts hepatic glucose uptake."
      },
      "glucoseOut": {
        "name": "Through the heart to a thigh muscle",
        "ms": "The rest of the glucose rides the blood through the heart and lungs and out to your muscles.",
        "hs": "From the liver, glucose goes through the right heart, the lungs and the left heart, then out in the arteries. Blood sugar peaks about 30–60 minutes after a meal.",
        "college": "In healthy people the post-meal glucose peak stays below about 7.8 mmol/L and returns to baseline within 2–3 hours. Most of the meal’s glucose ends up in skeletal muscle, under insulin’s influence.",
        "phd": "Continuous glucose monitoring shows that people respond very differently to the same foods, and these differences can be predicted in part from the gut microbiome (Zeevi et al., 2015)."
      },
      "glut4Bite": {
        "name": "Taken up by muscle",
        "ms": "Insulin opens doors in the muscle cell, and the glucose goes in. The muscle stores it or burns it for energy.",
        "hs": "Insulin moves GLUT4 transporters to the muscle cell surface, so glucose can enter. Inside, it is stored as glycogen or used for energy. Exercise brings GLUT4 to the surface too, even without insulin.",
        "college": "Under insulin clamp conditions, skeletal muscle takes up about 70–80% of the infused glucose. Hexokinase II traps it as glucose-6-phosphate, and glycogen synthase, activated by insulin, stores it.",
        "phd": "In insulin resistance the main defect is insulin-stimulated glycogen synthesis in muscle, shown by ¹³C-NMR (Shulman et al., 1990) and later traced to impaired glucose transport into the cell (Cline et al., 1999)."
      },
      "stomachFat": {
        "name": "Fat waits in the stomach",
        "ms": "Fat floats on top of the stomach soup and leaves last, which is why a fatty meal keeps you full for longer.",
        "hs": "Churning breaks fat into smaller droplets, and gastric lipase starts to digest a little of it. Fat reaching the duodenum releases CCK, which slows stomach emptying, so fatty meals stay in the stomach for 3–4 hours.",
        "college": "Gastric lipase, stable in acid, splits 10–30% of dietary triglyceride. Fat is the strongest brake on gastric emptying, acting through CCK, GLP-1, PYY and vagal afferents: the duodenal and ileal brakes.",
        "phd": "Taking some fat before a carbohydrate meal slows gastric emptying and lowers the post-meal glucose peak in type 2 diabetes, partly through incretins (Gentilcore et al., 2006)."
      },
      "bileSalts": {
        "name": "Bile breaks up the fat",
        "ms": "In the duodenum, bile from the gallbladder breaks the fat into tiny droplets, like washing-up liquid on a greasy pan.",
        "hs": "CCK makes the gallbladder squeeze bile into the duodenum through the bile duct. Bile salts coat fat droplets and split them into many tiny ones, giving enzymes a huge surface to work on.",
        "college": "Bile acids have a fat-loving face and a water-loving face, so they emulsify fat into droplets about 1 µm across. CCK both contracts the gallbladder and relaxes the sphincter of Oddi.",
        "phd": "Above their critical micellar concentration (about 1–2 mM), bile acids form mixed micelles with phospholipid and cholesterol; in cholestasis, fat and the fat-soluble vitamins A, D, E and K are poorly absorbed."
      },
      "lipase": {
        "name": "Pancreatic lipase cuts the fat",
        "ms": "An enzyme from the pancreas snips each fat molecule into smaller pieces that can be absorbed.",
        "hs": "Pancreatic lipase splits triglycerides (one glycerol with three fatty acids) into free fatty acids and monoglycerides. A helper protein, colipase, lets it work on the bile-coated droplets.",
        "college": "Colipase anchors lipase to the bile-salt-coated surface. Lipase cuts the outer two ester bonds, leaving 2-monoacylglycerol. The drug orlistat blocks lipases and lets about 30% of dietary fat pass undigested.",
        "phd": "Lipase is so abundant that fatty stools appear only after more than 90% of pancreatic output is lost; enzyme replacement in exocrine insufficiency, as in cystic fibrosis, is dosed per gram of dietary fat."
      },
      "micelle": {
        "name": "Ferried in micelles",
        "ms": "The fat pieces ride in tiny bubbles of bile to the gut wall and slip into its cells.",
        "hs": "Fatty acids and monoglycerides are carried by bile salts in tiny clusters called micelles through the watery layer next to the gut wall. There they slip into the cells, while the bile salts stay behind to be used again.",
        "college": "Micelles carry lipid across the unstirred water layer; fatty acids enter enterocytes by diffusion and through CD36 and FATP4. Bile acids are reabsorbed later, in the terminal ileum, and return to the liver.",
        "phd": "Ezetimibe blocks NPC1L1, the brush-border cholesterol transporter, lowering LDL cholesterol by about 20%; plant sterols work by competing with cholesterol for room in the micelles."
      },
      "chylomicron": {
        "name": "Packed into chylomicrons",
        "ms": "Inside the gut cell, the fat pieces are rebuilt and packed into little fat parcels for the journey.",
        "hs": "In the gut lining cell, fatty acids are rebuilt into triglycerides and packed with cholesterol and protein into big particles called chylomicrons.",
        "college": "Triglycerides are rebuilt in the smooth ER, and microsomal triglyceride transfer protein (MTP) loads them onto apolipoprotein B-48 to form chylomicrons up to about 1 µm across.",
        "phd": "Loss of MTP causes abetalipoproteinaemia, with fat malabsorption and deficiency of fat-soluble vitamins; the MTP inhibitor lomitapide is used in homozygous familial hypercholesterolaemia."
      },
      "lacteal": {
        "name": "Into a lacteal",
        "ms": "The fat parcels are too big for the tiny blood vessels, so they go into a lymph vessel instead.",
        "hs": "Chylomicrons are too large to enter blood capillaries. They go into the lymph vessel in the middle of each villus, the lacteal, whose lymph turns milky after a fatty meal.",
        "college": "Lacteal walls have loose, button-like junctions that let chylomicrons in. Lymph from the gut collects in the cisterna chyli at the back of the abdomen.",
        "phd": "Switching lacteal junctions from ‘buttons’ to ‘zippers’ (by deleting the VEGF-A receptors neuropilin-1 and VEGFR1 in endothelium, which leaves more VEGF-A to signal through VEGFR2) stops chylomicron uptake and protects mice from diet-induced obesity (Zhang et al., 2018)."
      },
      "thoracicDuct": {
        "name": "Up the thoracic duct",
        "ms": "The fat travels slowly up a lymph tube in your chest and joins the blood near your neck.",
        "hs": "Lymph flows slowly up the thoracic duct beside the spine and empties into the left subclavian vein near the neck. This way, fat skips the liver on its first pass.",
        "college": "The thoracic duct carries 2–4 L of lymph a day, more after fatty meals. Chylomicrons reach the blood 1–2 hours after a meal, and blood triglycerides peak at about 3–4 hours.",
        "phd": "Damage to the thoracic duct causes chylothorax, milky fluid around the lung. It is treated with medium-chain triglycerides, which go straight into the portal vein without forming chylomicrons."
      },
      "chyloRide": {
        "name": "Through the heart to the muscle",
        "ms": "The fat parcels join the blood, pass through the heart and lungs, and are carried out to muscles and fat tissue.",
        "hs": "From the vein, chylomicrons pass through the right heart and lungs and then out in the arteries to capillaries all over the body, especially in muscle, the heart and fat tissue.",
        "college": "Chylomicron triglyceride is cleared within minutes of reaching the plasma. Unlike sugars and amino acids, dietary fat reaches the general circulation before the liver sees it.",
        "phd": "Triglyceride-rich lipoproteins and their remnants after meals are linked to cardiovascular risk independently of LDL, and non-fasting lipid profiles are now accepted for routine testing (Nordestgaard et al., 2016)."
      },
      "lpl": {
        "name": "Freed by lipoprotein lipase",
        "ms": "Enzymes on the blood vessel walls unpack the fat, and the muscle takes in the fatty acids to burn.",
        "hs": "Lipoprotein lipase on the walls of capillaries splits the chylomicron’s triglycerides into fatty acids. Muscle burns them for energy and fat tissue stores them. The leftover remnant goes to the liver.",
        "college": "Lipoprotein lipase is held on the endothelium by GPIHBP1 and activated by apoC-II. After meals insulin raises its activity in fat tissue, while fasting and exercise raise it in muscle.",
        "phd": "ANGPTL3, 4 and 8 share out lipoprotein lipase activity between tissues; people with loss-of-function variants in ANGPTL3 or ANGPTL4 have low triglycerides and less coronary disease, prompting drugs such as evinacumab."
      },
      "pepsin": {
        "name": "Unfolded by acid, cut by pepsin",
        "ms": "Stomach acid unfolds the protein like untangling wool, and an enzyme called pepsin starts cutting it into pieces.",
        "hs": "Hydrochloric acid denatures proteins, opening up their folded shape. Pepsin, switched on by the acid, cuts them into shorter chains called peptides. About 10–20% of protein digestion happens here.",
        "college": "Chief cells secrete pepsinogen, which turns itself into pepsin below pH 5; pepsin prefers to cut next to aromatic amino acids and leucine. Protein and peptides also release gastrin from G-cells, which drives more acid.",
        "phd": "The stomach is not essential for protein digestion: after gastrectomy or with acid suppression, pancreatic enzymes do most of the work, but absorption of iron, calcium and vitamin B₁₂ suffers."
      },
      "trypsin": {
        "name": "Trypsin in the duodenum",
        "ms": "In the small intestine, enzymes from the pancreas chop the protein pieces into even smaller ones.",
        "hs": "Trypsin and chymotrypsin from the pancreas cut peptides into small pieces. They are made in inactive forms so they can’t digest the pancreas itself, and only switch on in the gut.",
        "college": "Enteropeptidase on the duodenal brush border turns trypsinogen into trypsin, which then activates chymotrypsinogen, proelastase and procarboxypeptidases. CCK and the vagus drive their secretion.",
        "phd": "Trypsin also gives feedback: in the gut it breaks down the peptides that release CCK, so dietary trypsin inhibitors raise CCK and pancreatic secretion."
      },
      "peptidases": {
        "name": "Snipped at the brush border",
        "ms": "On the gut wall, more enzymes cut the pieces into single amino acids and tiny pairs.",
        "hs": "Peptidases on the brush border cut peptides into amino acids and pieces two or three amino acids long. These are the building blocks the body can absorb.",
        "college": "Brush-border aminopeptidases and dipeptidyl peptidases finish the job; about two-thirds of protein is absorbed as di- and tripeptides rather than as free amino acids.",
        "phd": "Some peptides resist digestion. Proline-rich gluten peptides survive brush-border peptidases, which is central to coeliac disease, where tissue transglutaminase modifies them and HLA-DQ2 or DQ8 presents them to T cells."
      },
      "pept1": {
        "name": "Into the cell",
        "ms": "The amino acids are pulled into the gut lining cells and passed on towards the blood.",
        "hs": "Amino acids enter the cells through several transporters, many coupled to sodium. Small peptides use PepT1, are cut inside the cell, and leave as amino acids.",
        "college": "PepT1 is a proton-coupled di- and tripeptide transporter with broad specificity; it also carries drugs such as some β-lactam antibiotics and valaciclovir.",
        "phd": "Hartnup disease (loss of the neutral amino acid transporter B⁰AT1, SLC6A19) causes amino acids in the urine but rarely protein malnutrition, because peptide uptake by PepT1 makes up for it."
      },
      "portalProt": {
        "name": "Portal vein to the liver",
        "ms": "Like sugar, the amino acids go to the liver first.",
        "hs": "Amino acids travel in the portal vein to the liver, which gets first pick.",
        "college": "After a protein meal, portal amino acid levels rise several-fold. The branched-chain amino acids are the ones that mostly pass through the liver untouched.",
        "phd": "When the liver fails, ammonia from protein digestion and gut bacteria reaches the brain and causes hepatic encephalopathy; lactulose and rifaximin reduce ammonia production in the colon."
      },
      "liverAmino": {
        "name": "The liver sorts them",
        "ms": "The liver uses some amino acids to build proteins and turns the extras into fuel, getting rid of their nitrogen as urea.",
        "hs": "The liver builds blood proteins such as albumin and clotting factors. Amino acids it doesn’t need are broken down: their nitrogen becomes urea, which the kidneys remove, and the rest can become glucose or fuel.",
        "college": "Most amino acids are deaminated in the liver, and the urea cycle disposes of the nitrogen. The branched-chain amino acids (leucine, isoleucine, valine) escape, because the liver has little of the enzyme that starts their breakdown, so they reach muscle.",
        "phd": "Urea synthesis is tuned to protein intake through N-acetylglutamate, an activator of carbamoyl phosphate synthetase I that the liver makes in response to arginine."
      },
      "aminoRide": {
        "name": "Through the heart to the muscle",
        "ms": "The amino acids ride the blood to the muscles.",
        "hs": "Amino acids leave the liver, pass through the heart and lungs and reach the muscles in the arteries. Blood amino acids peak 1–2 hours after a protein meal.",
        "college": "Leucine in particular rises after a meal and acts as a signal as well as a building block. Insulin from the same meal slows the breakdown of muscle protein.",
        "phd": "Protein sources differ in how fast they are digested: whey is ‘fast’ and casein ‘slow’ (Boirie et al., 1997), which shapes the size and length of the post-meal amino acid rise."
      },
      "mps": {
        "name": "Built into new muscle",
        "ms": "The muscle uses the amino acids as building blocks to repair and build itself, especially after exercise.",
        "hs": "Muscle cells link amino acids into new proteins. Muscle is always being broken down and rebuilt, and a protein meal tips the balance towards building, especially in the day after exercise.",
        "college": "Leucine activates mTORC1, which switches on protein synthesis; muscle protein synthesis stays raised for about 3 hours after a meal. Around 20–40 g of high-quality protein gives the maximal response in young adults.",
        "phd": "Resistance exercise and protein work together on muscle protein synthesis for 24–48 hours; older muscle shows ‘anabolic resistance’ and needs more protein per meal for the same response."
      },
      "stomachFibre": {
        "name": "Fibre thickens the stomach soup",
        "ms": "Our own enzymes can’t digest fibre. In the stomach some of it soaks up water and turns into a gel, which helps you feel full.",
        "hs": "Soluble fibre, like that in oats, forms a thick gel that slows stomach emptying. That spreads sugar absorption out over time and lowers the blood sugar peak.",
        "college": "Viscous fibres such as β-glucan and psyllium thicken the gut contents, slowing gastric emptying and the diffusion of nutrients to the gut wall; insoluble fibres such as cellulose mainly add bulk and pass through intact.",
        "phd": "Oat β-glucan lowers post-meal glucose and LDL cholesterol depending on its dose and molecular weight, which supports approved health claims in the EU and the US."
      },
      "smallIntFibre": {
        "name": "Through the small intestine untouched",
        "ms": "Fibre travels through the whole small intestine without being absorbed, carrying water and other leftovers with it.",
        "hs": "Humans have no enzymes for fibre, so it passes through the small intestine unchanged in 3–5 hours. On the way some fibres bind bile acids, which helps lower cholesterol.",
        "college": "Fibres resist human enzymes because of their β-glycosidic bonds. Viscous fibres trap bile acids, so more are lost in stool and the liver uses more cholesterol to make new ones.",
        "phd": "Undigested carbohydrate reaching the ileum activates the ileal brake through GLP-1 and PYY from L-cells, slowing transit higher up the gut."
      },
      "ileocaecal": {
        "name": "Through the ileocaecal valve",
        "ms": "At the end of the small intestine, a valve lets the leftovers into the large intestine and stops them coming back.",
        "hs": "The ileocaecal valve opens briefly to let small amounts through, especially after the next meal, when a reflex pushes the ileum’s contents on. It also keeps colon bacteria out of the small intestine.",
        "college": "Contents arrive in the caecum as liquid, about 1.5 L a day. The valve and the ileal brake together regulate the rate.",
        "phd": "Bacteria rise from about 10³–10⁴ per mL in the jejunum to 10¹¹–10¹² per gram in the colon; when the valve or gut motility fails, bacteria can overgrow the small intestine."
      },
      "ferment": {
        "name": "Fermented by gut bacteria",
        "ms": "In the large intestine, trillions of bacteria feast on the fibre. They make gas and useful acids.",
        "hs": "Colon bacteria ferment fibre into short-chain fatty acids (acetate, propionate and butyrate) and gases such as hydrogen, carbon dioxide and methane. Different fibres feed different bacteria.",
        "college": "Fermentation in the proximal colon makes SCFAs in a ratio of roughly 60:20:20 acetate:propionate:butyrate, at 70–140 mM in total, which lowers colonic pH.",
        "phd": "Specialist bacteria such as Ruminococcus bromii and Bacteroides break down complex polysaccharides and cross-feed butyrate producers like Faecalibacterium prausnitzii; in mice, low-fibre diets wear away this diversity over generations (Sonnenburg et al., 2016)."
      },
      "butyrate": {
        "name": "Short-chain fatty acids at work",
        "ms": "One of these acids, butyrate, is the favourite food of the cells lining the colon. Others travel to the liver and the rest of the body.",
        "hs": "Colon cells get most of their energy from butyrate. Propionate goes to the liver, where it can be made into glucose, and acetate reaches the rest of the body. These acids also make gut cells release hormones such as GLP-1 and PYY.",
        "college": "Colonocytes get about 70% of their energy from butyrate, and burning it uses up oxygen, keeping the lumen anaerobic. SCFAs activate FFAR2 and FFAR3 on L-cells, releasing GLP-1 and PYY.",
        "phd": "Butyrate inhibits histone deacetylases and expands colonic regulatory T cells (Furusawa et al., 2013). When antibiotics remove butyrate producers, oxygen leaks into the lumen and favours bacteria such as Salmonella (Byndloss et al., 2017)."
      },
      "waterBack": {
        "name": "Water drawn back",
        "ms": "As the leftovers move slowly through the large intestine, water is taken back into the body and they turn from liquid into soft poo.",
        "hs": "The colon takes back most of the water and salt that reach it, leaving about 100–200 g of stool a day. Slow, pouch-forming contractions (haustra) mix it for many hours.",
        "college": "The colon absorbs about 1.3 L of the roughly 1.5 L it receives each day, driven by sodium uptake through ENaC (boosted by aldosterone) and by SCFA-coupled transport. Fibre holds water, adding bulk and softening stool.",
        "phd": "Whole-gut transit varies widely, from about 10 to over 70 hours in healthy people, and stool form on the Bristol scale is a useful guide to it (Lewis & Heaton, 1997)."
      },
      "massMove": {
        "name": "A mass movement, and out",
        "ms": "A few times a day, usually after breakfast, a big squeeze pushes everything along into the rectum, and you feel you need the toilet.",
        "hs": "Mass movements are strong waves that push stool along much of the colon at once, often set off by eating (the gastrocolic reflex). A stretched rectum gives the urge to go, and you decide when to relax the outer sphincter.",
        "college": "High-amplitude propagated contractions happen a few times a day, mostly after waking and after meals. Rectal stretch relaxes the internal anal sphincter (the rectoanal inhibitory reflex), while the external sphincter and puborectalis are under voluntary control.",
        "phd": "A missing rectoanal inhibitory reflex points to Hirschsprung disease, in which enteric neurons fail to colonise the end of the bowel during development, often because of RET or EDNRB mutations."
      }
    }
  },
  "urine": {
    "journeys": {
      "water": {
        "name": "A sip of water → urine",
        "group": "Water and waste",
        "blurb": "One water molecule from a sip: absorbed by the gut, carried to the kidney, filtered, and one of the few that escape being taken back. It waits in the bladder until the next pee.",
        "effect": "Out it goes, at the next pee"
      },
      "urea": {
        "name": "Protein waste → urea → out",
        "group": "Water and waste",
        "blurb": "The nitrogen from an amino acid, turned into urea by the liver, filtered by the kidney, recycled in the deep medulla to help save water, and finally passed in the urine.",
        "effect": "Nitrogen out, as urea"
      },
      "glucose": {
        "name": "Glucose: filtered and saved",
        "group": "Saved",
        "blurb": "A glucose molecule is filtered out of the blood with the water, but the kidney never wastes sugar: SGLT2 pumps it straight back and it returns to the blood.",
        "effect": "Back in the blood: no sugar wasted"
      },
      "renin": {
        "name": "Renin → aldosterone → salt kept",
        "group": "Saved",
        "blurb": "When pressure or salt reaching the kidney falls, as in a run, the kidney releases renin. Renin starts a chain in the blood and lungs that makes angiotensin II, which calls up aldosterone from the adrenal gland, and aldosterone tells the kidney to keep salt.",
        "effect": "Salt kept, and water with it"
      }
    },
    "stops": {
      "drink": {
        "name": "A sip of water",
        "ms": "You take a sip. Water is the most common molecule in your body: about 60% of an adult’s weight.",
        "hs": "An adult takes in about 2.5 L of water a day: around 1.5 L from drinks, 0.7 L from food and 0.3 L made by burning fuel in the mitochondria. The same amount leaves as urine, sweat, breath and stool.",
        "college": "Total body water is about 42 L in a 70 kg man: two-thirds inside cells and one-third outside, of which a quarter is plasma. Thirst is triggered by a 1–2% rise in plasma osmolality, sensed in the brain’s circumventricular organs.",
        "phd": "Water turnover is measured with deuterium-labelled water: an average water molecule stays in the body for roughly 10 days, faster in hot climates and in active people (Yamada et al., 2022)."
      },
      "swallowWater": {
        "name": "Down the oesophagus",
        "ms": "A gulp of water goes down your food pipe in a second or two.",
        "hs": "Liquids fall down the oesophagus faster than food, in about a second, helped by a wave of muscle.",
        "college": "Liquid boluses are carried mainly by gravity and the pressure of the swallow, ahead of the peristaltic wave.",
        "phd": "Even before the water is absorbed, swallowing signals reach the hypothalamus and quench thirst and ADH within a minute, an anticipatory signal that stops us drinking too much."
      },
      "stomachWater": {
        "name": "Through the stomach",
        "ms": "Water doesn’t wait long in the stomach. Most of it passes on to the intestine in a few minutes.",
        "hs": "On an empty stomach, half of a glass of water leaves within 10–15 minutes. With a meal it mixes in and goes more slowly.",
        "college": "Gastric emptying of water is exponential, with a half-time of about 10–20 minutes, driven by the tone of the fundus. Very little water is absorbed through the stomach wall itself.",
        "phd": "Energy-containing drinks empty more slowly because duodenal nutrient sensors (CCK, GLP-1) brake gastric emptying, which is why sports drinks are kept around 6–8% carbohydrate."
      },
      "absorbWater": {
        "name": "Absorbed in the small intestine",
        "ms": "The small intestine soaks the water into your blood.",
        "hs": "Water can’t be pumped, so it follows salt and sugar. As the gut wall takes up sodium and glucose, water follows by osmosis.",
        "college": "The intestine absorbs about 8–9 L a day (drinks plus secretions), mostly in the jejunum. Na⁺–glucose cotransport through SGLT1 drags water with it, the basis of oral rehydration solution.",
        "phd": "Oral rehydration therapy, sugar plus salt in water, is credited with saving tens of millions of lives from cholera and other diarrhoeal diseases since the 1970s; The Lancet called it potentially the most important medical advance of the 20th century."
      },
      "portalWater": {
        "name": "Portal vein to the liver",
        "ms": "The water flows with the blood from the gut to the liver.",
        "hs": "All blood from the gut passes the liver first, in the portal vein.",
        "college": "Portal blood carries the absorbed water through the hepatic sinusoids into the hepatic veins and on to the inferior vena cava.",
        "phd": "Portal osmoreceptors sense the dilution of a water load and can cut ADH secretion before the systemic plasma changes."
      },
      "waterRide": {
        "name": "Through the heart to the kidney",
        "ms": "The blood carries the water through your heart and lungs and down to your kidneys.",
        "hs": "A fifth of the blood the heart pumps goes to the kidneys, so our molecule soon arrives in a renal artery.",
        "college": "The water molecule mixes through the plasma within a minute, and through the extracellular and cell water over the next hour, as the falling osmolality switches off ADH.",
        "phd": "Most molecules of a sip stay in the body water for days. We follow one of the lucky ones that is filtered on its first pass and escapes being taken back."
      },
      "afferent": {
        "name": "Into a glomerulus",
        "ms": "The blood enters one of about a million tiny filters in the kidney.",
        "hs": "A small artery, the afferent arteriole, brings the blood into the glomerulus, a little ball of capillaries.",
        "college": "Glomerular capillary pressure, about 50–60 mmHg, is high because the afferent arteriole is wide and the efferent arteriole, leaving the glomerulus, is narrow.",
        "phd": "Afferent arteriolar tone sets GFR through the myogenic response and tubuloglomerular feedback; angiotensin II constricts mainly the efferent side, which is why ACE inhibitors can drop GFR in renal artery stenosis."
      },
      "filtered": {
        "name": "Filtered",
        "ms": "Pressure pushes water and small molecules through the filter. Blood cells and big proteins stay behind.",
        "hs": "About a fifth of the plasma flowing through is filtered into Bowman’s capsule. The filtrate is like plasma without the proteins.",
        "college": "Filtration follows Starling forces: glomerular capillary pressure, minus Bowman’s space pressure and plasma oncotic pressure, which rises along the capillary. The filtration fraction is about 20%.",
        "phd": "Single-nephron GFR is about 60–80 nL/min; with nephron loss, the remaining nephrons hyperfilter, a compensation that over years damages the glomeruli (the Brenner hypothesis)."
      },
      "proximalWater": {
        "name": "Proximal tubule: most goes back",
        "ms": "The first part of the tube takes back most of the water and salt. Our molecule is one of the few that stay in.",
        "hs": "About two-thirds of the filtered water and salt are taken back here, along with all the sugar and amino acids. Water moves through water channels, following the salt.",
        "college": "Proximal reabsorption is isosmotic: Na⁺ is pumped out by the basolateral Na⁺/K⁺-ATPase and water follows through aquaporin-1, both through cells and between them. About 120 L of the 180 L filtered each day returns here.",
        "phd": "Aquaporin-1 was the first water channel identified (Agre, Nobel Prize 2003). AQP1-null humans (Colton-null blood group) cannot fully concentrate urine when deprived of water."
      },
      "henleWater": {
        "name": "Loop of Henle",
        "ms": "The tube dips deep into the salty middle of the kidney and back up.",
        "hs": "On the way down, water is drawn out into the salty surroundings. On the way up, salt is pumped out but water can’t follow. The urine leaves the loop more dilute than blood.",
        "college": "The thin descending limb is water-permeable (AQP1), and the ascending limb is not, while its thick part reabsorbs NaCl through NKCC2. This countercurrent multiplication builds the medullary gradient; the vasa recta keep it from being washed away.",
        "phd": "The thin ascending limb’s passive NaCl exit, and urea’s role in it, are still debated in models of the inner-medullary concentrating mechanism."
      },
      "distal": {
        "name": "Distal tubule",
        "ms": "The tube comes back up close to where it started, and takes back a little more salt.",
        "hs": "The distal tubule touches its own glomerulus, where sensor cells check the salt in the urine. It takes back a little more salt and calcium.",
        "college": "The distal convoluted tubule reabsorbs about 5–7% of filtered Na⁺ through the thiazide-sensitive NCC cotransporter and is the main site of regulated Ca²⁺ reabsorption, under parathyroid hormone.",
        "phd": "WNK kinases regulate NCC; mutations in WNK1 and WNK4 cause familial hyperkalaemic hypertension (Gordon syndrome), which thiazides treat very effectively."
      },
      "collectingWater": {
        "name": "Collecting duct: ADH decides",
        "ms": "The last tube decides how much water to keep. Tonight ADH might say save it; after a big drink it says let it go.",
        "hs": "ADH opens water channels in the collecting duct. With lots of ADH, water is drawn out into the salty inner kidney and urine becomes dark and concentrated. With little ADH, the water stays in and urine is pale.",
        "college": "ADH acts through V2 receptors and cAMP to insert aquaporin-2 into principal cells. Urine osmolality can range from about 50 to 1200 mOsm/kg, so a typical day’s ~600 mOsm of solute can leave in as little as 0.5 L or as much as 12 L of urine.",
        "phd": "AQP2 is shuttled by PKA phosphorylation at Ser256; over days, ADH also raises AQP2 gene expression. Lithium reduces AQP2 and is a common cause of acquired nephrogenic diabetes insipidus."
      },
      "ureter": {
        "name": "Down the ureter",
        "ms": "Urine drips into the middle of the kidney and is squeezed down a long thin tube to the bladder.",
        "hs": "Waves of muscle push small squirts of urine down the ureter, a few times a minute.",
        "college": "Peristaltic waves begin at pacemaker cells in the renal pelvis and travel at 2–6 cm/s. As urine flow rises, the waves come more often and carry larger boluses.",
        "phd": "A kidney stone stuck in the ureter makes it contract violently against the block, causing renal colic; α-blockers such as tamsulosin relax the ureter and help small stones pass."
      },
      "bladderWait": {
        "name": "Waiting in the bladder",
        "ms": "The urine waits in the bladder until you decide to go to the toilet.",
        "hs": "The bladder slowly fills while its muscle relaxes to make room. Stretch signals tell you when it is getting full.",
        "college": "Storage is under sympathetic control (β3 relaxation of the detrusor, α1 contraction of the bladder neck) and somatic tone in the external sphincter. Pressure stays below about 10 cmH₂O until near capacity.",
        "phd": "The bladder lining (urothelium) is not just a barrier: it releases ATP when stretched, which activates P2X3 receptors on sensory nerves and contributes to the sensation of fullness."
      },
      "void": {
        "name": "Out!",
        "ms": "Time to pee. The bladder squeezes, the rings of muscle open and the urine flows out.",
        "hs": "The brainstem’s pee centre makes the bladder muscle contract and both sphincters relax at the same time.",
        "college": "The pontine micturition centre (Barrington’s nucleus) drives parasympathetic outflow through the pelvic nerves (S2–S4) to contract the detrusor via M3 receptors, while inhibiting the pudendal nerve to the external sphincter.",
        "phd": "Most mammals heavier than 3 kg empty the bladder in about 21 seconds; a longer urethra lets gravity raise the flow (Yang et al., 2014)."
      },
      "ureaCycle": {
        "name": "Urea made in the liver",
        "ms": "Extra protein from your food is broken down, and the liver turns its waste nitrogen into urea.",
        "hs": "When amino acids are burnt for energy, their nitrogen becomes toxic ammonia. The liver locks it safely into urea.",
        "college": "The urea cycle in periportal hepatocytes combines ammonia and aspartate nitrogen with CO₂ into urea, costing 3 ATP (4 high-energy bonds) per molecule. An adult makes about 20–35 g of urea a day.",
        "phd": "Inherited urea-cycle defects, most often ornithine transcarbamylase deficiency, cause hyperammonaemic crises; nitrogen-scavenging drugs such as sodium phenylbutyrate open an alternative route for nitrogen out of the body."
      },
      "ureaRide": {
        "name": "Riding to the kidney",
        "ms": "The urea travels in your blood to your kidneys.",
        "hs": "Urea dissolves in the blood and is carried through the heart and lungs to the kidneys.",
        "college": "Blood urea is normally about 2.5–7.8 mmol/L. It rises with protein intake, dehydration and falling GFR.",
        "phd": "Urea moves across most cell membranes through UT-B transporters, including those of red blood cells, which keeps red cells from shrinking as they pass through the urea-rich medulla."
      },
      "proximalUrea": {
        "name": "Proximal tubule: some goes back",
        "ms": "Some of the urea soaks back into the blood here, but most of it carries on.",
        "hs": "As water is taken back, urea becomes more concentrated in the tubule, so about half of it leaks back into the blood.",
        "college": "Urea is reabsorbed passively in the proximal tubule as water reabsorption concentrates it; about 40–50% of filtered urea returns here.",
        "phd": "Because urea reabsorption depends on water reabsorption, the urea:creatinine ratio rises in dehydration (prerenal azotaemia), a classic bedside clue."
      },
      "henleUrea": {
        "name": "Loop of Henle: urea comes back in",
        "ms": "Deep in the kidney, urea that had leaked out comes back into the tube. The kidney recycles it.",
        "hs": "Urea is recycled: it leaks out of the collecting duct into the inner kidney and back into the loop, so it piles up there and adds to the concentrated fluid of the inner kidney.",
        "college": "Urea secreted into the thin limbs through UT-A2 is recycled from the inner-medullary collecting duct, keeping its interstitial concentration high.",
        "phd": "Mice lacking UT-A1 and UT-A3 concentrate urine less well on a normal-protein diet, a defect that almost vanishes when protein (and so urea) is cut (Fenton et al., 2004): urea transport in the inner medulla mainly stops urea from carrying water out with it, while the NaCl gradient stays intact."
      },
      "collectingUrea": {
        "name": "Collecting duct: urea helps save water",
        "ms": "In the deepest part of the kidney, urea helps draw out water so less of it is lost.",
        "hs": "ADH opens urea channels deep in the collecting duct. Urea moves out and makes the surroundings even more concentrated, which pulls out more water.",
        "college": "ADH activates UT-A1 and UT-A3 in the inner-medullary collecting duct; urea accounts for about half of the inner-medullary osmolality, letting urine reach 1200 mOsm/kg.",
        "phd": "A high-protein diet raises maximal urine concentrating ability, and low-protein diets reduce it, through the urea supply to the medulla."
      },
      "glucoseLiver": {
        "name": "Glucose in the blood",
        "ms": "There is always some sugar in your blood, from food or from your liver.",
        "hs": "The liver releases glucose to keep blood sugar steady, about 4–6 mmol/L between meals.",
        "college": "The kidneys filter about 160–180 g of glucose a day, close to all the glucose the body burns, so every gram must be taken back.",
        "phd": "The kidney also makes glucose (gluconeogenesis in the proximal tubule), about 20–25% of glucose release after an overnight fast and more in prolonged fasting."
      },
      "glucoseRide": {
        "name": "Riding to the kidney",
        "ms": "The sugar rides the blood to the kidneys.",
        "hs": "Like everything small in the blood, glucose reaches the kidneys with the fifth of the heart’s output that goes there.",
        "college": "Plasma glucose is freely filtered, so its concentration in Bowman’s space equals that in plasma.",
        "phd": "Filtered glucose load = GFR × plasma glucose; at a GFR of 125 mL/min and 5 mmol/L that is about 0.6 mmol a minute."
      },
      "sglt2": {
        "name": "SGLT2 takes it back",
        "ms": "Pumps in the first part of the tube grab the sugar and send it back to the blood, so none is wasted.",
        "hs": "The SGLT2 transporter pulls glucose into the tubule cells together with sodium. Only when blood sugar is very high (above about 10 mmol/L) can these pumps not keep up, and sugar spills into the urine, as in untreated diabetes.",
        "college": "SGLT2 in the early proximal tubule (S1–S2) takes back about 90% of filtered glucose, and SGLT1 further along takes the rest. Glucose leaves the cell through GLUT2. The renal threshold is about 10 mmol/L.",
        "phd": "SGLT2 inhibitors (gliflozins) make the kidney spill 60–80 g of glucose a day. Beyond lowering glucose, they reduce heart-failure hospitalisation and slow kidney disease (EMPA-REG, DAPA-HF, EMPA-KIDNEY), probably partly by restoring tubuloglomerular feedback."
      },
      "peritubular": {
        "name": "Back into the blood",
        "ms": "The sugar crosses back into tiny blood vessels wrapped around the tube.",
        "hs": "Peritubular capillaries surround the tubules and collect everything they take back.",
        "college": "Peritubular capillaries carry blood from the efferent arteriole; their low hydrostatic and high oncotic pressure favour uptake of reabsorbed fluid.",
        "phd": "The efferent circulation makes the kidney’s peritubular capillaries a second capillary bed in series, a portal-like arrangement, like the hypothalamo-pituitary and gut–liver circulations."
      },
      "renalVein": {
        "name": "Renal vein, home",
        "ms": "The sugar leaves the kidney in the vein and goes back to the heart, ready to be used.",
        "hs": "The renal vein carries the cleaned blood to the vena cava and back to the heart.",
        "college": "Renal venous blood has slightly less volume and slightly higher protein concentration than arterial blood, because a little of the plasma has left as urine: about 1 mL/min of the roughly 650 mL/min of plasma flowing through.",
        "phd": "The left renal vein passes between the aorta and the superior mesenteric artery, where it can be compressed (nutcracker syndrome)."
      },
      "maculaDensa": {
        "name": "Macula densa senses less salt",
        "ms": "In the run less blood reaches the kidney. Sensor cells notice and raise the alarm.",
        "hs": "Sensor cells, where the tubule touches its own glomerulus, notice that less salt is arriving. With sympathetic nerves and the lower pressure, they make nearby cells release renin.",
        "college": "Juxtaglomerular granular cells release renin in response to three signals: low afferent arteriolar pressure, low NaCl at the macula densa, and β1-adrenergic stimulation by renal sympathetic nerves.",
        "phd": "Macula densa cells sense NaCl through NKCC2 and signal through COX-2–derived prostaglandin E2 and nNOS; NSAIDs blunt renin release and can cause hyperkalaemia for this reason."
      },
      "reninBlood": {
        "name": "Renin into the blood",
        "ms": "Renin is released into the blood and travels with it.",
        "hs": "Renin is an enzyme. In the blood it finds angiotensinogen, a protein made by the liver, and snips it.",
        "college": "Renin cleaves angiotensinogen to the decapeptide angiotensin I. Plasma renin activity can rise several-fold during hard exercise.",
        "phd": "Direct renin inhibitors such as aliskiren block this first step, but adding them to ACE inhibitors or ARBs gave no benefit and more harm (ALTITUDE)."
      },
      "angI": {
        "name": "Angiotensin I",
        "ms": "Renin turns a blood protein into a messenger called angiotensin I.",
        "hs": "Angiotensin I is not very active yet. It needs one more cut.",
        "college": "Angiotensin I (10 amino acids) is converted to angiotensin II (8 amino acids) by angiotensin-converting enzyme (ACE).",
        "phd": "Chymase in the heart and blood vessels can also make angiotensin II, one reason ACE inhibitors don’t block it completely."
      },
      "ace": {
        "name": "ACE in the lungs",
        "ms": "In the lungs, an enzyme turns the messenger into its strong form, angiotensin II.",
        "hs": "The lungs’ capillaries are lined with ACE, angiotensin-converting enzyme. As the blood passes through, angiotensin I becomes the powerful angiotensin II.",
        "college": "ACE on pulmonary endothelium converts most angiotensin I in a single pass, and also breaks down bradykinin. ACE inhibitors block both, which explains their dry cough.",
        "phd": "ACE2, a different enzyme that converts angiotensin II into vasodilating angiotensin-(1–7), is the cell-entry receptor of SARS-CoV-2."
      },
      "angIIRide": {
        "name": "Angiotensin II to the adrenal gland",
        "ms": "The messenger rides back down to the adrenal gland, on top of the kidney.",
        "hs": "Angiotensin II narrows blood vessels to raise blood pressure, makes you thirsty and tells the adrenal gland to make aldosterone.",
        "college": "Angiotensin II acts through AT1 receptors: vasoconstriction, efferent arteriolar constriction, aldosterone and ADH release, thirst and proximal Na⁺ reabsorption.",
        "phd": "AT1 receptor blockers (sartans) and ACE inhibitors slow diabetic kidney disease partly by relaxing the efferent arteriole and lowering glomerular pressure."
      },
      "aldosterone": {
        "name": "Aldosterone made",
        "ms": "The adrenal gland makes a salt-saving hormone, aldosterone.",
        "hs": "The outer layer of the adrenal gland makes aldosterone when angiotensin II or a high potassium level reaches it.",
        "college": "Zona glomerulosa cells make aldosterone using aldosterone synthase (CYP11B2). Potassium and angiotensin II are its main triggers; ACTH has a smaller effect.",
        "phd": "Somatic KCNJ5 mutations in aldosterone-producing adenomas make the cells depolarise and secrete aldosterone autonomously, a common cause of primary aldosteronism."
      },
      "aldoRide": {
        "name": "Aldosterone to the kidney",
        "ms": "The hormone rides in the blood back to the kidney.",
        "hs": "Aldosterone travels through the heart and lungs and back to the kidney’s collecting ducts.",
        "college": "Aldosterone is a steroid: it crosses cell membranes and binds the mineralocorticoid receptor inside principal cells.",
        "phd": "Cortisol binds the mineralocorticoid receptor just as well, but principal cells inactivate it with 11β-HSD2; liquorice blocks this enzyme and causes apparent mineralocorticoid excess."
      },
      "enac": {
        "name": "ENaC: salt kept",
        "ms": "Aldosterone tells the kidney to keep more salt. Water stays with the salt, so blood volume is protected.",
        "hs": "Aldosterone adds more sodium channels to the collecting duct, so more salt goes back into the blood, and potassium goes out in the urine instead.",
        "college": "Over 1–2 hours aldosterone induces SGK1, which keeps ENaC in the apical membrane, and increases Na⁺/K⁺-ATPase. Na⁺ reabsorption drives K⁺ and H⁺ secretion. Spironolactone and amiloride block this step.",
        "phd": "Gain-of-function ENaC mutations (Liddle syndrome) cause early, low-renin hypertension, showing how much blood pressure depends on this last 2–3% of filtered sodium."
      }
    }
  },
  "infection": {
    "journeys": {
      "splinter": {
        "name": "A splinter → bacteria → memory",
        "group": "First meeting",
        "blurb": "Bacteria ride in on a splinter in the hand. Mast cells raise the alarm and neutrophils rush in, while a dendritic cell carries the news up the arm to a lymph node in the armpit. There T and B cells take about a week to make the antibodies that finish the job, and the body remembers the germ.",
        "effect": "Cleared, and remembered"
      },
      "flu": {
        "name": "A flu virus → memory",
        "group": "First meeting",
        "blurb": "A flu virus lands in the nose and gets into the cells of its lining. Interferon slows it down, a dendritic cell carries it to a lymph node in the neck, and killer T cells and antibodies clear it in about a week, leaving memory cells behind.",
        "effect": "Flu cleared, and remembered"
      },
      "cold": {
        "name": "A cold virus → one strain remembered",
        "group": "First meeting",
        "blurb": "A rhinovirus from a door handle is rubbed into the nose. It grows in the cool lining at the back of the nose and harms few cells: the runny nose, sneezing and sore throat are the body’s own alarm. Antibodies clear it in about a week, but they know only this one of more than 160 kinds, which is why colds keep coming.",
        "effect": "Cleared; this one strain remembered"
      },
      "gut": {
        "name": "Salmonella → IgA in the gut",
        "group": "First meeting",
        "blurb": "Salmonella in an undercooked egg survives the stomach and slips through a gateway cell over a Peyer’s patch at the end of the small intestine. Neutrophils flood the gut wall, which gives the diarrhoea, while B cells in the patch learn to make IgA, travel round the body and come home to the gut to pour it onto the lining.",
        "effect": "Cleared, with IgA on guard in the gut"
      },
      "uti": {
        "name": "E. coli in the bladder → washed out",
        "group": "First meeting",
        "blurb": "E. coli from the gut climbs the short urethra into the bladder, grips its lining with hair-like pili and hides inside its surface cells. The lining calls in neutrophils, which spill into the urine, and every void washes bacteria out. It usually clears in days, but the bladder learns little, so it can happen again.",
        "effect": "Washed out, but little remembered"
      },
      "splinterVax": {
        "name": "A splinter, second time",
        "group": "Vaccinated, or met before",
        "blurb": "The same bacteria, but the body has met them before. Antibodies are already waiting in the blood, and memory cells answer within days instead of a week, so the bacteria are gone before an infection can take hold.",
        "effect": "Cleared in days"
      },
      "tetanusVax": {
        "name": "A garden thorn, after tetanus jabs",
        "group": "Vaccinated, or met before",
        "blurb": "A rose thorn pushes soil and tetanus spores deep into the hand. In the airless wound they wake and make one of the most poisonous substances known. Antitoxin left by childhood jabs is already waiting in the tissue fluid and grips the toxin before it can reach a nerve ending, so nothing happens at all.",
        "effect": "Toxin caught before it reached a nerve"
      },
      "fluVax": {
        "name": "A flu virus, after a flu jab",
        "group": "Vaccinated, or met before",
        "blurb": "The same flu virus after a flu vaccine. Antibodies made after the jab catch much of the virus before it gets into cells, and memory B and T cells answer in a day or two instead of a week, so the illness is milder or never starts.",
        "effect": "Stopped early"
      }
    },
    "stops": {
      "splinter": {
        "name": "A splinter breaks the skin",
        "ms": "A splinter pokes through your skin and carries a few bacteria in with it. Skin is a strong wall, so germs mostly get in where it is broken.",
        "hs": "The outer layer of the skin, dead cells packed with keratin, keeps out most germs. A splinter breaks through it and leaves bacteria in the warm, wet tissue underneath, where they can start to divide.",
        "college": "Breaching the epidermis puts bacteria into the dermis. In rich culture some bacteria double every 20–30 minutes; in tissue they grow more slowly, but a small dose can still become millions within a day if nothing stops it.",
        "phd": "Skin defends itself beyond the barrier: keratinocytes make antimicrobial peptides (β-defensins, cathelicidin LL-37), and the acidic, lipid-rich surface limits colonisation. Staphylococcus aureus and Streptococcus pyogenes are the usual causes of infected wounds and cellulitis."
      },
      "alarm": {
        "name": "Mast cells raise the alarm",
        "ms": "Guard cells in the skin notice the germs and send out alarm chemicals. Small blood vessels widen and leak, so the spot goes red, warm, swollen and sore.",
        "hs": "Mast cells release histamine and macrophages release cytokines. Nearby blood vessels widen and become leaky, so fluid and proteins pour into the tissue. That is inflammation: redness, heat, swelling and pain. Complement proteins from the blood start to coat the bacteria, marking them to be eaten (and can punch holes in some kinds).",
        "college": "Tissue macrophages and mast cells recognise bacterial molecules (lipoteichoic acid, lipopolysaccharide, flagellin) through Toll-like receptors. Histamine acts within minutes; TNF, IL-1 and chemokines such as IL-8 (CXCL8) follow. The complement fragments C3a and C5a add to the leak and call in neutrophils, and C3b coats the bacteria.",
        "phd": "Celsus named four signs of inflammation (rubor, calor, tumor, dolor); a fifth, loss of function, was added later and is often credited to Virchow. The early leak comes mainly from postcapillary venules, where histamine and bradykinin open gaps between endothelial cells, and complement can be set off on bacterial surfaces by the alternative and lectin pathways without any antibody."
      },
      "neutroRide": {
        "name": "Neutrophils ride to the rescue",
        "ms": "Your bone marrow keeps a store of white blood cells called neutrophils. The alarm calls them out, and they ride the blood to your hand.",
        "hs": "The bone marrow releases neutrophils from its reserve, and the blood carries them through the heart and lungs and out to the arm in under a minute. The marrow holds many times more neutrophils than the blood does.",
        "college": "Cytokines (G-CSF, IL-1, TNF) release mature neutrophils from the marrow reserve, so the blood count can rise within hours of an infection. A neutrophil circulates for only hours (a half-life of about 7–10 hours in the classic labelling studies) before it leaves for the tissues or is cleared.",
        "phd": "The marrow makes about 1–2 × 10¹¹ neutrophils a day. CXCR4 holds them in the marrow and CXCR2 lets them out, and G-CSF tips the balance. Deuterium labelling once suggested a lifespan in the blood of days rather than hours (Pillay et al., 2010), but that estimate is disputed."
      },
      "neutrophils": {
        "name": "Neutrophils swarm in",
        "ms": "Neutrophils squeeze out between the cells of the blood vessel wall, follow the trail of the germs and swallow them. Dead neutrophils and germs make pus.",
        "hs": "Neutrophils roll along the vessel wall, stick, and squeeze out into the tissue, following the alarm chemicals. They swallow bacteria (phagocytosis) and kill them with enzymes and bleach-like chemicals. Within hours they far outnumber the other immune cells there. Pus is mostly dead neutrophils.",
        "college": "Recruitment is a cascade: selectins slow the cells into rolling, chemokines activate their integrins (LFA-1, Mac-1), which bind ICAM-1 for firm arrest, and the cells crawl through the vessel wall (diapedesis). In the tissue they follow gradients of IL-8, C5a and bacterial peptides, engulf bacteria coated with complement, and kill them with the respiratory burst (NADPH oxidase) and granule enzymes.",
        "phd": "Neutrophils also cast nets of DNA studded with antimicrobial proteins (NETs). Faulty recruitment shows how vital this step is: in leukocyte adhesion deficiency (missing β2 integrins) wounds fill with bacteria but form no pus, and in chronic granulomatous disease (no NADPH oxidase) neutrophils arrive but cannot kill."
      },
      "dendritic": {
        "name": "A dendritic cell takes a sample",
        "ms": "A dendritic cell, a spiky messenger cell, swallows pieces of the germs. Then it sets off to tell the rest of the immune system.",
        "hs": "Dendritic cells sit in the skin like sentries. One swallows bits of bacteria, chops them up and shows the pieces (antigens) on its surface. Then it heads into a lymph vessel.",
        "college": "Danger signals make the dendritic cell mature: it loads bacterial peptides onto MHC class II, raises the costimulatory molecules CD80 and CD86, and switches on the chemokine receptor CCR7, which steers it into the lymphatics and on to the node’s T-cell zone.",
        "phd": "Skin has several dendritic-cell subsets: Langerhans cells in the epidermis, and cDC1 and cDC2 in the dermis. cDC2 mostly prime CD4⁺ helper T cells, while cDC1 cross-present antigen to CD8⁺ T cells. Ralph Steinman’s discovery of dendritic cells won a share of the 2011 Nobel Prize."
      },
      "dcLymph": {
        "name": "Up the lymph to the armpit",
        "ms": "The dendritic cell travels up a lymph vessel in your arm to a lymph node in your armpit. The trip takes about a day.",
        "hs": "Lymph from the hand flows up the arm to the nodes in the armpit (axillary nodes), carrying the dendritic cell with it. This is why an infected finger can give you a sore lump in the armpit.",
        "college": "Dendritic cells reach the draining node within about 1–2 days, entering through the subcapsular sinus and crawling into the paracortex. Bacteria and soluble antigen get there faster, within minutes to hours, carried by the lymph itself to the node’s macrophages and B-cell follicles.",
        "phd": "A red streak running up the limb (lymphangitis) means the infection is spreading along the lymph vessels, often with Streptococcus pyogenes, and needs antibiotics urgently. Lymph nodes act as filters, and their sinus macrophages trap many of the bacteria that reach them."
      },
      "tCell": {
        "name": "A T cell finds its match",
        "ms": "In the lymph node, the dendritic cell shows the germ pieces to T cells. Only a few have the right shape to fit. When one fits, it wakes up and makes thousands of copies of itself.",
        "hs": "Each T cell carries a receptor of one random shape, so only about one in a million naive T cells recognises a given antigen. The dendritic cell meets hundreds of T cells an hour until the right one binds. That helper T cell is switched on and divides again and again for several days.",
        "college": "Activation needs two signals: the T-cell receptor binding peptide on MHC (signal 1) and CD28 binding CD80 or CD86 (signal 2), plus cytokines that steer which kind of helper cell it becomes (signal 3). Activated cells make IL-2 and divide every 6–8 hours or so, growing a clone of thousands of cells over about a week.",
        "phd": "Two-photon imaging shows naive T cells scanning dendritic cells in brief contacts, then forming stable contacts lasting hours once they find their antigen (Mempel, Henrickson and von Andrian, 2004). Some helper cells become T follicular helper cells (Bcl-6, CXCR5) and move to the edge of the B-cell follicles."
      },
      "bCell": {
        "name": "B cells get help",
        "ms": "A B cell that sticks to the germ meets a helper T cell that knows the same germ. The T cell gives it the go-ahead, and the B cell starts to multiply.",
        "hs": "B cells catch whole bits of the germ with the antibodies on their surface. A B cell that has caught some shows pieces to a matching helper T cell at the edge of its follicle, and the T cell’s go-ahead makes it divide. Some of its daughters start making antibodies at once.",
        "college": "At the T–B border, matching helper T cells provide CD40L and cytokines (IL-21, IL-4). Some activated B cells become short-lived plasmablasts making IgM within days; others enter a germinal centre, where they mutate their antibody genes and switch class to IgG or IgA.",
        "phd": "In germinal centres, somatic hypermutation by the enzyme AID and selection by T follicular helper cells raise antibody affinity over weeks (affinity maturation). Polysaccharides can activate B cells without T-cell help, but then give mainly IgM and little memory, which is why polysaccharide vaccines for young children are joined to a protein (conjugate vaccines)."
      },
      "plasma": {
        "name": "Plasma cells make antibodies",
        "ms": "Some B cells turn into antibody factories called plasma cells. Each one makes thousands of antibodies every second, all shaped to stick to this germ.",
        "hs": "Plasma cells are B cells packed with machinery for making protein. Each makes thousands of antibody molecules a second. The first antibodies, IgM, appear about 5–7 days after the infection starts; better-fitting IgG antibodies follow in the second week.",
        "college": "A plasma cell secretes roughly 2,000 antibody molecules a second. In a first (primary) response, IgM appears in the blood after about a week and class-switched IgG peaks at about two weeks. Antibodies neutralise toxins, stop bacteria sticking, set off complement and coat bacteria for phagocytes (opsonisation).",
        "phd": "Antibody-secreting cells peak in the blood about a week after antigen exposure, then die or migrate; some settle in the bone marrow as long-lived plasma cells (guided by CXCR4, and kept alive by niches rich in APRIL and IL-6), which can keep making antibody for decades."
      },
      "abRide": {
        "name": "Antibodies ride the blood",
        "ms": "The antibodies leave the lymph node in the lymph, join the blood near your neck, and are pumped back to your hand.",
        "hs": "Lymph from the node drains into a vein at the base of the neck. The antibodies mix into the plasma and the heart pumps them round the body, so they reach the infected hand within a minute.",
        "college": "Efferent lymph carries antibodies (and activated lymphocytes) to the venous angle. In inflamed tissue the leaky venules let plasma proteins, antibodies included, out where they are needed. IgG lasts about three weeks in the blood.",
        "phd": "IgG’s long half-life comes from the neonatal Fc receptor (FcRn), which rescues it from breakdown inside endothelial cells and returns it to the blood; the same receptor carries IgG across the placenta. Drugs that block FcRn lower IgG levels in autoimmune diseases such as myasthenia gravis."
      },
      "clearSplinter": {
        "name": "Bacteria cleared",
        "ms": "Antibodies stick all over the bacteria, so they are easy to find and eat. The last germs are cleared, the swelling goes down and the skin heals.",
        "hs": "Bacteria coated in antibodies and complement are swallowed much faster by neutrophils and macrophages. Once the germs are gone the inflammation calms down, macrophages clean up the dead cells, and the wound heals.",
        "college": "Opsonised bacteria bind Fc receptors and complement receptors (CR3) on phagocytes, which greatly speeds uptake. As the bacteria disappear, resolution is active: neutrophils die by apoptosis, macrophages eat them and switch to making IL-10 and TGF-β, and lipid mediators (lipoxins, resolvins) stop more cells coming in.",
        "phd": "Most small wounds are cleared by innate immunity alone within a day or two; the adaptive response matters when bacteria survive that first wave. When resolution fails, inflammation becomes chronic, and an abscess forms when neutrophils and fibrin wall off an infection the body cannot clear, which is why abscesses usually need draining."
      },
      "memory": {
        "name": "Memory cells remember",
        "ms": "Most of the new T and B cells die once the germ is gone, but some stay on as memory cells. Next time the same germ comes along, they recognise it at once.",
        "hs": "After the infection, about nine in ten of the new immune cells die off. The survivors are memory B and T cells, which can live for years, and plasma cells in the bone marrow, which keep making a little antibody. Together they make the next meeting with the germ much faster. This is how vaccines work.",
        "college": "After the peak, the expanded clone contracts by 90–95%. Memory cells are more numerous than the naive cells they came from, respond with less costimulation, and memory B cells already carry switched, high-affinity antibodies. Long-lived plasma cells keep antibody levels up for years without any new exposure.",
        "phd": "Antibodies after some infections and vaccines last for decades (in one study they were essentially lifelong after measles and had a half-life of about 11 years after tetanus vaccination; Amanna, Carlson and Slifka, 2007), while others fade within months. Tissue-resident memory T cells stay in the skin or airway where the infection was, as a first line of defence."
      },
      "abReady": {
        "name": "Antibodies already waiting",
        "ms": "This time your body has met these bacteria before. Antibodies left over from last time are already in your blood. They leak into the sore spot and grab the bacteria straight away.",
        "hs": "After a first meeting (or a vaccine), plasma cells in the bone marrow keep making antibodies. When the vessels around the splinter leak, these antibodies come out with the fluid and coat the bacteria within the first hour or two, so neutrophils can eat them much faster.",
        "college": "Pre-existing IgG crosses the leaky inflamed venules with the plasma, opsonises the bacteria and sets off complement through the classical pathway from the start. Phagocytosis becomes far more efficient, so the dose can be cleared before it grows.",
        "phd": "How well this works depends on the germ: antibodies protect strongly against toxins (tetanus, diphtheria) and encapsulated bacteria (pneumococcus, Hib), but natural immunity to Staphylococcus aureus is weak and short-lived, and despite many trials there is still no vaccine against it."
      },
      "memoryRecall": {
        "name": "Memory cells answer fast",
        "ms": "Memory cells in the lymph node spot the germ much faster than the first time. Within a day or two, lots of new antibodies are on their way.",
        "hs": "There are far more memory B and T cells than the few naive cells that started the first response, and they wake up faster. Memory B cells turn into plasma cells within days and make IgG straight away, in much bigger amounts than the first time.",
        "college": "A secondary response starts within 1–3 days, reaches antibody levels 10–100 times higher than the primary one, is mostly IgG (or IgA) from the start, and binds more tightly, because the memory B cells have already been through affinity maturation.",
        "phd": "Memory B cells mostly turn straight into plasma cells rather than re-entering germinal centres. A recall response can be blunted when plenty of existing antibody covers the antigen (epitope masking), one reason why booster doses are spaced out."
      },
      "clearFast": {
        "name": "Cleared in days",
        "ms": "The germs are gone in a few days, often before you even feel ill. That is what a vaccine or an earlier infection gives you.",
        "hs": "With antibodies and memory cells ready, the infection is stopped in days instead of a week or two, and it is often so small that you never notice it. The memory cells get a boost, too.",
        "college": "The secondary response clears the infection before it grows big enough to cause symptoms, or shortens and softens the illness. Each meeting boosts the memory pool, which is the idea behind booster doses.",
        "phd": "Protection is a spectrum: sterilising immunity (no infection at all) needs neutralising antibody where the germ gets in, whereas memory T cells and recall responses more often prevent severe disease than infection itself, as with influenza and SARS-CoV-2."
      },
      "inhale": {
        "name": "A flu virus lands in the nose",
        "ms": "Someone sneezes, and you breathe in a tiny droplet with flu viruses in it. They land on the lining of your nose.",
        "hs": "Flu spreads in droplets and tiny aerosols from coughs, sneezes and breath, and on hands that touch the nose. The virus lands on the moist lining of the nose and throat. Mucus and beating cilia sweep many particles away, but some get through.",
        "college": "Influenza A and B are enveloped RNA viruses. Their haemagglutinin binds sialic acid on airway epithelial cells, and their neuraminidase cuts a way through the sialic acid–rich mucus. The incubation period is 1–4 days, about 2 on average.",
        "phd": "Human influenza viruses prefer α2,6-linked sialic acids, common in the upper airway, whereas bird flu viruses prefer α2,3-linked ones, found deeper in the human lung. This helps explain why bird flu spreads poorly between people but can cause severe pneumonia."
      },
      "infect": {
        "name": "The virus copies itself",
        "ms": "The virus gets inside a cell in your nose and turns it into a virus factory. After a few hours the cell lets out thousands of new viruses.",
        "hs": "Inside a cell, the virus uses the cell’s own machinery to copy its genes and build new viruses. After about 6–8 hours each infected cell releases thousands of new viruses, which infect the cells around it.",
        "college": "The virus enters by endocytosis; the acid endosome makes haemagglutinin fuse the membranes and release the 8 RNA segments, which are copied in the nucleus. New virions bud from the cell surface after about 6 hours and neuraminidase cuts them free. The amount of virus in the nose peaks 1–2 days after infection.",
        "phd": "Neuraminidase inhibitors (oseltamivir, zanamivir) trap new virions on the cell surface and work best within 48 hours of symptoms, while baloxavir blocks the viral endonuclease (cap-snatching). Swapping of RNA segments between strains (reassortment) can create pandemic viruses."
      },
      "interferon": {
        "name": "Interferon: an early defence",
        "ms": "Infected cells send out a warning called interferon. It tells the cells next door to defend themselves and calls in killer cells. You start to feel ill: a sore throat, a fever, aches.",
        "hs": "Interferons make nearby cells switch on antiviral genes, so the virus spreads more slowly. Natural killer cells destroy infected cells. Cytokines reach the brain and turn up the body’s thermostat, giving fever, tiredness and aches: signs that the immune system is at work.",
        "college": "Infected cells sense viral RNA through RIG-I (and neighbouring cells through TLR3 and TLR7) and release type I and type III interferons, which switch on hundreds of interferon-stimulated genes (MxA, IFITM3, OAS). IL-1, IL-6 and TNF act on the hypothalamus through prostaglandin E2 to raise the temperature set-point.",
        "phd": "Rare inherited defects in interferon signalling (IRF7, IRF9) cause life-threatening influenza in otherwise healthy children, and autoantibodies against type I interferons account for a share of severe COVID-19 in adults (Bastard et al., 2020)."
      },
      "dcFlu": {
        "name": "To a lymph node in the neck",
        "ms": "A dendritic cell picks up pieces of the virus and travels in the lymph to a lymph node in your neck. That is why the glands in your neck can swell when you have flu.",
        "hs": "Lymph from the nose and throat drains to the lymph nodes of the neck (cervical nodes). Dendritic cells carry pieces of the virus there, ready to show them to T cells.",
        "college": "Airway dendritic cells take up virus or dead infected cells, mature, switch on CCR7 and migrate within a day or two to the draining cervical nodes (or, from the lungs, the mediastinal nodes). They present viral peptides on MHC class I as well as class II, so they can activate killer as well as helper T cells.",
        "phd": "Cross-presentation by cDC1 cells lets dendritic cells activate CD8⁺ T cells even when they are not infected themselves, and migratory dendritic cells also hand antigen over to node-resident ones. Swollen, tender nodes reflect lymphocytes being held back and dividing there."
      },
      "tCellFlu": {
        "name": "Killer and helper T cells",
        "ms": "In the lymph node, T cells that match the virus wake up and multiply. Killer T cells head off to the nose to destroy infected cells. Helper T cells help B cells make antibodies.",
        "hs": "Two kinds of T cell are switched on. Helper T cells (CD4⁺) organise the response and help B cells. Killer T cells (CD8⁺) multiply into an army, leave the node and travel to the nose and airways, where they kill infected cells before those can release more virus.",
        "college": "Virus-specific CD8⁺ T cells expand for about a week and reach the airways from around day 5–7, where they kill infected cells with perforin and granzymes and release IFN-γ. Many recognise internal viral proteins such as the nucleoprotein, which change little from one strain to the next.",
        "phd": "Because T-cell targets in the internal proteins are conserved, pre-existing CD8⁺ T cells were linked to milder illness in the 2009 H1N1 pandemic (Sridhar et al., 2013), and T-cell-inducing “universal” flu vaccines aim to exploit this."
      },
      "abFlu": {
        "name": "Antibodies to the nose",
        "ms": "Antibodies from the lymph node ride the lymph into the blood, and the heart pumps them up to the lining of your nose.",
        "hs": "Antibodies pour into the blood and reach the lining of the nose and airways. There a special kind, IgA, made by plasma cells just under the lining, is pumped out onto the surface, into the mucus, where it meets the virus first.",
        "college": "Serum IgG reaches the airway mainly by leaking across the lining, more in the lungs than in the nose, while secretory IgA is made by plasma cells just under the lining and carried across the epithelium into the mucus by the polymeric immunoglobulin receptor.",
        "phd": "Neutralising antibodies mostly target the head of haemagglutinin and stop it binding sialic acid. That region mutates fastest (antigenic drift), which is why flu vaccines are updated every year. Antibodies to the more conserved stalk are rarer but act on more strains."
      },
      "clearFlu": {
        "name": "Flu cleared",
        "ms": "Antibodies stop the viruses, and killer T cells finish off the infected cells. After about a week you start to feel better.",
        "hs": "Antibodies neutralise the virus so it can’t infect more cells, and killer T cells remove the cells already infected. The fever usually goes in 3–4 days and most people feel better within a week, though a cough and tiredness can last two weeks or more.",
        "college": "Adults usually stop shedding virus within 5–7 days (children and people with weak immunity shed for longer). The damaged airway lining is rebuilt from basal cells over a few weeks, which is why a dry cough often lingers.",
        "phd": "Most influenza deaths come from viral pneumonia, secondary bacterial pneumonia (pneumococcus, Staphylococcus aureus) or worsening heart and lung disease, mostly in older people. The immune response itself can harm the lung when it is too strong, as in the cytokine storm of H5N1 infection."
      },
      "vaxNeutralise": {
        "name": "Vaccine antibodies are waiting",
        "ms": "This time you had a flu jab. Antibodies from the vaccine are waiting, and they catch many of the viruses before they get into your cells.",
        "hs": "A flu vaccine shows your immune system the virus’s haemagglutinin without making you ill, so you already have antibodies and memory cells. Antibodies in the lining of the nose and airways block many viruses before they can infect a cell.",
        "college": "Injected inactivated vaccines mainly raise serum IgG against haemagglutinin, which protects the lungs well and the nose less. A haemagglutination-inhibition titre of 1:40 or more is linked to about half the risk of infection.",
        "phd": "Seasonal vaccine effectiveness against medically attended influenza is typically 40–60% when the strains match, lower in older people and after antigenic drift. The nasal live attenuated vaccine also raises mucosal IgA and T cells. The strains are chosen twice a year, for each hemisphere, on WHO recommendations."
      },
      "inhaleCold": {
        "name": "A cold virus reaches the nose",
        "ms": "You touch a door handle that someone with a cold touched, then rub your nose. Tiny cold viruses ride in on your finger and land on the wet lining inside your nose.",
        "hs": "Most colds are caused by rhinoviruses. They spread in droplets from coughs and sneezes, and by hands: from a runny nose to a surface or another hand, then to your own nose or eyes. Rhinoviruses grow best at about 33–35 °C, the temperature inside the nose, which is why they stay in the nose and throat rather than going deeper.",
        "college": "Rhinoviruses are small non-enveloped positive-strand RNA picornaviruses, in three species (A, B and C) with more than 160 types. Most A and B types bind ICAM-1 on nasal epithelial cells (the ‘major group’), a minority bind the LDL receptor, and rhinovirus C uses CDHR3. Being non-enveloped, they survive on skin and surfaces for hours, so hands carry them as well as droplets and aerosols do.",
        "phd": "Experimental studies disagree on the main route: Gwaltney and Hendley showed that self-inoculation from contaminated fingers onto the nasal or conjunctival mucosa transmits rhinovirus efficiently, while Dick and colleagues found aerosol transmission dominant among volunteers playing cards with infected men. The infectious dose is very small. Temperature-dependent replication has been tied to a weaker interferon response at nasal temperature (Foxman et al. 2015). Key sources: Jacobs et al. 2013 (Clin Microbiol Rev); Heikkinen and Järvinen 2003 (Lancet)."
      },
      "coldInfect": {
        "name": "The virus copies itself",
        "ms": "The virus gets into a few cells of the nose lining and uses them to make thousands of copies of itself. You don’t feel anything yet.",
        "hs": "Inside a cell the virus turns the cell’s machinery to making new viruses. Within about a day the first new viruses are released and infect neighbouring cells. Unlike flu, a rhinovirus infects only a small share of the lining cells and kills few of them.",
        "college": "After receptor binding and uncoating, the RNA genome is translated as one polyprotein, cleaved by the viral proteases 2A and 3C, and copied by the viral RNA polymerase 3D. Shedding starts within about a day and peaks around days 2–3. Biopsies show patchy infection of a small fraction of ciliated epithelial cells with little cytopathic damage, in contrast with influenza.",
        "phd": "The scarcity of cell death in natural infection led to the view that rhinovirus illness is largely immunopathological. Viral proteases cleave host translation factors and nuclear pore proteins, and 3C interferes with interferon signalling. Rhinovirus is detected in a substantial share of asymptomatic people, especially children, which complicates attributing illness to it. Key sources: Jacobs et al. 2013 (Clin Microbiol Rev); Winther et al. 1986 (JAMA) on nasal biopsies."
      },
      "coldSymptoms": {
        "name": "A runny nose: the body’s alarm",
        "ms": "Now you feel it: a tickly throat, sneezing and a runny nose. These are not the virus hurting you. They are your body raising the alarm, washing the nose and bringing in helpers.",
        "hs": "Infected cells release alarm signals (cytokines). They widen the small vessels so the nose swells and leaks fluid, make the glands pour out mucus and call in neutrophils. Bradykinin makes the throat sore. The mucus turns thick, yellow or green as neutrophils fill it: a sign of the immune system at work, not of a bacterial infection, so it does not need antibiotics. Symptoms start a day or two after infection and are worst on days 2–3.",
        "college": "Infected epithelium releases IL-8 (CXCL8), IL-6, IL-1β and type I and III interferons; kinins (bradykinin) rise in nasal secretions and correlate with symptoms. Vasodilatation, plasma leakage and glandular secretion give rhinorrhoea and congestion; neutrophil myeloperoxidase colours the mucus. Sneezing is a trigeminal reflex. Fever is unusual in adults. A cold usually lasts 7–10 days, and a cough can persist longer.",
        "phd": "Nasal lavage IL-8 concentrations track symptom scores in experimental colds (Turner et al. 1998), and intranasal bradykinin reproduces sore throat and nasal obstruction. Antihistamines help little beyond their anticholinergic drying effect, consistent with kinins rather than histamine being central. Rhinovirus triggers most asthma and COPD exacerbations, in part through impaired interferon responses of asthmatic epithelium (Wark et al. 2005). Key sources: Heikkinen and Järvinen 2003 (Lancet); Jacobs et al. 2013 (Clin Microbiol Rev)."
      },
      "clearCold": {
        "name": "Cold cleared",
        "ms": "After about a week the antibodies and T cells have caught the last of the virus. The nose stops running and the cells that were lost are replaced.",
        "hs": "Antibodies in the blood and IgA on the lining of the nose bind the virus so it can no longer enter cells, and T cells clear the infected cells. Most colds are gone within 7–10 days, though a cough can linger. Antibiotics don’t help because colds are caused by viruses. Rest, fluids and paracetamol or ibuprofen for aches are what help.",
        "college": "Serum neutralising IgG and nasal secretory IgA rise from about 1–2 weeks and are strain-specific; viral shedding falls over the first week but low-level shedding can last up to 2–3 weeks. Recovery of the ciliated epithelium and mucociliary clearance takes some weeks. Secondary bacterial sinusitis or otitis media complicates a minority, more often in children.",
        "phd": "Pre-existing serotype-specific neutralising antibody protects against infection and illness on challenge, but heterotypic protection is weak, which together with the number of types explains frequent reinfection. Clearance can begin before the antibody rise, implicating innate and T-cell responses. Key sources: Jacobs et al. 2013 (Clin Microbiol Rev); Heikkinen and Järvinen 2003 (Lancet)."
      },
      "coldMemory": {
        "name": "Remembered: this one strain",
        "ms": "Memory cells now remember this cold virus. But there are more than 160 kinds of cold virus, and the memory only fits this one. That is why you can catch a cold again and again.",
        "hs": "Memory B and T cells and antibodies against this rhinovirus last for years, so it is unlikely to make you ill again. But each of the 160 or so types has a different coat, and antibodies to one barely recognise the others. Adults catch two or three colds a year and young children six to eight. It is also why there is no cold vaccine.",
        "college": "Protective immunity is directed at the variable capsid proteins VP1–VP3, so it is largely type-specific. The diversity of types (A, B and C) and their co-circulation, with several types active in a community each season, defeat a monovalent vaccine. Polyvalent inactivated vaccines covering 25–50 types have induced neutralising antibody in primates, but none is licensed.",
        "phd": "Attempts at broadly protective vaccines target conserved regions (VP4, the N-terminus of VP1) or T-cell epitopes, with limited success so far. A 50-valent inactivated rhinovirus vaccine induced broad neutralising antibody in rhesus macaques (Lee et al. 2016, Nature Communications). Key sources: Jacobs et al. 2013 (Clin Microbiol Rev); Heikkinen and Järvinen 2003 (Lancet)."
      },
      "salmonellaIleum": {
        "name": "Salmonella reaches the gut",
        "ms": "An undercooked egg carries a few Salmonella bacteria. Most are killed by the acid in the stomach, but some get through and travel down the small intestine to its end.",
        "hs": "Salmonella is caught from undercooked eggs, chicken and meat, or from food handled with unwashed hands. Stomach acid kills most of it, so it takes a fairly large number of bacteria to cause illness, and people whose stomach acid is reduced by medicines are more easily infected. The survivors move down to the last part of the small intestine, the ileum, where they meet the gut’s own lymph tissue. Illness starts about 12 to 72 hours after the meal.",
        "college": "Non-typhoidal Salmonella enterica serovars (Enteritidis, Typhimurium) cause gastroenteritis after an incubation of about 6–72 hours, usually 12–36. Gastric acid is the first barrier, and acid suppression, recent antibiotics (which reduce colonisation resistance from the microbiota) and young or old age raise the risk. Salmonella’s acid tolerance response helps a fraction survive. Bile in the small intestine regulates its invasion genes.",
        "phd": "The infectious dose varies widely with the food matrix (fatty foods such as chocolate and cheese protect bacteria from acid) and host factors; outbreak data suggest doses below 10³ can cause illness. Colonisation resistance by the microbiota, including short-chain fatty acids and competition for nutrients, is lost after antibiotics, which is exploited in the streptomycin-pretreated mouse model. Key sources: Haraga, Ohlson and Miller 2008 (Nat Rev Microbiol); Murphy’s Janeway’s Immunobiology (10th ed.)."
      },
      "mCell": {
        "name": "Through a gateway cell",
        "ms": "The gut wall has special gateway cells that let the immune system peek at what is in the gut. Salmonella sneaks in through one of these gates into a patch of immune cells.",
        "hs": "Above each Peyer’s patch the gut lining has M cells, which have no thick mucus or brush border and pass samples of the gut contents to the immune cells underneath. Salmonella uses this route on purpose. It injects its own proteins into the cell with a tiny needle, which makes the cell swallow it.",
        "college": "M (microfold) cells in the follicle-associated epithelium transcytose particles and microbes to the subepithelial dome of the Peyer’s patch, where dendritic cells and macrophages wait. Salmonella invades M cells and enterocytes using its SPI-1 type III secretion system, whose effectors (such as SopE and SipA) rearrange the host cell’s actin to make it engulf the bacterium. Inside cells it survives in a Salmonella-containing vacuole using a second system, SPI-2.",
        "phd": "M cells express glycoprotein 2, which binds FimH-positive bacteria, and their differentiation depends on RANKL and the transcription factor Spi-B. Salmonella can also be sampled directly by dendritic cells extending dendrites between enterocytes (Rescigno et al. 2001). SPI-1 effectors also trigger inflammation through Rho GTPases and NOD1, which Salmonella exploits. Key sources: Haraga, Ohlson and Miller 2008 (Nat Rev Microbiol); Mabbott et al. 2013 (Mucosal Immunol)."
      },
      "gutAlarm": {
        "name": "Neutrophils flood the gut wall",
        "ms": "The gut wall sounds the alarm, and neutrophils rush in from the blood. The fight makes the gut wall swollen and leaky, and you get stomach cramps, a fever and diarrhoea.",
        "hs": "Infected lining cells and macrophages release alarm chemicals that call huge numbers of neutrophils into the gut wall and onto its surface. The inflamed wall leaks fluid and salt into the gut, giving diarrhoea, cramps and often a fever that lasts four to seven days. The main danger is losing water, so drinking enough (oral rehydration solution if needed) is the main treatment, and most healthy adults don’t need antibiotics.",
        "college": "Epithelial and macrophage sensing (TLR5 for flagellin, NOD1 and NOD2, the NLRC4 inflammasome) drives IL-8 (CXCL8), IL-1β and IL-23 → IL-22 and IL-17, recruiting neutrophils and inducing antimicrobial peptides. The result is an inflammatory diarrhoea, often with neutrophils in the stool. Antibiotics are kept for severe illness, infants, older or immunocompromised people, or invasive disease, because in uncomplicated cases they don’t shorten illness and can prolong carriage.",
        "phd": "Salmonella profits from the inflammation it provokes: neutrophil-generated reactive oxygen species oxidise thiosulphate to tetrathionate, which Salmonella can respire and commensal anaerobes cannot, giving it a growth edge in the inflamed gut (Winter et al. 2010, Nature). Lipocalin-2 and calprotectin sequester iron and zinc, but Salmonella resists both. Key sources: Haraga, Ohlson and Miller 2008 (Nat Rev Microbiol); Winter et al. 2010 (Nature)."
      },
      "dcGut": {
        "name": "To the gut’s lymph nodes",
        "ms": "A dendritic cell picks up pieces of the Salmonella and carries them along the gut’s lymph vessels to lymph nodes tucked in the tissue that holds the gut in place.",
        "hs": "Dendritic cells in the patch show Salmonella pieces to T and B cells right there, and others carry them through the lymph to the mesenteric lymph nodes, in the sheet of tissue that holds the intestine. These nodes act as a firewall: they stop bacteria from the gut from spreading into the rest of the body.",
        "college": "CD103⁺ dendritic cells migrate via afferent lymphatics to the mesenteric lymph nodes in a CCR7-dependent way and prime naive T and B cells there, while antigen is also presented in the Peyer’s patch itself. The mesenteric nodes contain bacteria that cross the epithelium, so systemic spread is rare in healthy hosts but more common in infants, older people and those with impaired immunity.",
        "phd": "Macpherson and Uhr (2004, Science) showed that dendritic cells carry live commensal bacteria only as far as the mesenteric lymph nodes, which therefore act as a barrier between mucosal and systemic immunity. Gut dendritic cells express RALDH and make retinoic acid, which imprints gut-homing receptors on the lymphocytes they prime. Key sources: Macpherson and Uhr 2004 (Science); Murphy’s Janeway’s Immunobiology (10th ed.)."
      },
      "igaSwitch": {
        "name": "B cells learn to make IgA",
        "ms": "In the gut’s lymph tissue, B cells are told to make a special antibody for the gut called IgA. They are also given an address label: ‘come back to the gut’.",
        "hs": "Most B cells first make IgM. Here, signals from helper T cells and from the gut itself tell them to switch to making IgA, the antibody made for wet surfaces like the gut. Vitamin A from food, turned into retinoic acid by the gut’s dendritic cells, gives the new cells receptors that will steer them back to the gut wall. The body makes more IgA than all its other antibodies put together.",
        "college": "Class switch recombination to IgA in Peyer’s patches and mesenteric nodes is driven by TGF-β with T follicular helper cells (CD40L, IL-21), and partly T-independently by APRIL and BAFF. Retinoic acid induces the integrin α4β7 and the chemokine receptor CCR9 on the activated B cells and plasmablasts, which bind MAdCAM-1 on gut venules and CCL25 made by the small-intestinal epithelium. Adults make several grams of IgA a day.",
        "phd": "Retinoic acid from gut dendritic cells is required for the gut-homing imprint (Iwata et al. 2004; Mora et al. 2006, Science), and vitamin A deficiency depletes IgA plasma cells in the lamina propria. Germinal centres in Peyer’s patches are chronically active, driven by the microbiota. Key sources: Mora et al. 2006 (Science); Macpherson et al. 2008 (Mucosal Immunol); Murphy’s Janeway’s Immunobiology (10th ed.)."
      },
      "homeGut": {
        "name": "Out and back home to the gut",
        "ms": "The new IgA-making cells leave in the lymph, ride the blood all the way round the body, and use their address label to come back and settle in the wall of the gut.",
        "hs": "The young plasma cells leave the nodes in the lymph, climb the thoracic duct and join the blood at the base of the neck. They circulate round the whole body, but only stick to the vessels of the gut wall, where their homing receptors fit. There they settle just under the lining, close to where the germ was met.",
        "college": "Plasmablasts leave via efferent lymph and the thoracic duct, circulate, and extravasate into the lamina propria through α4β7–MAdCAM-1 adhesion and CCR9–CCL25 signalling. The common mucosal immune system means some IgA plasmablasts primed in the gut also reach other mucosae, such as the mammary gland, which is how breast milk carries IgA against the mother’s gut microbes.",
        "phd": "Anti-α4β7 antibody (vedolizumab) blocks lymphocyte homing to the gut and is used in inflammatory bowel disease, which shows the specificity of this address system in humans. Gut-derived IgA plasmablasts can be detected in blood about a week after oral vaccination or infection, peaking at 7–10 days, and this is used to measure mucosal vaccine responses. Key sources: Mora et al. 2006 (Science); Murphy’s Janeway’s Immunobiology (10th ed.)."
      },
      "siga": {
        "name": "IgA poured onto the lining",
        "ms": "The plasma cells in the gut wall make IgA, and the lining cells carry it across and pour it out onto the inside of the gut. There it grabs the Salmonella before it can get in, and you get better.",
        "hs": "Plasma cells under the lining make IgA in pairs. A receptor on the lining cells picks the pairs up, carries them through the cell and releases them into the gut with a piece of the receptor still attached, which protects them from being digested. This secretory IgA coats bacteria and stops them from sticking to and entering the lining. With it, and with neutrophils, most people clear Salmonella in four to seven days, though they can carry it in the stool for some weeks.",
        "college": "Dimeric IgA, joined by the J chain, binds the polymeric immunoglobulin receptor (pIgR) on the basolateral surface of enterocytes, is transcytosed and cleaved at the apical surface, leaving the secretory component bound. Secretory IgA works mainly by immune exclusion: it agglutinates and entraps bacteria in mucus without triggering inflammation, as it fixes complement poorly. Faecal shedding of non-typhoidal Salmonella lasts about five weeks on average and is longer after antibiotics.",
        "phd": "IgA can enchain dividing bacteria, so that daughter cells stay linked and are cleared with the faeces, which reduces colonisation and the emergence of invasive clones (Moor et al. 2017, Nature). IgA-deficient people (about 1 in 600 white Europeans) are mostly well because IgM can be secreted by pIgR instead. Key sources: Moor et al. 2017 (Nature); Macpherson et al. 2008 (Mucosal Immunol)."
      },
      "gutMemory": {
        "name": "Gut memory, for a while",
        "ms": "Some IgA-making cells and memory cells stay behind in the gut and its nodes. They give some protection against this Salmonella, but not perfect and not forever.",
        "hs": "Memory B cells and long-lived plasma cells in the gut wall keep some IgA against this Salmonella. The protection is real but partial: there are many kinds of Salmonella, and gut immunity fades faster than the memory left in the blood by a jab. That is why vaccines given by mouth, like the cholera and typhoid ones, protect for a limited number of years.",
        "college": "Memory B cells persist in Peyer’s patches and mesenteric nodes, and IgA plasma cells in the lamina propria can be long-lived. Protection is largely serovar-specific. Oral typhoid (Ty21a) and cholera vaccines induce secretory IgA and protect for a few years, while systemic infection with typhoidal Salmonella relies more on T-cell (Th1) and IgG immunity. Non-typhoidal Salmonella in healthy adults rarely recurs from the same source.",
        "phd": "Lamina propria IgA plasma cells can persist for decades in humans, as shown by their carbon-14 dating and by antigen-specific cells after rotavirus exposure (Landsverk et al. 2017, J Exp Med), though their specificities are dominated by the microbiota. Re-exposure re-engages germinal centres in Peyer’s patches, where memory B cells are re-selected (Bergqvist et al. 2013). Key sources: Landsverk et al. 2017 (J Exp Med); Murphy’s Janeway’s Immunobiology (10th ed.)."
      },
      "utiClimb": {
        "name": "E. coli climbs the urethra",
        "ms": "E. coli bacteria that normally live in the gut find their way to the opening of the urethra, the tube urine leaves by. Slowly, they climb up it into the bladder.",
        "hs": "Most urinary infections are caused by E. coli from the person’s own gut. The bacteria settle around the opening of the urethra and climb up into the bladder. Women get many more bladder infections than men because a woman’s urethra is only about 4 cm long and its opening is close to the anus; a man’s is about 20 cm.",
        "college": "Uropathogenic E. coli (UPEC) causes about three-quarters of uncomplicated cystitis; others include Klebsiella, Proteus, Enterococcus and Staphylococcus saprophyticus. Infection ascends from colonisation of the periurethral area and vaginal introitus, which sexual intercourse, spermicides and low oestrogen after the menopause promote. Up to half of women have at least one urinary infection in their lifetime.",
        "phd": "UPEC strains carry pathogenicity islands encoding adhesins (type 1 and P pili), toxins (α-haemolysin, CNF1) and siderophores, and are phylogenetically mostly from group B2. The gut is the reservoir, and the same strain is often found in stool and urine. Key sources: Flores-Mireles et al. 2015 (Nat Rev Microbiol); Foxman 2014 (Infect Dis Clin North Am)."
      },
      "fimbriae": {
        "name": "Gripping the bladder lining",
        "ms": "Normally urine washes germs out. But these bacteria have tiny hooks on their surface, and they hook on to the lining of the bladder so the urine can’t wash them away.",
        "hs": "Each time you urinate, bacteria are washed out, so to stay the bacteria must hold on. E. coli has hundreds of hair-like pili, each tipped with a protein that grabs sugars on the bladder’s surface cells. Drinking more and urinating often helps wash them out before they get a grip.",
        "college": "Type 1 pili end in the adhesin FimH, which binds mannose on uroplakin Ia on the superficial umbrella cells of the urothelium. FimH forms a catch bond that strengthens under the shear of flowing urine. P pili (PapG), which bind globosides in the kidney, matter more in pyelonephritis. Uromodulin (Tamm–Horsfall protein) in urine carries mannose and acts as a decoy that binds type 1 pili.",
        "phd": "Small-molecule mannosides that block FimH reduce bladder colonisation in mice and are in development as non-antibiotic treatments; D-mannose itself has been studied, but a 2024 UK trial found it did not prevent recurrence. Uromodulin-knockout mice are more susceptible to type 1-piliated E. coli. Key sources: Flores-Mireles et al. 2015 (Nat Rev Microbiol); Mulvey et al. 1998 (Science)."
      },
      "ibc": {
        "name": "Hiding inside the lining",
        "ms": "Some bacteria push inside the big flat cells that line the bladder. There they multiply in a hidden ball, safe from the immune system for a while.",
        "hs": "Gripping the cells makes them swallow some of the bacteria. Inside, the bacteria multiply into clumps of thousands, hidden from antibodies and neutrophils. The bladder fights back by shedding its infected surface cells into the urine, which removes many bacteria but exposes the cells underneath.",
        "college": "FimH binding triggers invasion of umbrella cells, where UPEC forms intracellular bacterial communities (IBCs), biofilm-like aggregates that later burst out as filamentous bacteria. Infected umbrella cells exfoliate by apoptosis, and some bacteria persist in deeper transitional cells as quiescent intracellular reservoirs, a proposed source of recurrence with the same strain.",
        "phd": "IBCs were described in mice (Anderson et al. 2003, Science) and then seen in exfoliated cells in the urine of women with cystitis (Rosen et al. 2007, PLoS Med). Quiescent reservoirs survive antibiotic courses that sterilise the urine and can re-emerge when the urothelium is injured. Key sources: Anderson et al. 2003 (Science); Flores-Mireles et al. 2015 (Nat Rev Microbiol)."
      },
      "utiAlarm": {
        "name": "The bladder sounds the alarm",
        "ms": "The bladder lining notices the bacteria and sends out alarm signals. Now it burns when you pee, and you feel you need to go all the time, even when there is little to come out.",
        "hs": "Bladder cells sense a molecule on the bacteria’s outer coat and send out chemical alarm signals that call neutrophils and make the lining inflamed. The inflamed lining gives the symptoms of cystitis: burning on passing urine, needing to go often and urgently, and a dull ache low in the belly. A high fever or pain in the back would mean the infection has climbed to the kidney, which needs a doctor quickly.",
        "college": "Urothelial TLR4, with CD14, senses lipopolysaccharide and drives IL-6 and IL-8 (CXCL8) secretion; IL-6 appears in urine and can cause a mild acute-phase response. Mast cells release histamine and TNF. Afferent C fibres sensitised by inflammation give urgency, frequency and dysuria. Fever, loin pain and rigors point to pyelonephritis, where P-piliated strains predominate.",
        "phd": "Mice lacking TLR4 (C3H/HeJ) fail to recruit neutrophils and become chronic carriers, and in children low TLR4 expression is associated with asymptomatic bacteriuria rather than symptomatic infection (work by Svanborg and colleagues), so the symptoms reflect the host response as much as the bacteria. Key sources: Flores-Mireles et al. 2015 (Nat Rev Microbiol); Ragnarsdóttir et al. 2011 (Nat Rev Urol) on innate immunity in the urinary tract."
      },
      "utiNeutro": {
        "name": "Neutrophils ride to the bladder",
        "ms": "The bone marrow sends out neutrophils, and the blood carries them to the bladder wall in less than a minute.",
        "hs": "Neutrophils from the bone marrow ride the blood to the bladder wall, squeeze out of the small vessels, and follow the alarm chemicals through the bladder lining towards the bacteria.",
        "college": "Neutrophils are recruited by CXCL8 through CXCR1, roll and adhere on activated endothelium, and transmigrate across both the endothelium and the urothelium into the lumen. Neutrophil recruitment is the key early defence: mice lacking CXCR2 (the mouse IL-8 receptor) develop bacteraemia and kidney abscesses.",
        "phd": "Low neutrophil CXCR1 expression is found in children prone to pyelonephritis and their families (Frendéus et al. 2000, J Exp Med), linking a genetic variant in neutrophil recruitment to susceptibility. Key sources: Frendéus et al. 2000 (J Exp Med); Flores-Mireles et al. 2015 (Nat Rev Microbiol)."
      },
      "pyuria": {
        "name": "White cells in the urine",
        "ms": "So many neutrophils cross into the urine that it can look cloudy. A test strip dipped in the urine changes colour, which tells the doctor there is an infection.",
        "hs": "Neutrophils cross the bladder lining into the urine, where they swallow bacteria. White cells in the urine are called pyuria. A dipstick test detects an enzyme from them and nitrite, which bacteria like E. coli make from nitrate in the urine if it stays in the bladder for a few hours. In a woman under 65 with typical symptoms, the diagnosis is often made from the symptoms alone.",
        "college": "Pyuria (above about 10 white cells per µL) is a sensitive marker of urinary infection. Dipstick leukocyte esterase detects neutrophil esterases; nitrite is produced by nitrate reductase of Enterobacterales and needs about four hours of bladder dwell time, so it is often negative in frequent voiders. UK guidance (NICE NG109 and the UKHSA guide) uses symptoms in women under 65 and urine culture in men, pregnancy, older people and treatment failure.",
        "phd": "In women with typical symptoms, a negative dipstick lowers but does not exclude infection, which is why UK guidance advises against dipstick-only decisions; in people over 65, asymptomatic bacteriuria and pyuria are common and should not be treated. Key sources: UKHSA, Diagnosis of urinary tract infections (2020 update); NICE NG109 (2018)."
      },
      "utiFlush": {
        "name": "Washed out",
        "ms": "Every time you pee, bacteria, shed cells and neutrophils are washed out. With a few days of antibiotics, or sometimes on its own, the infection clears.",
        "hs": "Urine flow is one of the bladder’s main defences: each void flushes out bacteria and the shed cells holding them. In women, cystitis often gets better on its own within a week, but a short course of an antibiotic clears it faster. In the UK it is usually three days of nitrofurantoin or pivmecillinam for a woman, and seven days for a man or in pregnancy.",
        "college": "Voiding removes most bacteria, and the bladder empties to a small residual volume; incomplete emptying (prostatic enlargement, neurogenic bladder, stones, catheters) predisposes to infection. In women with lower UTI, NICE NG109 recommends nitrofurantoin (if eGFR ≥ 45 mL/min/1.73 m²) or pivmecillinam for 3 days, with a back-up prescription an option; men and pregnant women get 7 days.",
        "phd": "Placebo arms of trials suggest about a quarter to a half of women with uncomplicated cystitis improve within a week without antibiotics, at the cost of slower relief and a small risk of pyelonephritis (Falagas et al. 2009). Ibuprofen alone reduced antibiotic use but led to more pyelonephritis than fosfomycin (Gágyor et al. 2015, BMJ). Key sources: NICE NG109 (2018); Gágyor et al. 2015 (BMJ)."
      },
      "utiNoMemory": {
        "name": "Little remembered",
        "ms": "This time the body doesn’t keep a strong memory of the germ. Bladder infections can come back, and about one woman in four gets another within six months.",
        "hs": "Unlike flu or a splinter, a bladder infection leaves little lasting immunity. The infection stays on the surface, the bladder makes little antibody, and the gut keeps supplying new bacteria. About a quarter of women have another infection within six months. Drinking enough and not holding urine for long may help; women with frequent infections can be offered vaginal oestrogen after the menopause, or a preventive antibiotic.",
        "college": "Cystitis induces only a weak, short-lived antibody response, in part because the bladder favours a tissue-repair response and IL-10, which limits adaptive immunity. Recurrence (about 25% within 6 months) may be reinfection from the gut or relapse from intracellular reservoirs. Prophylaxis options in NICE NG112 include methenamine hippurate, vaginal oestrogen after the menopause and low-dose antibiotics.",
        "phd": "In mice, cystitis-induced IL-10 and mast cell-driven suppression limit antibody responses (Chan et al. 2013), and bladder-resident memory T cells form but protect poorly. Methenamine hippurate was non-inferior to antibiotic prophylaxis in the ALTAR trial (Harding et al. 2022, BMJ). Key sources: Foxman 2014 (Infect Dis Clin North Am); NICE NG112 (2018); Harding et al. 2022 (BMJ)."
      },
      "thorn": {
        "name": "A thorn carries spores in",
        "ms": "A rose thorn pricks your hand while you are gardening. It pushes a little soil deep into the skin, and in the soil are tiny, tough sleeping forms of the tetanus germ called spores.",
        "hs": "The tetanus germ, Clostridium tetani, lives in soil and animal dung as spores: tough, dormant forms that survive heat, drying and disinfectants for years. A small, deep wound from a thorn, nail or splinter is the classic way in, and the wound can be so small it is forgotten.",
        "college": "Clostridium tetani is a Gram-positive, strictly anaerobic, spore-forming bacillus found worldwide in soil. Tetanus-prone wounds are deep puncture wounds, wounds with soil or manure, devitalised tissue or a foreign body, burns and compound fractures, and wounds left untreated for more than six hours. In about a fifth of cases no wound is found.",
        "phd": "Spores resist boiling and many disinfectants because of their dehydrated core, dipicolinic acid and protective coat; they are destroyed by autoclaving. Global tetanus deaths have fallen steeply with immunisation, maternal and neonatal tetanus most of all, and in the UK cases are now rare, mostly in older adults never fully vaccinated and in people who inject drugs. Key sources: UK Green Book chapter 30 (Tetanus); WHO tetanus vaccines position paper 2017."
      },
      "germinate": {
        "name": "Spores wake and make toxin",
        "ms": "Deep in the wound there is no air. The spores wake up, turn into bacteria and start making a poison called tetanus toxin. It is one of the strongest poisons in the world.",
        "hs": "In a deep wound with dead tissue there is very little oxygen, which is what tetanus bacteria need. The spores germinate, the bacteria multiply a little, and they release tetanus toxin. The bacteria themselves stay in the wound and do little harm; it is the toxin that makes people ill.",
        "college": "Germination needs a low oxidation–reduction potential, found in necrotic or foreign-body-containing tissue. The bacteria release tetanospasmin, a 150 kDa zinc metalloprotease encoded on a plasmid, made of a heavy chain (binding and translocation) and a light chain (the protease). The estimated lethal dose for humans is about 2.5 ng per kg body weight. Incubation is 3–21 days, usually about 8, and shorter incubation means more severe disease.",
        "phd": "The heavy chain binds polysialogangliosides and nidogens at the neuromuscular junction. Because the lethal dose is so small, the amount of toxin made in clinical tetanus is far below what is needed to induce antibodies, so recovery from tetanus does not confer immunity and survivors must be vaccinated. Key sources: UK Green Book chapter 30 (Tetanus); Yen and Thwaites 2019 (Lancet)."
      },
      "antitoxinReady": {
        "name": "Antitoxin already waiting",
        "ms": "Because you had your tetanus jabs as a child, antibodies against the toxin are already in your blood and in the fluid around the wound. They grab the toxin as soon as it is made.",
        "hs": "Tetanus vaccine is toxoid: tetanus toxin made harmless with formaldehyde. It teaches the immune system to make antibodies (antitoxin) against the real toxin without causing disease. In the UK five doses, three as a baby, one before school and one as a teenager, are thought to protect for life, and the antibodies stay in the blood and leak into the tissue fluid around any wound.",
        "college": "Toxoid induces IgG antitoxin, which neutralises tetanospasmin by blocking its binding to nerve terminals. A serum level of 0.01 IU/mL is usually taken as protective. The UK schedule gives three primary doses at 8, 12 and 16 weeks, a preschool booster and a teenage booster. IgG distributes into interstitial fluid, so antitoxin meets the toxin in the wound before it can be taken up.",
        "phd": "Antitoxin can only neutralise toxin outside neurons: once internalised, the toxin is beyond reach. Tetanus antitoxin titres decay with a half-life of about 11 years (Amanna, Carlson and Slifka 2007), and the 0.01 IU/mL threshold comes from animal protection data, so boosters are given where protection may have lapsed. Key sources: UK Green Book chapter 30 (Tetanus); WHO tetanus vaccines position paper 2017; Amanna, Carlson and Slifka 2007 (NEJM)."
      },
      "toxinBlocked": {
        "name": "The toxin never reaches a nerve",
        "ms": "Without the antibodies, the toxin would creep up the nerves into the spinal cord and make muscles lock tight. With them, it is caught in the wound. That is why there is no ‘first meeting’ version of this ride: tetanus is too dangerous to meet without a vaccine.",
        "hs": "Unvaccinated, the toxin would enter the endings of the nerves that work the muscles, travel up them to the spinal cord over days, and block the nerve cells that tell muscles to relax. Muscles would stiffen and spasm: lockjaw first, then the back and breathing muscles. Even with intensive care, tetanus still kills about one in ten. And surviving it leaves no immunity, because the amount of toxin is too small to teach the immune system. Here, the antitoxin has already bound it, so none gets in.",
        "college": "Untreated, tetanospasmin enters motor nerve terminals, is carried by retrograde axonal transport to the spinal cord and brainstem, and crosses into inhibitory interneurons, where its light chain cleaves synaptobrevin (VAMP2) and blocks release of glycine and GABA. Disinhibited motor neurons fire, giving rigidity, trismus, opisthotonus and spasms, with autonomic instability. Treatment is wound care, human tetanus immunoglobulin, metronidazole, sedation and ventilation; case fatality with intensive care is roughly 10–20%.",
        "phd": "Schiavo et al. (1992, Nature) showed that tetanus and botulinum B toxins cleave synaptobrevin; the difference between the spastic tetanus and flaccid botulism lies in the toxins’ trafficking, tetanus toxin being sorted to retrograde carriers and released at the spinal cord. Key sources: Schiavo et al. 1992 (Nature); Yen and Thwaites 2019 (Lancet); UK Green Book chapter 30 (Tetanus)."
      },
      "tetanusMemory": {
        "name": "Memory, and no booster needed",
        "ms": "The wound heals and nothing else happens. Memory cells from your jabs are still there, so you don’t even need another jab for this wound.",
        "hs": "Neutrophils clean up the wound and its bacteria, and the antitoxin and memory B cells from the vaccine remain. In the UK, someone who has had all five doses doesn’t need another for a wound like this, though the wound should still be cleaned well. Someone not fully vaccinated would be given a dose, and for a high-risk wound tetanus immunoglobulin as well.",
        "college": "Memory B cells from the vaccine series persist for decades and respond to a booster within days. UK Green Book guidance: for a tetanus-prone wound in someone fully immunised (five doses) no further vaccine is needed, with human tetanus immunoglobulin only for high-risk wounds; if incompletely immunised or the status is unknown, a dose of vaccine is given and immunoglobulin for tetanus-prone wounds. Other countries give a booster if the last dose was more than 5–10 years ago.",
        "phd": "Antitoxin persistence after a complete primary series and boosters supports lifelong protection in most people, and population data from the UK show tetanus almost exclusively in people with incomplete or unknown vaccination. Key sources: UK Green Book chapter 30 (Tetanus); WHO tetanus vaccines position paper 2017; Amanna, Carlson and Slifka 2007 (NEJM)."
      }
    }
  },
  "step": {
    "journeys": {
      "run": { "name": "A running step", "group": "Muscles & skeleton",
        "blurb": "One step of the evening run, from the motor cortex’s command to the bone it bends. The quadriceps braces, the foot lands and the ground pushes back, stretch sensors tell the cerebellum how the landing went, and the load runs through the tendon into the shin bone, where osteocytes feel it.",
        "effect": "The step is done. Over the next hours the osteocytes make less sclerostin, and new bone is laid down where it bends most" }
    },
    "stops": {
      "crossBridges": {
        "name": "Cross-bridges pull: the thigh braces",
        "ms": "Inside the muscle fibres, calcium lets millions of tiny protein arms grab the next thread and pull. They are called cross-bridges. The thigh muscle tenses just before the foot touches the ground, so the knee is ready to catch your weight.",
        "hs": "Calcium binds to troponin, which moves tropomyosin out of the way, so myosin heads can grab actin and pull: a cross-bridge. Each pull uses one ATP. Force takes a few tens of milliseconds to build, so the quadriceps is switched on just before the foot lands. This pre-activation stiffens the knee for the impact.",
        "college": "Ca²⁺ binding to troponin C shifts tropomyosin off the myosin-binding sites on actin. Myosin heads, cocked by ATP hydrolysis, attach, release phosphate and make the power stroke of about 5–10 nm, then let go when a new ATP binds. Force rises over tens of milliseconds because of the electromechanical delay and the elastic tendon in series. In running, the knee extensors’ EMG starts roughly 50–100 ms before the foot touches down.",
        "phd": "Much of the stepping rhythm in steady running comes from spinal central pattern generators. The motor cortex is needed most for precise foot placement and stepping over obstacles (Drew & Marigold 2015). Pre-activation tunes leg stiffness to the impact the runner expects: it grows with speed and with the height of a drop (Komi 2000). In the body here, the command starts in the cortex, as in the nerve impulse journey."
      },
      "footStrike": {
        "name": "The foot lands",
        "ms": "The foot hits the ground and the ground pushes back. In a run the push is about two and a half times your body weight. Each foot is on the ground for about a quarter of a second at every step.",
        "hs": "When you run, the ground-reaction force rises to about 2.5 times body weight at mid-stance, the middle of the time the foot is on the ground. At 168 steps a minute each foot is down for about a quarter of a second, a bit more than a third of each stride. Watch the blue arrow under the foot grow.",
        "college": "The vertical ground-reaction force in running has a brief impact peak in heel strikers, about 1.5–2.5 times body weight in the first few tens of milliseconds, and a larger active peak of 2–3 times body weight at mid-stance, as the centre of mass is slowed and pushed back up. Contact lasts about 0.2–0.3 s, some 35–40% of the stride (Cavanagh & Lafortune 1980).",
        "phd": "Forefoot strikers have little or no impact transient, though the active peak is about the same (Lieberman et al. 2010). The leg behaves like a spring, and runners keep the combined stiffness of leg and ground about the same on soft and hard surfaces by adjusting the leg (Ferris et al. 1998). The body here uses 2.5 times body weight and a foot on the ground for 38% of the stride."
      },
      "spindle": {
        "name": "Stretch sensors report the landing",
        "ms": "As the knee bends under your weight, the thigh muscle is stretched while it pulls. Stretch sensors inside it fire, and the signal races back up the leg to the spinal cord.",
        "hs": "The landing stretches the quadriceps while it is working, an eccentric contraction. Muscle spindles inside it sense the stretch and fire along Ia fibres, the fastest in the body. Signals like these tell your brain where your leg is without looking. This sense is called proprioception.",
        "college": "Ia afferents from the primary spindle endings signal how fast and how far the muscle is stretched, II afferents its length, and Ib afferents from Golgi tendon organs the force in the tendon. γ-motor neurons, switched on together with the α-motor neurons, keep the spindles taut as the muscle lengthens and shortens through the stride. Ia afferents conduct at up to about 120 m/s.",
        "phd": "In the stance phase the same Ia volley drives a short-latency stretch reflex onto the extensor motor neurons. In walking, sensory feedback supplies a large share of the soleus muscle’s activity (Sinkjær et al. 2000). Proprioception needs PIEZO2: people born without it have a very poor sense of where their limbs are, and their walking is far worse when they can’t see (Chesler et al. 2016)."
      },
      "clarke": {
        "name": "Relay in Clarke’s column",
        "ms": "In the spinal cord the signal jumps to a new nerve cell, which sends it on to the back of the brain. You never feel this message. It is for the part of the brain that keeps your movements smooth.",
        "hs": "Stretch signals from the leg climb a little way up the spinal cord to Clarke’s column, a column of nerve cells that runs from the bottom of the neck to the top of the lower back. There they cross a synapse onto cells whose fibres run straight to the cerebellum. Branches of the same sensory fibres also make the stretch reflex, which stiffens the knee.",
        "college": "Clarke’s column (the dorsal nucleus, in lamina VII from about C8 to L3) receives Ia, Ib and II afferents from the leg. Those entering below it climb in the fasciculus gracilis to reach it. Its large neurons give rise to the dorsal spinocerebellar tract. The synapse is glutamatergic, with a delay under a millisecond.",
        "phd": "Dorsal spinocerebellar tract neurons do more than relay one muscle: many combine several receptor types across the limb and encode the limb’s overall length and orientation (Bosco & Poppele 2001). The ventral spinocerebellar tract instead reports what the spinal interneurons and the central pattern generator are doing, a copy of the spinal motor output."
      },
      "dsct": {
        "name": "Up to the cerebellum",
        "ms": "The message shoots up the side of the spinal cord to the cerebellum, the wrinkled part at the back of the brain that helps with balance and timing. It stays on the same side as the leg the whole way.",
        "hs": "The dorsal spinocerebellar tract runs up the outer edge of the spinal cord on the same side as the leg and enters the cerebellum through its lowest stalk. Unlike touch and the motor command it never crosses over, so each half of the cerebellum looks after its own side of the body. From the knee to the cerebellum takes a little over 10 ms.",
        "college": "Dorsal spinocerebellar axons are among the largest and fastest in the cord. They climb on the same side in the lateral funiculus, enter through the inferior cerebellar peduncle and end as mossy fibres in the spinal parts of the cerebellum: the vermis and intermediate zone of the anterior lobe and the paramedian lobule.",
        "phd": "Because each half of the cerebellum serves its own side, a cerebellar stroke makes the limbs on the same side clumsy, unlike a stroke in the cortex. Damage to the vermis of the anterior lobe, as in long-term heavy drinking, causes a wide-based, unsteady gait that affects the legs much more than the arms."
      },
      "cerebellum": {
        "name": "The cerebellum compares and corrects",
        "ms": "The cerebellum compares what the leg was told to do with what really happened. If the landing was off, it quietly adjusts the next step. You never notice it working.",
        "hs": "The cerebellum gets a copy of each motor command as well as the report from the leg. Its Purkinje cells compare the two. If the ground was softer or the step shorter than planned, the cerebellum adjusts the commands for the next steps, through the thalamus to the motor cortex and through the brainstem. This is how you keep running smoothly on uneven ground.",
        "college": "Mossy fibres excite granule cells, whose parallel fibres contact the Purkinje cells. Purkinje cells inhibit the deep cerebellar nuclei with GABA, and these project to the thalamus (and on to the motor cortex) and to brainstem nuclei that drive the reticulospinal and vestibulospinal tracts. Climbing fibres from the inferior olive signal errors, and over many repetitions they change the parallel-fibre synapses: this is how stepping adapts.",
        "phd": "On a split-belt treadmill, people relearn a symmetrical gait within about 10–15 minutes and limp the other way for a while when the belts are matched again. Patients with cerebellar damage cannot make this adaptation (Morton & Bastian 2006). The cerebellum is thought to hold a forward model that predicts the sensory result of a command from its efference copy, so it can correct a step before the feedback arrives."
      },
      "tendon": {
        "name": "Force through the tendon",
        "ms": "Back in the leg, the thigh muscle pulls on a tough cord, the tendon, which runs over the kneecap to the shin bone. It stretches a little, like a spring, and stores energy that helps the push-off.",
        "hs": "Muscles pull on bones through tendons, made of collagen. The quadriceps tendon holds the kneecap and carries on as the patellar tendon to the shin. As the knee bends under the load, muscle and tendon are stretched while pulling, and the tendon stores elastic energy, which it gives back as you push off. The Achilles tendon at the back of the ankle does the same.",
        "college": "Tendon is mostly water and type I collagen. It stretches about 4–5% at its working loads and gives back about 90% of the energy stored in it. In running this stretch–shortening cycle lets the tendons store and return energy while the muscle fibres work at a fairly steady length, where they are most economical. The Achilles tendon carries about 6–8 times body weight.",
        "phd": "Ker et al. (1987) estimated that at 4.5 m/s the Achilles tendon stores about 35 J and the arch of the foot about 17 J at each step, about half of the mechanical energy the body loses and regains. Tendons adapt to training over months to years, much more slowly than muscle grows, which is one reason why overuse injuries follow a quick rise in training (Magnusson & Kjær 2019)."
      },
      "boneBend": {
        "name": "The shin bone bends",
        "ms": "The force runs into the shin bone and bends it, a tiny bit. Bone looks rigid, but it bends like a very stiff spring, by about a thousandth of its length, and springs back.",
        "hs": "At mid-stance, about a seventh of a second after landing, the shin bone (tibia) carries the most load. It bends by about 1,000 microstrain, 0.1% of its length: one side is squeezed and the other stretched. Watch the tibia and the femur glow. Bone is built to take this millions of times.",
        "college": "Strain gauges fixed to the human tibia measure about 1,000 µε in running, and up to about 2,000 µε in zigzag uphill running (Burr et al. 1996). Cortical bone breaks in a single load at around 15,000–25,000 µε, so everyday strains are more than ten times lower: a large safety factor. Repeated loading still makes microdamage, which remodelling repairs.",
        "phd": "A stress fracture is fatigue damage outpacing repair, often a few weeks into a sudden rise in training, when new remodelling sites briefly leave the bone more porous. How fast the bone is strained matters as well as how much: Turner’s (1998) rules are that dynamic loads build bone and static ones don’t, that short bouts are enough, and that bone gets used to the loads it is given."
      },
      "osteocytes": {
        "name": "Osteocytes feel the bend",
        "ms": "Deep inside the bone live osteocytes, cells buried in tiny caves and joined by thin tunnels. When the bone bends, fluid is squeezed through the tunnels and the cells feel it. Over the next hours and weeks they tell the bone to grow stronger where it is used.",
        "hs": "Osteocytes are the most common cells in bone. Each sits in a little hollow, a lacuna, and reaches its neighbours through tiny channels called canaliculi. Each bend of the bone pushes fluid through the channels, and the cells sense the flow within seconds. Over the next hours they make less sclerostin, a brake on bone building, so osteoblasts lay down new bone where the strain is highest.",
        "college": "Fluid shear on the osteocytes’ processes, sensed partly by the channel PIEZO1, raises their Ca²⁺ within seconds and releases ATP, nitric oxide and prostaglandin E2 within minutes. Sclerostin falls within about a day of loading, which frees the Wnt/β-catenin signal in osteoblasts. The response levels off after a few dozen loading cycles and comes back after a few hours’ rest, so short bouts with breaks build bone best.",
        "phd": "The human skeleton holds about 42 billion osteocytes, with about 3.7 trillion processes that make some 23 trillion connections (Buenzli & Sims 2015). Removing Piezo1 from osteoblasts and osteocytes in mice makes bone thin and blunts its response to loading (Li et al. 2019). Romosozumab, an antibody against sclerostin, builds bone by taking away the same brake, as on the bones page. The body here keeps one peak strain a day, which the bones page’s mechanostat uses."
      }
    }
  },
  "heat": {
    "journeys": {
      "run": { "name": "Heat from a running thigh", "group": "Skin",
        "blurb": "Heat made in a working thigh in the evening run, followed until it leaves the body. It rides the blood through the heart and lungs to the brain, where the hypothalamus senses the warmer blood and sends a sympathetic signal down to a sweat gland in the forearm. Then the same heat, back round the body, rides out to the widened vessels of the forearm’s skin, crosses the skin and leaves as the sweat evaporates.",
        "effect": "Gone into the air: the sweat has evaporated and taken the heat with it, about 2,400 kJ for every litre" }
    },
    "stops": {
      "muscleHeat": {
        "name": "A running thigh makes heat",
        "ms": "Your thigh muscles turn fuel into movement, but most of the energy comes out as heat instead. In the run your whole body makes about eight times as much heat as when you sit still, and most of it is made in your leg muscles. They warm up to about 39–40 °C, warmer than the rest of you.",
        "hs": "Muscles are only about 20–25% efficient: of the energy in the fuel they burn, a fifth to a quarter becomes work and the rest becomes heat, in the mitochondria as they make ATP and in the myosin heads as they use it. In the run the body makes nearly 700 W of heat, most of it in the leg muscles, which warm to about 39–40 °C. On level ground even the work is turned back into heat inside the body, as the legs brake at each landing.",
        "college": "Gross mechanical efficiency in running and cycling is ~20–25%. Roughly half of the energy in the fuel is released as heat before it is caught as ATP, and more when the cross-bridges and the SR Ca²⁺ pump split the ATP. On level ground almost no work is done on the surroundings, so nearly all of the metabolic rate ends up as heat: in the body’s run ~690 W (O₂ uptake ~2 L/min × ~20.5 J/mL), ~85% of it in the working muscles. Muscle warms ahead of the core, to ~39–40 °C (Saltin et al. 1968).",
        "phd": "At the onset of intense exercise most of the muscle’s heat is first stored in the muscle itself; the share carried off by the blood grows over the first minutes as the muscle warms and its venous blood becomes warmer than the arterial blood coming in (González-Alonso et al. 2000, who measured leg heat production as blood flow × the femoral venous–arterial temperature difference). Warmer muscle contracts and relaxes faster, which is part of why a warm-up helps, but over long exercise the stored heat must leave or the core keeps rising."
      },
      "warmVein": {
        "name": "Into the blood",
        "ms": "Blood flowing through the hot muscle picks up its heat, like the coolant in a car engine. The warm blood leaves in the veins and heads up to the heart.",
        "hs": "Heat moves only a few millimetres through tissue by conduction, so the body moves it with blood flow instead: convection. Blood leaving a working muscle is a few tenths of a degree warmer than the blood that went in. More than 10 L of blood a minute flow through the working legs in the run, and each litre carries about 3.8 kJ for every degree, so that small difference takes hundreds of watts away from the legs.",
        "college": "Heat carried by blood = flow × ρc × (T_venous − T_arterial), with ρc ≈ 3.8 kJ/L/K. The working legs take up ~1.7 L/min of O₂ at an arteriovenous O₂ difference of ~150 mL/L, so ~11 L/min of blood flows through them; a venous–arterial difference of ~0.5 °C then carries ~350 W. In the heat, limb veins drain more through the superficial veins, which bypasses the countercurrent exchange between deep arteries and their paired veins that saves heat in the cold.",
        "phd": "Deep limb arteries are flanked by paired veins (venae comitantes), and in the cold the venous blood returning beside them takes up heat from the arterial blood on its way out, so the hands and feet are cooled by blood that is already cool. When heat must be lost, venous return shifts to the superficial veins under the skin, so heat is not handed back to the arteries. The body here doesn’t model these routes: its ride uses the leg’s one drawn vein, timed for a cardiac output of 5 L/min and sped up as output rises in the run."
      },
      "heartLungs": {
        "name": "Through the heart and lungs",
        "ms": "In the heart, the warm blood from your legs mixes with blood from everywhere else. The heart pumps it through the lungs, where a little heat leaves in your breath, and back out to the body.",
        "hs": "In the right heart, blood from every part of the body mixes, so blood in the pulmonary artery has the temperature of the core: in intensive care it is the most exact place to measure it. Each breath out is warm and moist, and in the run breathing carries away about 70 W, a tenth of the heat made. The rest of the heat goes on to the left heart and out in the arteries.",
        "college": "Respiratory heat loss has a dry part (warming the inspired air) and a larger wet part (humidifying it): ASHRAE gives it as heat made × [0.0014 × (34 − T_air) + 0.0173 × (5.87 − P_a)], with P_a the air’s vapour pressure in kPa. That is ~8 W at rest and ~70 W in the run, about a tenth of heat production. Humans lose little heat this way; dogs and other animals that pant use their airways as their main route for evaporation.",
        "phd": "Rectal temperature lags behind blood and oesophageal temperature by several minutes when heat balance changes, because the pelvis is well insulated and slow to equilibrate. Oesophageal temperature, measured behind the heart, follows pulmonary artery blood closely, and for that reason exercise physiologists use it as the stand-in for the blood that reaches the hypothalamus."
      },
      "toHypothalamus": {
        "name": "Up to the brain",
        "ms": "Some of the warm blood goes up your neck to the brain. Deep in the brain sits the hypothalamus, which works like a thermostat. It can feel how warm the blood is.",
        "hs": "The carotid arteries carry blood up the neck to the brain, including the hypothalamus at its base. The brain makes heat of its own and is cooled by its blood, so it runs a few tenths of a degree warmer than the blood arriving. Over the run the blood reaching it warms from about 37.1 to 38.2 °C.",
        "college": "The preoptic area and anterior hypothalamus are supplied by small perforating branches from the circle of Willis. The brain’s ~15–20 W are carried off by its ~0.75 L/min of blood, so brain temperature runs ~0.2–0.5 °C above arterial blood and follows it closely. Selective brain cooling by cool venous blood from the face works in animals with a carotid rete, such as sheep, goats and cats, but there is little evidence for it in humans (Nybo et al. 2002).",
        "phd": "In prolonged exercise with hyperthermia, brain temperature rises with the core, and a core near 40 °C is accompanied by less voluntary activation of the muscles, a central fatigue that may protect the body from overheating (Nybo & Nielsen 2001). How much of this comes from the brain’s own temperature and how much from signals from the hot skin and body is still debated."
      },
      "preoptic": {
        "name": "The thermostat senses it",
        "ms": "Nerve cells in the hypothalamus fire faster when the blood is warmer. When you are getting too warm, they send out orders to lose heat: widen the skin’s blood vessels and start sweating. The warmer you get, the stronger the orders.",
        "hs": "In the preoptic area of the hypothalamus, warm-sensitive neurons fire faster as the blood warms. They also hear from temperature sensors in the skin. Once the core passes about 37 °C, sweating begins, and the warmer the core gets, the more you sweat. In the run, sweating starts within a few minutes and climbs to about half a litre an hour. The ride lets about a minute pass here.",
        "college": "Sweat rate and skin blood flow rise roughly in proportion to core temperature above a threshold, and core temperature counts about nine times as much as mean skin temperature (Nadel et al. 1971). The threshold is higher in the evening than early in the morning, in the luteal phase of the menstrual cycle, in fever and with dehydration, and lower after heat acclimatisation. In exercise, non-thermal signals (central command and muscle metaboreceptors) add to the drive and start sweating early (Shibasaki & Crandall 2010).",
        "phd": "Which neurons do the sensing was argued about for decades. In mice, warm-sensitive neurons in the ventromedial preoptic area drive heat loss when they are switched on (Tan et al. 2016), and the heat-activated channel TRPM2 in preoptic neurons helps limit fever and can drive hypothermia (Song et al. 2016). The pathways onwards to brown fat and to the skin’s vasoconstrictors are well mapped in rodents (Morrison & Nakamura 2019), but the pathway to human sweat glands is much less known: rodents have sweat glands only on their paw pads."
      },
      "sudomotorCentral": {
        "name": "Down the spinal cord",
        "ms": "The order to sweat runs down from the hypothalamus, through the brainstem and down the spinal cord to the level of your chest. It takes a few hundredths of a second, so the ride slows time right down.",
        "hs": "Nerve fibres from the hypothalamus run through relays in the brainstem and down the spinal cord. At chest level they reach the sympathetic nerve cells in the cord’s small side horn, the lateral horn: the same system that speeds the heart. This part of the trip takes a few hundredths of a second, so the ride runs it in slow motion.",
        "college": "Sympathetic preganglionic neurons lie in the intermediolateral cell column from T1 to L2. Those driving the arm’s sweat glands lie roughly between T2 and T8 (the range varies between people), and separate groups serve sweat glands, skin vessels and muscle vessels, so they can be driven independently. Descending pathways from the hypothalamus reach them through the brainstem, with several synapses on the way.",
        "phd": "After a complete spinal cord injury, the skin below the lesion can no longer sweat or widen its vessels in response to the brain, so people with high injuries overheat easily in exercise or a hot room, and are often cooled with water sprays and fans. Mapping the skin that fails to sweat in a thermoregulatory sweat test shows where the sudomotor pathway is damaged: a pattern that follows nerves, roots or segments points to the level of the lesion."
      },
      "sympChain": {
        "name": "Out to the sympathetic chain",
        "ms": "The signal leaves the spinal cord and jumps to a new nerve cell in a chain of little knots beside your spine, the sympathetic chain.",
        "hs": "The signal leaves the cord through its front root and crosses to the sympathetic chain, a string of ganglia beside the spine. Many fibres for the arm climb the chain to the ganglia near the base of the neck, the largest of which is the stellate ganglion. There the signal crosses a synapse, with acetylcholine, onto the nerve cell that will reach the skin.",
        "college": "Preganglionic B fibres (thinly myelinated, ~3–15 m/s) leave by the ventral root and the white ramus; those for the arm ascend in the chain to synapse in the upper thoracic and stellate (cervicothoracic) ganglia, on nicotinic acetylcholine receptors. Each preganglionic fibre diverges onto many postganglionic neurons, whose axons return to the spinal nerves through the grey rami and run with the brachial plexus to the arm.",
        "phd": "A stellate ganglion block (local anaesthetic beside the ganglion at the base of the neck) leaves the arm on that side warm and dry, and also causes Horner’s syndrome, because the sympathetic fibres to the head pass through the same ganglion. Cutting or clipping the chain in the upper chest (endoscopic thoracic sympathectomy, now usually at the level of the third or fourth rib) stops the palms sweating in primary hyperhidrosis, but most people then sweat more on the trunk and legs (compensatory sweating, worse the higher the cut), so creams, iontophoresis and botulinum toxin are tried first."
      },
      "sudomotorNerve": {
        "name": "A sympathetic nerve that uses acetylcholine",
        "ms": "A long, thin nerve fibre runs down the arm to a sweat gland in the skin of the forearm. It is slow, about a metre a second, so the trip takes nearly a second. It belongs to the ‘fight or flight’ system, but unlike most of those nerves it talks to the gland with acetylcholine, not noradrenaline.",
        "hs": "Postganglionic sympathetic fibres are C fibres, without myelin, so the signal crawls at about 1 m/s: the 0.8 m to the forearm takes nearly a second. Most sympathetic fibres release noradrenaline, but those to sweat glands release acetylcholine: they are sympathetic cholinergic. Nerves of the same kind make the skin’s vessels widen in the heat, which is called active vasodilation.",
        "college": "Sudomotor C fibres conduct at ~1 m/s. Their acetylcholine acts on M3 muscarinic receptors on the secretory coil. Active vasodilation in hairy skin is driven by sympathetic cholinergic nerves through co-transmitters (VIP among them) and nitric oxide made in the skin; it gives 80–90% of the rise in skin blood flow in heat stress, and botulinum toxin, which stops acetylcholine release, abolishes both sweating and active vasodilation where it is injected (Kellogg et al. 1995).",
        "phd": "The sweat glands’ sympathetic neurons start out making noradrenaline in development and are switched to acetylcholine by signals from the gland itself, a classic case of a target setting its nerve’s transmitter. In the clinic, the QSART drives acetylcholine into the skin to fire the sudomotor nerve endings, which make nearby glands sweat by an axon reflex; less sweat is an early sign of small-fibre neuropathy, as in diabetes. Antimuscarinic drugs (atropine, oxybutynin, many antidepressants and antihistamines) cause hot, dry skin and raise the risk of heat illness."
      },
      "sweatGland": {
        "name": "The sweat gland pumps",
        "ms": "At the bottom of a sweat gland is a coiled tube. When the nerve tells it to, its cells pump salt into the tube and water follows. The sweat runs up a narrow duct to a pore on the skin, and on the way the duct takes back much of the salt. You have 2–4 million of these glands.",
        "hs": "Acetylcholine binds to M3 receptors on the secretory coil, deep in the dermis. Calcium rises inside the cells and opens chloride channels; sodium and water follow, making a fluid much like plasma. As it flows up the duct to the pore, the duct takes back sodium and chloride but not water, so sweat ends up much less salty than blood. Watch the pores swell with beads of sweat.",
        "college": "In the coil’s clear cells, M3 → IP₃ → Ca²⁺ opens apical Ca²⁺-activated Cl⁻ channels (TMEM16A) and basolateral K⁺ channels; NKCC1 loads the cells with Cl⁻, Na⁺ follows between the cells and water through aquaporin channels. The duct reabsorbs Na⁺ through ENaC and Cl⁻ through CFTR without water, so sweat Na⁺ is ~20–80 mmol/L (plasma ~140), rising as flow outpaces reabsorption. In the run the body sweats ~0.5 L/h; acclimatised athletes in the heat can sweat 2 L/h or more.",
        "phd": "In cystic fibrosis the duct can’t take back Cl⁻ (and so Na⁺), and a sweat chloride of 60 mmol/L or more, collected after pilocarpine iontophoresis, is the diagnostic sweat test. The ion transport of the gland was worked out largely by Sato and colleagues (Sato et al. 1989). Botulinum toxin injected into the skin of the armpits stops sweating there for about half a year or longer, a standard treatment for axillary hyperhidrosis."
      },
      "warmBlood": {
        "name": "Warm blood out to the skin",
        "ms": "Meanwhile the heat from your thigh has gone round the body again. Now the blood vessels in the skin are wide open, so lots of warm blood flows just under the surface. That’s why your face goes red when you run.",
        "hs": "The same orders from the hypothalamus have widened the skin’s blood vessels, so skin blood flow rises about fourfold in the run, to about 1 L a minute. The heat, back from the brain through the heart and lungs, rides an artery down the arm into the skin of the forearm. In exercise the skin and the muscles compete for blood, so skin flow stops rising once the core passes about 38 °C.",
        "college": "Skin blood flow follows core temperature above a threshold. In hairy skin most of the rise is active vasodilation; in the hands, feet, lips, ears and nose it comes from switching off noradrenergic vasoconstrictor tone. In heat stress at rest skin blood flow can reach 6–8 L/min, but in exercise vasodilation starts at a higher core temperature and levels off at about half of its maximum near a core of 38 °C (Kenney & Johnson 1992). In the run here it rises from ~0.25 to ~1 L/min.",
        "phd": "Blood pooled in the warm skin’s veins lowers central blood volume and stroke volume, one explanation of cardiovascular drift: at a steady pace heart rate creeps up and stroke volume falls over the first hour (Rowell 1974). Coyle and González-Alonso (2001) argued that much of the fall in stroke volume is instead caused by the rising heart rate itself, which leaves less time to fill. Either way, skin and muscle compete for the cardiac output, and dehydration makes the competition worse."
      },
      "throughSkin": {
        "name": "Across the skin to the surface",
        "ms": "The heat seeps out of the warm blood, through a thin layer of skin to the surface, where the sweat is waiting.",
        "hs": "Warm blood in the dermal plexus and the capillary loops just under the epidermis gives up its heat, which crosses the last fraction of a millimetre to the surface. The sweat keeps the skin at about 31 °C, while the blood arriving is at about 38 °C, so heat flows outwards fast.",
        "college": "Each litre a minute of skin blood flow carries ~63 W for every degree between core and skin (3.8 kJ/L/K ÷ 60 s). With ~1 L/min and a core–skin gradient of ~7 °C that is ~450 W, plus ~70 W conducted through the tissue (Gagge’s minimum conductance, ~5 W/m²/K over 1.8 m²). The wide gradient that cool, wet skin keeps open is what lets a modest skin blood flow carry so much heat.",
        "phd": "In hot, humid air the skin warms towards the core, the gradient narrows, and the skin needs far more blood for the same heat flow, blood that the muscles and the brain also need. High skin temperature, especially with dehydration, is one reason aerobic performance falls in the heat (Sawka et al. 2012). The body here has one mean skin temperature for the whole skin; on the skin page the same heat balance is a two-node model (Gagge et al. 1971)."
      },
      "evaporation": {
        "name": "The sweat evaporates",
        "ms": "As the sweat dries, it turns into water vapour, and that takes a lot of heat from your skin. That’s what cools you. Sweat that just drips off doesn’t cool you at all.",
        "hs": "Turning water into vapour takes energy, its latent heat: about 2,400 kJ for each litre of sweat. In the run you sweat about half a litre an hour, which removes about 350 W, half of the heat you make. Evaporation needs air that can take up the water: in humid weather sweat drips off instead, and wind speeds it up.",
        "college": "Evaporative heat loss = sweat evaporated × ~2,426 kJ/kg at skin temperature: 0.52 L/h gives ~350 W, plus ~10 W from water diffusing through the skin. The most the air can take, E_max, is set by the gap in water vapour pressure between wet skin (~4.5 kPa at 31 °C) and the air, and by air speed (through the Lewis relation, the evaporative coefficient ≈ 16.5 K/kPa × the convective one). In the body’s cool run nearly all the sweat evaporates.",
        "phd": "When the evaporation needed is more than the air allows, the core keeps rising: the idea behind heat-stress indices such as the wet-bulb globe temperature. The long-quoted limit of survivable heat, a wet-bulb temperature of 35 °C, assumed a resting body with perfect sweating; in young adults at light activity in humid air, core temperature could no longer level off above a wet-bulb temperature of about 31 °C (Vecellio et al. 2022)."
      }
    }
  },
  "cycleRide": {
    "journeys": {
      "typical": {
        "name": "A 28-day cycle",
        "group": "Reproductive",
        "blurb": "One menstrual cycle without a pregnancy, from the first day of one period to the first day of the next. FSH from the pituitary wakes a group of follicles, one of them takes the lead, and its oestradiol flips the brain’s feedback into an LH surge. The egg is released, the empty follicle becomes the corpus luteum and its progesterone readies the lining of the womb. With no embryo, the corpus luteum fades after about two weeks and the lining is shed.",
        "effect": "Day 1 again: the lining is shed, and FSH is already rising for the next cycle"
      }
    },
    "stops": {
      "fshRise": {
        "name": "The brakes come off: FSH rises",
        "ms": "At the end of the last cycle the hormones from the ovary fell. Without them holding it back, the pituitary gland under the brain sends out a little more of a hormone called FSH. It rides the blood down to the ovaries in about a minute. Today is day 1, the first day of a period.",
        "hs": "As the last cycle’s corpus luteum failed, oestradiol, progesterone and inhibin A fell, and their negative feedback lifted. GnRH pulses speed up and the pituitary releases more FSH (here from about 6 IU/L on day 28 to about 7.5 IU/L on day 3). FSH leaves the pituitary in the blood, passes through the heart and lungs and reaches the ovaries in about a minute. Day 1 is the first day of bleeding.",
        "college": "The intercycle FSH rise starts in the last days of the previous luteal phase, as inhibin A and oestradiol fall: FSH is held back mostly by inhibin and oestradiol, LH mostly by the steroids. GnRH pulses speed up from about every 216 minutes late in the luteal phase to about every 94 minutes early in the follicular phase (Filicori et al. 1986). FSH has a half-life of hours, so its level reflects many pulses; the ride draws it as one packet from the pituitary to the ovary. By convention, day 1 is the first day of full menstrual flow.",
        "phd": "A follicle keeps growing only while FSH stays above its own threshold, and how long FSH stays above it (the FSH window) decides how many follicles are selected. A slightly higher early follicular FSH, from ageing (as inhibin B falls) or from FSH injections in IVF, widens the window and lets more than one follicle grow. Early follicular FSH is the first hormone to rise in the late reproductive years, before the cycles shorten. Key sources: Filicori et al. 1986; Groome et al. 1996; Endotext."
      },
      "recruitment": {
        "name": "A group of follicles wakes up",
        "ms": "Each ovary holds thousands of tiny bags called follicles, each with an egg inside. FSH wakes up a small group of them, and they start to grow and fill with fluid. Meanwhile the period goes on for a few days.",
        "hs": "FSH rescues a group (a cohort) of small antral follicles, about 2–5 mm across, from the dying-off (atresia) that would otherwise claim them. Their granulosa cells multiply and make oestradiol and inhibin B, which peaks early in the follicular phase (about 85 ng/L). These follicles had already been growing for months without needing FSH; only their last two weeks depend on it. Meanwhile the lining of the womb is shed over 3–7 days.",
        "college": "Growth from a primordial follicle to ovulation takes several months. The early, gonadotropin-independent stages take most of it, and only the last ~2 weeks of antral growth need FSH. The cohort shows on ultrasound as the antral follicle count (follicles of 2–10 mm), and AMH from small growing follicles reflects its size. Inhibin B from the recruited follicles’ granulosa cells peaks in the early follicular phase (about 85 ng/L, Groome et al. 1996).",
        "phd": "FSH acts on granulosa cells through a G-protein-coupled receptor (cAMP and PKA, with PI3K–AKT), inducing aromatase (CYP19A1) and, later, LH receptors. Androgens made by the theca cells under LH are aromatase’s substrate and, through androgen receptors, raise FSH-receptor expression in small antral follicles; one reason androgen excess in PCOS leaves many small follicles that stop growing. A girl is born with about 1–2 million primordial follicles and reaches puberty with about 300,000–400,000; only about 400 ovulate in a lifetime. Key sources: Groome et al. 1996; Guyton & Hall; Endotext."
      },
      "selection": {
        "name": "One follicle takes the lead",
        "ms": "One follicle grows faster than the others and becomes the leader. It makes more and more of a hormone called oestradiol, which makes the lining of the womb grow thick again. The other follicles stop growing and fade away.",
        "hs": "The follicle with the most FSH receptors becomes the dominant follicle and grows by about 1.5–2 mm a day, to about 18–20 mm before ovulation. Its oestradiol climbs from about 180 to over 800 pmol/L. Oestradiol and inhibin B hold FSH down, so the smaller follicles, which need more FSH, starve and die (atresia), while the dominant one, now also answering LH, keeps growing. Oestradiol makes the lining grow again (the proliferative phase), here from about 4 to 10 mm.",
        "college": "Selection follows the fall in FSH from about day 5–7, as oestradiol and inhibin B feed back (the FSH window closing). The dominant follicle survives because it has the most FSH receptors, gains LH receptors on its granulosa cells, has the richest blood supply (VEGF) and amplifies FSH’s signal locally (IGF). Two cells, two gonadotropins: LH drives the theca cells to make androstenedione, which FSH-primed granulosa cells aromatise to oestradiol. LH pulses come faster, from about every 94 to about every 71 minutes late in the follicular phase (Filicori et al. 1986).",
        "phd": "Oestradiol rises roughly exponentially over the last 4–5 days before the surge; what the hypothalamus reads is the level and its duration, not the number of follicles. In ovulation induction, keeping FSH just above threshold for a short time favours a single dominant follicle, while higher doses rescue several and raise the risk of twins and ovarian hyperstimulation. The combined pill prevents ovulation mainly by holding FSH and LH down, so that no follicle is selected and no surge occurs. Key sources: Filicori et al. 1986; Stricker et al. 2006; Endotext."
      },
      "e2Ride": {
        "name": "Oestradiol tells the brain",
        "ms": "The big follicle now makes lots of oestradiol. It travels in the blood up to the brain and tells it that an egg is nearly ready.",
        "hs": "Oestradiol leaves the ovary in its vein, rides up the vena cava to the heart, through the lungs and up the carotid arteries to the brain, in about a minute. There it reaches the hypothalamus and the pituitary. For most of the cycle oestradiol holds them back, but once it has stayed high (above about 700 pmol/L) for about two days, it switches to pushing them on: positive feedback.",
        "college": "Only about 2% of oestradiol in the blood is free; the rest is bound to SHBG and albumin. It crosses into the brain easily, but GnRH neurons have almost no oestrogen receptor α, so oestradiol acts on them indirectly, through kisspeptin neurons that carry it. Positive feedback needs oestradiol above about 700 pmol/L (about 200 pg/mL) held for about 36–48 hours; the pituitary also becomes more sensitive to GnRH.",
        "phd": "The switch is thought to involve two groups of kisspeptin neurons: the arcuate (infundibular) KNDy neurons that drive pulses, which oestradiol inhibits, and neurons of the preoptic area, which oestradiol stimulates and which generate the surge (in rodents those of the anteroventral periventricular nucleus). People without working kisspeptin signalling (KISS1R mutations) do not go through puberty. Key sources: Herbison 2016; Endotext."
      },
      "surge": {
        "name": "The switch: an LH surge",
        "ms": "The brain and the pituitary gland answer with a huge burst of the hormone LH, many times more than usual. This burst is the signal for the egg to be released.",
        "hs": "With oestradiol high, the hypothalamus releases more GnRH and the pituitary becomes much more sensitive to it, so LH climbs from about 9 to about 40 IU/L within a day or so, and FSH rises too. The surge lasts about 48 hours. On the body the “−” signs turn into “+”: the feedback is now positive.",
        "college": "The surge has a fast rise (~14 h), a plateau (~14 h) and a slower fall (~20 h), about 48 hours in all. Oestradiol and GnRH prime the gonadotrophs, raising their GnRH receptors and their store of LH. A small rise in progesterone just before ovulation, from the luteinising granulosa cells, sharpens the surge and drives the mid-cycle FSH peak. The surge ends as the pituitary’s LH runs down and progesterone feeds back.",
        "phd": "The surge’s peak is brief, so daily blood samples catch it at different points: reference values synchronised to the LH peak (Stricker et al. 2006) show a lower, broader peak than frequent sampling. Home ovulation tests detect LH in urine above about 25–40 IU/L; ovulation usually follows within about a day or two of the first positive test. There is no surge in functional hypothalamic amenorrhoea (too little GnRH drive), usually none in PCOS (fast pulses, high LH and arrested follicles), and none in pregnancy. Key sources: Stricker et al. 2006; Endotext."
      },
      "lhRide": {
        "name": "LH rides to the follicle",
        "ms": "The LH travels down in the blood to the big follicle in the ovary, in about a minute.",
        "hs": "LH takes the same route as FSH: down the neck veins to the heart, through the lungs, down the aorta and an ovarian artery to the ovary, about a minute in all. At the dominant follicle it binds to LH receptors that FSH has put on its granulosa cells; the small follicles, without them, hardly respond.",
        "college": "LH and hCG share one receptor (LHCGR), coupled to Gs and cAMP. In the follicle about to ovulate, LH works mostly indirectly: the outer (mural) granulosa cells release EGF-like factors (amphiregulin, epiregulin) that act on the cumulus cells around the egg. These close the gap junctions that kept cGMP high inside the egg, and as cGMP falls the egg’s meiotic arrest ends.",
        "phd": "LH has a half-life of about 20–30 minutes, hCG of about a day, which is why IVF uses an hCG injection as the ‘trigger’ that stands in for the surge, and why a GnRH-agonist trigger (a short surge from the woman’s own pituitary) lowers the risk of ovarian hyperstimulation syndrome. Key sources: Endotext; Guyton & Hall."
      },
      "ovulation": {
        "name": "Ovulation: the egg is released",
        "ms": "About a day and a half after the LH burst starts, the big follicle bursts open and lets its egg out. The finger-like ends of the tube catch the egg.",
        "hs": "The surge restarts the egg’s division (meiosis), loosens the cumulus cells around it and makes enzymes thin the follicle’s wall where it bulges from the ovary. About 36 hours after the surge begins, the follicle ruptures, and the egg, in its cloud of cumulus cells, is swept into the tube by the fimbriae. Some women feel a brief pain on one side (mittelschmerz). The fertile window is the six days ending on the day of ovulation.",
        "college": "The egg completes its first meiotic division, puts out the first polar body and stops again at metaphase II; it finishes meiosis only if a sperm enters. Rupture needs prostaglandins (COX-2), proteases (plasmin, MMPs, ADAMTS-1) and contraction of the follicle’s outer wall. Conception followed only intercourse in the six days ending on the day of ovulation (Wilcox et al. 1995).",
        "phd": "The egg can be fertilised for only about 12–24 hours after ovulation, but sperm survive in cervical mucus for up to about five days, which is why the fertile window starts days before ovulation. NSAIDs taken around mid-cycle can delay rupture, leaving a luteinised unruptured follicle. Which ovary ovulates is not strictly in turns. Key sources: Wilcox et al. 1995; Endotext."
      },
      "eggTube": {
        "name": "Down the tube",
        "ms": "The egg is moved slowly along the tube towards the womb by tiny hairs and gentle squeezing. If a sperm meets it here, a baby can start to grow. In this cycle, it doesn’t.",
        "hs": "Cilia on the cells lining the tube and gentle contractions of its wall move the egg towards the womb. Fertilisation happens in the wide outer part of the tube. An egg lives only about 12–24 hours; if it isn’t fertilised it breaks down. A fertilised egg takes about 3–4 days to reach the womb and implants about 6–10 days after ovulation. Here we follow a cycle without a pregnancy, and the body draws the egg moving down the tube for four days.",
        "college": "Transport is slowest where the wide ampulla meets the narrow isthmus, where an egg or embryo waits about 2–3 days; oestradiol and progesterone tune the cilia’s beat and the muscle’s contractions. An embryo that implants in the tube (an ectopic pregnancy, about 1–2% of pregnancies) is linked to a damaged tube, for example after chlamydia.",
        "phd": "Both cilia and smooth muscle move the egg: women with primary ciliary dyskinesia have reduced fertility and more ectopic pregnancies, yet many conceive, so muscle contractions can partly stand in for the cilia. Chlamydia damages the ciliated epithelium and scars the tube. IVF was first developed to bypass blocked tubes. Key sources: Guyton & Hall; Endotext."
      },
      "corpusLuteum": {
        "name": "The corpus luteum",
        "ms": "The empty follicle turns into a small yellow gland, the corpus luteum. It makes the hormone progesterone, which gets the lining of the womb ready for a baby. Your body also gets a little warmer.",
        "hs": "Under LH, the follicle’s granulosa and theca cells turn into lutein cells, full of the cholesterol droplets that make it yellow. Progesterone climbs from below 3 to about 45 nmol/L by day 21 (above about 30 nmol/L on day 21 shows that ovulation happened), and oestradiol and inhibin A rise again. Progesterone turns the lining into the secretory type, ready for an embryo, raises the core temperature by about 0.3–0.5 °C and makes you breathe a little more.",
        "college": "Blood vessels grow into the luteinised granulosa layer within days (VEGF), making the corpus luteum one of the best-perfused tissues in the body. It depends on LH pulses, now slower. Lutein cells take up LDL cholesterol and make progesterone (P450scc, 3β-HSD); theca-lutein cells also make androgens, which granulosa-lutein cells turn into oestradiol. Inhibin A from the corpus luteum peaks mid-luteal (Groome et al. 1996).",
        "phd": "In the mid- and late luteal phase progesterone is released in pulses that follow LH pulses, so a single blood value can vary several-fold within hours; a mid-luteal value above about 30 nmol/L is still taken as evidence of ovulation. Progesterone opens the window of implantation (about days 20–24); mifepristone, which blocks its receptor, closes it. Whether a short or weak luteal phase causes infertility is debated, as there is no reliable test. Key sources: Stricker et al. 2006; Endotext."
      },
      "p4Ride": {
        "name": "Progesterone tells the brain",
        "ms": "Progesterone travels in the blood up to the brain. It tells the brain to slow its signals down and makes the body a bit warmer.",
        "hs": "Progesterone takes the oestradiol’s route back up to the brain. In the hypothalamus it slows the GnRH pulses (to about one every 2½ hours mid-luteal and one every 3½ hours late) and nudges the thermostat up, which is why the waking temperature stays higher until the period. With oestradiol and inhibin A it holds FSH down, so no new follicle is chosen.",
        "college": "Progesterone slows GnRH pulses through its receptors on the arcuate KNDy neurons, which release dynorphin onto one another: luteal LH pulses are fewer but larger, from about every 103 minutes early to about every 216 minutes late in the luteal phase (Filicori et al. 1986). It raises the thermoregulatory set point in the preoptic area and stimulates breathing, so PaCO₂ falls by a few mmHg (2.5 mmHg on the body).",
        "phd": "Slow GnRH pulses favour making FSH’s β-subunit and fast pulses LH’s, so the slow luteal pulses help FSH rise once the corpus luteum fails and the brakes lift. In PCOS the hypothalamus is less sensitive to progesterone’s slowing, so pulses stay fast, LH stays high relative to FSH and follicles stop growing before one is selected. Key sources: Filicori et al. 1986; Endotext."
      },
      "luteolysis": {
        "name": "The corpus luteum fades",
        "ms": "If no baby has started, the corpus luteum lasts only about two weeks. Then it shrinks, and its hormones fall.",
        "hs": "Without hCG from an embryo, the corpus luteum breaks down after about 14 days (luteolysis) and becomes a small white scar, the corpus albicans. Progesterone, oestradiol and inhibin A fall from about day 24, the temperature drops back, and some women notice premenstrual symptoms. As the brakes come off, FSH starts to rise again for the next cycle.",
        "college": "In humans luteolysis is driven by the ovary itself, not by the womb as in sheep (where the womb’s prostaglandin F2α ends the cycle). LH pulses are slowest now, about every 216 minutes (Filicori et al. 1986). If a pregnancy starts, hCG from the embryo’s trophoblast acts on the same LH receptor and rescues the corpus luteum, until the placenta takes over making progesterone at about 7–9 weeks.",
        "phd": "Why the human corpus luteum fails on time is not fully known: falling LH support, local prostaglandin F2α, endothelin and immune cells all play a part, and giving hCG can prolong it in a cycle without a pregnancy. The luteal phase is fairly constant at about 12–14 days, so ovulation is dated backwards from the next period. In a cycle without ovulation there is no corpus luteum, and bleeding follows a fall in oestradiol, often irregularly. Key sources: Filicori et al. 1986; Endotext."
      },
      "period": {
        "name": "The next period: day 1 again",
        "ms": "Without progesterone, the thick lining of the womb can’t stay. It comes away with some blood: a new period starts, and with it the next cycle.",
        "hs": "When progesterone falls, the spiral arteries in the lining clamp down, and its outer (functional) layer breaks down and is shed with blood over about 3–7 days, on average about 30–40 mL. The deeper basal layer stays and regrows the lining. The first day of bleeding is day 1 of the next cycle, and the FSH already rising is waking the next group of follicles.",
        "college": "Progesterone withdrawal sets off an inflammatory breakdown of the functional layer: prostaglandins (PGF2α narrows the spiral arterioles and contracts the womb’s muscle, causing cramps), neutrophils and macrophages, and matrix metalloproteinases. In research, a loss over 80 mL a cycle defines heavy bleeding; in the clinic (NICE in the UK) heavy menstrual bleeding is defined by how much it interferes with a woman’s life.",
        "phd": "Heavy periods are the commonest cause of iron-deficiency anaemia in women of reproductive age (the blood page’s heavy-periods scenario). NSAIDs reduce both pain and blood loss by blocking prostaglandin synthesis; tranexamic acid, which blocks fibrinolysis in the lining, reduces the loss by roughly a third to a half; the levonorgestrel intrauterine system thins the lining and reduces it most. Key sources: Guyton & Hall; Endotext."
      }
    }
  },
  "calcium": {
    "journeys": {
      "ion": {
        "name": "A calcium ion from lunch",
        "group": "Bones",
        "blurb": "One calcium ion from a lunchtime sandwich, followed for about ten years. It crosses the wall of the duodenum, rides the blood past the parathyroid glands (whose calcium sensor turns parathyroid hormone down after a meal), is filtered by a kidney and taken back in the distal tubule, and is built into the thigh bone, where it stays until an osteoclast frees it again.",
        "effect": "Back in the blood: after about ten years in the thigh bone, an osteoclast has dissolved its crystal, and the ion’s journey can start again"
      },
      "vitd": {
        "name": "Sunlight to vitamin D",
        "group": "Skin",
        "blurb": "Midday summer sun on a bare forearm, followed until it changes how much calcium the gut takes in. UVB turns a cholesterol-like molecule in the skin into previtamin D₃, and the skin’s warmth makes it vitamin D₃. It rides the blood to the liver to become 25-hydroxyvitamin D, the form a blood test measures. Weeks later the kidney activates it to calcitriol, which travels to the gut and switches on the genes for absorbing calcium.",
        "effect": "Switched on: over the next day the gut makes more calcium channels and carriers, and takes in a larger share of each meal’s calcium"
      }
    },
    "stops": {
      "duodenum": {
        "name": "Lunch reaches the duodenum",
        "ms": "A cheese sandwich at lunch has calcium in it, locked up in the food. The acid in your stomach helps set the calcium free as tiny charged particles called ions. We follow one of them as the stomach squirts it, with the rest of lunch, into the first part of the small intestine, the duodenum.",
        "hs": "Calcium in food is mostly held in salts and bound to proteins such as casein in milk. Stomach acid dissolves the salts and frees calcium ions (Ca²⁺). Adults are advised to eat about 700 mg of calcium a day in the UK and 950 mg in the EU’s advice, about 17–24 mmol. Our ion leaves the stomach with the rest of lunch and enters the duodenum, the first 25 cm or so of the small intestine.",
        "college": "Calcium must be dissolved and ionised to be absorbed. Acid helps dissolve calcium carbonate, so on an empty stomach it is absorbed less well by people with little acid (on proton-pump inhibitors, or with atrophic gastritis); calcium citrate dissolves without acid. Oxalate (in spinach) and phytate (in bran) bind calcium in the gut and lower its absorption, while calcium from dairy is absorbed about as well as from tablets. Reference intakes for adults: 700 mg a day in the UK (the RNI) and 950 mg a day over the age of 25 (EFSA).",
        "phd": "The share absorbed falls as intake rises, because the active, saturable route matters most at low intakes, and it rises in growth, in pregnancy and on a low-calcium diet, all through calcitriol. It is measured with two stable isotopes, one by mouth and one into a vein: their ratio in the urine gives the fraction absorbed. With a usual diet, adults absorb about 25–35% of the calcium they eat (Weaver & Heaney, in Modern Nutrition in Health and Disease)."
      },
      "absorbed": {
        "name": "Across the gut wall",
        "ms": "The lining of the duodenum has special doors for calcium. Our ion slips in through one, is carried across the cell by a helper protein and is pumped out the other side, into the blood. How many doors there are depends on vitamin D. Only about a third of the calcium you eat gets in: the rest leaves in your poo.",
        "hs": "Two routes take calcium across the gut. Through the cells, mostly in the duodenum, calcium enters by a channel called TRPV6, is ferried across bound to calbindin and is pumped out into the blood. Between the cells, calcium leaks through the tight junctions all along the small intestine whenever there is more of it in the gut than in the blood. Calcitriol, the active form of vitamin D, builds the first route. Of the calcium in a meal, only about a third gets in.",
        "college": "Transcellular absorption: entry through apical TRPV6 down a steep gradient (millimolar in the lumen, ~100 nmol/L in the cytosol), buffering and diffusion on calbindin-D9k, and exit by the basolateral pump PMCA1b (with some NCX1). It is saturable and calcitriol-dependent, and dominates at low intakes. The paracellular route, through claudin-2, -12 and -15, is not saturable, follows the gradient and works mostly in the jejunum and ileum, where food stays longer. A typical day: ~1,000 mg eaten, ~350 mg absorbed and ~150 mg secreted back into the gut, so ~200 mg net.",
        "phd": "The textbook model, with calbindin as the rate-limiting shuttle (Bronner), has been challenged: mice lacking both TRPV6 and calbindin-D9k still absorb calcium and still adapt to a low-calcium diet, so other routes, perhaps vesicular, must contribute (Benn et al. 2008). Calcitriol also widens the paracellular route by inducing claudin-2 and -12 (Fujita et al. 2008). The ride lets about ten minutes pass here."
      },
      "portal": {
        "name": "Into the blood",
        "ms": "Our ion is in the blood now. It flows from the gut through the liver and up to the heart, which pumps it through the lungs and out to the whole body. Only about 1% of your body’s calcium is outside your bones and teeth, but it must stay at just the right level, because your nerves, muscles and heart need it.",
        "hs": "Blood from the gut drains through the portal vein to the liver and on to the heart. About half of the calcium in plasma is free ions like ours, about 40% is stuck to albumin and the rest is paired with citrate or phosphate. Total calcium is 2.2–2.6 mmol/L, and the free, ionised part, about 1.1–1.3 mmol/L, is what cells sense and use, so the body holds it within a few per cent.",
        "college": "Plasma calcium is ~50% ionised, ~40% bound to proteins (mostly albumin) and ~10% complexed with anions. Labs report total calcium and an ‘adjusted’ calcium corrected for albumin (adding 0.02 mmol/L for every g/L of albumin below 40), but in the critically ill ionised calcium measured directly is more reliable. Alkalosis makes albumin bind more calcium and lowers the ionised part, which is why overbreathing causes tingling and cramps.",
        "phd": "Extracellular Ca²⁺ is held near 1.2 mmol/L, about 10,000 times the ~100 nmol/L in the cytosol, a gradient cells use for signalling. Low ionised calcium screens less of the negative charge on nerve membranes, so sodium channels open more easily and nerves fire by themselves: tetany, with Chvostek’s and Trousseau’s signs. On the ECG, low calcium lengthens the QT interval and high calcium shortens it."
      },
      "toNeck": {
        "name": "Up to the neck",
        "ms": "An artery carries our ion up the neck. Behind the thyroid gland sit four tiny glands, each about the size of a grain of rice: the parathyroid glands. They keep watch on how much calcium is in the blood.",
        "hs": "Four parathyroid glands, each about 5 mm long and weighing about 30 mg, sit behind the thyroid, supplied mostly by the inferior thyroid arteries. Despite the name they have nothing to do with the thyroid’s own job: they are the body’s calcium sensors, and the only source of parathyroid hormone (PTH).",
        "college": "Chief cells make PTH, a peptide of 84 amino acids. The glands develop from the third (the lower pair, which migrate with the thymus) and fourth (the upper pair) pharyngeal pouches, so a lower gland can end up anywhere from the angle of the jaw to the chest. Surgeons searching for an adenoma have to know where to look.",
        "phd": "Damage to the parathyroids or their blood supply in thyroid surgery is the commonest cause of hypoparathyroidism: low calcium is common for days after a total thyroidectomy, and permanent in a few per cent. A gland that has lost its blood supply can be cut into pieces and reimplanted in a neck or forearm muscle, and near-infrared autofluorescence helps surgeons find and save the glands."
      },
      "casr": {
        "name": "The calcium sensor",
        "ms": "After a meal there is a little more calcium in the blood. The parathyroid cells feel it with a sensor on their surface, and they let out less of their hormone, PTH. PTH tells the body to hold on to calcium, so less of it means: we have enough for now.",
        "hs": "Parathyroid cells carry the calcium-sensing receptor (CaSR). When ionised calcium rises even a little, as it does after a meal, the receptor turns down the release of parathyroid hormone (PTH) within seconds to minutes. PTH raises blood calcium in three ways: it makes the kidneys keep calcium, makes them activate vitamin D, and makes bone release calcium. With less PTH, all three ease off.",
        "college": "The CaSR is a G-protein-coupled receptor (through Gq/11 and Gi). PTH secretion falls along a steep sigmoid curve as ionised calcium rises, with its set point near 1.2 mmol/L. Stored PTH is released within seconds; over hours the gland changes how much it makes and how much it breaks down inside the cell, and over weeks how many cells it has. PTH lasts only ~2–4 minutes in plasma, so its level follows calcium closely; the reference range is about 1.6–6.9 pmol/L, depending on the assay.",
        "phd": "Brown et al. (1993) cloned the CaSR from bovine parathyroid. One inactivating copy shifts the set point up and gives familial hypocalciuric hypercalcaemia (mild, harmless, with little calcium in the urine); two give neonatal severe hyperparathyroidism; activating mutations cause autosomal dominant hypocalcaemia. Cinacalcet, which makes the CaSR more sensitive to calcium, lowers PTH in the secondary hyperparathyroidism of kidney failure and in parathyroid carcinoma."
      },
      "toKidney": {
        "name": "To the kidney",
        "ms": "Our ion is carried on round the body, and every few minutes it passes through a kidney. The kidneys clean the blood by filtering it, and calcium goes through the filter too.",
        "hs": "Of the plasma flowing through the kidneys, about a fifth is filtered. Free calcium and calcium paired with small molecules pass the filter; calcium on albumin doesn’t, because albumin is too big. So about 60% of plasma calcium can be filtered.",
        "college": "Ultrafilterable calcium (ionised plus complexed, ~1.4–1.5 mmol/L) × GFR (~180 L a day) gives a filtered load of ~250 mmol (~10 g) a day, about ten times the calcium in the whole extracellular fluid. Only ~2.5–7.5 mmol a day reach the urine, so ~98% is taken back.",
        "phd": "Because the filtered load is so large, a small change in the share taken back swings urine calcium a lot; too much calcium in the urine is the commonest metabolic finding in people with calcium kidney stones. A calcium-to-creatinine clearance ratio below about 0.01 points to familial hypocalciuric hypercalcaemia rather than primary hyperparathyroidism, in which the high filtered load spills into the urine."
      },
      "filtered": {
        "name": "Through the filter",
        "ms": "In a tiny ball of blood vessels called a glomerulus, water and small things are pushed through a filter into a tube. Our ion goes through. Now it is in the beginnings of urine, and the kidney has to decide whether to keep it.",
        "hs": "In the glomerulus, blood pressure pushes plasma through a three-layer filter into Bowman’s capsule. Ions pass freely; proteins like albumin mostly don’t. The filtered fluid then runs along the nephron’s tubule, which takes back what the body needs. Each kidney has about a million nephrons.",
        "college": "The glomerular filter (fenestrated endothelium, basement membrane and the podocytes’ slit diaphragms) lets through molecules up to ~60–70 kDa, and its negative charge holds albumin back further. Ultrafilterable calcium enters Bowman’s space at about its concentration in plasma.",
        "phd": "Each part of the tubule handles calcium differently and is regulated separately: the proximal tubule follows sodium, the thick ascending limb is set by the CaSR and the claudins, and the distal convoluted and connecting tubules are tuned by PTH and calcitriol. Diuretics show it: loop diuretics raise urine calcium, thiazides lower it."
      },
      "proximal": {
        "name": "The proximal tubule",
        "ms": "Most of the calcium is taken back here, in the first stretch of the tube, along with salt and water. Our ion is one of the few that slips past.",
        "hs": "The proximal tubule takes back about two-thirds of the filtered salt and water, and calcium follows, mostly squeezing between the cells. About 65% of the filtered calcium is reabsorbed here. Our ion is in the third that goes on.",
        "college": "Proximal calcium reabsorption (~60–70%) is mostly paracellular, through claudin-2, driven by the water that follows sodium and by the slightly lumen-positive voltage of the late proximal tubule. It is tied to sodium, so a high salt intake or an expanded blood volume raises urine calcium, and losing volume lowers it.",
        "phd": "Mice lacking claudin-2 lose more calcium in their urine (Muto et al. 2010). Because proximal reabsorption is tied to sodium, each extra 100 mmol of salt a day adds roughly 1 mmol to urine calcium, one reason a salty diet is a risk factor for calcium stones."
      },
      "loop": {
        "name": "The loop of Henle",
        "ms": "The tube dips down and comes back up. On the way up, more calcium is taken back. A calcium sensor here, the same kind as in the parathyroids, decides how much.",
        "hs": "In the thick ascending limb of the loop, salt is pumped out, which leaves the inside of the tube slightly positive. That pushes calcium and magnesium out between the cells. About 20–25% of the filtered calcium is taken back here. When blood calcium is high, a calcium sensor on these cells slows it down, so more calcium is lost in the urine.",
        "college": "In the thick ascending limb, NKCC2 and potassium recycling through ROMK make the lumen positive, which drives paracellular Ca²⁺ and Mg²⁺ reabsorption through claudin-16 and -19. The basolateral CaSR, switched on by high calcium, cuts this transport, so a high calcium promotes its own excretion. Loop diuretics such as furosemide abolish the voltage and raise urine calcium, which is why they are used in severe hypercalcaemia once the volume is restored.",
        "phd": "Mutations in claudin-16 or -19 cause familial hypomagnesaemia with hypercalciuria and nephrocalcinosis. The CaSR acts partly by inducing claudin-14, which blocks the paracellular pore (Gong et al. 2012). In Bartter syndrome the voltage is lost and urine calcium is high."
      },
      "distal": {
        "name": "The distal tubule",
        "ms": "The last part of the tube is where the fine-tuning happens. Only about one calcium ion in ten gets this far, and here parathyroid hormone decides how many of them are kept.",
        "hs": "The distal convoluted tubule takes back 5–10% of the filtered calcium, through the cells rather than between them. This is the part PTH controls, so it sets how much calcium ends up in the urine. Thiazide diuretics make it take back more.",
        "college": "In the distal convoluted and connecting tubules calcium enters through TRPV5, crosses bound to calbindin-D28k and leaves through NCX1 and PMCA. PTH, through its receptor and cAMP, makes TRPV5 more active and puts more of it in the membrane; calcitriol induces TRPV5 and calbindin. Thiazides block the Na⁺–Cl⁻ cotransporter, and the lower sodium in the cell speeds the exchanger, so more calcium is taken back.",
        "phd": "Mice lacking TRPV5 lose calcium in their urine and make up for it by absorbing more in the gut (Hoenderop et al. 2003). Klotho, best known as FGF23’s co-receptor, also keeps TRPV5 at the cell surface by trimming its sugars. The amount taken back here is small, but it is the only regulated step."
      },
      "kept": {
        "name": "Kept",
        "ms": "Our ion is taken into the tube cell and passed into the blood next to it. With less PTH after lunch, the kidney keeps a few fewer calcium ions than usual, but ours was kept.",
        "hs": "Inside the cell, calcium rides on calbindin to the far side, where a pump and an exchanger push it into the blood. Over a day an adult loses about 2.5–7.5 mmol of calcium in the urine, about what the gut takes in, net, so the body stays in balance.",
        "college": "A day’s balance in an adult: ~25 mmol (1,000 mg) eaten, ~5 mmol (200 mg) absorbed net, ~5 mmol lost in the urine; bone exchanges ~12 mmol (500 mg) in each direction through remodelling, with no net change. After a meal, PTH dips and a little more of the absorbed calcium spills into the urine.",
        "phd": "Urine calcium rises after meals and is lowest at night. In UK practice a 24-hour urine calcium above about 7.5 mmol in men or 6.25 mmol in women counts as hypercalciuria, and the fasting calcium-to-creatinine ratio helps separate calcium absorbed in excess from calcium leaking through the kidney."
      },
      "toBone": {
        "name": "Round to the thigh bone",
        "ms": "Back in the blood, our ion goes round and round the body. In the end it reaches the thigh bone, where bone-building cells are at work.",
        "hs": "Calcium goes round the body many times. Some of it swaps quickly with the surface of bone, and some is laid into new bone where bone-building cells, osteoblasts, are working. Bone is renewed all the time: in an adult about a tenth of the skeleton is replaced each year.",
        "college": "An ion leaves the plasma within minutes into a pool that exchanges quickly with the surfaces of bone and the fluid around its cells. New bone forms where remodelling units are working: osteoclasts first, then osteoblasts. Bone formation takes up ~12 mmol (~500 mg) of calcium a day in an adult, and resorption releases about the same.",
        "phd": "Kinetic studies with radioactive and stable calcium isotopes show tracer leaving the plasma within minutes and being taken into new bone over days. The ride shows one ion reaching a working osteoblast after one lap; in reality it would usually pass by and come back many times first."
      },
      "osteoblast": {
        "name": "Built into bone",
        "ms": "Bone-building cells lay down a soft framework of collagen, then calcium and phosphate harden it into crystals. Our ion becomes part of a crystal: a tiny brick in the thigh bone.",
        "hs": "Osteoblasts lay down osteoid, a mesh of collagen, and about 10 days later it starts to mineralise: calcium and phosphate form crystals of hydroxyapatite between the collagen fibres. Most of the mineral goes in within weeks, the rest over months. About 99% of the body’s calcium, about 1 kg, is in bone.",
        "college": "Hydroxyapatite, Ca₁₀(PO₄)₆(OH)₂, forms in matrix vesicles and in the gaps along collagen fibrils. Osteoblasts make alkaline phosphatase, which breaks down pyrophosphate, an inhibitor of mineralisation, and frees phosphate. The mineralisation lag is ~10–15 days; primary mineralisation lays down ~70% of the final mineral within weeks, and secondary mineralisation completes it over months to years.",
        "phd": "In hypophosphatasia (mutations in ALPL, the alkaline phosphatase gene) pyrophosphate builds up and bone fails to mineralise; in osteomalacia from lack of vitamin D the lag lengthens and wide seams of osteoid appear in a bone biopsy. Two courses of tetracycline a few days apart label the mineralising front twice, and the distance between the labels gives the rate of bone formation (Frost’s histomorphometry)."
      },
      "stored": {
        "name": "Years in the bone",
        "ms": "Our ion stays put for years. The bone it is in carries your weight at every step, and it is slowly renewed, a little at a time.",
        "hs": "Bone is a calcium bank as well as a frame. The skeleton is renewed slowly, about 10% a year in adults, so a calcium ion laid down in the thigh bone may stay there for about ten years. The ride lets those years pass in a few seconds.",
        "college": "Turnover differs by type of bone: spongy (trabecular) bone, in the spine and the ends of long bones, remodels ~25% a year, and compact (cortical) bone ~3%. In the shaft of the femur, which is mostly cortical, an ion could stay for decades; the ride takes ten years, the skeleton’s average.",
        "phd": "Remodelling is targeted: osteocytes buried in the bone sense strain and microdamage and signal, through sclerostin and RANKL, where new remodelling units should start. Radiocarbon from the bomb tests of the 1950s and 1960s, laid into bone collagen, shows that some of an adult’s cortical bone is decades old."
      },
      "osteoclast": {
        "name": "Freed again",
        "ms": "One day bone-eating cells called osteoclasts come to renew this patch of bone. They dissolve the crystal with acid, and our ion is free again, back in the blood.",
        "hs": "Osteoclasts seal themselves onto bone and pump acid onto it, which dissolves the mineral, while enzymes digest the collagen. PTH, acting through osteoblasts and their signal RANKL, sets more osteoclasts to work: that is how the body draws on its calcium bank when the diet is short. After about three weeks of digging, osteoblasts move in to fill the hole.",
        "college": "Osteoclasts form a sealing zone and a ruffled border; a proton pump (the vacuolar H⁺-ATPase) and the chloride channel ClC-7 acidify the space beneath to pH ~4.5, dissolving the hydroxyapatite, and cathepsin K digests the collagen, releasing CTX, the blood marker of resorption. RANKL from osteoblasts and osteocytes drives osteoclast formation and osteoprotegerin, a decoy receptor, blocks it. Resorption at one site takes ~2–4 weeks and formation fills it over ~3–4 months.",
        "phd": "Drugs against resorption act here: bisphosphonates bind hydroxyapatite and are taken up by osteoclasts, and denosumab blocks RANKL. When denosumab is stopped, resorption rebounds and can cause several vertebral fractures, so a bisphosphonate follows it. PTH all the time drives resorption, while a daily injection of a PTH fragment (teriparatide) builds bone."
      },
      "uvb": {
        "name": "Sunlight on the skin",
        "ms": "It is the middle of a summer day, and the sun is on your bare arm. Part of sunlight, called UVB, reaches into the skin and changes a fat-like molecule there into the start of vitamin D. A few minutes are enough, and it works best around midday.",
        "hs": "UVB light (wavelengths of 290–315 nm) is absorbed by 7-dehydrocholesterol (7-DHC) in the cells of the epidermis. The energy breaks one of its rings open, making previtamin D₃. In northern Europe UVB is strong enough for this only from about April to September, and mostly around the middle of the day: in winter the sun is so low that the atmosphere filters its UVB out.",
        "college": "7-DHC, the last step before cholesterol, sits in the membranes of keratinocytes, most of it in the basal and spinous layers. UVB opens its B ring, making previtamin D₃. How much is made depends on the sun’s angle (latitude, season and time of day), on skin pigment (melanin absorbs UVB, so darker skin needs longer), on age (older skin has less 7-DHC) and on sunscreen and clothing. In the UK, at 50–58° N, there is too little UVB to make vitamin D from about October to March, which is why everyone is advised to consider 10 µg of vitamin D a day in autumn and winter.",
        "phd": "More sun does not make more: previtamin D₃ is turned by further UVB into lumisterol and tachysterol, and vitamin D₃ itself into suprasterols, so the skin’s output levels off within minutes and sunlight cannot cause vitamin D poisoning (Holick et al. 1981). Studies in Manchester (Webb and colleagues) estimated that around ten minutes of midday summer sun a day on the forearms and lower legs is enough for most light-skinned adults, while people with darker skin need several times as long."
      },
      "thermal": {
        "name": "Warmth finishes the job",
        "ms": "The previtamin D slowly changes shape by itself, helped by the warmth of your skin, and becomes vitamin D₃. This takes a few hours.",
        "hs": "Previtamin D₃ is unstable. At body temperature it rearranges itself into vitamin D₃ (cholecalciferol), with no enzyme needed. In skin this is much faster than in a test tube: about half has turned into vitamin D₃ in a couple of hours, and nearly all of it within a day.",
        "college": "A heat-driven shift of one hydrogen atom turns previtamin D₃ into vitamin D₃. In human skin at 37 °C half is converted in ~2.5 h, about ten times faster than in a solvent, because the membrane holds previtamin D₃ in the shape that reacts (Tian et al. 1993). Vitamin D₃ then leaves the membrane for the capillaries of the dermis.",
        "phd": "Vitamin D from food or tablets comes as D₃ (from animals or sheep’s wool) or D₂ (ergocalciferol, from fungi and yeast exposed to UV), and D₂ raises 25-hydroxyvitamin D somewhat less. Oily fish, egg yolk and fortified foods are the main sources in the diet. The UK’s reference intake is 10 µg a day and EFSA’s adequate intake for adults 15 µg a day."
      },
      "dbp": {
        "name": "Carried to the liver",
        "ms": "Vitamin D doesn’t dissolve well in blood, so it is carried by a special protein, like a taxi. It travels round the body and reaches the liver.",
        "hs": "Vitamin D₃ moves from the skin into the blood bound to vitamin D-binding protein (DBP), which carries nearly all the vitamin D in the blood. Some of it is stored in fat. Blood levels of vitamin D₃ peak a day or two after time in the sun.",
        "college": "DBP (GC-globulin, ~58 kDa) binds all the vitamin D metabolites. It binds vitamin D₃ less tightly than 25-hydroxyvitamin D, which helps draw vitamin D₃ slowly out of the skin. Vitamin D from food takes another route, with the chylomicrons through the lymph. Fat tissue takes up vitamin D, so people with obesity have lower blood levels for the same intake.",
        "phd": "Under the free hormone hypothesis only the unbound part (under 1% of 25-hydroxyvitamin D) enters most cells, while the kidney, the parathyroids and the placenta take up the bound hormone with its carrier through megalin. Variants of the DBP gene differ between populations and change total 25-hydroxyvitamin D, which makes deficiency thresholds hard to compare between ethnic groups (Powe et al. 2013)."
      },
      "liver25": {
        "name": "The liver adds the first piece",
        "ms": "In the liver, an enzyme fixes a small piece onto vitamin D. This makes the form that lasts for weeks in the blood, the one a blood test measures. It still isn’t active.",
        "hs": "Liver enzymes, mostly one called CYP2R1, add a hydroxyl group at position 25, making 25-hydroxyvitamin D (calcifediol). It lasts two to three weeks in the blood, so it shows how much vitamin D you have had lately, and it is what a vitamin D blood test measures. In the UK below 25 nmol/L counts as deficient, and EFSA takes 50 nmol/L as enough.",
        "college": "25-hydroxylation by CYP2R1 (and CYP27A1) is barely regulated, so 25-hydroxyvitamin D follows supply, with a half-life of ~2–3 weeks. Thresholds: below 25 nmol/L is deficiency, with a risk of rickets and osteomalacia (UK SACN); 50 nmol/L or more is enough for bone health (EFSA, and the US Institute of Medicine). At European latitudes it falls over every winter.",
        "phd": "Loss of CYP2R1 causes a rare form of vitamin D-dependent rickets (type 1B). Even severe liver disease seldom limits 25-hydroxylation. Calcifediol itself is licensed as a supplement in some European countries and raises 25-hydroxyvitamin D faster than vitamin D₃ does."
      },
      "toKidneyD": {
        "name": "Weeks in the blood, then the kidney",
        "ms": "This form of vitamin D goes round in the blood for weeks, waiting. In the kidney a little of it is filtered and caught by the cells of the tube.",
        "hs": "25-hydroxyvitamin D circulates on its carrier protein for weeks. In the kidney a little of the protein, with its cargo, is filtered, and the cells of the proximal tubule catch it with a receptor called megalin and pull it inside.",
        "college": "Megalin and cubilin on the brush border of the proximal tubule take up the filtered DBP with its 25-hydroxyvitamin D by endocytosis (Nykjaer et al. 1999): mice lacking megalin lose 25-hydroxyvitamin D in their urine and develop bone disease. The same cells make most of the calcitriol in the blood.",
        "phd": "Other tissues (macrophages, skin, the placenta, the parathyroids) also make calcitriol for their own use. In sarcoidosis and some lymphomas, macrophages make it without the usual brakes, driven by interferon-γ rather than PTH, and cause hypercalcaemia that responds to glucocorticoids."
      },
      "kidney1a": {
        "name": "The kidney switches it on",
        "ms": "An enzyme in the kidney adds a second piece. Now it is calcitriol, the active hormone. The kidney makes more of it when the body needs calcium and the parathyroids send more PTH.",
        "hs": "The enzyme 1α-hydroxylase adds a second hydroxyl group, making 1,25-dihydroxyvitamin D, called calcitriol: the active hormone, which binds its receptor hundreds of times more strongly than 25-hydroxyvitamin D. This step is tightly controlled: PTH and low phosphate switch it on; FGF23 from bone, high calcium and calcitriol itself switch it off. In kidney failure the step fails, so people with advanced kidney disease are given alfacalcidol, a form that doesn’t need the kidney.",
        "college": "CYP27B1, in the mitochondria of the proximal tubule, is induced by PTH (through cAMP) and by low phosphate, and suppressed by FGF23 (with klotho), calcium and calcitriol. Calcitriol also induces CYP24A1, the 24-hydroxylase that breaks down both 25-hydroxyvitamin D and calcitriol. Plasma calcitriol is ~50–150 pmol/L, about a thousandth of 25-hydroxyvitamin D, and lasts hours (half-life ~4–6 h).",
        "phd": "Calcitriol is regulated, not supplied: in vitamin D deficiency PTH rises and keeps calcitriol normal or even high until 25-hydroxyvitamin D is very low, so calcitriol is a poor test of vitamin D status. Mutations in CYP27B1 cause vitamin D-dependent rickets type 1A, treated with calcitriol or alfacalcidol; mutations in CYP24A1 cause idiopathic infantile hypercalcaemia, unmasked by vitamin D supplements (Schlingmann et al. 2011)."
      },
      "toGut": {
        "name": "Out to the gut",
        "ms": "Calcitriol, the active vitamin D, travels in the blood as a hormone, a chemical message, to the gut.",
        "hs": "Calcitriol is a hormone. It leaves the kidney in the blood and reaches its targets in seconds: mainly the gut, but also bone, the kidney itself and the parathyroids, where it helps hold PTH down. It lasts only hours, so the kidney keeps making it.",
        "college": "Calcitriol’s targets carry the vitamin D receptor (VDR). Besides the gut it acts on bone (raising RANKL, so bone gives up calcium when the diet is short), on the distal tubule (TRPV5 and calbindin-D28k), on the parathyroids (less PTH made, more CaSR) and on osteocytes, which make more FGF23 in reply, closing a loop with phosphate.",
        "phd": "The VDR is found in many tissues, among them immune cells, skin and muscle, and low vitamin D has been linked to many diseases. But large trials of supplements in adults who were mostly not deficient, VITAL (Manson et al. 2019) and D-Health, found no fall in cancer or cardiovascular disease; the clearest benefit remains preventing rickets and osteomalacia."
      },
      "vdr": {
        "name": "Genes switched on in the gut",
        "ms": "In the gut cells, calcitriol switches on genes that make more of the doors and helpers for calcium. Over the next day the gut can take in more calcium from each meal: the help your bones need.",
        "hs": "Inside the gut cells calcitriol binds the vitamin D receptor, which switches on the genes for TRPV6, calbindin and the calcium pump. With plenty of vitamin D the gut absorbs about 30–40% of the calcium in food; without it, only about 10–15%. Too little vitamin D for too long gives soft bones: rickets in children and osteomalacia in adults.",
        "college": "The VDR pairs with the retinoid X receptor (RXR) and binds vitamin D response elements in DNA, recruiting coactivators. TRPV6, calbindin-D9k and PMCA1b rise over hours, so absorption adapts over a day or more. On a low-calcium diet PTH rises, then calcitriol, and the gut absorbs a larger share: its main adaptation. Follow a calcium ion to see where the absorbed calcium goes.",
        "phd": "Mice lacking the VDR get rickets and low calcium, which a diet high in calcium, phosphate and lactose prevents completely: the main job of calcitriol for bone is to supply mineral through the gut (Li et al. 1998; Amling et al. 1999). Hereditary vitamin D-resistant rickets, from VDR mutations, is treated the same way, with high doses of calcium."
      }
    }
  },
  "platelet": {
    "journeys": {
      "cut": {
        "name": "A platelet to a cut",
        "group": "Blood & vessels",
        "blurb": "One platelet from the moment a megakaryocyte in the hip's marrow pinches it off, followed for about nine days: a third of its life is spent held in the spleen, the rest circling the body every minute or so, until a kitchen knife cuts the forearm. It is caught on the torn wall, switched on, pulls thousands of others into a plug, and hands thrombin the surface it needs to turn the plug into a fibrin clot, which then tightens and is cleared as the skin repairs.",
        "effect": "Sealed and healing: the clot has pulled tight, new skin is growing under it, and in a week or two plasmin will have dissolved the last of the fibrin"
      }
    },
    "stops": {
      "megakaryocyte": {
        "name": "Made in the marrow",
        "ms": "Deep in the hip bone, in the soft marrow, sits a giant cell called a megakaryocyte. It is one of the biggest cells in the body, and it has a strange job: it pushes long arms into a blood vessel and lets the flowing blood tear tiny pieces off them. Each piece is a platelet. Our platelet is one of them.",
        "hs": "Platelets are not whole cells: they are fragments. A megakaryocyte in the marrow pushes long projections into the blood vessels running through the bone, and the flow of blood shears off platelets from their tips. One megakaryocyte makes a few thousand platelets, and the body makes about 100 billion a day, matching the number that are used up. A platelet is about 2–3 µm across, far smaller than a red cell, and it has no nucleus, so it cannot repair itself or divide.",
        "college": "Megakaryocytes mature by endomitosis, reaching 16–64n, and extend proplatelets into marrow sinusoids, where shear releases platelets. Thrombopoietin from the liver drives the lineage and is cleared by binding to the c-Mpl receptor on platelets themselves, so the hormone rises when platelets are few. Production is about 10¹¹ a day, with a count of 150–400 × 10⁹/L. The platelet carries no nucleus but keeps mitochondria, dense granules (ADP, serotonin, calcium, polyphosphate), α-granules (fibrinogen, von Willebrand factor, factor V, growth factors) and a membrane folded into an open canalicular system.",
        "phd": "Platelet release is not simple fragmentation: Italiano and colleagues showed proplatelet formation driven by microtubule sliding, with the platelet's marginal band of microtubules assembled before release. Thrombopoietin acts through c-Mpl and JAK2/STAT, which is why JAK2 V617F raises platelet counts in essential thrombocythaemia. The number of platelets a megakaryocyte yields is usually quoted as 1,000–3,000, derived from ploidy and cytoplasmic volume rather than direct counting."
      },
      "sinusoid": {
        "name": "Torn free into the blood",
        "ms": "The blood tugs our platelet loose and carries it out of the bone. It is now a tiny flat disc, drifting with millions of others in the river of blood, and it will live for only about nine days.",
        "hs": "The platelet is sheared off into a marrow sinusoid and flows out through the bone's veins. In the blood it is a smooth disc, which keeps it from sticking to anything. Platelets travel at the edge of the blood stream, pushed out towards the vessel wall by the mass of red cells in the middle, which keeps them where a leak would be.",
        "college": "Red cells, being larger and deformable, migrate to the axis of flow and leave a cell-free layer at the wall; platelets are displaced into it. This margination is why anaemia lengthens the bleeding time and why a raised haematocrit shortens it, independently of platelet count or function. The resting discoid shape is held by the marginal microtubule band and a spectrin-based membrane skeleton.",
        "phd": "Margination depends on haematocrit, shear rate and vessel diameter, and in the microcirculation on the red cells' deformability; it is modelled as shear-induced diffusion of platelets out of the red-cell core. Platelet life span is measured with autologous ¹¹¹In-labelled platelets and is best fitted by a nearly linear (senescence) model with a small random-destruction component, giving about 9–10 days."
      },
      "spleen": {
        "name": "Held in the spleen",
        "ms": "Our platelet is swept into the spleen, an organ behind the stomach on the left. The spleen holds on to a lot of platelets, like a store cupboard. Our platelet waits here for a while before it is let out again.",
        "hs": "About a third of the body's platelets are held in the spleen at any time, in its slow red pulp, rather than circling the body. They are not lost: the spleen releases them, and adrenaline (in exercise or a fright) squeezes the spleen and sends them out. If the spleen is removed the platelet count rises; if the spleen is large, as in liver disease, so many platelets are held there that the count in the blood falls.",
        "college": "The splenic pool is roughly a third of the total platelet mass and exchanges freely with the circulating pool, so it is included in platelet survival calculations. Splenomegaly causes thrombocytopenia mainly by pooling rather than destruction, and the count after splenectomy rises by about 30% before settling. In immune thrombocytopenia the spleen is also the main site where antibody-coated platelets are removed, which is why splenectomy can work.",
        "phd": "Aster's studies of splenic pooling separated pooling from destruction and explained the thrombocytopenia of portal hypertension; the pooled fraction rises with spleen size and can exceed 90% in massive splenomegaly. Adrenaline infusion mobilises the pool within minutes, an effect lost after splenectomy, and this is the basis of the splenic contraction seen in exercise."
      },
      "patrol": {
        "name": "Days on patrol",
        "ms": "For the next week our platelet goes round and round the body, past every organ, about once a minute. It touches the smooth lining of the blood vessels but never sticks: a healthy lining is slippery, and it tells platelets to stay calm.",
        "hs": "A platelet lives about nine days, so ours makes thousands of laps of the body. Healthy endothelium keeps platelets quiet in three ways: it makes nitric oxide and prostacyclin, which both relax the vessel and switch platelets off, and it carries an enzyme on its surface that breaks down the ADP that would wake them. The platelet also helps keep the lining itself healthy, so a very low count makes vessels leak.",
        "college": "Endothelial nitric oxide raises platelet cyclic GMP, prostacyclin raises cyclic AMP, and CD39 (ectonucleoside triphosphate diphosphohydrolase) hydrolyses released ADP; together these three keep the resting threshold high. Aspirin acetylates platelet cyclo-oxygenase-1 irreversibly, and because the platelet cannot make new protein the effect lasts its whole life of 7–10 days, which is why aspirin is stopped a week before surgery.",
        "phd": "The circulation time of about one minute means a platelet samples the whole endothelial surface repeatedly, and platelets do deliver trophic support: severe thrombocytopenia in animals increases vascular permeability, and platelet-derived angiopoietin-1 and sphingosine-1-phosphate have been proposed as the mediators. Low-dose aspirin's effect also depends on megakaryocyte COX-1, which is why the count's turnover of about 10% a day restores thromboxane capacity."
      },
      "cut": {
        "name": "A cut in the forearm",
        "ms": "A knife slips while chopping vegetables and cuts the forearm. The smooth lining of a small vessel is torn open, and underneath it is rough, sticky material that platelets love. Blood starts to run out of the hole.",
        "hs": "The cut tears the endothelium and exposes what lies beneath it: collagen in the vessel wall, and tissue factor on the cells around the vessel. Both are powerful signals. The torn vessel first narrows, which cuts the blood escaping, and a protein in the blood called von Willebrand factor unrolls on the exposed collagen like sticky tape. From a deep cut like this, blood would be lost at tens of millilitres a minute if nothing stopped it.",
        "college": "Injury exposes subendothelial collagen types I and III and perivascular tissue factor on fibroblasts and smooth-muscle cells. Von Willebrand factor, from plasma and from the endothelium's Weibel–Palade bodies, binds collagen and, under the high shear of a bleeding vessel, unfolds from its globular form to expose its A1 domains. Reflex and local vasoconstriction (endothelin, thromboxane, sympathetic tone) reduce the flow and the blood lost.",
        "phd": "Shear-induced elongation of von Willebrand factor multimers is the mechanical switch of primary haemostasis; ADAMTS13 cleaves the stretched A2 domain and so limits multimer length, and its absence causes thrombotic thrombocytopenic purpura. Gain-of-function in A1 (type 2B von Willebrand disease) and loss of the large multimers (type 2A, and acquired in aortic stenosis) both disturb the same step from opposite directions."
      },
      "caught": {
        "name": "Caught on the wall",
        "ms": "Our platelet is rushing past the hole when it catches on the sticky tape. It rolls, slows, and stops on the torn edge of the vessel. It is the first step in plugging the leak.",
        "hs": "The platelet's GPIb receptor grips the unrolled von Willebrand factor. This grip is strong enough to hold even in fast-flowing blood, so the platelet rolls, slows and stops. Then its own collagen receptors take hold directly, and the platelet is anchored. People who lack GPIb (Bernard–Soulier syndrome) or von Willebrand factor bleed from small cuts and from the gums, because this first step fails.",
        "college": "Tethering is by GPIb-IX-V binding the A1 domain of von Willebrand factor: a catch bond whose lifetime lengthens with force, which is why it works at high shear. Firm adhesion follows through GPVI and integrin α2β1 binding collagen. GPVI signalling through the FcRγ chain and Syk raises intracellular calcium and starts activation. Bleeding from this step is 'platelet-type': petechiae, bruising and mucosal bleeding, with a long bleeding time but a normal INR and aPTT.",
        "phd": "Single-molecule force work has shown the GPIb–A1 interaction to be a catch-slip bond with maximal lifetime near 20 pN, and mechanosensing in GPIb's macroglycopeptide stalk contributes to signalling, not only to tethering. GPVI is now a drug target precisely because it is needed for thrombus growth on collagen but much less for haemostasis in animal models."
      },
      "activated": {
        "name": "Switched on",
        "ms": "The moment it sticks, our platelet changes completely. The smooth disc throws out long arms and spreads flat over the wound. It empties its little packets of chemicals into the blood, shouting to every platelet nearby: come here, come now.",
        "hs": "Activation changes the platelet's shape, its surface and its chemistry within seconds. It spreads out, and it releases its granules: ADP and serotonin from the dense granules, and fibrinogen, von Willebrand factor and growth factors from the α-granules. It also makes thromboxane A₂ from its own membrane. ADP and thromboxane recruit and activate more platelets, so the signal spreads. Aspirin blocks the thromboxane step, and clopidogrel blocks the ADP receptor.",
        "college": "Calcium rises, the shape change is driven by actin and myosin, and the granule contents are released. ADP acts on P2Y₁ and P2Y₁₂, thromboxane A₂ on the TP receptor, and thrombin on PAR-1 and PAR-4, all converging on integrin activation and further secretion. The surface also changes: phosphatidylserine is exposed on the outer leaflet, and P-selectin from the α-granules appears on the membrane, which is what flow cytometry measures as activation.",
        "phd": "Scott syndrome, a defect of phosphatidylserine exposure (ANO6/TMEM16F), shows that the procoagulant surface and not aggregation is the platelet's key contribution to thrombin generation. Not all activated platelets are alike: a 'coated' or highly procoagulant subpopulation, produced by combined collagen and thrombin stimulation, carries most of the surface factor Va and retains α-granule proteins."
      },
      "plug": {
        "name": "The plug",
        "ms": "Thousands of platelets answer the call. They pile onto our platelet and onto each other, holding hands across the hole, until a soft plug fills the gap and the bleeding slows to a trickle. This takes only a few minutes.",
        "hs": "Activated platelets switch on a receptor called GPIIb/IIIa, and fibrinogen from the plasma bridges one platelet's receptor to another's: that is how they stick to each other. The growing mass of platelets is the primary plug, and in a small cut it is enough to stop the bleeding within a few minutes. The bleeding time, about four minutes in a healthy person, measures this step. People who lack GPIIb/IIIa (Glanzmann thrombasthenia) can stick but cannot aggregate.",
        "college": "Integrin αIIbβ3 changes conformation on activation and binds fibrinogen and von Willebrand factor, bridging platelets; the bond is then strengthened by outside-in signalling and by clustering. Plug size and the speed of its formation follow the platelet count and function, which is why the bleeding time lengthens below about 50–100 × 10⁹/L or with aspirin. Abciximab, eptifibatide and tirofiban block this step and are used in coronary intervention.",
        "phd": "The thrombus is not uniform: a core of fully activated, densely packed platelets with retained thrombin forms over the injury, with a looser shell of partly activated platelets held by ADP and thromboxane, where plasma proteins still penetrate. This architecture, shown by intravital microscopy, explains why P2Y₁₂ blockade shrinks the shell more than the core, and why core formation depends on thrombin."
      },
      "thrombin": {
        "name": "Thrombin on the surface",
        "ms": "A soft plug is not enough: it could be washed away. On the surface of our platelet, clotting proteins from the blood gather and make a powerful one called thrombin. The platelet's own skin is the workbench for it.",
        "hs": "The tissue factor at the wound meets factor VII in the blood and makes the first trace of thrombin. That trace does not clot the blood, but it switches on more platelets and the helper factors VIII, IX and XI. Those gather on the activated platelet's surface, which has turned procoagulant, and make a burst of thrombin, thousands of times more than the first trace. Haemophilia A and B are the loss of factor VIII and factor IX, so the burst never comes: the plug forms but is never made firm, and the bleeding restarts hours later.",
        "college": "In the cell-based model: initiation on tissue factor-bearing cells (TF–VIIa activating factor X and IX); amplification, in which the small amount of thrombin activates platelets, factor V, factor VIII and factor XI; and propagation on the platelet surface, where the tenase (VIIIa–IXa) and prothrombinase (Va–Xa) complexes assemble on exposed phosphatidylserine with calcium, giving the thrombin burst. Vitamin K is needed for the γ-carboxylation of factors II, VII, IX and X, which is what warfarin blocks.",
        "phd": "Hoffman and Monroe's cell-based model replaced the intrinsic and extrinsic 'pathways', which were artefacts of the aPTT and PT. It explains why factor XII deficiency does not bleed while factor XI deficiency bleeds mildly, why haemophilia is a defect of propagation rather than initiation, and why high-dose factor VIIa works in haemophilia with inhibitors: it generates thrombin directly on the platelet surface."
      },
      "fibrin": {
        "name": "Fibrin threads",
        "ms": "Thrombin turns a protein floating in the blood into long sticky threads called fibrin. They weave through the plug like a net through a pile of sand, and now the plug is a proper clot that holds.",
        "hs": "Thrombin cuts fibrinogen into fibrin, which polymerises into threads that are then cross-linked by factor XIII. The fibrin mesh runs through the platelet plug and traps red cells, turning a soft plug into a firm clot. In a cut like this it is in place within about five to ten minutes. Too little fibrinogen, as in liver disease or heavy bleeding, gives a weak clot however many platelets there are.",
        "college": "Thrombin releases fibrinopeptides A and B from fibrinogen; protofibrils form, branch and thicken, and factor XIIIa cross-links γ and α chains, which makes the clot stiffer and resistant to lysis. Clot firmness, as measured by thromboelastometry, depends on fibrinogen and platelets together, which is why fibrinogen concentrate or cryoprecipitate is given when the fibrinogen falls below about 1.5–2 g/L in major bleeding.",
        "phd": "Fibrin's mechanics are nonlinear: the network stiffens as it is strained, and fibre thickness and branching, set by the rate of thrombin generation and by the ionic conditions, determine both stiffness and susceptibility to plasmin. Thrombin bound within the clot stays active and is one reason a clot propagates, and dysfibrinogenaemias can cause either bleeding or thrombosis depending on which step they disturb."
      },
      "retract": {
        "name": "Pulling it tight",
        "ms": "Our platelet now does something surprising: it pulls. Using the same machinery muscles use, every platelet in the clot hauls the fibrin threads inwards, and over the next hour the clot shrinks and tightens, pulling the edges of the cut together and squeezing fluid out.",
        "hs": "Clot retraction is platelet work: actin and myosin inside the platelet pull on the fibrin it is gripping through GPIIb/IIIa. Over about an hour the clot shrinks to a fraction of its size, the wound edges are drawn together and serum is squeezed out. The clot also stops growing where it should: healthy endothelium nearby makes nitric oxide and prostacyclin, antithrombin and protein C switch thrombin off, and so the clot stays the size of the hole.",
        "college": "Retraction requires αIIbβ3, actomyosin contraction and intact platelet metabolism, and it is absent in Glanzmann thrombasthenia (a classic laboratory finding). Containment depends on antithrombin (accelerated by endothelial heparan sulphate), thrombomodulin-bound thrombin activating protein C, which inactivates factors Va and VIIIa, and tissue factor pathway inhibitor; direct oral anticoagulants act on thrombin or factor Xa at this balance point.",
        "phd": "Single-platelet force measurements give contractile forces of tens of nanonewtons per platelet, and reduced bulk contraction is seen in some bleeding disorders where routine tests are normal. Retraction also stiffens and compacts the fibrin, which makes the clot less permeable to plasminogen activators, so the same step that seals the wound slows its own dissolution."
      },
      "repair": {
        "name": "A week of repair",
        "ms": "The clot dries into a scab, and underneath it the healing starts. The growth signals our platelet released call in cleaning cells and then cells that build new skin and new vessels. When the repair is done, the clot is dissolved from within and carried away.",
        "hs": "The platelets' α-granules released PDGF, TGF-β and VEGF, which bring in neutrophils and macrophages within a day, then fibroblasts and new vessels over the following days. Meanwhile plasminogen trapped in the clot is turned into plasmin by tissue plasminogen activator from the vessel wall, and the fibrin is digested from the inside over one to two weeks. Tranexamic acid blocks this step and is used to hold a clot in place in heavy bleeding.",
        "college": "Haemostasis, inflammation, proliferation and remodelling overlap: granulation tissue by days 3–5, re-epithelialisation of a small clean wound in a few days, and collagen remodelling for months, with the wound reaching only about 80% of the skin's original strength. Fibrinolysis is local: tPA from endothelium, with plasminogen and tPA both bound to fibrin, and α2-antiplasmin and PAI-1 keeping plasmin from working in the plasma. D-dimer is a cross-linked fibrin degradation product and so rises whenever a clot is being broken down.",
        "phd": "Platelets are not only haemostatic: granule release gives a defined sequence of growth factors, and platelet-poor animals heal more slowly, which is the rationale (still of uncertain benefit) for platelet-rich plasma. Fibrinolysis is regulated at the fibre surface, where plasmin generation is accelerated by the ternary fibrin–plasminogen–tPA complex, and clot architecture, the degree of cross-linking and retraction all change the rate at which the clot is removed."
      }
    }
  },
  "drug": {
    "journeys": {
      "propranolol": {
        "name": "Propranolol: a tablet to the heart",
        "group": "Cleared by the liver",
        "blurb": "An 80 mg propranolol tablet, swallowed with water. It dissolves in the stomach, is absorbed in the small intestine and goes straight to the liver, which destroys about two-thirds of the dose before it ever reaches the rest of the body. The quarter that gets through blocks the heart’s β₁ receptors for some hours, slowing the heart in exercise, while every pass through the liver removes more.",
        "effect": "Cleared by the liver: half gone every 3–4 hours, the metabolites out in the urine"
      },
      "digoxin": {
        "name": "Digoxin: a tablet into muscle and out by the kidneys",
        "group": "Cleared by the kidneys",
        "blurb": "A 125 µg digoxin tablet. Most of it gets past the gut wall and the liver unchanged, then soaks slowly into muscle all over the body, which holds almost all of it. At the heart it blocks the sodium pump, so each beat is a little stronger and the AV node slows the ventricles. The kidneys filter and pump it out unchanged, so it lasts about a day and a half, and longer if the kidneys are weak.",
        "effect": "Filtered out by the kidneys: half gone in about 40 hours"
      }
    },
    "stops": {
      "swallowTab": {
        "name": "A tablet is swallowed",
        "ms": "You swallow a tablet with a glass of water. It slides down the gullet into the stomach in a few seconds.",
        "hs": "A tablet holds the drug mixed with fillers that help it fall apart once it is wet. Taking it with a full glass of water, sitting or standing, gets it into the stomach quickly; a tablet that sticks in the gullet can irritate it.",
        "college": "Oral dosing is convenient but makes the drug pass two barriers before it reaches the circulation: the gut wall and the liver. The fraction of a dose that reaches the systemic circulation unchanged is its bioavailability (F), the product of the fraction absorbed, the fraction escaping the gut wall and the fraction escaping the liver.",
        "phd": "F = fa × fg × fh. For a high-extraction drug, fh = 1 − EH, where hepatic extraction EH follows hepatic blood flow and intrinsic clearance (the well-stirred model; Wilkinson and Shand 1975). Key sources: Rowland and Tozer, Clinical Pharmacokinetics and Pharmacodynamics (4th ed.); Goodman & Gilman’s (13th ed.), ch. 2."
      },
      "dissolve": {
        "name": "Dissolving in the stomach",
        "ms": "In the stomach the tablet breaks up and the medicine dissolves in the stomach juice. Very little gets into the blood here.",
        "hs": "The tablet falls apart within minutes and the drug dissolves. The stomach has a small surface and a thick mucus layer, so it absorbs little: most drugs wait until the stomach empties them into the small intestine. A meal slows that emptying, so a drug taken with food usually starts to work later.",
        "college": "Disintegration and dissolution precede absorption; gastric emptying sets the lag before absorption starts. Many drugs are weak bases (propranolol, pKa about 9.5) that are ionised in acid, which further limits gastric absorption. Food delays the peak but can raise bioavailability of high-extraction drugs, as propranolol’s rises with a meal.",
        "phd": "Gastric emptying of liquids and dispersed tablets fasting follows the migrating motor complex, so the lag before absorption varies from minutes to an hour. Melander et al. (1977) showed that food raises propranolol’s bioavailability, probably through a transient rise in hepatic blood flow that lowers first-pass extraction. Key sources: Rowland and Tozer (4th ed.); Melander et al. 1977."
      },
      "absorbDrug": {
        "name": "Absorbed in the small intestine",
        "ms": "The dissolved medicine reaches the small intestine, whose huge folded lining soaks it up into the tiny blood vessels in the gut wall.",
        "hs": "The small intestine has an enormous surface, so this is where almost all of a tablet is absorbed. Propranolol is a fat-loving drug that slips straight through the lining cells’ membranes, and almost all of it gets in.",
        "college": "Lipophilic drugs cross the enterocyte by passive transcellular diffusion; the unionised fraction, the surface area and the transit time determine the rate. Over 90% of an oral propranolol dose is absorbed, and absorption from the tablet peaks in about one to two hours.",
        "phd": "Absorption is often modelled as first order with a lag. In this site’s pharmacology page propranolol has an absorption rate constant of 1.2 per hour and a lag of 0.2 h, which with its clearance gives a peak in the blood about 1½–2 hours after the dose. Key sources: Rowland and Tozer (4th ed.); Shand and Rangno 1972."
      },
      "portalDrug": {
        "name": "The portal vein to the liver",
        "ms": "Blood from the gut does not go straight to the heart. It goes first to the liver, carrying the medicine with it.",
        "hs": "All the blood from the stomach and intestines drains into the portal vein, which leads to the liver. The liver gets the first look at nearly everything absorbed from the gut, food and drugs alike (most fat goes by the lymph instead), before the rest of the body does.",
        "college": "The portal vein delivers about three-quarters of the liver’s blood flow (about 1.1 of 1.5 L/min). An orally absorbed drug therefore passes the hepatocytes once before reaching the systemic circulation, which is the anatomical basis of first-pass metabolism. Drugs given under the tongue, through the skin or rectally partly avoid it.",
        "phd": "Total hepatic blood flow is about 1.45 L/min (87 L/h) at rest, the value the pharmacology page uses; it rises after a meal and falls in exercise, heart failure and with propranolol itself. Key sources: Rowland and Tozer (4th ed.); Guyton and Hall (14th ed.), ch. 71."
      },
      "firstPass": {
        "name": "First pass: the liver takes most",
        "ms": "The liver cells grab most of the medicine and break it down. Only about one part in four gets through. That is why a propranolol tablet holds much more medicine than an injection would.",
        "hs": "Liver cells hold enzymes (the cytochrome P450 family) that change drugs so they can be removed. Propranolol is taken up so eagerly that about 70% of what arrives, two-thirds of the dose, is destroyed on this first pass. Only about a quarter reaches the rest of the body, and that share varies a lot from person to person, which is one reason doses are adjusted to the effect.",
        "college": "Propranolol is a high-extraction drug: its hepatic extraction ratio is about 0.7, so clearance is limited by liver blood flow and oral bioavailability is about 25% (range roughly 10–30%). It is metabolised mainly by CYP2D6, CYP1A2 and glucuronidation. One metabolite, 4-hydroxypropranolol, is itself a β-blocker. In cirrhosis, portosystemic shunting bypasses the hepatocytes and bioavailability can rise several-fold.",
        "phd": "Shand and Rangno (1972) showed that much less propranolol reaches the circulation after an oral dose than after an intravenous one, and that oral bioavailability rises with dose as extraction saturates. In the well-stirred model with the pharmacology page’s numbers (intrinsic clearance about 200 L/h, hepatic blood flow 87 L/h) the extraction is 0.7. Key sources: Shand and Rangno 1972; Wilkinson and Shand 1975; Rowland and Tozer (4th ed.)."
      },
      "toHeart": {
        "name": "Into the circulation",
        "ms": "The medicine that got past the liver joins the blood going to the heart. In about a minute it has been carried all round the body.",
        "hs": "From the liver the drug rides the hepatic veins to the heart, through the lungs and back to the heart, and then out through the arteries to every organ. One trip round the body takes about a minute, so the drug spreads everywhere quickly; what takes time is it leaving the blood and building up in the tissues.",
        "college": "Mixing in the circulation is fast compared with absorption and elimination; distribution into tissues follows blood flow and the drug’s ability to cross membranes and bind to tissue. A two-compartment model separates a central volume (blood and well-perfused organs) from a peripheral one that fills and empties more slowly.",
        "phd": "The pharmacology page models each drug with two compartments, first-order absorption and an effect site following the plasma’s unbound concentration with a rate constant ke0 (Sheiner et al. 1979). Key sources: Rowland and Tozer (4th ed.); Sheiner et al. 1979."
      },
      "bound": {
        "name": "Carried, and spread out",
        "ms": "In the blood most of the medicine rides stuck to proteins. Only the small part that is free can work. Because propranolol likes fat, a lot of it also soaks into the body’s tissues.",
        "hs": "About nine-tenths of the propranolol in blood is bound to proteins and only the free tenth can reach receptors. It also leaves the blood and spreads into tissues, including the brain, which is why some people get tiredness or vivid dreams. So much goes into the tissues that the amount in a litre of blood is tiny compared with the dose.",
        "college": "Propranolol is about 90% bound, to α₁-acid glycoprotein and albumin, and has a volume of distribution of about 4 L/kg (around 280 L in a 70 kg adult): far more than body water, because of tissue binding. Its lipophilicity lets it cross the blood–brain barrier, unlike atenolol. Plasma levels after 80 mg are tens of µg/L.",
        "phd": "Volume of distribution reflects the ratio of tissue to plasma binding, V = Vp + Vt·fu/fut. For a high-extraction drug a fall in binding raises the unbound level after oral dosing but not after an intravenous one, a classic result of the well-stirred model. Key sources: Rowland and Tozer (4th ed.); Goodman & Gilman’s (13th ed.), ch. 2 and 12."
      },
      "beta1": {
        "name": "Blocking the heart’s β₁ receptors",
        "ms": "At the heart, the medicine sits in the places where adrenaline normally fits. Now adrenaline cannot speed the heart up so much, so the heart beats more slowly and calmly, especially during exercise.",
        "hs": "Adrenaline and noradrenaline speed up the heart and make it beat harder by acting on β₁ receptors. Propranolol blocks them, so the heart rate in exercise or stress is lower and the heart uses less oxygen, which helps angina, some fast heart rhythms and the shaking of anxiety. It also blocks β₂ receptors in the airways, which is why it must not be given to people with asthma.",
        "college": "Propranolol is a non-selective competitive β-antagonist. Blocking β₁ in the SA node, AV node and myocardium lowers heart rate, conduction and contractility, most noticeably when sympathetic drive is high; resting rate falls less. β₁ blockade in the kidney lowers renin release. In the pharmacology page’s model the exercise heart rate falls by up to about 30%.",
        "phd": "The effect lags the plasma level by minutes, modelled with an effect compartment (ke0 about 1.2 per hour for propranolol), and follows an Emax curve. Non-selective blockade of β₂ can cause bronchospasm, and β-blockers blunt the tremor and tachycardia that warn of hypoglycaemia. Key sources: Goodman & Gilman’s (13th ed.), ch. 12; Sheiner et al. 1979."
      },
      "backToLiver": {
        "name": "Back to the liver, again and again",
        "ms": "The blood keeps carrying the medicine round, and every time it passes the liver, the liver removes more of it.",
        "hs": "About a quarter of the heart’s output goes through the liver each minute, so the drug keeps coming back to it. Each time, the liver takes out most of what passes. The more blood that flows through the liver, the faster propranolol is removed.",
        "college": "For a high-extraction drug, systemic clearance approaches hepatic blood flow (CL ≈ QH·EH), so it is flow-limited: anything that lowers liver blood flow, including heart failure and propranolol’s own fall in cardiac output, slows its clearance. For a low-extraction drug clearance depends instead on enzyme activity and the unbound fraction.",
        "phd": "Propranolol reduces its own clearance by reducing hepatic blood flow, a feedback the pharmacology page leaves out. Enzyme inducers (rifampicin) and inhibitors (fluvoxamine, a CYP1A2 inhibitor) change its levels, although less after intravenous than after oral dosing. Key sources: Wilkinson and Shand 1975; Rowland and Tozer (4th ed.)."
      },
      "cleared": {
        "name": "Broken down over hours",
        "ms": "Over the next hours the liver keeps breaking the medicine down. Every few hours, half of what is left is gone, which is why propranolol is taken two or three times a day.",
        "hs": "The time it takes for the amount in the blood to halve is the drug’s half-life. For propranolol it is about 3–4 hours, so after a day almost none is left, and tablets are taken two or three times a day (or as a slow-release capsule once a day). It takes about four or five half-lives for a drug taken regularly to reach a steady level.",
        "college": "Half-life follows from clearance and volume: t½ = 0.693 × V / CL. With V about 280 L and CL about 60 L/h, propranolol’s half-life is 3–4 hours (quoted range 3–6 h). Metabolism makes the drug more water-soluble, mostly as glucuronides and naphthoxylactic acid, which the kidneys can excrete.",
        "phd": "Because clearance and volume vary independently, half-life alone says little about a drug’s handling: a change in binding can change V and t½ without any change in the unbound steady-state level. Key sources: Rowland and Tozer (4th ed.); Goodman & Gilman’s (13th ed.), ch. 2."
      },
      "metabolitesOut": {
        "name": "Out in the urine",
        "ms": "The broken-down pieces are washed out of the blood by the kidneys and leave in the urine. Almost none of the original medicine comes out unchanged.",
        "hs": "The liver’s products are water-soluble, so the kidneys can filter them and send them out in the urine. Less than 1% of a propranolol dose leaves the body unchanged; nearly all of it leaves as metabolites. So weak kidneys barely change propranolol’s levels, unlike digoxin’s.",
        "college": "Over 90% of a propranolol dose appears in urine as metabolites, under 1% unchanged; renal impairment therefore barely changes its kinetics but can let metabolites accumulate. In the pharmacology page its renal clearance is only 0.05 L/h against a hepatic clearance near 60 L/h.",
        "phd": "Glucuronide conjugates can be hydrolysed in the gut after biliary excretion and reabsorbed, a small enterohepatic loop. Key sources: Goodman & Gilman’s (13th ed.); Rowland and Tozer (4th ed.)."
      },
      "absorbDig": {
        "name": "Absorbed, with a pump pushing back",
        "ms": "Digoxin is soaked up in the small intestine too, though some of it is pushed back into the gut by tiny pumps in the lining.",
        "hs": "About three-quarters of a digoxin tablet gets into the blood. The lining cells have a pump, P-glycoprotein, that throws some drugs back into the gut; digoxin is one of them. Some antibiotics and heart drugs block this pump, so digoxin levels can rise when they are started.",
        "college": "Digoxin tablets have an oral bioavailability of about 70–80%. Absorption is limited by intestinal P-glycoprotein (ABCB1) efflux. Inhibitors such as clarithromycin, verapamil, amiodarone and quinidine raise digoxin levels, partly by blocking P-glycoprotein in the gut and the kidney tubule.",
        "phd": "The pharmacology page gives digoxin a fraction absorbed of 0.8 and almost no hepatic extraction, so F is about 0.78. Gut bacteria (Eggerthella lenta) can reduce digoxin to inactive dihydrodigoxin in some people. Key sources: Goodman & Gilman’s (13th ed.), ch. 29; Rowland and Tozer (4th ed.)."
      },
      "littleFirstPass": {
        "name": "Through the liver almost untouched",
        "ms": "Unlike propranolol, digoxin passes through the liver almost untouched. Nearly all of what was absorbed gets through.",
        "hs": "Digoxin is not a good target for the liver’s enzymes, so the liver removes very little of it on the first pass, or later. That is why the kidneys, not the liver, decide how long it stays in the body.",
        "college": "Digoxin’s hepatic extraction is only a few per cent, so first-pass loss is negligible and its oral bioavailability is set by absorption. Hepatic and biliary clearance contribute about a third of its total clearance, more when the kidneys fail.",
        "phd": "In the pharmacology page’s model the liver’s intrinsic clearance for digoxin is 2 L/h against a hepatic blood flow of 87 L/h, an extraction of about 2%; its renal clearance is 4.4 L/h. Key sources: Rowland and Tozer (4th ed.); Reuning, Sams and Notari 1973."
      },
      "toMuscle": {
        "name": "Into muscle all over the body",
        "ms": "The blood carries digoxin to every muscle. It slowly soaks in and sticks there.",
        "hs": "Digoxin binds tightly to sodium pumps in muscle, and the body has a lot of muscle, so almost all of the digoxin ends up there rather than in the blood. The blood level falls for several hours after a dose as it soaks in.",
        "college": "Digoxin binds Na⁺/K⁺-ATPase in skeletal muscle, giving it a volume of distribution of about 5–7 L/kg. Distribution takes 6–8 hours, so a blood level taken sooner after a dose overestimates the level at the heart; levels are measured at least 6 hours after a dose.",
        "phd": "Reuning, Sams and Notari (1973) showed that digoxin’s effect follows the slowly equilibrating tissue compartment rather than plasma, which is why the effect lags the plasma peak by hours. The pharmacology page gives it a peripheral volume of 330 L and an effect-site ke0 of 0.25 per hour. Key sources: Reuning, Sams and Notari 1973; Rowland and Tozer (4th ed.)."
      },
      "muscleStore": {
        "name": "A big store in the muscles",
        "ms": "Hours later most of the digoxin is stored in the muscles. It leaks back into the blood slowly, which helps it last a long time.",
        "hs": "Because so much sits in the muscles, a single dose takes days to leave, and taking it every day builds it up for about a week before the level steadies. Doctors sometimes give a bigger first dose (a loading dose) to fill the store faster.",
        "college": "The large volume of distribution means a loading dose is needed for a rapid effect (about 0.75–1.5 mg in divided doses), after which a daily maintenance dose of 62.5–250 µg replaces what is cleared. Steady state takes about five half-lives, roughly a week with normal kidneys. Low muscle mass in older people shrinks the volume, so levels run higher for the same dose.",
        "phd": "Hypokalaemia increases digoxin binding to the Na⁺/K⁺-ATPase and its toxicity; hyperkalaemia does the opposite and is a feature of severe digoxin poisoning, when digoxin-specific antibody fragments are given. Key sources: Goodman & Gilman’s (13th ed.), ch. 29; Rowland and Tozer (4th ed.)."
      },
      "naK": {
        "name": "At the heart: blocking the sodium pump",
        "ms": "At the heart, digoxin jams some of the heart cells’ sodium pumps. This leaves a bit more calcium in the cells, so each beat is a little stronger. It also slows the signal through the heart’s middle relay, which slows a racing, irregular heart.",
        "hs": "Blocking the sodium pump lets sodium build up a little inside heart muscle cells. The cells then push out less calcium, so more calcium is stored and released with each beat, and the beat is stronger. Digoxin also boosts the vagus nerve’s effect on the AV node, the relay between the upper and lower chambers, which is how it slows the heart in atrial fibrillation. The useful and the toxic doses are close: too much causes nausea, yellow-tinged vision and dangerous rhythms.",
        "college": "Inhibition of Na⁺/K⁺-ATPase raises intracellular Na⁺, which reduces Ca²⁺ extrusion by the Na⁺/Ca²⁺ exchanger, loading the sarcoplasmic reticulum and increasing contractility. Increased vagal tone and direct effects slow AV conduction and lengthen its refractory period, controlling the ventricular rate in atrial fibrillation. A level of about 0.5–1.0 µg/L is the usual target; toxicity rises above about 2 µg/L, sooner with low potassium.",
        "phd": "A post hoc analysis of the DIG trial (Rathore et al. 2003) found lower mortality in men with heart failure at levels of 0.5–0.8 µg/L and higher mortality at 1.2 µg/L or more, which moved targets down. Calcium overload at toxic levels causes delayed afterdepolarisations and triggered arrhythmias. Key sources: Rathore et al. 2003; Goodman & Gilman’s (13th ed.), ch. 29."
      },
      "toKidney": {
        "name": "To the kidneys",
        "ms": "Digoxin slowly leaks back out of the muscles into the blood, and the blood carries it to the kidneys.",
        "hs": "As the blood level falls, digoxin moves back from the muscles into the blood, and every minute about a fifth of the heart’s output passes through the kidneys, which remove it.",
        "college": "Renal clearance accounts for about two-thirds of digoxin’s total clearance and is roughly proportional to creatinine clearance, so doses are reduced in kidney disease and in older people, and levels are checked when kidney function changes.",
        "phd": "In the pharmacology page renal clearance scales linearly with GFR, from 4.4 L/h at a GFR of 100 mL/min. Key sources: Rowland and Tozer (4th ed.); Goodman & Gilman’s (13th ed.)."
      },
      "filteredDig": {
        "name": "Filtered and pumped out unchanged",
        "ms": "The kidneys filter digoxin out of the blood and send it out in the urine unchanged. It takes about a day and a half for half of it to go, and much longer if the kidneys are weak.",
        "hs": "Digoxin is filtered at the glomerulus and also pumped into the urine by the tubule’s P-glycoprotein. Its half-life is about 36–48 hours with healthy kidneys and can stretch to four or five days in kidney failure, so it builds up dangerously if the dose is not cut. A short illness with vomiting and dehydration can tip someone into digoxin toxicity.",
        "college": "About 70% of digoxin is excreted unchanged in urine by glomerular filtration and P-glycoprotein-mediated tubular secretion. With the pharmacology page’s total clearance of about 6.4 L/h and volume of about 390 L, t½ = 0.693 × 390 / 6.4 ≈ 42 h. Acute kidney injury, P-glycoprotein inhibitors and hypokalaemia are the common routes to toxicity.",
        "phd": "Digoxin’s long half-life and narrow window make it a classic subject of therapeutic drug monitoring; levels are interpreted only at least 6 hours after the last dose and with the potassium and creatinine. Key sources: Rowland and Tozer (4th ed.); Rathore et al. 2003; Goodman & Gilman’s (13th ed.), ch. 29."
      }
    }
  },
  "redcell": {
    "journeys": {
      "old": {
        "name": "An old red cell → bilirubin → out",
        "group": "Blood & vessels",
        "blurb": "A red cell that has carried oxygen for about 120 days, and has stiffened with age, is caught in the spleen’s slits and eaten. Its iron goes back to the marrow for new red cells, while its haem becomes yellow bilirubin, which the liver makes soluble and sends out in the bile. Gut bacteria turn it into the pigments that colour stool brown and urine yellow.",
        "effect": "Recycled: the iron back to the marrow, the pigment out in stool and urine"
      }
    },
    "stops": {
      "oldCell": {
        "name": "A red cell, 120 days old",
        "ms": "This red cell has been carrying oxygen for about four months and has gone round the body more than 100,000 times. It has no nucleus, so it cannot repair itself, and now it is getting stiff and tired.",
        "hs": "A red cell has no nucleus or mitochondria, so it cannot make new proteins to fix its membrane. Over its life of about 120 days its membrane loses little pieces, its enzymes run down and it becomes smaller, denser and stiffer. It also starts showing ‘eat me’ signals on its surface, while losing the ‘don’t eat me’ protein CD47.",
        "college": "Senescent red cells lose membrane by vesiculation, increase in density and haemoglobin concentration, and become less deformable. Band 3 clusters and binds natural IgG antibodies and complement, phosphatidylserine appears on the outer leaflet, and CD47 falls: all are signals for removal. About 2 million red cells are made each second, and as many are removed.",
        "phd": "Which signal dominates removal in vivo is still debated; labelled-cell studies show a narrow distribution of life spans around 115–120 days, consistent with removal by a senescence process rather than at random. Methods include ⁵¹Cr labelling and biotinylated red cells. Key sources: Guyton and Hall (14th ed.), ch. 33; Boron and Boulpaep (3rd ed.), ch. 18."
      },
      "slits": {
        "name": "Stuck in the spleen’s slits",
        "ms": "In the spleen, red cells have to squeeze through tiny gaps to get back into the blood. Young cells bend and slip through. Our old, stiff cell gets stuck.",
        "hs": "In the spleen’s red pulp, blood flows slowly through a sponge of tissue and must squeeze through narrow slits in the walls of the sinuses to get back into the veins. The slits are much narrower than a red cell, so only a flexible cell can fold itself through. Old, stiff cells, and those misshapen by disease, are held back.",
        "college": "The interendothelial slits of the splenic sinuses are about 0.25–1.2 µm wide, against a red cell diameter of about 8 µm; passage needs a surface-area-to-volume ratio and membrane deformability that senescent cells lack. The spleen’s slow open circulation, with low glucose and pH, adds metabolic stress. In hereditary spherocytosis the same test removes cells early.",
        "phd": "Microfluidic and ex vivo perfused-spleen studies (Buffet and colleagues) showed that cells with a lowered surface-to-volume ratio are retained in proportion to their sphericity, which is the basis of the spleen page’s slit model. Key sources: Boron and Boulpaep (3rd ed.), ch. 18; Guyton and Hall (14th ed.), ch. 33."
      },
      "eaten": {
        "name": "Eaten by a macrophage",
        "ms": "A big cleaning cell called a macrophage swallows the stuck red cell whole and starts taking it apart.",
        "hs": "Red pulp macrophages engulf the trapped cells. The protein part of haemoglobin, globin, is broken into amino acids to be reused. The haem rings, which hold the iron, are taken apart separately. The liver’s macrophages (Kupffer cells) and the bone marrow’s do the same job, but the spleen does much of it.",
        "college": "Erythrophagocytosis is mainly by splenic red pulp macrophages, with Kupffer cells and marrow macrophages contributing. Each day about 6–7 g of haemoglobin is broken down. Free haemoglobin released by cells that burst in the blood (intravascular haemolysis) is instead bound by haptoglobin and haem by haemopexin, and taken up by macrophages and hepatocytes.",
        "phd": "Red pulp macrophages depend on the transcription factor SPI-C, which haem itself induces, so haem from engulfed cells sustains the macrophage population that handles it. Key sources: Guyton and Hall (14th ed.), ch. 33 and 71; Boron and Boulpaep (3rd ed.), ch. 46."
      },
      "haemSplit": {
        "name": "Haem split: green, then yellow",
        "ms": "Inside the macrophage, the ring that holds the iron is cut open. It turns green and then yellow: the same colours a bruise goes through. The yellow stuff is called bilirubin.",
        "hs": "The enzyme haem oxygenase cuts the haem ring, releasing its iron, a molecule of carbon monoxide and green biliverdin. A second enzyme turns biliverdin into yellow bilirubin. A bruise turns from purple to green to yellow because this is happening in the skin. The carbon monoxide is breathed out, which is why there is always a trace of it in your breath.",
        "college": "Haem oxygenase-1 opens the porphyrin ring at the α-methene bridge, giving biliverdin IXα, Fe²⁺ and CO; biliverdin reductase reduces it to unconjugated bilirubin. About 250–350 mg (roughly 4 mg/kg) of bilirubin is made a day, about 80% from senescent red cells and the rest from ineffective erythropoiesis and other haem proteins.",
        "phd": "Endogenous CO production from haem catabolism is the basis of breath CO measurement of haemolysis rates. Bilirubin is a potent antioxidant at low concentrations, which has been proposed to explain the lower cardiovascular risk associated with Gilbert’s syndrome. Key sources: Guyton and Hall (14th ed.), ch. 71; Boron and Boulpaep (3rd ed.), ch. 46."
      },
      "ironBack": {
        "name": "The iron goes back to the marrow",
        "ms": "The iron is precious, so it is not thrown away. It is carried by a protein in the blood back to the bone marrow and built into new red cells.",
        "hs": "The macrophage pushes the iron out through a channel called ferroportin, and transferrin in the blood carries it to the marrow, where it goes into new haemoglobin. About 20–25 mg of iron is recycled this way each day, compared with only 1–2 mg absorbed from food. The liver’s hormone hepcidin can close ferroportin, which is why inflammation lowers the iron available and causes anaemia.",
        "college": "Ferroportin exports Fe²⁺, which ceruloplasmin oxidises for loading onto transferrin; erythroblasts take up transferrin-bound iron through transferrin receptor 1. Hepcidin binds and degrades ferroportin, so high hepcidin (inflammation) traps iron in macrophages, the mechanism of anaemia of inflammation, while low hepcidin lets iron flood out (haemochromatosis).",
        "phd": "Macrophage iron recycling supplies over 90% of the iron used for erythropoiesis each day. Erythroferrone from erythroblasts suppresses hepcidin after bleeding, releasing stored iron for new red cells. Key sources: Boron and Boulpaep (3rd ed.), ch. 18 and 46; Guyton and Hall (14th ed.), ch. 33."
      },
      "albuminRide": {
        "name": "Bilirubin rides on albumin to the liver",
        "ms": "The yellow bilirubin can’t dissolve in blood on its own, so it hitches a ride on a blood protein called albumin, and travels to the liver.",
        "hs": "Fresh bilirubin does not dissolve in water, so it travels tightly bound to albumin. Because it is stuck to albumin it is not filtered by the kidneys. Some drugs can push it off albumin, which matters in newborn babies, whose free bilirubin can harm the brain.",
        "college": "Unconjugated bilirubin is lipophilic and almost entirely albumin-bound, so it does not appear in urine: haemolytic jaundice is ‘acholuric’. From the spleen it travels in the splenic and portal veins directly to the liver. The normal serum total bilirubin is below about 21 µmol/L, mostly unconjugated.",
        "phd": "Unbound bilirubin can cross the blood–brain barrier and cause kernicterus in newborns, whose red cell turnover is high and whose conjugating capacity is immature; sulphonamides and ceftriaxone displace it from albumin. Phototherapy turns it into water-soluble photoisomers (lumirubin) that can be excreted without conjugation. Key sources: Guyton and Hall (14th ed.), ch. 71; Boron and Boulpaep (3rd ed.), ch. 46."
      },
      "conjugate": {
        "name": "The liver makes it soluble",
        "ms": "Liver cells pull the bilirubin off the albumin and stick a sugar onto it. Now it dissolves in water and can be sent out of the body.",
        "hs": "Liver cells take up bilirubin and attach glucuronic acid, a sugar-like molecule, to it with the enzyme UGT1A1. This conjugated bilirubin dissolves in water. About one person in fifteen has Gilbert’s syndrome, a harmlessly lazy UGT1A1, and their eyes may turn a little yellow when they fast or are ill.",
        "college": "Hepatocytes take up bilirubin through OATP1B1 and OATP1B3, bind it to ligandin in the cytosol, and conjugate it in the endoplasmic reticulum with UDP-glucuronic acid via UGT1A1, mostly to the diglucuronide. Gilbert’s syndrome (reduced UGT1A1 transcription) gives a mild unconjugated rise; Crigler–Najjar syndrome (absent or very low activity) gives severe unconjugated jaundice from birth.",
        "phd": "Gilbert’s syndrome is usually homozygosity for an extra TA repeat in the UGT1A1 promoter (UGT1A1*28), present in roughly 5–10% of Europeans; it also slows the glucuronidation of irinotecan, causing toxicity. Key sources: Guyton and Hall (14th ed.), ch. 71; Boron and Boulpaep (3rd ed.), ch. 46."
      },
      "bile": {
        "name": "Pumped into the bile",
        "ms": "The liver cells pump the dissolved bilirubin into tiny tubes that collect bile. Bile flows out of the liver towards the gallbladder.",
        "hs": "Conjugated bilirubin is pumped out of the liver cell into the bile canaliculi, tiny channels between liver cells that join up into the bile ducts. This pumping is the slowest step, so when the liver is damaged conjugated bilirubin leaks back into the blood. It then appears in the urine and makes it dark.",
        "college": "Canalicular excretion of conjugated bilirubin by MRP2 (ABCC2) is the rate-limiting step of bilirubin clearance. Its loss causes Dubin–Johnson syndrome. In hepatitis or bile duct obstruction, conjugated bilirubin refluxes into blood; being water-soluble, it is filtered and darkens the urine (bilirubinuria).",
        "phd": "In cholestasis, part of the conjugated bilirubin binds covalently to albumin (δ-bilirubin), which has the half-life of albumin, so jaundice can outlast the obstruction by weeks. Key sources: Boron and Boulpaep (3rd ed.), ch. 46; Guyton and Hall (14th ed.), ch. 71."
      },
      "gallbladder": {
        "name": "Waiting in the gallbladder",
        "ms": "Between meals, bile is stored in the gallbladder, a little bag under the liver, which squeezes water out of it so it gets stronger.",
        "hs": "Between meals the sphincter at the end of the bile duct is closed, so bile backs up into the gallbladder. It holds about 30–50 mL and takes water and salt out of the bile, concentrating it up to about ten times. Too concentrated bile can form gallstones.",
        "college": "The gallbladder absorbs Na⁺, Cl⁻ and water, concentrating bile 5–10-fold. Bilirubin precipitated with calcium forms black pigment stones, which are common in chronic haemolysis such as sickle cell disease and hereditary spherocytosis; most stones in Europe, though, are cholesterol stones.",
        "phd": "Pigment gallstones in haemolytic disease arise because a greater bilirubin load raises the share of monoconjugated and unconjugated bilirubin in bile, which precipitates as calcium bilirubinate. Key sources: Boron and Boulpaep (3rd ed.), ch. 46; Guyton and Hall (14th ed.), ch. 71."
      },
      "toDuodenum": {
        "name": "A meal squeezes it out",
        "ms": "When you eat, a hormone tells the gallbladder to squeeze. Bile flows down the bile duct into the gut, where it helps digest fat, carrying the bilirubin with it.",
        "hs": "Fat and protein arriving in the duodenum release the hormone CCK, which makes the gallbladder contract and the sphincter of Oddi relax. Bile pours into the duodenum, where its bile salts help digest fat. Bilirubin has no job there: it is simply being thrown out.",
        "college": "Cholecystokinin from I cells contracts the gallbladder and relaxes the sphincter of Oddi; vagal input contributes. Conjugated bilirubin is not absorbed by the small intestine, so it travels on to the colon, whereas most bile salts are reabsorbed in the terminal ileum.",
        "phd": "Because conjugated bilirubin is not reabsorbed in the small intestine, its enterohepatic cycling depends on bacterial deconjugation in the colon, unlike bile acids, which recirculate several times a day. Key sources: Boron and Boulpaep (3rd ed.), ch. 46; Guyton and Hall (14th ed.), ch. 71."
      },
      "smallIntBile": {
        "name": "Down the small intestine",
        "ms": "The bilirubin travels with the food through the long small intestine towards the large intestine.",
        "hs": "The bilirubin passes along the small intestine for several hours without being absorbed. In a blocked bile duct none arrives at all, and the stool turns pale.",
        "college": "Pale, putty-coloured stools with dark urine and itching indicate obstructive (posthepatic) jaundice, from gallstones or cancer of the pancreatic head, because no bilirubin reaches the gut.",
        "phd": "Clay-coloured stools are an early sign of biliary atresia in infants, which is why stool colour cards are used in newborn screening in some countries; surgery before about 60 days of age gives the best outcome. Key sources: Guyton and Hall (14th ed.), ch. 71; Boron and Boulpaep (3rd ed.), ch. 46."
      },
      "urobilinogen": {
        "name": "Gut bacteria change it",
        "ms": "In the large intestine, bacteria snip the sugar off and change the bilirubin into a colourless substance called urobilinogen.",
        "hs": "Bacteria in the colon remove the glucuronic acid and reduce bilirubin to urobilinogen, which has no colour. Newborn babies have few gut bacteria yet, so less of it is made, which is one reason their stools look different.",
        "college": "Bacterial β-glucuronidases deconjugate bilirubin, and bacterial reduction gives urobilinogen. Broad-spectrum antibiotics, by killing these bacteria, reduce urobilinogen formation. A small fraction of deconjugated bilirubin is reabsorbed unchanged.",
        "phd": "The bacterial enzyme that reduces bilirubin to urobilinogen, BilR, was identified only recently, mostly in Firmicutes, and is often missing in the gut microbiota of newborns and of adults with inflammatory bowel disease (Hall et al. 2024, Nature Microbiology). Key sources: Hall et al. 2024; Guyton and Hall (14th ed.), ch. 71."
      },
      "stercobilin": {
        "name": "Brown stool",
        "ms": "Most of the urobilinogen turns into a brown pigment called stercobilin. That is what makes poo brown.",
        "hs": "Most urobilinogen is oxidised to stercobilin, the brown pigment of stool, and leaves the body a day or two after the meal that squeezed it out. All the bilirubin made in a day ends up as a few hundred milligrams of pigment.",
        "college": "Urobilinogen in the colon is oxidised to stercobilin (and urobilin), giving stool its colour. Faecal stercobilin output rises in haemolysis, when more bilirubin is made, and falls to nothing in complete biliary obstruction.",
        "phd": "Daily faecal urobilinoid output (about 50–250 mg) was used historically as an index of haemoglobin breakdown, though bacterial further degradation makes it an underestimate. Key sources: Guyton and Hall (14th ed.), ch. 71; Boron and Boulpaep (3rd ed.), ch. 46."
      },
      "urobilin": {
        "name": "Yellow urine",
        "ms": "A little urobilinogen is soaked back into the blood. Most of that goes back to the liver, but some reaches the kidneys and leaves in the urine, helping to make it yellow.",
        "hs": "About a tenth to a fifth of the urobilinogen is absorbed from the colon. The liver takes most of it back and returns it to the bile, but a few milligrams a day reach the kidneys. In the urine it turns into urobilin, a yellow pigment. Doctors test urine for urobilinogen: high in haemolysis, absent when the bile duct is blocked.",
        "college": "About 10–20% of urobilinogen is reabsorbed and enters the portal blood; most is re-excreted in bile, and 1–4 mg a day appears in urine, where it oxidises to urobilin. Urine urobilinogen is raised in haemolysis and in liver disease that impairs its re-excretion, and absent in complete obstruction.",
        "phd": "Identifying BilR (Hall et al. 2024) also named the bacterial step behind urobilin, long held to be the main yellow pigment of urine. Key sources: Hall et al. 2024 (Nature Microbiology); Guyton and Hall (14th ed.), ch. 71; Boron and Boulpaep (3rd ed.), ch. 46."
      }
    }
  },
  "light": {
    "journeys": {
      "photon": {
        "name": "A photon → the visual cortex",
        "group": "Seeing",
        "blurb": "One photon from a lamp, followed into the eye: bent by the cornea and lens onto the fovea, it flips one molecule in one cone in a quadrillionth of a second. That starts a chemical cascade, the retina turns it into spikes, and the optic nerve carries them through the chiasm and the thalamus to the visual cortex at the back of the brain, about a tenth of a second after the light arrived.",
        "effect": "Seen: the visual cortex answers about 100 ms after the light"
      },
      "pupil": {
        "name": "Bright light → both pupils narrow",
        "group": "Reflex",
        "blurb": "A bright light shone into one eye. Special light-sensing ganglion cells, helped by the rods and cones, send the news not to the visual cortex but to the midbrain, which tells both pupils to narrow through the oculomotor nerve, in about a quarter of a second.",
        "effect": "Both pupils narrow: the direct and the consensual reflex"
      }
    },
    "stops": {
      "lampPhoton": {
        "name": "A photon leaves the lamp",
        "ms": "Light is made of tiny packets of energy called photons. One leaves a lamp across the room and reaches your eye in a few billionths of a second.",
        "hs": "Light travels at about 300,000 km a second, so it crosses a room in a few nanoseconds. A lamp sends out billions of billions of photons a second; your eye catches a tiny share of them. We follow just one.",
        "college": "A photon of green light (about 530 nm) carries about 3.7 × 10⁻¹⁹ J. Visible light spans roughly 400–700 nm; shorter wavelengths are absorbed by the cornea and lens (which protects the retina from ultraviolet), and the water in the eye absorbs much of the infrared.",
        "phd": "Hecht, Shlaer and Pirenne (1942) showed that a dark-adapted observer can detect a flash when only about 5–14 photons are absorbed by rods, each rod catching at most one, so a single rod responds to a single photon. Key sources: Hecht, Shlaer and Pirenne 1942; Kandel et al., Principles of Neural Science (6th ed.), ch. 22."
      },
      "cornea": {
        "name": "The cornea bends it",
        "ms": "The photon goes through the clear window at the front of the eye, the cornea. Its curved surface bends the light, and does most of the focusing.",
        "hs": "The cornea is curved and clear, and because light slows down when it passes from air into the cornea, it bends. The cornea does about two-thirds of the eye’s focusing. That is why you can’t see clearly under water: water and cornea bend light almost equally, so the bending is lost.",
        "college": "The air–cornea interface provides about 43 of the eye’s roughly 60 dioptres of refractive power, fixed; the lens adds about 20, and it can change. Astigmatism is mostly corneal curvature that differs between meridians. Refractive surgery reshapes the cornea for this reason.",
        "phd": "In schematic eyes such as Gullstrand’s, the anterior corneal surface contributes about +48 D and the posterior surface about −6 D. Key sources: Atchison and Smith, Optics of the Human Eye (2000); Kandel et al. (6th ed.), ch. 22."
      },
      "pupilLens": {
        "name": "Through the pupil and the lens",
        "ms": "The photon passes through the black hole in the middle of the coloured iris, the pupil, and then through the lens, which fine-tunes the focus.",
        "hs": "The iris changes the size of the pupil, from about 2 mm in bright light to about 8 mm in the dark, letting in more or less light. Behind it the lens changes shape to focus on near or far things. With age the lens stiffens, which is why people over about 45 need reading glasses.",
        "college": "Ciliary muscle contraction relaxes the zonules and lets the lens round up for near vision (accommodation), adding up to about 10 D in a child and falling to near zero by the mid-50s (presbyopia). A smaller pupil also increases depth of focus and reduces aberrations.",
        "phd": "Pupil diameter as a function of luminance, field size and age is captured by unified formulas such as Watson and Yellott’s (2012). Key sources: Atchison and Smith (2000); Watson and Yellott 2012; Kandel et al. (6th ed.), ch. 22."
      },
      "retinaFovea": {
        "name": "Onto the fovea",
        "ms": "The photon crosses the clear jelly inside the eye and lands on the retina at the back, right in the fovea: the small spot where you see sharpest.",
        "hs": "The retina is a thin sheet of nerve tissue lining the back of the eye. Oddly, light has to pass through its layers of nerve cells before reaching the light-sensitive cells at the back. In the fovea those layers are pushed aside, and there are only cones, packed tightly, which is why we look straight at things to see them clearly.",
        "college": "The fovea, about 1.5 mm across with its rod-free centre about 0.3 mm, contains the highest density of cones (up to about 200,000 per mm²). The human retina has about 92 million rods and 4.6 million cones (Curcio et al. 1990). Müller glia act as light guides through the inner retina.",
        "phd": "Cone density falls more than tenfold within a few degrees of the fovea, which, with the convergence onto ganglion cells, sets the steep fall of acuity with eccentricity (Anstis 1974). Key sources: Curcio et al. 1990; Franze et al. 2007; Kandel et al. (6th ed.), ch. 22."
      },
      "isomerise": {
        "name": "One molecule flips",
        "ms": "In a cone, the photon is caught by a light-catching molecule called an opsin. The tiny part of it called retinal snaps into a new shape. That is the moment light turns into a signal.",
        "hs": "Each cone is packed with opsin, a protein holding a molecule of retinal, made from vitamin A. When retinal absorbs a photon it straightens from a bent shape (11-cis) to a straight one (all-trans) in about 200 femtoseconds, one of the fastest reactions in nature. This changes the shape of the opsin and switches it on. Vitamin A deficiency causes night blindness because there isn’t enough retinal.",
        "college": "Photoisomerisation of 11-cis-retinal to all-trans-retinal has a quantum efficiency of about 0.67 and converts the opsin to its active state (metarhodopsin II in rods). The three cone opsins peak near 420, 530 and 560 nm; colour comes from comparing their signals, not from any one cone.",
        "phd": "The isomerisation occurs in about 200 fs through a conical intersection, making it one of the fastest photochemical reactions known. All-trans-retinal is recycled to 11-cis by the retinal pigment epithelium (with RPE65) or, for cones, partly by Müller cells. Key sources: Lamb and Pugh 1992; Kandel et al. (6th ed.), ch. 22."
      },
      "cascade": {
        "name": "The cascade: the cell goes quiet",
        "ms": "The switched-on opsin starts a chain reaction inside the cone. Tiny channels in its membrane close, and the cone actually becomes less active when light hits it.",
        "hs": "In the dark, channels in a photoreceptor’s membrane stay open and let sodium leak in, so the cell steadily releases its transmitter, glutamate. The active opsin switches on a G protein, transducin, which switches on an enzyme that breaks down cGMP, the molecule holding the channels open. The channels close, the cell becomes more negative inside and releases less glutamate. Each step multiplies the signal.",
        "college": "Activated opsin catalyses GTP exchange on many transducins; transducin-α activates PDE6, which hydrolyses cGMP; cGMP-gated cation channels close, the dark current falls and the photoreceptor hyperpolarises in a graded way. Cones respond faster and recover faster than rods but are less sensitive; a cone’s response to a flash peaks within tens of milliseconds.",
        "phd": "Lamb and Pugh (1992) described the activation steps quantitatively, giving a response rising with the square of time early on. Recovery needs rhodopsin kinase, arrestin and RGS9 acceleration of transducin’s GTPase, and Ca²⁺ feedback through guanylate cyclase-activating proteins. Key sources: Lamb and Pugh 1992; Kandel et al. (6th ed.), ch. 22."
      },
      "bipolar": {
        "name": "Bipolar cells pass it on",
        "ms": "The cone talks to bipolar cells. Some of them get excited when light comes on, others when it goes off.",
        "hs": "Bipolar cells sit between the photoreceptors and the ganglion cells. Because the cone releases less glutamate in light, ‘ON’ bipolar cells, which are switched off by glutamate, become more active, while ‘OFF’ bipolar cells become less active. Like photoreceptors, they work with graded voltage changes, not spikes.",
        "college": "ON bipolars express mGluR6, which closes TRPM1 channels via G₀; less glutamate opens them and depolarises the cell. OFF bipolars use ionotropic AMPA and kainate receptors. Horizontal cells feed back onto photoreceptor terminals, creating centre–surround receptive fields. In the fovea a midget pathway links one cone to one bipolar and one ganglion cell.",
        "phd": "Loss of mGluR6 or TRPM1 abolishes the ON pathway and causes complete congenital stationary night blindness, with a ‘negative’ ERG lacking the b-wave. Key sources: Kandel et al. (6th ed.), ch. 22; Purves et al., Neuroscience."
      },
      "ganglion": {
        "name": "The first spikes",
        "ms": "Ganglion cells collect the signals and turn them into electrical spikes, the language the brain understands. Their long fibres gather at the back of the eye and leave as the optic nerve.",
        "hs": "Retinal ganglion cells are the only retinal cells that send signals out of the eye, and the first to fire action potentials. Their axons, about a million in each eye, run across the retina to the optic disc, where they leave as the optic nerve. The disc has no photoreceptors, which is the blind spot.",
        "college": "There are about 20 types of ganglion cell, including midget (fine detail, colour), parasol (motion, contrast) and intrinsically photosensitive cells. Each human optic nerve carries roughly 1–1.2 million axons, which are unmyelinated in the retina and become myelinated behind the eye.",
        "phd": "Ganglion cell loss in glaucoma precedes detectable field loss: Quigley et al. (1989) found that a quarter to a half of the cells may be lost before standard perimetry shows a defect. Key sources: Kandel et al. (6th ed.), ch. 22; Quigley et al. 1989."
      },
      "opticNerve": {
        "name": "Along the optic nerve",
        "ms": "The signal speeds along the optic nerve, from the back of the eye towards the middle of the brain.",
        "hs": "The optic nerve runs about 5 cm from the back of the eye to the optic chiasm, just in front of the pituitary gland. It is really part of the brain, wrapped in the same membranes, which is why raised pressure in the skull makes the optic disc swell.",
        "college": "The optic nerve is a central white-matter tract myelinated by oligodendrocytes, which is why it is involved in multiple sclerosis (optic neuritis) and does not regenerate. Conduction velocities are a few to about 20 m/s.",
        "phd": "Delayed visual evoked potentials after optic neuritis reflect demyelination and can persist after acuity recovers. Key sources: Kandel et al. (6th ed.), ch. 22–23; Purves et al., Neuroscience."
      },
      "chiasm": {
        "name": "Half of the fibres cross",
        "ms": "Where the two optic nerves meet, at the chiasm, about half of the fibres cross over to the other side. That way each side of the brain sees the opposite half of the world.",
        "hs": "Fibres from the nasal half of each retina (the half nearest the nose) cross at the chiasm; fibres from the outer half stay on the same side. So everything you see to your left ends up in the right side of the brain, and the other way round. A pituitary tumour pressing on the chiasm from below damages the crossing fibres first, and the person loses the outer half of the field in both eyes.",
        "college": "About 53% of the fibres in humans cross. Lesions give characteristic field defects: optic nerve, one eye; chiasm, bitemporal hemianopia; optic tract or radiation, homonymous hemianopia. The degree of crossing matches the overlap of the two eyes’ fields, needed for stereopsis.",
        "phd": "The crossing is set during development by guidance cues at the midline (ephrin-B2 repelling uncrossed EphB1-positive axons); in albinism, lack of melanin in the retinal pigment epithelium increases crossing, which disrupts binocular vision. Key sources: Kandel et al. (6th ed.), ch. 23; Purves et al., Neuroscience."
      },
      "lgn": {
        "name": "A relay in the thalamus",
        "ms": "The signal reaches a relay station in the middle of the brain, the thalamus, and is passed on to the cortex.",
        "hs": "Most fibres end in the lateral geniculate nucleus (LGN) of the thalamus. Its six layers keep the two eyes and the different kinds of ganglion cell apart. The LGN is not just a relay: most of its input actually comes back from the cortex and the brainstem, which lets attention and alertness turn the signal up or down.",
        "college": "The LGN has magnocellular layers (1–2), parvocellular layers (3–6) and koniocellular cells between them, each with ipsilateral or contralateral eye input. Only about 10% of synapses onto relay cells are retinal; the rest are corticothalamic, brainstem and local inhibitory inputs.",
        "phd": "Thalamic relay cells switch between tonic and burst firing with membrane potential, through T-type Ca²⁺ channels, so the same retinal input is passed on differently in drowsiness and alertness. Key sources: Kandel et al. (6th ed.), ch. 23; Purves et al., Neuroscience."
      },
      "radiation": {
        "name": "The optic radiation",
        "ms": "From the thalamus, a broad fan of fibres sweeps back through the brain to the very back of the head.",
        "hs": "The optic radiation carries the signal from the LGN to the occipital lobe. Part of it loops forward through the temporal lobe (Meyer’s loop), so a stroke or surgery there can cut out the upper corner of vision on the other side.",
        "college": "Fibres for the upper visual field run through Meyer’s loop in the temporal lobe and those for the lower field through the parietal lobe, so temporal lesions give a contralateral upper quadrantanopia (‘pie in the sky’), and parietal lesions a lower one.",
        "phd": "Meyer’s loop reaches to within about 3–5 cm of the temporal pole, with considerable variation between people, which is why tractography is used before temporal lobe epilepsy surgery. Key sources: Kandel et al. (6th ed.), ch. 23; Purves et al., Neuroscience."
      },
      "v1": {
        "name": "The visual cortex",
        "ms": "The signal arrives in the visual cortex at the back of the brain. Here, and in the areas beyond it, the brain builds up edges, colours, shapes and movement into what you see.",
        "hs": "The primary visual cortex (V1) is in the occipital lobe at the back of the head. Its cells respond best to edges at particular angles, a discovery by Hubel and Wiesel. A large share of V1 deals with the small fovea. From V1, information flows forward to areas for recognising objects and faces and for seeing where things are and how they move. A recording of the brain’s response to a flash shows the first wave about 100 milliseconds after the light.",
        "college": "V1 (striate cortex) lies along the calcarine sulcus, with the fovea represented at the occipital pole. Its neurons are tuned for orientation, spatial frequency, direction, binocular disparity and colour, arranged in columns and ocular dominance bands. The ventral stream (to the temporal lobe) serves recognition, the dorsal stream (to the parietal lobe) location and action.",
        "phd": "The pattern-reversal visual evoked potential peaks at about 100 ms (P100); delays indicate demyelination. Cortical magnification is roughly inversely proportional to eccentricity, so the central few degrees occupy a large fraction of V1. Key sources: Kandel et al. (6th ed.), ch. 24–25; Purves et al., Neuroscience."
      },
      "ipRGC": {
        "name": "Light-sensing ganglion cells",
        "ms": "A few special cells in the retina can sense light themselves. They don’t help you see shapes; they measure how bright it is.",
        "hs": "A few thousand of the eye’s million or so ganglion cells contain their own light-catching pigment, melanopsin. They also get input from rods and cones. They report overall brightness to the parts of the brain that set the body clock and control the pupil, rather than to the visual cortex.",
        "college": "Intrinsically photosensitive retinal ganglion cells (ipRGCs) express melanopsin (peak about 480 nm) and project to the suprachiasmatic nucleus and the olivary pretectal nucleus. Their intrinsic response is slow and sustained, while rod and cone input drives the fast onset of the pupil reflex.",
        "phd": "Berson, Dunn and Takao (2002) and Hattar et al. (2002) showed that these cells are directly photosensitive; mice lacking rods and cones keep a pupil reflex at high light levels through melanopsin. Key sources: Berson, Dunn and Takao 2002; Hattar et al. 2002."
      },
      "toPretectum": {
        "name": "To the midbrain, not the cortex",
        "ms": "This signal takes a short cut: it leaves the optic tract before the thalamus and goes to the midbrain.",
        "hs": "Fibres for the pupil reflex travel in the optic nerve and tract like the others, but branch off to the pretectal area of the midbrain. Because the reflex skips the visual cortex, it works even when someone is unconscious, and doctors check it in head injuries.",
        "college": "Pupillary afferents leave the optic tract before the LGN and synapse in the olivary pretectal nucleus, which projects to both Edinger–Westphal nuclei. A relative afferent pupillary defect (the swinging-flashlight test) reveals a lesion of one optic nerve.",
        "phd": "The pupil’s response to a flash has a latency of about 200–250 ms, longer in dim light, and is used to measure afferent function in optic nerve disease. Key sources: Kandel et al. (6th ed.), ch. 22; Purves et al., Neuroscience."
      },
      "ewNucleus": {
        "name": "Both sides are told",
        "ms": "The midbrain sends the message to both sides at once, so both pupils will narrow, even if the light shines into only one eye.",
        "hs": "Each pretectal area connects to the Edinger–Westphal nuclei on both sides. That is why light in one eye narrows both pupils: the direct reflex in the lit eye and the consensual reflex in the other.",
        "college": "The bilateral projection gives the consensual response. An optic nerve lesion abolishes both direct and consensual responses to light in the affected eye, while an oculomotor nerve lesion abolishes constriction of that pupil whichever eye is lit.",
        "phd": "In Argyll Robertson pupils (neurosyphilis) the light reflex is lost but the near response preserved, attributed to a lesion of the pretectal pathway sparing the more ventral accommodation fibres. Key sources: Kandel et al. (6th ed.); Purves et al., Neuroscience."
      },
      "oculomotor": {
        "name": "Along the oculomotor nerve",
        "ms": "The command travels out from the brainstem along a nerve back towards the eye.",
        "hs": "Parasympathetic fibres from the Edinger–Westphal nucleus run in the oculomotor nerve (cranial nerve III) to the back of the orbit. They lie on the outside of the nerve, so pressure on it, as from a bleed or swollen brain, enlarges the pupil early: a warning sign doctors look for.",
        "college": "The preganglionic fibres run superficially on the oculomotor nerve, which explains why compressive lesions (posterior communicating artery aneurysm, uncal herniation) cause a fixed dilated pupil, while diabetic microvascular palsies often spare the pupil.",
        "phd": "A ‘blown’ pupil with ptosis and a down-and-out eye after head injury signals transtentorial herniation and needs urgent imaging and decompression. Key sources: Kandel et al. (6th ed.); Purves et al., Neuroscience."
      },
      "ciliaryGanglion": {
        "name": "The ciliary ganglion",
        "ms": "Behind the eye, the signal is passed to a second nerve cell in a small knot of nerve cells.",
        "hs": "The fibres end in the ciliary ganglion behind the eyeball, where they release acetylcholine onto the next neurons. Short ciliary nerves then carry the signal into the eye.",
        "college": "The ciliary ganglion’s postganglionic neurons send short ciliary nerves to the sphincter pupillae and ciliary muscle. Damage to the ganglion (Adie’s tonic pupil) gives a large pupil that reacts poorly to light but slowly to near effort.",
        "phd": "In Adie’s pupil, aberrant regeneration of fibres meant for the ciliary muscle to the sphincter explains the light–near dissociation, and denervation supersensitivity lets dilute pilocarpine (about 0.1%) constrict it. Key sources: Kandel et al. (6th ed.); Purves et al., Neuroscience."
      },
      "sphincter": {
        "name": "The pupil narrows",
        "ms": "A ring of muscle in the iris tightens, and the pupil gets smaller. Less light gets in, which protects the retina and sharpens the picture.",
        "hs": "Acetylcholine makes the circular sphincter muscle of the iris contract, and the pupil narrows within about a second. Eye drops that block acetylcholine (as used for eye examinations) stop this and leave the pupil wide; opioids make pupils very small.",
        "college": "The sphincter pupillae is smooth muscle acting through muscarinic M3 receptors; the dilator pupillae is driven by sympathetic α₁ receptors. Tropicamide and atropine block constriction; pilocarpine causes it. Horner’s syndrome (loss of sympathetic supply) gives a small pupil with ptosis.",
        "phd": "Constriction reaches its maximum about 0.5–1 s after the flash and partly redilates under sustained light, the redilation slowed by melanopsin’s sustained drive: the post-illumination pupil response used to test ipRGC function. Key sources: Kandel et al. (6th ed.); Hattar et al. 2002."
      }
    }
  },
  "sound": {
    "journeys": {
      "voice": {
        "name": "A spoken word → the auditory cortex",
        "group": "Hearing",
        "blurb": "A friend says your name from a metre away. The pressure wave reaches your right ear in 3 ms, the eardrum and three tiny bones push it into the fluid of the cochlea, and a travelling wave peaks at the place tuned to its pitch. Hair cells there turn the movement into nerve signals, which climb through the brainstem, where the two ears are compared, to the auditory cortex on the opposite side.",
        "effect": "Heard: the auditory cortex answers within tens of milliseconds"
      }
    },
    "stops": {
      "soundWave": {
        "name": "A pressure wave in the air",
        "ms": "When your friend speaks, their voice pushes the air in waves of slightly higher and lower pressure. The waves spread out and reach your ear in about three thousandths of a second.",
        "hs": "Sound is a pressure wave: the air molecules themselves only jiggle back and forth, but the wave travels at about 343 m/s. Speech mostly carries energy from about 250 to 4,000 Hz. Ordinary speech is about 60 dB, a pressure change of only a few hundredths of a pascal on top of the atmosphere’s 100,000.",
        "college": "Sound pressure level in dB = 20 log₁₀(p/20 µPa); 60 dB is 20 mPa, a millionth of atmospheric pressure. The ear’s dynamic range is about 120 dB, a millionfold in pressure. Each doubling of distance from a small source lowers the level by about 6 dB.",
        "phd": "The threshold of hearing near 1–4 kHz corresponds to eardrum displacements smaller than the diameter of a hydrogen atom, close to the limit set by the thermal noise of the air molecules. Key sources: Kandel et al., Principles of Neural Science (6th ed.), ch. 26; Purves et al., Neuroscience."
      },
      "pinna": {
        "name": "The outer ear gathers it",
        "ms": "The outer ear catches the sound and funnels it down the ear canal, which makes the sounds of speech a bit louder.",
        "hs": "The folds of the outer ear (the pinna) change the sound slightly depending on where it comes from, which helps you tell whether it is above, below, in front or behind. The ear canal, about 2.5 cm long, resonates like an organ pipe and boosts sounds around 3,000 Hz by about 10–15 dB, right where many consonants are.",
        "college": "The ear canal’s quarter-wavelength resonance at about 2.5–3.5 kHz and the concha’s resonance give about 10–20 dB of gain at the eardrum. Pinna filtering produces spectral notches that vary with elevation, the main cue for vertical localisation and for front–back discrimination.",
        "phd": "Head-related transfer functions differ between individuals; listening through someone else’s pinna cues degrades elevation judgements, and listeners can relearn localisation after their pinnae are altered with moulds over weeks. Key sources: Kandel et al. (6th ed.), ch. 26 and 28; Purves et al., Neuroscience."
      },
      "eardrum": {
        "name": "The eardrum vibrates",
        "ms": "At the end of the canal, the eardrum, a thin skin stretched across the canal, starts to shake back and forth with the sound.",
        "hs": "The eardrum (tympanic membrane) vibrates in step with the pressure wave. For ordinary speech it moves only a few nanometres, less than the width of a few atoms. A hole in the eardrum, or fluid behind it in a glue ear, stops it moving well and dulls hearing.",
        "college": "The tympanic membrane is a cone about 9 mm across with an effective vibrating area of roughly 55 mm². The malleus handle is embedded in it. A middle-ear effusion or perforation causes a conductive hearing loss of typically 20–40 dB.",
        "phd": "At high frequencies the eardrum vibrates in complex modal patterns rather than as a piston, and its conical shape helps transmit high frequencies to the malleus. Key sources: Kandel et al. (6th ed.), ch. 26; Purves et al., Neuroscience."
      },
      "ossicles": {
        "name": "Three tiny bones",
        "ms": "The eardrum pushes on three tiny bones: the hammer, the anvil and the stirrup. They pass the push on, making it much stronger, to the inner ear.",
        "hs": "The malleus, incus and stapes (the smallest bone in the body) carry the vibration across the air-filled middle ear to the oval window of the cochlea. Without them, most of the sound would bounce off the fluid of the inner ear, like your voice off a swimming pool’s surface. The big eardrum pushing on the small footplate of the stapes, with a little lever action, raises the pressure about twentyfold.",
        "college": "Impedance matching: the area ratio of eardrum to stapes footplate (about 17) times the ossicular lever (about 1.3) gives a pressure gain of about 22, roughly 25–30 dB. Without the middle ear about 99.9% of airborne sound energy would be reflected. The stapedius muscle contracts reflexly to loud sounds above about 80 dB, stiffening the chain.",
        "phd": "Measured middle-ear pressure gain in human temporal bones peaks at about 20–25 dB near 1 kHz and falls at higher frequencies (Puria, Peake and Rosowski 1997). In otosclerosis the stapes footplate fuses to the oval window, giving a conductive loss treated by stapedotomy. Key sources: Puria, Peake and Rosowski 1997; Kandel et al. (6th ed.), ch. 26."
      },
      "travellingWave": {
        "name": "A travelling wave in the cochlea",
        "ms": "The stirrup pushes on the fluid of the cochlea, a snail-shaped tube. A wave runs along a membrane inside it and grows biggest at one spot: high notes near the start, low notes near the far end.",
        "hs": "The stapes rocks the oval window, sending pressure through the fluid. A wave travels along the basilar membrane, which is narrow and stiff at the base of the cochlea and wide and floppy at the apex. Each frequency makes the wave peak at its own place: about 20,000 Hz at the base, 20 Hz at the apex. The cochlea works like a prism that splits sound into its frequencies.",
        "college": "The basilar membrane’s graded stiffness creates a tonotopic map, described by Greenwood’s frequency–position function. The travelling wave, first described by von Békésy in cadaver cochleae, takes from a fraction of a millisecond (high frequencies) to several milliseconds (low frequencies) to reach its peak. Active amplification by outer hair cells sharpens the peak far beyond the passive response.",
        "phd": "In living cochleae the basilar membrane response is compressive and sharply tuned near threshold, with gains of 40–60 dB at the characteristic frequency that are lost after death or outer hair cell damage (Ruggero et al. 1997; Robles and Ruggero 2001). Key sources: Robles and Ruggero 2001; Greenwood 1990; Kandel et al. (6th ed.), ch. 26."
      },
      "hairCell": {
        "name": "A hair cell opens its channels",
        "ms": "Tiny hair cells sit on the membrane. When the wave bends their hairs, little gates open and the cell sends a signal. Loud noise can break these hairs, and they never grow back.",
        "hs": "Each cochlea has about 3,500 inner hair cells, which send almost all the signals to the brain, and about 12,000 outer hair cells, which amplify the movement. When the hair bundle bends, tiny links between the hairs pull open ion channels, potassium flows in and the cell releases glutamate onto the auditory nerve. Hair cells cannot be replaced in humans, so noise and age damage are permanent.",
        "college": "Deflection toward the tallest stereocilia tensions tip links (cadherin-23 and protocadherin-15) that open mechanotransduction channels within microseconds; K⁺ enters from endolymph, driven by the +80 mV endocochlear potential. Outer hair cells change length with voltage through prestin, feeding energy back into the basilar membrane, the cochlear amplifier.",
        "phd": "Prestin-knockout mice lose about 40–60 dB of sensitivity and frequency selectivity (Liberman et al. 2002; Dallos et al. 2008). Otoacoustic emissions, sounds the cochlea itself makes, depend on outer hair cells and are used to screen newborns’ hearing. Key sources: Liberman et al. 2002; Dallos et al. 2008; Kandel et al. (6th ed.), ch. 26."
      },
      "auditoryNerve": {
        "name": "Along the auditory nerve",
        "ms": "The signal travels along the auditory nerve from the cochlea into the brainstem.",
        "hs": "About 30,000 nerve fibres leave each cochlea. Each inner hair cell talks to 10–20 of them, and each fibre is tuned to the frequency of the place it comes from. For low sounds the fibres fire in time with the wave itself, carrying the timing of the sound as well as its pitch.",
        "college": "Type I spiral ganglion neurons (about 95%) contact inner hair cells; type II contact outer hair cells. Fibres phase-lock to frequencies up to about 4 kHz in mammals. Low-spontaneous-rate fibres code loud sounds and are the most vulnerable to noise (cochlear synaptopathy).",
        "phd": "Kujawa and Liberman (2009) showed that noise causing only a temporary threshold shift can permanently destroy up to half of the synapses between inner hair cells and auditory nerve fibres, a 'hidden hearing loss’ not seen on the audiogram. Key sources: Kujawa and Liberman 2009; Kandel et al. (6th ed.), ch. 26–27."
      },
      "cochlearNucleus": {
        "name": "The cochlear nucleus",
        "ms": "In the brainstem, the signal reaches the first relay, the cochlear nucleus, still on the same side as the ear.",
        "hs": "The cochlear nucleus is the only stop that hears just one ear. From here the signal splits into several parallel paths, some keeping precise timing, some analysing the shape of the sound. A hearing test called the ABR records waves from these brainstem relays within a few milliseconds of a click.",
        "college": "Auditory nerve fibres branch to the anteroventral, posteroventral and dorsal cochlear nuclei. Bushy cells preserve timing through large endbulbs of Held; stellate cells encode the spectrum; the dorsal nucleus integrates spectral notches for elevation. A unilateral deafness implies a lesion at or before this level.",
        "phd": "The auditory brainstem response’s waves I–V arise from the distal and proximal auditory nerve, the cochlear nucleus, the superior olive and the lateral lemniscus to the inferior colliculus, with wave V at about 5.5–6 ms after a loud click. A delayed wave V on one side can reveal a vestibular schwannoma. Key sources: Kandel et al. (6th ed.), ch. 27; Purves et al., Neuroscience."
      },
      "olive": {
        "name": "Crossing over: the two ears compared",
        "ms": "The signal crosses to the other side of the brainstem, where it meets the signal from your other ear. Comparing the two tells you where the sound came from.",
        "hs": "In the superior olive, neurons compare when the sound reached each ear and how loud it was. A voice on your right reaches your right ear a fraction of a millisecond earlier and a little louder, because your head is in the way of the left. The brain can detect timing differences of about 10 microseconds. From here most of the signal travels up the opposite side of the brain.",
        "college": "The medial superior olive detects interaural time differences, the cue for low frequencies, with coincidence detectors; the lateral superior olive compares interaural level differences, the cue for high frequencies, using excitation from one ear and glycinergic inhibition from the other (via the medial nucleus of the trapezoid body). Pathways above this level are bilateral, with a contralateral bias.",
        "phd": "Humans can discriminate interaural time differences of about 10–20 µs, against a maximum of about 650 µs for a sound directly to one side. Whether the medial superior olive works as a Jeffress-type delay line in mammals or by inhibitory timing remains debated. Key sources: Kandel et al. (6th ed.), ch. 28; Purves et al., Neuroscience."
      },
      "colliculus": {
        "name": "Up to the inferior colliculus",
        "ms": "The signal climbs to a relay in the midbrain, which also helps you turn your head and eyes towards a sudden sound.",
        "hs": "The lateral lemniscus carries the signal up to the inferior colliculus in the midbrain, where almost all the auditory paths meet. It combines the location cues into a map of sound space and links to the superior colliculus, which turns your eyes and head towards a sudden noise.",
        "college": "The inferior colliculus is an obligatory relay for nearly all ascending auditory input. It integrates time, level and spectral cues and is the generator of ABR wave V (with the lateral lemniscus).",
        "phd": "In the barn owl, a topographic map of auditory space in the external nucleus of the inferior colliculus is calibrated by vision and can be realigned by prisms in young birds (Knudsen), a classic model of experience-dependent plasticity. Key sources: Kandel et al. (6th ed.), ch. 28; Purves et al., Neuroscience."
      },
      "mgn": {
        "name": "A relay in the thalamus",
        "ms": "Like vision, hearing passes through the thalamus before reaching the cortex.",
        "hs": "The medial geniculate nucleus of the thalamus relays the signal to the cortex, next to the lateral geniculate nucleus that does the same for vision.",
        "college": "The ventral division of the medial geniculate body is tonotopic and projects to primary auditory cortex; the dorsal and medial divisions are more broadly tuned and project to belt areas and the amygdala, a fast route for emotionally significant sounds.",
        "phd": "The medial division’s projection to the lateral amygdala carries the conditioned stimulus in auditory fear conditioning (LeDoux). Key sources: Kandel et al. (6th ed.), ch. 28 and 42; Purves et al., Neuroscience."
      },
      "a1": {
        "name": "The auditory cortex",
        "ms": "The signal reaches the auditory cortex in the side of the brain. Nearby areas recognise it as a voice, then as a word, then as your name.",
        "hs": "The primary auditory cortex lies in Heschl’s gyrus, on the upper surface of the temporal lobe, with frequencies laid out in order like the cochlea. The first cortical response comes within about 20–30 ms; understanding the word takes a few hundred milliseconds, in nearby areas including Wernicke’s area, usually on the left. Because each cortex gets input from both ears, a stroke on one side does not make you deaf in one ear.",
        "college": "A1 in Heschl’s gyrus is tonotopic, surrounded by belt and parabelt areas. A ventral ‘what’ stream to the anterior temporal lobe identifies sounds and speech; a dorsal ‘where/how’ stream to parietal and frontal areas serves localisation and links speech to articulation. Cortical evoked responses include Pa at about 25–30 ms and N1 at about 100 ms.",
        "phd": "Speech processing is bilateral at the acoustic level but becomes left-lateralised for phonology and syntax in most people; the N400 at about 400 ms indexes semantic processing. Your own name evokes a larger response than other names even in light sleep. Key sources: Kandel et al. (6th ed.), ch. 28 and 55; Purves et al., Neuroscience."
      }
    }
  }
},
"body-glossary": {
  "epidermis": { "def": "The thin outer layer of the skin. It renews itself about once a month.", "match": ["epidermis", "epidermal"] },
  "dermis": { "def": "The thick layer of skin below the epidermis, with blood vessels, nerves, hair follicles and glands.", "match": ["dermis", "dermal"] },
  "keratin": { "def": "A tough protein that fills skin cells, hair and nails.", "match": ["keratin", "keratinocytes", "keratinocyte"] },
  "melanin": { "def": "The dark pigment in skin and hair that absorbs UV light.", "match": ["melanin", "melanocytes"] },
  "sweat glands": { "def": "Coiled glands in the skin that make sweat. Its evaporation cools you.", "match": ["sweat glands", "eccrine glands", "eccrine"] },
  "collagen": { "def": "A strong, rope-like protein that gives skin, tendons and bone their toughness.", "match": ["collagen"] },
  "osteoclasts": { "def": "Large bone cells that dissolve old bone and release its calcium.", "match": ["osteoclasts", "osteoclast"] },
  "osteoblasts": { "def": "Bone cells that build new bone.", "match": ["osteoblasts", "osteoblast"] },
  "osteocytes": { "def": "Former bone-building cells (osteoblasts) that got buried in the bone they made. They sense loading and steer remodelling.", "match": ["osteocytes", "osteocyte"] },
  "bone marrow": { "def": "The soft tissue inside bones. Red marrow makes blood cells; yellow marrow is mostly fat.", "match": ["marrow"] },
  "growth plate": { "def": "A layer of cartilage near the end of a child’s bone where new length is added.", "match": ["growth plates", "growth plate", "epiphyseal plate"] },
  "parathyroid hormone": { "def": "A hormone from the parathyroid glands that raises blood calcium.", "match": ["parathyroid hormone", "PTH"] },
  "cornea": { "def": "The clear dome at the front of the eye. It does most of the focusing.", "match": ["cornea", "corneal"] },
  "pupil": { "def": "The hole in the middle of the iris that lets light into the eye. It narrows in bright light.", "match": ["pupil", "pupils", "pupillary"] },
  "retina": { "def": "The light-sensitive layer at the back of the eye that turns light into nerve signals.", "match": ["retina", "retinal"] },
  "photoreceptors": { "def": "Light-sensing cells of the retina: rods for dim light, cones for colour and detail.", "match": ["photoreceptors", "rods", "cones"] },
  "ipRGCs": { "def": "Retinal cells with melanopsin that measure brightness and set the body clock.", "match": ["ipRGCs", "melanopsin"] },
  "vestibulo-ocular reflex": { "def": "A fast reflex that turns the eyes against head movements so the view stays steady.", "match": ["vestibulo-ocular reflex", "VOR"] },
  "ossicles": { "def": "The three tiny ear bones (hammer, anvil, stirrup) that carry sound from the eardrum to the cochlea.", "match": ["ossicles", "ossicular", "ear bones"] },
  "cochlea": { "def": "The snail-shaped, fluid-filled part of the inner ear that turns sound into nerve signals.", "match": ["cochlea", "cochlear"] },
  "hair cells": { "def": "Sensory cells in the inner ear with tiny hair bundles that open ion channels when bent.", "match": ["hair cells", "hair cell"] },
  "semicircular canals": { "def": "Three fluid-filled loops in the inner ear that sense the head turning.", "match": ["semicircular canals", "semicircular canal"] },
  "Eustachian tube": { "def": "A narrow tube linking the middle ear to the back of the throat. It evens out pressure.", "match": ["Eustachian tube", "Eustachian tubes"] },
  "pharynx": { "def": "The throat behind the nose and mouth, shared by air and food.", "match": ["pharynx", "pharyngeal"] },
  "larynx": { "def": "The voice box, on top of the windpipe. It holds the vocal folds and guards the airway.", "match": ["larynx", "laryngeal", "voice box"] },
  "trachea": { "def": "The windpipe, held open by rings of cartilage, carrying air to the lungs.", "match": ["trachea", "tracheal", "windpipe"] },
  "cilia": { "def": "Tiny beating hairs on cells that line the airways. They sweep mucus up and out.", "match": ["cilia", "ciliated", "mucociliary"] },
  "aorta": { "def": "The body’s main artery. It carries oxygen-rich blood from the left side of the heart.", "match": ["aorta", "aortic"] },
  "baroreflex": { "def": "A fast reflex that steadies blood pressure: stretch sensors in big arteries tell the brainstem to slow or speed the heart.", "match": ["baroreflex", "baroreceptors", "baroreceptor"] },
  "capillaries": { "def": "The smallest blood vessels, one cell thick, where oxygen and nutrients pass into the tissues.", "match": ["capillaries", "capillary"] },
  "EEG": { "def": "Electroencephalogram: a recording of the brain’s electrical activity from the scalp.", "match": ["EEG"] },
  "enteric nervous system": { "def": "The network of neurons in the gut wall that runs gut movement and secretion.", "match": ["enteric nervous system"] },
  "erythropoietin": { "def": "EPO: a kidney hormone that tells the bone marrow to make more red blood cells.", "match": ["erythropoietin", "EPO"] },
  "ganglia": { "def": "Clusters of nerve cell bodies outside the brain and spinal cord.", "match": ["ganglia", "ganglion"] },
  "growth hormone": { "def": "A pituitary hormone, released mostly in deep sleep, that drives growth and repair.", "match": ["growth hormone"] },
  "leptin": { "def": "A hormone from fat cells that tells the brain how much energy is stored.", "match": ["leptin"] },
  "motor neurons": { "def": "Nerve cells that carry commands to muscles.", "match": ["motor neurons", "motor neuron"] },
  "myelin": { "def": "A fatty insulating sheath around many nerve fibres that makes signals travel much faster.", "match": ["myelin", "myelinated"] },
  "negative feedback": { "def": "Control in which a rise in something switches off its own production, like a thermostat.", "match": ["negative feedback"] },
  "pineal gland": { "def": "A tiny gland deep in the brain that releases melatonin at night.", "match": ["pineal gland", "pineal"] },
  "pituitary": { "def": "A pea-sized gland under the brain that controls many other glands.", "match": ["pituitary"] },
  "thyroid": { "def": "A butterfly-shaped gland in the neck whose hormones set the body’s metabolic rate.", "match": ["thyroid"] },
  "adrenal glands": { "def": "Small glands on top of the kidneys that make adrenaline, cortisol and aldosterone.", "match": ["adrenal glands", "adrenal medulla", "adrenal"] },
  "action potential": { "def": "A brief electrical pulse that travels along a nerve or muscle cell.", "match": ["action potentials", "action potential"] },
  "adenosine": { "def": "A molecule that builds up in the brain while you are awake and makes you feel sleepy.", "match": ["adenosine"] },
  "ADH": { "def": "Antidiuretic hormone (vasopressin). It makes the kidneys keep water, so urine becomes more concentrated.", "match": ["ADH", "antidiuretic hormone", "vasopressin"] },
  "adrenaline": { "def": "A stress hormone from the adrenal glands that speeds the heart and releases stored fuel.", "match": ["adrenaline"] },
  "alveoli": { "def": "Tiny air sacs at the end of the airways where oxygen and carbon dioxide are exchanged.", "match": ["alveoli", "alveolus", "alveolar"] },
  "AMPK": { "def": "An energy-sensing enzyme that switches on when a cell is low on ATP.", "match": ["AMPK"] },
  "ATP": { "def": "Adenosine triphosphate, the cell’s energy currency.", "match": ["ATP"] },
  "bile": { "def": "A greenish fluid made by the liver and stored in the gallbladder. It breaks fat into small droplets.", "match": ["bile"] },
  "cardiac output": { "def": "How much blood the heart pumps each minute: heart rate × stroke volume.", "match": ["cardiac output"] },
  "chyme": { "def": "The thick, soupy mix of food and stomach juices that leaves the stomach.", "match": ["chyme"] },
  "circadian": { "def": "Following a roughly 24-hour rhythm set by an internal body clock.", "match": ["circadian"] },
  "cortisol": { "def": "A steroid hormone that peaks shortly after waking and helps mobilise energy.", "match": ["cortisol"] },
  "diaphragm": { "def": "The dome-shaped breathing muscle under the lungs.", "match": ["diaphragm"] },
  "epiglottis": { "def": "A flap of cartilage that covers the windpipe when you swallow.", "match": ["epiglottis"] },
  "GLP-1": { "def": "A gut hormone released after eating. It boosts insulin release and signals fullness.", "match": ["GLP-1"] },
  "glomerulus": { "def": "A tiny ball of capillaries in the kidney that filters the blood.", "match": ["glomerulus", "glomerular"] },
  "glucagon": { "def": "A pancreatic hormone that raises blood sugar by telling the liver to release glucose.", "match": ["glucagon"] },
  "glycogen": { "def": "The body’s stored form of glucose, kept in the liver and muscles.", "match": ["glycogen", "glycogenolysis"] },
  "gluconeogenesis": { "def": "Making new glucose from non-sugar building blocks such as lactate and amino acids.", "match": ["gluconeogenesis", "gluconeogenic"] },
  "GLUT4": { "def": "A glucose transporter in muscle and fat cells. Insulin or exercise moves it to the cell surface.", "match": ["GLUT4"] },
  "glymphatic": { "def": "A proposed system that flushes cerebrospinal fluid through the brain to clear waste, mostly during sleep.", "match": ["glymphatic"] },
  "hepatocytes": { "def": "The main working cells of the liver.", "match": ["hepatocytes", "hepatocyte"] },
  "hypothalamus": { "def": "A small brain region that controls hunger, temperature, hormones and the body clock.", "match": ["hypothalamus"] },
  "incretins": { "def": "Gut hormones, such as GLP-1 and GIP, that boost insulin release after eating.", "match": ["incretins", "incretin"] },
  "insulin": { "def": "A pancreatic hormone that lowers blood sugar by helping cells take up glucose.", "match": ["insulin"] },
  "islets": { "def": "Islets of Langerhans: small clusters of hormone-making cells scattered through the pancreas.", "match": ["islets", "islet"] },
  "lactate": { "def": "A molecule made from glucose when glycolysis runs fast. It is a fuel, not just waste.", "match": ["lactate"] },
  "melatonin": { "def": "A hormone from the pineal gland, released in darkness, that signals night to the body.", "match": ["melatonin"] },
  "migrating motor complex": { "def": "Waves of strong gut contractions between meals that sweep leftovers along.", "match": ["migrating motor complex"] },
  "mitochondria": { "def": "Structures inside cells that use oxygen to make ATP.", "match": ["mitochondria", "mitochondrial"] },
  "motor cortex": { "def": "A strip of brain cortex that sends movement commands to the muscles.", "match": ["motor cortex"] },
  "nephrons": { "def": "The kidney’s filtering units, each made of a glomerulus and a long tubule.", "match": ["nephrons", "nephron"] },
  "neurotransmitters": { "def": "Chemical messengers released by neurons at synapses.", "match": ["neurotransmitters", "neurotransmitter"] },
  "parasympathetic": { "def": "The ‘rest and digest’ branch of the autonomic nervous system.", "match": ["parasympathetic"] },
  "peristalsis": { "def": "Rings of muscle contraction that push food through the gut.", "match": ["peristalsis"] },
  "respiratory sinus arrhythmia": { "def": "The normal speeding of the heart on each in-breath and slowing on each out-breath, set by the vagus nerve.", "match": ["respiratory sinus arrhythmia"] },
  "heart rate variability": { "def": "The beat-to-beat change in time between heartbeats. Higher at rest usually means strong vagal (parasympathetic) tone.", "match": ["heart-rate variability", "heart rate variability"] },
  "REM sleep": { "def": "Rapid-eye-movement sleep, when vivid dreams happen and most muscles are switched off.", "match": ["REM"] },
  "SA node": { "def": "Sinoatrial node: the heart’s natural pacemaker, in the wall of the right atrium.", "match": ["SA node", "sinoatrial"] },
  "sarcomere": { "def": "The smallest contracting unit of a muscle fibre, bounded by Z-lines.", "match": ["sarcomere"] },
  "SCN": { "def": "Suprachiasmatic nucleus: the master body clock in the hypothalamus.", "match": ["suprachiasmatic", "SCN"] },
  "stroke volume": { "def": "The amount of blood pumped out of a ventricle with each beat.", "match": ["stroke volume"] },
  "tidal volume": { "def": "The amount of air moved in or out in one normal breath: about 0.5 L at rest, up to 2 L or more in hard exercise.", "match": ["tidal volume"] },
  "minute ventilation": { "def": "How much air you breathe each minute: breathing rate × tidal volume.", "match": ["minute ventilation"] },
  "venous return": { "def": "The flow of blood back to the heart through the veins. The heart can only pump out what comes back in.", "match": ["venous return"] },
  "portal vein": { "def": "The vein that carries blood from the gut to the liver, so absorbed nutrients pass through the liver before reaching the rest of the body.", "match": ["portal vein"] },
  "surfactant": { "def": "A soapy lining in the alveoli that lowers surface tension so they don’t collapse.", "match": ["surfactant"] },
  "sympathetic": { "def": "The ‘fight or flight’ branch of the autonomic nervous system.", "match": ["sympathetic"] },
  "synapse": { "def": "The junction where one neuron passes a signal to another cell.", "match": ["synapse", "synaptic"] },
  "urea": { "def": "A nitrogen-containing waste made by the liver from amino acids and removed by the kidneys.", "match": ["urea"] },
  "vagus nerve": { "def": "A long nerve linking the brain with the heart, lungs and gut. It slows the heart and carries gut signals.", "match": ["vagus", "vagal"] },
  "villi": { "def": "Finger-like projections of the small intestine lining that increase its surface area.", "match": ["villi"] },
  "VO₂max": { "def": "The maximum rate at which the body can take up and use oxygen.", "match": ["VO₂max"] },
  "acetylcholine": { "def": "A neurotransmitter used by motor nerves, the vagus and autonomic ganglia. It makes muscle contract and slows the heart.", "match": ["acetylcholine"] },
  "noradrenaline": { "def": "Norepinephrine: the neurotransmitter of most sympathetic nerves. It speeds the heart and narrows blood vessels.", "match": ["noradrenaline", "norepinephrine"] },
  "neuromuscular junction": { "def": "The synapse where a motor nerve ending meets a muscle fibre and releases acetylcholine.", "match": ["neuromuscular junction", "end-plate"] },
  "dorsal root ganglion": { "def": "A swelling beside the spinal cord that holds the cell bodies of sensory neurons.", "match": ["dorsal root ganglion", "dorsal root ganglia", "DRG"] },
  "thalamus": { "def": "A relay station deep in the brain that passes almost all sensory signals on to the cortex.", "match": ["thalamus", "thalamic"] },
  "chromaffin cells": { "def": "Hormone-releasing cells of the adrenal medulla. They are modified nerve cells that release adrenaline into the blood.", "match": ["chromaffin cells", "chromaffin"] },
  "conduction velocity": { "def": "How fast an action potential travels along a fibre: from about 1 m/s in bare fibres to over 100 m/s in thick myelinated ones.", "match": ["conduction velocity"] },
  "muscle spindles": { "def": "Stretch sensors inside muscles that report muscle length and drive stretch reflexes.", "match": ["muscle spindles", "muscle spindle"] },
  "saltatory conduction": { "def": "The way a signal jumps from one gap in the myelin to the next (the nodes of Ranvier), which makes it much faster.", "match": ["saltatory conduction"] },
  "CRH": { "def": "Corticotropin-releasing hormone: the hypothalamus’s signal that starts the stress-hormone relay.", "match": ["CRH"] },
  "ACTH": { "def": "Adrenocorticotropic hormone: a pituitary hormone that tells the adrenal cortex to make cortisol.", "match": ["ACTH"] },
  "TRH": { "def": "Thyrotropin-releasing hormone: a tiny hypothalamic hormone that tells the pituitary to make TSH.", "match": ["TRH"] },
  "TSH": { "def": "Thyroid-stimulating hormone: the pituitary hormone that drives the thyroid.", "match": ["TSH"] },
  "thyroxine": { "def": "T4: the main hormone made by the thyroid. Cells turn it into the more active T3.", "match": ["thyroxine", "T4"] },
  "T3": { "def": "Triiodothyronine: the active thyroid hormone, made mostly from T4 inside cells.", "match": ["T3"] },
  "deiodinase": { "def": "An enzyme that removes iodine from thyroid hormone, activating T4 to T3 or switching it off.", "match": ["deiodinase", "deiodinases"] },
  "half-life": { "def": "The time it takes for half of a substance to be removed from the blood.", "match": ["half-life"] },
  "cAMP": { "def": "Cyclic AMP: a ‘second messenger’ made inside a cell when a hormone binds its receptor on the surface. It passes the message on.", "match": ["cAMP", "second messenger"] },
  "hypophyseal portal system": { "def": "Tiny blood vessels that carry hormones straight from the hypothalamus to the pituitary.", "match": ["hypophyseal portal system", "hypophyseal portal"] },
  "glucocorticoid receptor": { "def": "A receptor inside cells that cortisol binds. Together they switch genes on and off.", "match": ["glucocorticoid receptor"] },
  "reticulocytes": { "def": "Young red blood cells, just out of the bone marrow.", "match": ["reticulocytes", "reticulocyte"] },
  "DPP-4": { "def": "An enzyme on blood vessel walls that quickly breaks down GLP-1.", "match": ["DPP-4"] },
  "AANAT": { "def": "The enzyme that sets how fast the pineal gland turns serotonin into melatonin.", "match": ["AANAT"] },
  "HIF": { "def": "Hypoxia-inducible factor: a protein that switches on genes, such as the one for EPO, when oxygen is low.", "match": ["HIF-2α", "HIF"] },
  "dead space": { "def": "Airway volume where no gas exchange happens: about 150 mL of each breath just fills the tubes.", "match": ["dead space", "dead-space"] },
  "partial pressure": { "def": "The share of a gas mixture’s pressure due to one gas. Gases diffuse from higher to lower partial pressure.", "match": ["partial pressure", "partial pressures"] },
  "pleura": { "def": "The thin, slippery double layer that wraps each lung and lines the inside of the chest wall.", "match": ["pleura", "pleural"] },
  "chemoreceptors": { "def": "Sensors that detect chemicals. In breathing, they sense CO₂, acidity and oxygen in the blood and brain fluid.", "match": ["chemoreceptors", "chemoreceptor", "central chemoreceptors"] },
  "carotid bodies": { "def": "Tiny sensors at the fork of each carotid artery in the neck that detect low oxygen and high CO₂.", "match": ["carotid bodies", "carotid body"] },
  "carbonic anhydrase": { "def": "An enzyme in red cells that turns CO₂ and water into bicarbonate and back, extremely fast.", "match": ["carbonic anhydrase"] },
  "bicarbonate": { "def": "HCO₃⁻, the form in which most carbon dioxide travels in the blood. It is also the body’s main acid buffer.", "match": ["bicarbonate", "HCO₃⁻"] },
  "haemoglobin": { "def": "The iron-containing protein in red blood cells that carries oxygen. Each molecule holds up to four O₂.", "match": ["haemoglobin"] },
  "Haldane effect": { "def": "Oxygen binding to haemoglobin makes it release CO₂ and H⁺, which helps unload CO₂ in the lungs.", "match": ["Haldane effect"] },
  "Bohr effect": { "def": "CO₂, acid and heat make haemoglobin let go of oxygen more easily, so working tissues get more.", "match": ["Bohr effect"] },
  "myoglobin": { "def": "A red, oxygen-binding protein in muscle cells that stores oxygen and passes it to the mitochondria.", "match": ["myoglobin"] },
  "cytochrome c oxidase": { "def": "The last enzyme of the electron transport chain in mitochondria. It turns oxygen into water.", "match": ["cytochrome c oxidase", "complex IV"] },
  "mucociliary escalator": { "def": "The layer of mucus that beating cilia sweep up the airways to the throat, carrying trapped dust and germs.", "match": ["mucociliary escalator", "mucociliary clearance", "mucociliary transport"] },
  "phrenic nerve": { "def": "The nerve from the neck (spinal levels C3–C5) that makes the diaphragm contract.", "match": ["phrenic nerve", "phrenic nerves", "phrenic"] },
  "ventilatory threshold": { "def": "The exercise intensity above which breathing rises faster than oxygen use, as extra CO₂ from buffered lactic acid is breathed out.", "match": ["ventilatory threshold"] },
  "pre-Bötzinger complex": { "def": "A small cluster of neurons in the medulla that generates the rhythm of breathing in.", "match": ["pre-Bötzinger complex", "preBötC"] },
  "amylase": { "def": "An enzyme in saliva and pancreatic juice that breaks starch into sugars.", "match": ["amylase", "α-amylase"] },
  "pepsin": { "def": "A protein-cutting enzyme made in the stomach. It only works in acid.", "match": ["pepsin", "pepsinogen"] },
  "lipase": { "def": "An enzyme that splits fat (triglyceride) into fatty acids.", "match": ["lipase", "lipases"] },
  "trypsin": { "def": "A protein-cutting enzyme from the pancreas that is switched on in the small intestine.", "match": ["trypsin", "trypsinogen"] },
  "micelles": { "def": "Tiny clusters of bile salts that carry digested fat to the gut wall.", "match": ["micelles", "micelle", "micellar"] },
  "chylomicrons": { "def": "Large fat-carrying particles made by gut cells. They travel in the lymph and then the blood.", "match": ["chylomicrons", "chylomicron"] },
  "lacteal": { "def": "The lymph vessel in the middle of each villus that takes up absorbed fat.", "match": ["lacteals", "lacteal"] },
  "brush border": { "def": "The fuzzy surface of microvilli on gut lining cells, studded with digestive enzymes.", "match": ["brush border", "brush-border", "microvilli"] },
  "duodenum": { "def": "The first part of the small intestine, where bile and pancreatic juice mix with chyme.", "match": ["duodenum", "duodenal"] },
  "pylorus": { "def": "The ring of muscle at the stomach’s exit that lets chyme into the duodenum a little at a time.", "match": ["pylorus", "pyloric"] },
  "gallbladder": { "def": "A small sac under the liver that stores and concentrates bile.", "match": ["gallbladder"] },
  "CCK": { "def": "Cholecystokinin: a gut hormone released by fat and protein. It squeezes the gallbladder, releases pancreatic enzymes and helps you feel full.", "match": ["CCK", "cholecystokinin"] },
  "secretin": { "def": "A hormone from the duodenum, released by acid, that makes the pancreas send bicarbonate.", "match": ["secretin"] },
  "microbiota": { "def": "The trillions of bacteria and other microbes living in the gut, mostly in the colon.", "match": ["microbiota", "microbiome"] },
  "short-chain fatty acids": { "def": "Acetate, propionate and butyrate: acids made by gut bacteria from fibre. They feed colon cells and send signals around the body.", "match": ["short-chain fatty acids", "SCFAs", "SCFA"] },
  "butyrate": { "def": "A short-chain fatty acid made by gut bacteria; the main fuel of colon cells.", "match": ["butyrate"] },
  "gastrocolic reflex": { "def": "The colon waking up when food enters the stomach, which often brings the urge to go after breakfast.", "match": ["gastrocolic reflex"] },
  "segmentation": { "def": "Ring-shaped contractions that mix gut contents back and forth without moving them on much.", "match": ["segmentation"] },
  "enterocytes": { "def": "The absorbing cells that line the small intestine.", "match": ["enterocytes", "enterocyte"] },
  "SGLT1": { "def": "A gut transporter that pulls glucose into cells together with sodium.", "match": ["SGLT1"] },
  "lymph": { "def": "Fluid that drains from tissues through lymph vessels back into the blood. After a meal, gut lymph carries fat.", "match": ["lymph", "lymphatic"] },
  "thoracic duct": { "def": "The main lymph vessel. It runs up beside the spine and empties into a vein near the neck.", "match": ["thoracic duct"] },
  "ileocaecal valve": { "def": "The valve between the end of the small intestine (the ileum) and the large intestine.", "match": ["ileocaecal valve"] },
  "gastric emptying": { "def": "How fast the stomach passes its contents on into the duodenum.", "match": ["gastric emptying"] },
  "bolus": { "def": "A soft ball of chewed food, ready to swallow.", "match": ["bolus"] },
  "interstitial cells of Cajal": { "def": "Pacemaker cells in the gut wall that set the rhythm of its contractions.", "match": ["interstitial cells of Cajal"] },
  "GFR": { "def": "Glomerular filtration rate: how much fluid all the kidney’s filters make each minute, about 125 mL.", "match": ["GFR", "glomerular filtration rate"] },
  "Bowman’s capsule": { "def": "The cup around each glomerulus that catches the filtered fluid and leads it into the tubule.", "match": ["Bowman’s capsule", "Bowman's capsule", "Bowman’s space"] },
  "proximal tubule": { "def": "The first part of the nephron’s tubule. It takes back about two-thirds of the filtered water and salt and all the sugar.", "match": ["proximal tubule", "proximal tubules"] },
  "loop of Henle": { "def": "The hairpin part of the nephron that dips into the medulla and makes it salty, so the kidney can save water.", "match": ["loop of Henle", "loops of Henle"] },
  "collecting duct": { "def": "The last tube of the nephron, where ADH and aldosterone fine-tune how much water and salt are kept.", "match": ["collecting duct", "collecting ducts"] },
  "renal medulla": { "def": "The inner part of the kidney, made very salty by the loops of Henle.", "match": ["renal medulla", "inner medulla", "outer medulla", "medullary gradient", "inner kidney"] },
  "countercurrent multiplier": { "def": "The loop of Henle’s trick of pumping salt from its ascending limb to build a salty gradient deep in the kidney.", "match": ["countercurrent multiplier", "countercurrent multiplication", "countercurrent"] },
  "aquaporins": { "def": "Water channels in cell membranes. Aquaporin-2 in the collecting duct is opened by ADH.", "match": ["aquaporins", "aquaporin", "aquaporin-2", "aquaporin-1", "water channels", "AQP2", "AQP1"] },
  "SGLT2": { "def": "The transporter in the proximal tubule that takes filtered glucose back into the body, together with sodium.", "match": ["SGLT2", "gliflozins"] },
  "renin": { "def": "An enzyme from the kidney, released when blood pressure or salt falls. It starts the chain that makes angiotensin II and aldosterone.", "match": ["renin"] },
  "angiotensin II": { "def": "A hormone that narrows blood vessels, causes thirst and releases aldosterone. It is made from angiotensin I by ACE in the lungs.", "match": ["angiotensin II", "angiotensin I", "angiotensinogen", "angiotensin"] },
  "aldosterone": { "def": "A steroid hormone from the adrenal glands that makes the kidney keep salt and lose potassium.", "match": ["aldosterone"] },
  "ENaC": { "def": "The sodium channel of the collecting duct, increased by aldosterone.", "match": ["ENaC"] },
  "macula densa": { "def": "Sensor cells where the tubule touches its own glomerulus. They measure the salt arriving and control renin and filtration.", "match": ["macula densa"] },
  "juxtaglomerular cells": { "def": "Cells in the wall of the artery entering the glomerulus that release renin.", "match": ["juxtaglomerular cells", "juxtaglomerular apparatus", "juxtaglomerular", "granular cells"] },
  "osmolality": { "def": "How concentrated a fluid is in dissolved particles. Blood is about 290 mOsm/kg; urine ranges from about 50 to 1200.", "match": ["osmolality", "osmolarity", "mOsm/kg"] },
  "ureters": { "def": "The two muscular tubes that carry urine from the kidneys to the bladder.", "match": ["ureters", "ureter", "ureteric"] },
  "detrusor": { "def": "The muscle of the bladder wall. It relaxes as the bladder fills and squeezes to empty it.", "match": ["detrusor"] },
  "micturition": { "def": "Emptying the bladder: peeing.", "match": ["micturition", "voiding", "void"] },
  "UT-A1": { "def": "A urea channel deep in the collecting duct, opened by ADH, that lets urea help the kidney save water.", "match": ["UT-A1", "UT-A3", "UT-A2", "urea recycling"] },
  "lymph nodes": { "def": "Bean-sized filters along the lymph vessels, about 600 of them, where white blood cells meet germs carried in the lymph.", "match": ["lymph nodes", "lymph node"] },
  "lymphocytes": { "def": "White blood cells: the T cells and B cells of the adaptive immune system, and the natural killer cells of the innate one. T and B cells travel between the blood and the lymph nodes.", "match": ["lymphocytes", "lymphocyte"] },
  "neutrophils": { "def": "The most common white blood cells. They rush to infections and swallow bacteria, and spend only hours in the blood before leaving for the tissues.", "match": ["neutrophils", "neutrophil", "neutrophilia"] },
  "white blood cells": { "def": "The cells of the immune system that travel in the blood and lymph (leukocytes).", "match": ["white blood cells", "white blood cell", "leukocytes", "leukocyte"] },
  "T cells": { "def": "Lymphocytes that mature in the thymus. Helper T cells direct the immune response; killer (CD8⁺) T cells destroy infected cells.", "match": ["T cells", "T cell", "T helper cells", "T-cell", "thymocytes"] },
  "B cells": { "def": "Lymphocytes that make antibodies once they are activated, after becoming plasma cells.", "match": ["B cells", "B cell", "B-cell"] },
  "plasma cells": { "def": "Activated B cells that pour out antibodies.", "match": ["plasma cells", "plasma cell"] },
  "antibodies": { "def": "Y-shaped proteins made by B cells that stick to a particular germ or toxin and mark it for destruction.", "match": ["antibodies", "antibody", "immunoglobulin"] },
  "IgA": { "def": "The antibody class made in the gut and other linings and secreted onto their surface.", "match": ["IgA"] },
  "dendritic cells": { "def": "Immune cells that pick up pieces of germs in the tissues and carry them to the lymph nodes to show to T cells.", "match": ["dendritic cells", "dendritic cell", "antigen-presenting cells"] },
  "macrophages": { "def": "Large immune cells that swallow germs, dead cells and debris, such as worn-out red blood cells in the spleen.", "match": ["macrophages", "macrophage", "Kupffer cells"] },
  "natural killer cells": { "def": "Lymphocytes that kill virus-infected and cancer cells without needing to have met them before.", "match": ["natural killer cells", "NK cells"] },
  "regulatory T cells": { "def": "T cells that calm immune responses, for example to food and to the body’s own tissues.", "match": ["regulatory T cells", "Tregs"] },
  "antigen": { "def": "Any molecule the immune system can recognise, such as a piece of a virus.", "match": ["antigen", "antigens"] },
  "spleen": { "def": "An organ high on the left side of the belly that filters the blood, recycles old red cells and fights blood-borne germs.", "match": ["spleen", "splenic", "red pulp", "white pulp"] },
  "thymus": { "def": "A gland behind the breastbone where young T cells mature. It shrinks after puberty.", "match": ["thymus", "thymic"] },
  "tonsils": { "def": "Lumps of immune tissue around the back of the throat that sample germs breathed in or swallowed.", "match": ["tonsils", "tonsil", "adenoids", "Waldeyer’s ring"] },
  "Peyer’s patches": { "def": "Clusters of immune tissue in the wall of the small intestine, mostly in the ileum, that sample the gut’s contents.", "match": ["Peyer’s patches", "Peyer’s patch", "M cells"] },
  "cisterna chyli": { "def": "A small sac at the bottom of the thoracic duct where lymph from the legs and gut collects.", "match": ["cisterna chyli"] },
  "chyle": { "def": "Milky lymph from the gut after a fatty meal, full of chylomicrons.", "match": ["chyle", "chylothorax"] },
  "lymphangions": { "def": "The segments of a lymph vessel between two valves. Each one contracts on its own and pumps lymph onwards.", "match": ["lymphangions", "lymphangion"] },
  "high endothelial venules": { "def": "Special small veins in lymph nodes through which lymphocytes leave the blood.", "match": ["high endothelial venules"] },
  "cytokines": { "def": "Small proteins that immune and other cells use to signal to each other, such as IL-6 and TNF.", "match": ["cytokines", "cytokine", "IL-12", "TNF", "IL-10"] },
  "IL-6": { "def": "Interleukin-6, a cytokine. In infection it drives fever and inflammation; released by working muscle, it helps supply fuel and calms inflammation.", "match": ["IL-6", "interleukin-6", "myokine"] },
  "lymphoedema": { "def": "Swelling from protein-rich fluid that builds up when lymph can’t drain.", "match": ["lymphoedema", "lymphedema"] },
  "mast cells": { "def": "Immune cells in the skin, the airways and the gut lining that release histamine and other alarm chemicals within minutes of an injury, an infection or an allergen.", "match": ["mast cells", "mast cell"] },
  "histamine": { "def": "An alarm chemical released by mast cells. It widens small blood vessels and makes them leaky, causing redness, swelling and itch.", "match": ["histamine"] },
  "inflammation": { "def": "The body’s first response to injury or infection: blood vessels widen and leak, and white cells move in, giving redness, heat, swelling and pain.", "match": ["inflammation", "inflammatory", "inflamed"] },
  "complement": { "def": "A set of blood proteins that, once set off, coat germs so phagocytes can eat them, call in white cells, and punch holes in some bacteria.", "match": ["complement", "C3b", "C5a"] },
  "phagocytosis": { "def": "A cell swallowing a germ or a dead cell whole. Neutrophils and macrophages are the main phagocytes.", "match": ["phagocytosis", "phagocytes", "phagocyte"] },
  "chemokines": { "def": "Small signalling proteins that steer white cells to where they are needed, such as IL-8 to an infection.", "match": ["chemokines", "chemokine", "IL-8", "CXCL8"] },
  "pus": { "def": "A thick fluid made mostly of dead neutrophils, bacteria and tissue debris.", "match": ["pus"] },
  "MHC": { "def": "Major histocompatibility complex: molecules that hold up pieces of protein on a cell’s surface for T cells to inspect. Class I is on almost every cell, class II on cells such as dendritic cells.", "match": ["MHC", "MHC class I", "MHC class II"] },
  "clonal expansion": { "def": "A lymphocyte that recognises its antigen dividing again and again into thousands of identical cells.", "match": ["clonal expansion"] },
  "germinal centre": { "def": "A region inside a lymph node follicle where B cells multiply, mutate their antibody genes and are selected for the best fit.", "match": ["germinal centre", "germinal centres", "germinal center"] },
  "affinity maturation": { "def": "The gradual improvement in how tightly antibodies bind their target during an immune response, through mutation and selection in germinal centres.", "match": ["affinity maturation"] },
  "IgM": { "def": "The first antibody class made in a new immune response: large, five-unit antibodies that are good at setting off complement.", "match": ["IgM"] },
  "IgG": { "def": "The main antibody class in the blood, made later in a response and after vaccines. It lasts about three weeks and crosses the placenta.", "match": ["IgG"] },
  "opsonisation": { "def": "Coating a germ with antibodies or complement so that phagocytes can grab and eat it more easily.", "match": ["opsonisation", "opsonises", "opsonised", "opsonization"] },
  "memory cells": { "def": "Long-lived B and T cells left after an infection or a vaccine, which recognise the same germ and respond much faster the next time.", "match": ["memory cells", "memory B cells", "memory T cells", "memory cell"] },
  "interferons": { "def": "Signalling proteins against viruses. Infected cells release type I and III interferons, which make their neighbours switch on antiviral defences; IFN-γ, made by T cells and natural killer cells, rouses macrophages.", "match": ["interferons", "interferon", "IFN-γ"] },
  "haemagglutinin": { "def": "The spike protein of the flu virus that binds sialic acid on airway cells. Vaccines aim antibodies at it.", "match": ["haemagglutinin", "hemagglutinin", "haemagglutination"] },
  "neuraminidase": { "def": "A flu virus enzyme that cuts sialic acid, freeing new viruses from the cell that made them. Oseltamivir blocks it.", "match": ["neuraminidase"] },
  "vaccine": { "def": "A harmless version or piece of a germ (or instructions to make one) that trains the immune system, leaving antibodies and memory cells without causing the disease.", "match": ["vaccine", "vaccines", "vaccination", "flu jab"] },
  "killer T cells": { "def": "CD8⁺ T cells, which recognise infected cells by the viral pieces on their MHC class I and kill them.", "match": ["killer T cells", "killer T cell", "CD8⁺ T cells", "cytotoxic T cells"] },
  "fever": { "def": "A raised body temperature set by the brain in response to infection, when cytokines turn up the hypothalamus’s set-point.", "match": ["fever", "fevers"] },
  "paracortex": { "def": "The deep part of a lymph node, between the follicles and the medulla, where T cells meet dendritic cells.", "match": ["paracortex", "paracortical"] },
  "marginal zone": { "def": "The edge of the spleen’s white pulp, where blood first meets white cells. Its B cells respond fast to bacteria in the blood.", "match": ["marginal zone"] },
  "afferent lymphatics": { "def": "The small lymph vessels that bring lymph into a lymph node. A single efferent vessel carries it out.", "match": ["afferent lymphatics", "afferent lymph", "efferent lymph", "efferent lymphatic"] },
  "mesenteric nodes": { "def": "The lymph nodes in the sheet of tissue that holds the intestines. They filter all the lymph from the gut.", "match": ["mesenteric nodes", "mesenteric lymph nodes"] },
  "oral tolerance": { "def": "The immune system learning to leave harmless things that are swallowed, such as food, alone.", "match": ["oral tolerance"] },
  "bilirubin": { "def": "A yellow pigment made when haem from old red blood cells is broken down. The liver puts it into bile.", "match": ["bilirubin"] },
  "S1P": { "def": "Sphingosine-1-phosphate: a lipid that is high in blood and lymph and low inside lymph nodes. Lymphocytes follow it to leave a node.", "match": ["sphingosine-1-phosphate", "S1P"] },
  "atonia": { "def": "The loss of muscle tone in REM sleep, when the brainstem switches off the motor neurons to the limbs.", "match": ["atonia", "REM atonia"] },
  "REM sleep behaviour disorder": { "def": "A sleep disorder in which REM atonia fails, so people act out their dreams.", "match": ["REM sleep behaviour disorder"] },
  "motor units": { "def": "One motor neuron and all the muscle fibres it controls. They are switched on from the smallest to the largest (the size principle).", "match": ["motor units", "motor unit", "size principle", "Henneman’s principle"] },
  "slow-twitch fibres": { "def": "Type I muscle fibres: slow, red, full of mitochondria and hard to tire. Postural muscles such as the soleus are mostly made of them.", "match": ["slow-twitch fibres", "type I fibres", "slow, red fibres", "slow, oxidative type I fibres"] },
  "eccentric": { "def": "A contraction in which a muscle is pulling while it is being stretched, braking a movement, as the quadriceps do when you land or walk downhill.", "match": ["eccentric", "eccentric work", "eccentric contractions"] },
  "tendons": { "def": "Tough cords of collagen that join muscles to bones and store elastic energy when stretched.", "match": ["tendons", "tendon"] },
  "ligaments": { "def": "Strong bands of collagen that join bone to bone across a joint and stop it moving the wrong way.", "match": ["ligaments", "ligament", "cruciate ligaments"] },
  "menisci": { "def": "Two C-shaped pads of rubbery cartilage in the knee that spread the load between the thigh bone and the shin bone.", "match": ["menisci", "meniscus"] },
  "cartilage": { "def": "Smooth, slippery tissue without blood vessels that covers the ends of bones in joints.", "match": ["cartilage"] },
  "quadriceps": { "def": "The four muscles on the front of the thigh that straighten the knee.", "match": ["quadriceps"] },
  "hamstrings": { "def": "The muscles on the back of the thigh that bend the knee and straighten the hip.", "match": ["hamstrings", "hamstring"] },
  "gluteus maximus": { "def": "The big buttock muscle that straightens the hip, working hardest in running, climbing and rising from a chair.", "match": ["gluteus maximus", "glutes"] },
  "calf muscles": { "def": "The gastrocnemius and the soleus, which lift the heel through the Achilles tendon.", "match": ["gastrocnemius", "soleus"] },
  "Achilles tendon": { "def": "The thick tendon that joins the calf muscles to the heel bone, and the body’s strongest tendon.", "match": ["Achilles tendon"] },
  "erector spinae": { "def": "Long muscles running beside the spine that hold the back upright.", "match": ["erector spinae"] },
  "intercostal muscles": { "def": "Muscles between the ribs that lift the chest wall in deep breathing (and pull it down in forced breathing out).", "match": ["intercostal muscles", "intercostals", "intercostal"] },
  "vertebrae": { "def": "The small bones that stack up to form the spine.", "match": ["vertebrae", "vertebra"] },
  "pelvis": { "def": "The ring of hip bones and sacrum that passes the body’s weight from the spine to the legs.", "match": ["pelvis", "sacrum"] },
  "tibia": { "def": "The shin bone, which carries most of the body’s weight below the knee.", "match": ["tibia", "tibial", "shin bone"] },
  "femur": { "def": "The thigh bone, the longest bone in the body.", "match": ["femur", "thigh bones", "thigh bone"] },
  "patella": { "def": "The kneecap, a bone that sits in the tendon of the quadriceps.", "match": ["patella", "kneecap"] },
  "ground-reaction force": { "def": "The force with which the ground pushes back on the foot. In running it peaks at about 2–3 times body weight.", "match": ["ground-reaction force"] },
  "microstrain": { "def": "A unit of how much a material is stretched or squashed: 1,000 microstrain is a change in length of 0.1%.", "match": ["microstrain"] },
  "mechanostat": { "def": "Frost’s idea that bone adjusts its strength to keep the strain from everyday loads within a set range.", "match": ["mechanostat"] },
  "sclerostin": { "def": "A protein made by osteocytes that brakes bone building. Loading lowers it.", "match": ["sclerostin"] },
  "RANKL": { "def": "A signal from osteocytes and osteoblasts that makes osteoclasts form and dissolve bone.", "match": ["RANKL"] },
  "CTX": { "def": "A fragment of collagen released when bone is broken down, measured in the blood as a marker of bone resorption.", "match": ["CTX"] },
  "leucine": { "def": "An amino acid that switches on muscle protein building through mTORC1.", "match": ["leucine"] },
  "mTORC1": { "def": "A protein complex inside cells that senses amino acids, insulin and exercise and switches on protein building.", "match": ["mTORC1"] },
  "amino acids": { "def": "The building blocks of proteins.", "match": ["amino acids", "amino acid"] },
  "reciprocal inhibition": { "def": "When one muscle contracts, the spinal cord relaxes its opposing partner, so they don’t fight each other.", "match": ["reciprocal inhibition"] },
  "cross-bridges": { "def": "The links that myosin heads make with actin as they pull. Each cycle of grab, pull and let go uses one ATP.", "match": ["cross-bridges", "cross-bridge"] },
  "troponin": { "def": "A protein on the thin filaments of muscle. When calcium binds to it, it moves tropomyosin aside so myosin can grab actin.", "match": ["troponin", "troponin C"] },
  "tropomyosin": { "def": "A thread-like protein that lies along actin and covers the places where myosin binds, until calcium and troponin move it.", "match": ["tropomyosin"] },
  "myosin": { "def": "The motor protein of the thick filaments in muscle. Its heads pull on actin, powered by ATP.", "match": ["myosin", "myosin heads"] },
  "actin": { "def": "The protein of the thin filaments in muscle, which myosin heads grab and pull.", "match": ["actin"] },
  "pre-activation": { "def": "Switching a muscle on just before the foot lands, so the leg is already stiff when the impact comes.", "match": ["pre-activation"] },
  "central pattern generators": { "def": "Networks of nerve cells in the spinal cord that can make the rhythm of stepping by themselves, steered by the brain and by feedback from the legs.", "match": ["central pattern generators", "central pattern generator"] },
  "mid-stance": { "def": "The middle of the time a foot is on the ground, when the leg carries the most load.", "match": ["mid-stance"] },
  "proprioception": { "def": "The sense of where your body parts are and how they move, from sensors in muscles, tendons and joints.", "match": ["proprioception", "proprioceptive"] },
  "Golgi tendon organs": { "def": "Sensors where a muscle joins its tendon that report how hard the muscle is pulling (Ib fibres).", "match": ["Golgi tendon organs", "Golgi tendon organ"] },
  "stretch reflex": { "def": "A spinal reflex: a stretched muscle’s spindles excite its own motor neurons, so it pulls back. The knee-jerk is one.", "match": ["stretch reflex", "stretch reflexes"] },
  "Clarke’s column": { "def": "A column of nerve cells in the spinal cord, from about C8 to L3, that relays signals from the leg’s muscle and tendon sensors to the cerebellum.", "match": ["Clarke’s column", "dorsal nucleus"] },
  "spinocerebellar tract": { "def": "Bundles of fast nerve fibres that carry information about the limbs’ position and movement from the spinal cord to the cerebellum, on the same side.", "match": ["dorsal spinocerebellar tract", "ventral spinocerebellar tract", "spinocerebellar tract", "dorsal spinocerebellar axons", "dorsal spinocerebellar tract neurons"] },
  "cerebellum": { "def": "The wrinkled part at the back of the brain, under the cerebrum, that coordinates movement, balance and timing and learns from errors.", "match": ["cerebellum", "cerebellar"] },
  "Purkinje cells": { "def": "The large output cells of the cerebellar cortex. They inhibit the deep cerebellar nuclei with GABA.", "match": ["Purkinje cells", "Purkinje cell"] },
  "mossy fibres": { "def": "Inputs to the cerebellum from the spinal cord and brainstem, which excite its granule cells.", "match": ["mossy fibres"] },
  "climbing fibres": { "def": "Inputs to the cerebellum from the inferior olive. Each Purkinje cell gets just one, which wraps around its dendrites and signals errors that change its synapses.", "match": ["climbing fibres"] },
  "efference copy": { "def": "A copy of a motor command sent to other parts of the brain, so they can predict what the movement will feel like.", "match": ["efference copy"] },
  "patellar tendon": { "def": "The tendon from the kneecap to the top of the shin bone, through which the quadriceps straightens the knee.", "match": ["patellar tendon"] },
  "stretch–shortening cycle": { "def": "A muscle and its tendon being stretched while active and then shortening, as in each running step. The tendon stores energy and gives it back.", "match": ["stretch–shortening cycle"] },
  "stress fracture": { "def": "A crack in a bone from repeated loading rather than one big blow, when damage builds up faster than it is repaired.", "match": ["stress fracture", "stress fractures"] },
  "canaliculi": { "def": "Tiny channels in bone through which osteocytes reach each other and fluid flows.", "match": ["canaliculi"] },
  "lacuna": { "def": "The little hollow in bone in which an osteocyte sits.", "match": ["lacuna", "lacunae"] },
  "PIEZO1": { "def": "A channel that opens when a cell membrane is stretched or sheared. Bone cells use it to sense loading.", "match": ["PIEZO1", "Piezo1"] },
  "PIEZO2": { "def": "A stretch-gated channel in touch sensors and in muscle spindles. Without it, fine (discriminative) touch and the sense of limb position are largely lost.", "match": ["PIEZO2"] },
  "prostaglandin E2": { "def": "A short-lived signalling lipid. In bone, osteocytes release it when loaded, and it helps start bone building.", "match": ["prostaglandin E2"] },
  "Wnt/β-catenin": { "def": "A signalling pathway that tells osteoblasts to build bone. Sclerostin blocks it.", "match": ["Wnt/β-catenin", "Wnt"] },
  "romosozumab": { "def": "An antibody drug against sclerostin, given as a monthly injection for a year to build bone in severe osteoporosis.", "match": ["romosozumab"] },
  "thermoregulation": { "def": "Keeping the body’s core temperature near 37 °C by balancing the heat it makes against the heat it loses.", "match": ["thermoregulation"] },
  "vasodilation": { "def": "The widening of blood vessels, which lets more blood through. In the skin it sends warm blood to the surface to lose heat.", "match": ["vasodilation", "active vasodilation", "vasodilator"] },
  "vasoconstriction": { "def": "The narrowing of blood vessels, which lets less blood through. In the skin it keeps heat in.", "match": ["vasoconstriction", "vasoconstrictor"] },
  "radiation": { "def": "Heat given off by anything warm as infrared light. It needs no air: at rest, about half of the body’s heat leaves this way.", "match": ["radiation", "infrared radiation"] },
  "convection": { "def": "Heat carried away by air (or water) moving past the skin. Wind and running speed it up.", "match": ["convection"] },
  "evaporation": { "def": "Water turning into vapour. It takes heat with it, so sweat that dries cools the skin.", "match": ["evaporation"] },
  "insensible water loss": { "def": "Water lost without you noticing: through the skin and in the breath, about 0.3–0.5 L a day from each.", "match": ["insensible water loss", "transepidermal water loss", "TEWL"] },
  "arteriovenous anastomoses": { "def": "Short cuts between small arteries and veins in the hands, feet, ears, nose and lips. When they open, warm blood rushes through the skin and heat pours out.", "match": ["arteriovenous anastomoses", "AVAs"] },
  "arrector pili": { "def": "The tiny muscle attached to each hair. When it contracts, the hair stands up and the skin bumps up around it.", "match": ["arrector pili"] },
  "goosebumps": { "def": "Little bumps on the skin when the arrector pili muscles pull the hairs upright, from cold or strong emotion.", "match": ["goosebumps", "piloerection"] },
  "apocrine glands": { "def": "Sweat glands in the armpits and groin that make an oily sweat, which skin bacteria turn into body odour. They don’t help with cooling.", "match": ["apocrine glands", "apocrine"] },
  "stratum corneum": { "def": "The outermost layer of the skin: flat, dead cells set in layers of fat, which keep water in.", "match": ["stratum corneum"] },
  "preoptic area": { "def": "A part of the hypothalamus that senses the blood’s temperature, hears from the skin and steers heat loss and heat gain: the body’s thermostat.", "match": ["preoptic area", "preoptic", "median preoptic nucleus"] },
  "thermic effect of food": { "def": "The extra heat the body makes while it digests, absorbs and stores a meal: about a tenth of the meal’s energy.", "match": ["thermic effect of food", "diet-induced thermogenesis"] },
  "TRPM8": { "def": "An ion channel in sensory nerve endings that opens with cool temperatures (and menthol), signalling cold.", "match": ["TRPM8"] },
  "TRPV1": { "def": "An ion channel in sensory nerve endings that opens with painful heat and with capsaicin from chilli.", "match": ["TRPV1", "capsaicin"] },
  "thermoneutral zone": { "def": "The range of air temperatures in which the body can keep its core temperature by changing skin blood flow alone, without sweating or shivering.", "match": ["thermoneutral zone"] },
  "prescriptive zone": { "def": "The range of weather in which the core temperature reached in exercise depends on how hard you work, not on the air temperature.", "match": ["prescriptive zone"] },
  "wet-bulb temperature": { "def": "The temperature of a thermometer wrapped in wet cloth, which combines heat and humidity: the higher it is, the less sweat can evaporate.", "match": ["wet-bulb temperature", "wet-bulb temperatures", "wet-bulb"] },
  "latent heat": { "def": "The heat taken up when water turns into vapour, about 2,400 kJ for every litre of sweat that evaporates.", "match": ["latent heat", "latent heat of vaporisation"] },
  "emissivity": { "def": "How well a surface gives off infrared radiation compared with a perfect radiator. Skin’s is about 0.98, whatever its colour.", "match": ["emissivity"] },
  "heat acclimatisation": { "def": "The changes over 1–2 weeks of exercise in the heat: earlier and heavier sweating, more dilute sweat and more blood plasma.", "match": ["heat acclimatisation", "heat acclimatization"] },
  "dermal papillae": { "def": "Small bumps of the dermis that push up into the epidermis, each with a loop of capillaries.", "match": ["dermal papilla", "dermal papillae"] },
  "Raynaud’s phenomenon": { "def": "Fingers or toes that go white, then blue, then red when the small arteries clamp shut in the cold or with stress.", "match": ["Raynaud’s phenomenon", "Raynaud’s"] },
  "laser-Doppler flowmetry": { "def": "Measuring skin blood flow by shining a laser into the skin and reading the shift in the light scattered by moving red cells.", "match": ["laser-Doppler flowmetry"] },
  "parabrachial nucleus": { "def": "A group of neurons in the pons that relays signals from the body, including skin temperature, to the hypothalamus.", "match": ["parabrachial nucleus", "lateral parabrachial nucleus"] },
  "brown fat": { "def": "Fat tissue with many mitochondria that burns fuel to make heat instead of ATP.", "match": ["brown fat"] },
  "CFTR": { "def": "A chloride channel in the membranes of sweat ducts, airways and the pancreas. Faulty CFTR causes cystic fibrosis, with very salty sweat.", "match": ["CFTR"] },
  "nitric oxide": { "def": "A gas made by the lining of blood vessels and by some nerves that relaxes smooth muscle and widens vessels.", "match": ["nitric oxide"] },
  "Frey syndrome": { "def": "Sweating and flushing of the cheek while eating, after nerves to the parotid gland regrow into the skin after surgery.", "match": ["Frey syndrome"] },
  "M3 receptors": { "def": "A type of acetylcholine receptor on sweat glands and smooth muscle.", "match": ["M3 receptors", "M3"] },
  "sudomotor": { "def": "To do with sweating: sudomotor nerves are the sympathetic nerve fibres that drive the sweat glands.", "match": ["sudomotor"] },
  "sympathetic cholinergic": { "def": "Sympathetic nerve fibres that release acetylcholine instead of noradrenaline, as those to the sweat glands do.", "match": ["sympathetic cholinergic"] },
  "sympathetic chain": { "def": "A string of sympathetic ganglia down each side of the spine, where signals from the spinal cord pass to the nerve cells that reach the organs.", "match": ["sympathetic chain", "sympathetic chains"] },
  "stellate ganglion": { "def": "The large sympathetic ganglion at the base of the neck, through which the sympathetic supply to the arm, the heart and the head passes.", "match": ["stellate ganglion", "stellate ganglia"] },
  "lateral horn": { "def": "The small side horn of the spinal cord’s grey matter from T1 to L2, where the sympathetic nerve cells sit.", "match": ["lateral horn", "intermediolateral cell column"] },
  "C fibres": { "def": "The thinnest nerve fibres, without myelin. They conduct slowly, about 0.5–2 m/s, and carry pain, warmth and itch, and most autonomic signals to the organs.", "match": ["C fibres", "C fibre"] },
  "secretory coil": { "def": "The coiled tube at the bottom of a sweat gland, deep in the skin, whose cells make the sweat.", "match": ["secretory coil"] },
  "NKCC1": { "def": "A transporter that carries one sodium, one potassium and two chloride ions into a cell together. In secreting cells it loads them with chloride.", "match": ["NKCC1"] },
  "TMEM16A": { "def": "A chloride channel opened by calcium, in sweat glands, airways and other secreting cells. Also called anoctamin 1.", "match": ["TMEM16A", "anoctamin 1"] },
  "VIP": { "def": "Vasoactive intestinal peptide: a signal released by some nerve cells, often together with acetylcholine. It widens blood vessels, relaxes smooth muscle and drives secretion, and in the body clock it links the SCN’s cells.", "match": ["VIP"] },
  "botulinum toxin": { "def": "A bacterial toxin that stops nerves releasing acetylcholine. Tiny doses are injected to relax overactive muscles or to stop sweating for months.", "match": ["botulinum toxin"] },
  "QSART": { "def": "The quantitative sudomotor axon reflex test: acetylcholine is driven into the skin to fire the sweat nerves, and the sweat they make is measured.", "match": ["QSART"] },
  "hyperhidrosis": { "def": "Sweating far more than the body needs to cool, most often of the palms, soles or armpits.", "match": ["hyperhidrosis"] },
  "sympathectomy": { "def": "An operation that cuts or clips part of the sympathetic chain, for example to stop the palms sweating.", "match": ["sympathectomy", "thoracic sympathectomy"] },
  "Horner’s syndrome": { "def": "A drooping eyelid, a small pupil and less sweating of the face on one side, from damage to that side’s sympathetic supply to the head.", "match": ["Horner’s syndrome"] },
  "pulmonary artery": { "def": "The artery that carries blood from the right ventricle to the lungs.", "match": ["pulmonary artery", "pulmonary arteries"] },
  "carotid arteries": { "def": "The two big arteries up the neck that supply most of the brain, the face and the scalp.", "match": ["carotid arteries", "carotid artery"] },
  "cardiovascular drift": { "def": "The slow rise in heart rate and fall in stroke volume over a long bout of exercise at the same pace.", "match": ["cardiovascular drift"] },
  "mechanical efficiency": { "def": "The share of the energy muscles use that becomes work; the rest becomes heat. About 20–25% in running and cycling.", "match": ["mechanical efficiency", "gross mechanical efficiency"] },
  "TRPM2": { "def": "A heat-sensitive ion channel. In preoptic neurons it helps sense the brain’s temperature and limits fever.", "match": ["TRPM2"] },
  "selective brain cooling": { "def": "Keeping the brain cooler than the core with cool venous blood from the face, as sheep, goats and cats can; there is little evidence that humans can.", "match": ["selective brain cooling"] },
  "central command": { "def": "Signals from the brain’s motor areas that drive the heart, breathing and sweating from the start of exercise, before feedback from the body arrives.", "match": ["central command"] },
  "metaboreceptors": { "def": "Sensors in working muscle that respond to the chemical products of exercise and drive breathing, blood pressure and sweating.", "match": ["metaboreceptors", "metaboreceptor", "muscle metaboreceptors"] },
  "anterior pituitary": { "def": "The front lobe of the pituitary. Its gland cells make six hormones (ACTH, TSH, GH, prolactin, LH and FSH) when signals from the hypothalamus reach them through the portal vessels.", "match": ["anterior pituitary", "front part of the pituitary"] },
  "posterior pituitary": { "def": "The back lobe of the pituitary. It is made of nerve endings from the hypothalamus, which release ADH and oxytocin straight into the blood.", "match": ["posterior pituitary", "back part of the pituitary"] },
  "median eminence": { "def": "The base of the hypothalamus, where nerve endings release hormones into the portal capillaries that run down to the pituitary.", "match": ["median eminence"] },
  "GHRH": { "def": "Growth-hormone-releasing hormone: the hypothalamic signal that drives growth hormone release.", "match": ["GHRH"] },
  "somatostatin": { "def": "A hormone that holds back other hormones: growth hormone from the pituitary, and insulin and glucagon in the pancreas.", "match": ["somatostatin"] },
  "thyroid follicles": { "def": "Hollow balls of thyroid cells filled with colloid, a gel of thyroglobulin in which thyroid hormone is made and stored.", "match": ["thyroid follicles", "colloid"] },
  "thyroglobulin": { "def": "The large protein stored in the thyroid’s colloid. Iodine is attached to its tyrosines, and T4 and T3 are cut from it when needed.", "match": ["thyroglobulin"] },
  "iodine": { "def": "A trace element in food (fish, milk, eggs, iodised salt) that the thyroid needs to make its hormones. T4 carries four iodine atoms, T3 three.", "match": ["iodine", "iodide", "iodised salt"] },
  "sodium–iodide symporter": { "def": "The pump in thyroid cells that brings iodide in from the blood, together with sodium.", "match": ["sodium–iodide symporter", "NIS"] },
  "goitre": { "def": "An enlarged thyroid, seen as a swelling in the neck. Worldwide, the commonest cause is too little iodine.", "match": ["goitre", "goiter"] },
  "Wolff–Chaikoff effect": { "def": "A brief shutdown of thyroid hormone making after a large dose of iodide. A normal thyroid escapes from it within days.", "match": ["Wolff–Chaikoff effect", "Wolff–Chaikoff"] },
  "Graves’ disease": { "def": "An autoimmune disease in which antibodies switch on the TSH receptor, so the thyroid makes too much hormone.", "match": ["Graves’ disease", "Graves disease"] },
  "adrenal cortex": { "def": "The outer part of the adrenal gland. Its three zones make aldosterone (glomerulosa), cortisol (fasciculata) and androgens (reticularis).", "match": ["adrenal cortex", "glomerulosa", "fasciculata", "reticularis", "zona glomerulosa", "zona fasciculata", "zona reticularis"] },
  "DHEA": { "def": "Dehydroepiandrosterone: a weak male-type hormone (androgen) made by the adrenal cortex, which the tissues can turn into stronger ones.", "match": ["DHEA", "DHEA-S"] },
  "PNMT": { "def": "The enzyme in the adrenal medulla that turns noradrenaline into adrenaline. Cortisol from the cortex switches it on.", "match": ["PNMT"] },
  "phaeochromocytoma": { "def": "A tumour of the adrenal medulla’s chromaffin cells that releases bursts of adrenaline and noradrenaline.", "match": ["phaeochromocytoma", "pheochromocytoma"] },
  "metanephrines": { "def": "Breakdown products of adrenaline and noradrenaline. High blood levels point to a phaeochromocytoma.", "match": ["metanephrines", "metanephrine"] },
  "acromegaly": { "def": "Too much growth hormone in an adult, usually from a pituitary tumour, which enlarges the hands, feet and face.", "match": ["acromegaly"] },
  "corticosteroid-binding globulin": { "def": "A blood protein that carries most of the cortisol. Only the small free part can enter cells.", "match": ["corticosteroid-binding globulin", "cortisol-binding globulin", "CBG"] },
  "11β-HSD2": { "def": "An enzyme in the kidney that turns cortisol into inactive cortisone, so the kidney’s aldosterone receptors answer to aldosterone alone.", "match": ["11β-HSD2"] },
  "cortisol awakening response": { "def": "The rise in cortisol of about half in the first 30–45 minutes after waking.", "match": ["cortisol awakening response"] },
  "splanchnic nerves": { "def": "Sympathetic nerves to the organs of the belly. One branch runs straight to the adrenal medulla.", "match": ["splanchnic nerves", "splanchnic nerve", "splanchnic fibres"] },
  "red blood cells": { "def": "Disc-shaped cells packed with haemoglobin that carry oxygen. They have no nucleus and live about 120 days.", "match": ["red blood cells", "red blood cell", "red cells", "red cell", "erythrocytes", "erythrocyte"] },
  "platelets": { "def": "Tiny fragments of marrow cells, with no nucleus, that stick together to plug a leak and start a clot. A litre of blood holds 150–400 billion, and each lives about nine days.", "match": ["platelets", "platelet"] },
  "plasma": { "def": "The liquid part of blood: water with salts, sugar, proteins and hormones dissolved in it.", "match": ["plasma"] },
  "haematocrit": { "def": "The share of the blood’s volume taken up by red cells, about 40–45% in adults.", "match": ["haematocrit", "hematocrit"] },
  "arterioles": { "def": "The smallest arteries. Their muscle walls tighten or relax to set how much blood reaches each tissue, and they cause the biggest fall in blood pressure.", "match": ["arterioles", "arteriole"] },
  "venules": { "def": "The smallest veins, which collect blood from the capillaries.", "match": ["venules", "venule"] },
  "albumin": { "def": "The most common protein in plasma, made by the liver. It holds water in the blood and carries hormones, drugs and fatty acids.", "match": ["albumin"] },
  "oncotic pressure": { "def": "The pull on water by proteins that can’t cross a capillary wall, such as albumin. It holds fluid in the blood.", "match": ["oncotic pressure", "oncotic"] },
  "Starling principle": { "def": "The balance between blood pressure pushing fluid out of the capillaries and oncotic pressure holding it in.", "match": ["Starling principle", "revised Starling principle", "Starling forces"] },
  "glycocalyx": { "def": "A thin, fuzzy coat of sugar-protein chains lining the inside of blood vessels. It acts as the capillary’s filter for proteins.", "match": ["glycocalyx"] },
  "endothelium": { "def": "The single layer of cells lining every blood vessel. It controls what crosses the wall and releases signals such as nitric oxide.", "match": ["endothelium", "endothelial cells", "endothelial cell", "endothelial"] },
  "Poiseuille’s law": { "def": "Flow through a tube rises with the fourth power of its radius, so a small change in a vessel’s width changes flow a lot.", "match": ["Poiseuille’s law", "Poiseuille"] },
  "nocturnal dip": { "def": "The normal fall in blood pressure of about 10–20% during sleep.", "match": ["nocturnal dip", "dipping", "non-dipping"] },
  "muscle pump": { "def": "Working muscles squeeze the veins between them, and the veins’ valves let the blood go only towards the heart.", "match": ["muscle pump", "skeletal muscle pump"] },
  "venous valves": { "def": "Flaps inside the veins, mostly in the arms and legs, that let blood flow only towards the heart.", "match": ["venous valves", "venous valve", "valves inside them"] },
  "total peripheral resistance": { "def": "The resistance of all the body’s blood vessels together. Mean blood pressure ≈ cardiac output × total peripheral resistance.", "match": ["total peripheral resistance", "peripheral resistance"] },
  "functional sympatholysis": { "def": "In working muscle, local chemicals blunt the sympathetic nerves’ tightening of the arterioles, so the muscle still gets its blood.", "match": ["functional sympatholysis"] },
  "plasma volume": { "def": "The volume of plasma in the blood, about 3 litres in an adult. It falls when you stand up or exercise hard and rises with endurance training.", "match": ["plasma volume"] },
  "hepcidin": { "def": "A hormone from the liver that controls iron: it shuts ferroportin, so less iron is absorbed from food or released from stores.", "match": ["hepcidin"] },
  "ferroportin": { "def": "The only known channel that lets iron out of cells into the blood, from gut cells and from the macrophages that recycle old red cells.", "match": ["ferroportin"] },
  "PAI-1": { "def": "Plasminogen activator inhibitor-1: a protein that slows the breakdown of clots. Its level is highest in the early morning.", "match": ["PAI-1", "plasminogen activator inhibitor-1"] },
  "tPA": { "def": "Tissue plasminogen activator: the enzyme from the vessel wall that starts dissolving a clot. It is also given as a clot-busting drug.", "match": ["tPA", "tissue plasminogen activator"] },
  "vitamin K": { "def": "A vitamin from green vegetables (and gut bacteria) that the liver needs to make several clotting factors work.", "match": ["vitamin K"] },
  "warfarin": { "def": "A blood-thinning drug that blocks the recycling of vitamin K, so the liver makes fewer working clotting factors. Its effect is checked with the INR.", "match": ["warfarin"] },
  "INR": { "def": "International normalised ratio: a blood test of how long blood takes to clot, used to adjust warfarin.", "match": ["INR"] },
  "reproductive organs": { "def": "The organs that make sex cells and sex hormones: the ovaries and uterus in females, the testes in males.", "match": ["reproductive organs", "reproductive axis"] },
  "GnRH": { "def": "Gonadotropin-releasing hormone: sent from the hypothalamus to the pituitary in pulses. It makes the pituitary release LH and FSH.", "match": ["GnRH", "gonadotropin-releasing hormone"] },
  "LH": { "def": "Luteinising hormone: a pituitary hormone that makes the testes produce testosterone and, in a surge, makes the ovary release an egg.", "match": ["LH", "luteinising hormone", "LH surge"] },
  "FSH": { "def": "Follicle-stimulating hormone: a pituitary hormone that makes ovarian follicles grow and helps the testes make sperm.", "match": ["FSH", "follicle-stimulating hormone"] },
  "testosterone": { "def": "The main male sex hormone, made by the testes (and a little by the ovaries and adrenals). It builds muscle and bone and is needed to make sperm.", "match": ["testosterone"] },
  "oestradiol": { "def": "The main oestrogen: a female sex hormone made by the growing ovarian follicle. It thickens the lining of the womb and protects the bones.", "match": ["oestradiol", "estradiol", "oestrogen", "oestrogens", "estrogen"] },
  "progesterone": { "def": "A hormone from the corpus luteum after ovulation. It readies the lining of the womb for pregnancy and raises body temperature a little.", "match": ["progesterone"] },
  "ovaries": { "def": "Two almond-sized organs beside the womb that hold the eggs and make oestradiol and progesterone.", "match": ["ovaries", "ovary"] },
  "ovarian follicle": { "def": "A small fluid-filled sac in the ovary in which an egg grows, surrounded by cells that make oestradiol.", "match": ["ovarian follicles", "ovarian follicle"] },
  "ovulation": { "def": "The release of a mature egg from its follicle, triggered by the LH surge, about 14 days before the next period.", "match": ["ovulation", "ovulated"] },
  "corpus luteum": { "def": "The ‘yellow body’ that forms from a follicle after ovulation and makes progesterone for about 14 days.", "match": ["corpus luteum"] },
  "uterus": { "def": "The womb: a muscular organ whose lining thickens each cycle, ready for a pregnancy, and comes away as a period if none starts.", "match": ["uterus", "womb"] },
  "endometrium": { "def": "The lining of the womb, which thickens under oestradiol, matures under progesterone and is shed in a period.", "match": ["endometrium", "lining of the womb"] },
  "menstrual cycle": { "def": "The monthly cycle of the ovaries and womb, about 28 days: follicles grow, an egg is released, and the womb’s lining builds up and is shed.", "match": ["menstrual cycle", "menstrual function", "menstrual disturbance"] },
  "testes": { "def": "The two male sex glands in the scrotum. They make sperm in their tubules and testosterone in the cells between them.", "match": ["testes", "testis"] },
  "seminiferous tubules": { "def": "The long, coiled tubes inside the testes where sperm are made.", "match": ["seminiferous tubules", "seminiferous tubule", "seminiferous epithelium"] },
  "Leydig cells": { "def": "Cells between the tubules of the testis that make testosterone when LH reaches them.", "match": ["Leydig cells", "Leydig cell"] },
  "Sertoli cells": { "def": "Tall ‘nurse’ cells in the tubules of the testis that support developing sperm and make inhibin B.", "match": ["Sertoli cells", "Sertoli cell"] },
  "theca cells": { "def": "Cells in the outer layer of an ovarian follicle that make androgens when LH reaches them.", "match": ["theca cells", "theca"] },
  "granulosa cells": { "def": "Cells lining the inside of an ovarian follicle that turn androgens into oestradiol when FSH reaches them.", "match": ["granulosa cells", "granulosa"] },
  "inhibin B": { "def": "A hormone from Sertoli cells and growing follicles that holds back FSH from the pituitary.", "match": ["inhibin B", "inhibin"] },
  "kisspeptin": { "def": "A signal from hypothalamic neurons that switches on the GnRH neurons. It is needed for puberty.", "match": ["kisspeptin"] },
  "KNDy neurons": { "def": "Neurons in the arcuate nucleus of the hypothalamus that make kisspeptin, neurokinin B and dynorphin and set the rhythm of GnRH pulses.", "match": ["KNDy neurons", "KNDy"] },
  "aromatase": { "def": "The enzyme that turns androgens such as testosterone into oestrogens, in the ovary, fat, bone and brain.", "match": ["aromatase"] },
  "SHBG": { "def": "Sex hormone-binding globulin: a protein from the liver that carries most of the testosterone and oestradiol in the blood.", "match": ["SHBG", "sex hormone-binding globulin"] },
  "pampiniform plexus": { "def": "A mesh of veins in the spermatic cord that cools the blood flowing to the testis.", "match": ["pampiniform plexus"] },
  "cremaster muscle": { "def": "A thin muscle in the spermatic cord that pulls the testis up towards the body in the cold and lets it hang lower in the heat.", "match": ["cremaster muscle", "cremaster"] },
  "blood–testis barrier": { "def": "A seal of tight junctions between Sertoli cells that keeps the blood and immune cells away from developing sperm.", "match": ["blood–testis barrier", "blood-testis barrier"] },
  "puberty": { "def": "The years in which the GnRH pulses grow, the ovaries or testes wake up and the body matures sexually.", "match": ["puberty", "pubertal"] },
  "spermatic cord": { "def": "The bundle that carries the testis’s artery, veins, nerves and sperm duct (vas deferens) from the belly to the scrotum.", "match": ["spermatic cord"] },
  "epididymis": { "def": "A coiled tube on the back of each testis where sperm mature and are stored.", "match": ["epididymis"] },
  "RED-S": { "def": "Relative energy deficiency in sport: eating too little for the energy used in training, which disturbs hormones, periods and bone.", "match": ["RED-S", "relative energy deficiency in sport", "female athlete triad"] },
  "hypogonadotropic hypogonadism": { "def": "Low sex hormones because the hypothalamus or pituitary sends too little GnRH, LH and FSH.", "match": ["hypogonadotropic hypogonadism"] },
  "Kallmann syndrome": { "def": "A condition in which GnRH neurons never reach the hypothalamus, so puberty doesn’t start, and the sense of smell is weak or missing.", "match": ["Kallmann syndrome"] },
  "luteal phase": { "def": "The second half of the menstrual cycle, after ovulation, when the corpus luteum makes progesterone.", "match": ["luteal phase"] },
  "follicular phase": { "def": "The first half of the menstrual cycle, from the period to ovulation, when a follicle grows and makes oestradiol.", "match": ["follicular phase"] },
  "functional hypothalamic amenorrhoea": { "def": "Periods that stop because the hypothalamus slows its GnRH pulses, after under-eating, heavy training or stress.", "match": ["functional hypothalamic amenorrhoea", "amenorrhoea"] },
  "polycystic ovary syndrome": { "def": "A common condition with irregular ovulation, higher androgens and many small follicles in the ovaries, often with insulin resistance.", "match": ["polycystic ovary syndrome", "PCOS"] },
  "energy availability": { "def": "The energy eaten minus the energy used in exercise, per kilogram of fat-free mass. When it is too low, the body turns down reproduction and bone building.", "match": ["energy availability"] },
  "dominant follicle": { "def": "The one ovarian follicle each cycle that outgrows the rest, makes most of the oestradiol and goes on to release its egg.", "match": ["dominant follicle"] },
  "atresia": { "def": "The dying back of ovarian follicles that are not selected. Almost all of a woman’s eggs are lost this way rather than released.", "match": ["atresia"] },
  "positive feedback": { "def": "Control in which a rise in something makes it rise even faster until something else stops it, as in the LH surge before ovulation.", "match": ["positive feedback"] },
  "GnRH agonist": { "def": "A long-acting drug that acts like GnRH. After a brief flare it switches off the pituitary’s LH and FSH, so the sex hormones fall.", "match": ["GnRH agonists", "GnRH agonist"] },
  "gonadotrophs": { "def": "The cells in the front of the pituitary that make LH and FSH.", "match": ["gonadotrophs", "gonadotroph"] },
  "anti-Müllerian hormone": { "def": "A hormone from small growing follicles in the ovary. Its level in the blood reflects how many eggs are left (the ovarian reserve).", "match": ["anti-Müllerian hormone", "AMH"] },
  "proliferative phase": { "def": "The part of the menstrual cycle between the period and ovulation, when oestradiol makes the womb’s lining grow.", "match": ["proliferative phase"] },
  "spiral arteries": { "def": "Coiled arteries in the womb’s lining. They clamp down when progesterone falls, which starts a period.", "match": ["spiral arteries"] },
  "mifepristone": { "def": "A drug that blocks progesterone receptors, used to end an early pregnancy.", "match": ["mifepristone"] },
  "menopause": { "def": "The time when the ovaries run out of follicles and periods stop for good, usually around the age of 50.", "match": ["menopause"] },
  "combined pill": { "def": "A contraceptive pill with an oestrogen and a progestogen. It stops ovulation by turning down GnRH, LH and FSH.", "match": ["combined pill", "combined oral contraceptives", "combined oral contraceptive"] },
  "progestogen": { "def": "A synthetic hormone that acts like progesterone, as in many contraceptive pills.", "match": ["progestogens", "progestogen"] },
  "varicocele": { "def": "Widened veins of the pampiniform plexus around a testis, like varicose veins. It can warm the testis and lower the sperm count.", "match": ["varicocele"] },
  "oocyte": { "def": "An egg cell, before it is fertilised.", "match": ["oocytes", "oocyte"] },
  "spermatogenesis": { "def": "Making sperm, which takes about 2½ months in the tubules of the testis.", "match": ["spermatogenesis"] },
  "vena cava": { "def": "The two biggest veins, which bring blood back into the heart: the superior vena cava from the upper body, the inferior from the lower body.", "match": ["vena cava", "venae cavae"] },
  "ghrelin": { "def": "A hormone from the empty stomach that makes you hungry.", "match": ["ghrelin"] },
  "ERα": { "def": "Oestrogen receptor alpha: the main receptor through which oestradiol switches genes on, in the womb and in the brain.", "match": ["ERα", "oestrogen receptor α"] },
  "hCG": { "def": "Human chorionic gonadotropin: a hormone like LH from the early placenta that keeps the corpus luteum making progesterone. Pregnancy tests detect it.", "match": ["hCG"] },
  "luteolysis": { "def": "The breakdown of the corpus luteum about 14 days after ovulation when no pregnancy has started, so progesterone falls and a period follows.", "match": ["luteolysis"] },
  "corpus albicans": { "def": "The small white scar left in the ovary when a corpus luteum breaks down.", "match": ["corpus albicans"] },
  "fimbriae": { "def": "The finger-like fringe at the ovary end of each fallopian tube, which sweeps a released egg into the tube.", "match": ["fimbriae"] },
  "mittelschmerz": { "def": "A brief one-sided pain in the lower belly that some women feel around ovulation.", "match": ["mittelschmerz"] },
  "cumulus cells": { "def": "The granulosa cells that surround the egg in a follicle and go with it at ovulation.", "match": ["cumulus cells", "cumulus"] },
  "ectopic pregnancy": { "def": "A pregnancy that implants outside the womb, most often in a fallopian tube. It cannot survive and can bleed dangerously.", "match": ["ectopic pregnancy", "ectopic pregnancies"] },
  "fertile window": { "def": "The days of the cycle when intercourse can lead to a pregnancy: the six days ending on the day of ovulation.", "match": ["fertile window"] },
  "secretory phase": { "def": "The part of the menstrual cycle after ovulation, when progesterone makes the glands of the womb’s lining secrete, ready for an embryo.", "match": ["secretory phase"] },
  "prostaglandins": { "def": "Short-lived signalling lipids made in most tissues. In the womb they make the muscle contract and help shed the lining in a period.", "match": ["prostaglandins", "prostaglandin F2α"] },
  "NSAIDs": { "def": "Non-steroidal anti-inflammatory drugs, such as ibuprofen: painkillers that block the enzymes (COX-1 and COX-2) that make prostaglandins.", "match": ["NSAIDs", "NSAID", "COX-2"] },
  "PaCO₂": { "def": "The pressure of carbon dioxide in arterial blood, normally about 5.3 kPa (40 mmHg). Breathing more lowers it.", "match": ["PaCO₂"] },
  "meiosis": { "def": "The cell division that halves the number of chromosomes to make eggs and sperm. An egg pauses partway through it until the LH surge.", "match": ["meiosis"] },
  "trophoblast": { "def": "The outer layer of cells of an early embryo, which burrows into the womb’s lining, makes hCG and becomes part of the placenta.", "match": ["trophoblast"] },
  "window of implantation": { "def": "The few days of the luteal phase, about days 20–24, when the lining of the womb can accept an embryo.", "match": ["window of implantation"] },
  "premenstrual dysphoric disorder": { "def": "Severe mood symptoms, such as irritability, low mood and anxiety, in the days before a period, easing once it starts.", "match": ["premenstrual dysphoric disorder"] },
  "antral follicle": { "def": "A growing ovarian follicle with a fluid-filled space (the antrum), large enough to see on ultrasound, from about 2 mm across.", "match": ["antral follicles", "antral follicle"] },
  "set point": { "def": "The value a control system holds a variable at, like the temperature on a thermostat. The hypothalamus sets the body’s core temperature.", "match": ["thermoregulatory set point", "set point"] },
  "glycoprotein": { "def": "A protein with sugar chains attached. LH, FSH, TSH and hCG are glycoprotein hormones.", "match": ["glycoproteins", "glycoprotein"] },
  "activin": { "def": "A protein from the pituitary and gonads that boosts FSH. Follistatin binds it and blocks it.", "match": ["activin", "follistatin"] },
  "ventral premammillary nucleus": { "def": "A small group of hypothalamic neurons that sense leptin and pass the signal on towards the GnRH neurons.", "match": ["ventral premammillary nucleus"] },
  "vitamin D": { "def": "A vitamin the skin makes in sunlight (and food supplies), which the liver and kidney turn into the hormone calcitriol to help absorb calcium.", "match": ["vitamin D", "vitamin D₃", "vitamin D3", "cholecalciferol"] },
  "7-dehydrocholesterol": { "def": "A molecule in skin cells, one step before cholesterol, that UVB light turns into previtamin D₃.", "match": ["7-dehydrocholesterol", "7-DHC"] },
  "UVB": { "def": "Ultraviolet B, sunlight of 280–315 nm. It makes vitamin D in the skin and causes sunburn; vitamin D is made by its longer wavelengths, from about 290 nm.", "match": ["UVB"] },
  "vitamin D-binding protein": { "def": "The blood protein that carries vitamin D and its products from the skin and liver to where they are used.", "match": ["vitamin D-binding protein", "DBP"] },
  "calcifediol": { "def": "25-hydroxyvitamin D, made from vitamin D in the liver. It lasts weeks in the blood and is what a vitamin D blood test measures.", "match": ["calcifediol", "25-hydroxyvitamin D", "25(OH)D"] },
  "calcitriol": { "def": "1,25-dihydroxyvitamin D, the active vitamin D hormone, made in the kidney. It makes the gut absorb more calcium.", "match": ["calcitriol", "1,25-dihydroxyvitamin D"] },
  "vitamin D receptor": { "def": "The protein inside cells that calcitriol binds; together they switch genes on, such as those for absorbing calcium.", "match": ["vitamin D receptor", "VDR"] },
  "alfacalcidol": { "def": "A man-made vitamin D that needs only the liver, not the kidney, to become active. Used in kidney failure and hypoparathyroidism.", "match": ["alfacalcidol"] },
  "calcium-sensing receptor": { "def": "A receptor on parathyroid and kidney cells that senses the calcium in the blood. More calcium means less PTH.", "match": ["calcium-sensing receptor", "CaSR"] },
  "TRPV6": { "def": "The calcium channel through which calcium enters gut cells, mostly in the duodenum. Calcitriol makes more of it.", "match": ["TRPV6"] },
  "TRPV5": { "def": "The calcium channel through which the distal tubule of the kidney takes calcium back, under the control of PTH.", "match": ["TRPV5"] },
  "calbindin": { "def": "A protein that binds calcium and ferries it across gut and kidney cells without letting the free calcium inside rise.", "match": ["calbindin", "calbindin-D9k", "calbindin-D28k"] },
  "claudins": { "def": "Proteins of the tight junctions between cells. Each kind makes a pore for certain ions, such as calcium, or seals the gap.", "match": ["claudins", "claudin"] },
  "hydroxyapatite": { "def": "The calcium phosphate crystal that makes bone and teeth hard.", "match": ["hydroxyapatite"] },
  "osteoid": { "def": "Fresh bone matrix, mostly collagen, laid down by osteoblasts before it hardens with mineral.", "match": ["osteoid"] },
  "osteoprotegerin": { "def": "A decoy receptor made by osteoblasts that mops up RANKL and so holds back osteoclasts.", "match": ["osteoprotegerin"] },
  "FGF23": { "def": "A hormone from bone cells that makes the kidneys lose phosphate and make less calcitriol.", "match": ["FGF23"] },
  "megalin": { "def": "A receptor on the proximal tubule's cells that takes filtered proteins back in, among them the carrier of vitamin D.", "match": ["megalin"] },
  "thick ascending limb": { "def": "The part of the loop of Henle that pumps out salt without water. It also takes back calcium and magnesium between its cells.", "match": ["thick ascending limb"] },
  "distal convoluted tubule": { "def": "The short stretch of the nephron after the loop of Henle, where PTH fine-tunes how much calcium is kept and thiazides act.", "match": ["distal convoluted tubule", "distal convoluted and connecting tubules", "distal tubule"] },
  "loop diuretics": { "def": "Water tablets such as furosemide that block salt uptake in the loop of Henle. They also make the urine lose calcium.", "match": ["loop diuretics", "loop diuretic", "furosemide"] },
  "thiazides": { "def": "Water tablets that block salt uptake in the distal tubule. Unlike loop diuretics they make the kidney keep more calcium.", "match": ["thiazides", "thiazide diuretics", "thiazide"] },
  "rickets": { "def": "Soft, bent bones in children whose growing bone can't mineralise, usually from too little vitamin D or calcium.", "match": ["rickets"] },
  "osteomalacia": { "def": "Soft bones in adults whose new bone doesn't mineralise, usually from too little vitamin D.", "match": ["osteomalacia"] },
  "hypercalcaemia": { "def": "Too much calcium in the blood. It causes thirst, constipation, confusion and kidney stones.", "match": ["hypercalcaemia", "hypercalcemia"] },
  "hypocalcaemia": { "def": "Too little calcium in the blood. It makes nerves overexcitable: tingling, cramps and tetany.", "match": ["hypocalcaemia", "hypocalcemia"] },
  "tetany": { "def": "Cramps and spasms of muscles from nerves firing by themselves, as when ionised calcium is low.", "match": ["tetany"] },
  "bisphosphonates": { "def": "Drugs that bind bone mineral and are taken up by osteoclasts, slowing bone loss in osteoporosis.", "match": ["bisphosphonates", "bisphosphonate"] },
  "denosumab": { "def": "An antibody against RANKL, injected every six months, that stops osteoclasts forming.", "match": ["denosumab"] },
  "megakaryocyte": {"def": "A giant marrow cell that pushes long arms into a blood vessel, where the flow shears platelets off them.", "match": ["megakaryocytes", "megakaryocyte"]},
  "thrombopoietin": {"def": "The hormone, mostly from the liver, that drives the marrow to make platelets. Platelets themselves mop it up, so it rises when they are few.", "match": ["thrombopoietin"]},
  "von Willebrand factor": {"def": "A long blood protein that unrolls on a torn vessel wall and catches passing platelets, even in fast flow.", "match": ["von Willebrand factor", "VWF"]},
  "GPIb": {"def": "The platelet receptor that grips von Willebrand factor. Its grip gets stronger as the blood pulls harder.", "match": ["GPIb-IX-V", "GPIb"]},
  "GPVI": {"def": "The platelet receptor for collagen, which anchors the platelet to the wound and helps switch it on.", "match": ["GPVI"]},
  "GPIIb/IIIa": {"def": "The platelet receptor, also called integrin αIIbβ3, that binds fibrinogen and so sticks one platelet to another.", "match": ["GPIIb/IIIa", "αIIbβ3", "integrin αIIbβ3"]},
  "haemostasis": {"def": "Stopping a bleed: the vessel narrows, platelets plug the hole, and fibrin makes the plug firm.", "match": ["haemostasis", "hemostasis", "haemostatic"]},
  "tissue factor": {"def": "A protein on the cells around a blood vessel. Exposed by a cut, it meets factor VII and starts clotting.", "match": ["tissue factor"]},
  "thrombin": {"def": "The central clotting enzyme. It turns fibrinogen into fibrin, switches platelets on and drives its own making.", "match": ["thrombin"]},
  "fibrinogen": {"def": "The protein dissolved in blood that thrombin cuts into fibrin. It also bridges one platelet to another.", "match": ["fibrinogen"]},
  "fibrin": {"def": "The threads thrombin makes from fibrinogen. Woven through a platelet plug, they turn it into a firm clot.", "match": ["fibrin"]},
  "factor XIII": {"def": "The clotting factor that cross-links fibrin threads to each other, making the clot stiff and hard to dissolve.", "match": ["factor XIII", "factor XIIIa"]},
  "phosphatidylserine": {"def": "A fat normally kept on the inside of a cell membrane. An activated platelet turns it outwards, where clotting factors assemble on it.", "match": ["phosphatidylserine"]},
  "dense granules": {"def": "The platelet's small stores of ADP, serotonin and calcium, released on activation to call in more platelets.", "match": ["dense granules", "dense granule"]},
  "alpha-granules": {"def": "The platelet's larger stores, holding fibrinogen, von Willebrand factor, factor V and the growth factors that start repair.", "match": ["α-granules", "α-granule", "alpha-granules"]},
  "thromboxane": {"def": "A short-lived signal an activated platelet makes from its own membrane, which recruits more platelets and narrows the vessel. Aspirin blocks it.", "match": ["thromboxane A₂", "thromboxane"]},
  "prostacyclin": {"def": "A signal from healthy vessel lining that widens the vessel and keeps platelets switched off.", "match": ["prostacyclin"]},
  "clot retraction": {"def": "The platelets in a clot pulling the fibrin inwards with actin and myosin, so the clot tightens and the wound edges are drawn together.", "match": ["clot retraction", "retraction"]},
  "plasmin": {"def": "The enzyme that digests fibrin and so dissolves a clot once the wound is repaired.", "match": ["plasmin", "plasminogen"]},
  "fibrinolysis": {"def": "The breaking down of a clot from within, by plasmin. Tranexamic acid holds it back.", "match": ["fibrinolysis", "fibrinolytic"]},
  "D-dimer": {"def": "A fragment left when cross-linked fibrin is broken down, so a blood test for it shows that a clot is being dissolved somewhere.", "match": ["D-dimer"]},
  "bleeding time": {"def": "How long a small standard cut bleeds, about four minutes when healthy. It measures the platelet plug, not the clotting factors.", "match": ["bleeding time"]},
  "antithrombin": {"def": "A blood protein that switches thrombin off, keeping a clot to the size of the hole. Heparin speeds it up.", "match": ["antithrombin"]},
  "protein C": {"def": "A brake on clotting, switched on by thrombin itself at healthy vessel lining, that inactivates two of the clotting helpers.", "match": ["protein C"]},
  "aspirin": {"def": "A drug that blocks the platelet's thromboxane for the platelet's whole life of 7–10 days, because a platelet cannot make new protein.", "match": ["aspirin"]},
  "clopidogrel": {"def": "A drug that blocks the platelet's ADP receptor, so fewer platelets are recruited to a growing plug.", "match": ["clopidogrel"]},
  "permissive hypotension": {"def": "Accepting a lower blood pressure than normal in a patient who is still bleeding, until the bleeding is stopped, because a higher pressure makes the wound bleed faster.", "match": ["permissive hypotension"]},
  "passive leg raise": {"def": "A test for whether fluid would help: lifting the legs of a patient lying down returns about 300 mL of their own blood to the heart for a minute, and a rise in cardiac output of 10% or more predicts a response to fluid.", "match": ["passive leg raise"]},
  "fluid responsive": {"def": "Able to raise the cardiac output when given more fluid, because the heart works on the steep part of its Frank–Starling curve; healthy people are too, so it does not mean fluid is needed.", "match": ["fluid responsive", "fluid responsiveness", "fluid responder"]},
  "tranexamic acid": {"def": "A drug that stops plasmin dissolving fibrin, used to hold a clot in place in heavy bleeding.", "match": ["tranexamic acid"]},
  "Glanzmann thrombasthenia": {"def": "An inherited lack of the GPIIb/IIIa receptor: platelets stick to a wound but cannot stick to each other.", "match": ["Glanzmann thrombasthenia"]},
  "Bernard–Soulier syndrome": {"def": "An inherited lack of GPIb, so platelets cannot be caught on von Willebrand factor at a wound.", "match": ["Bernard–Soulier syndrome", "Bernard-Soulier syndrome"]},
  "haemophilia": {"def": "The inherited loss of clotting factor VIII (A) or IX (B). The platelet plug forms but is never made firm, so bleeding restarts.", "match": ["haemophilia A and B", "haemophilia A", "haemophilia B", "haemophilia", "hemophilia"]},
  "granulation tissue": {"def": "The soft pink tissue of new vessels and fibroblasts that fills a wound under the scab in the first days.", "match": ["granulation tissue"]},
  "rhinovirus": {"def": "The virus behind most colds. It grows in the cool lining of the nose, and there are more than 160 kinds.", "match": ["rhinoviruses", "rhinovirus"]},
  "ICAM-1": {"def": "A sticky protein on cell surfaces that most cold viruses use as their door into nose cells.", "match": ["ICAM-1"]},
  "bradykinin": {"def": "A short protein made in inflamed tissue that widens vessels, makes them leaky and causes pain, such as a cold’s sore throat.", "match": ["bradykinin"]},
  "Salmonella": {"def": "A gut bacterium caught from undercooked eggs, poultry or meat that causes diarrhoea, cramps and fever for about a week.", "match": ["Salmonella"]},
  "M cells": {"def": "Gateway cells in the gut lining over Peyer’s patches that pass samples of the gut contents to immune cells below.", "match": ["M cells", "M cell", "microfold cells"]},
  "secretory IgA": {"def": "IgA carried across the lining of the gut or airways and released onto it, with a piece of its carrier still attached that protects it from digestion.", "match": ["secretory IgA"]},
  "class switching": {"def": "A B cell changing the kind of antibody it makes (from IgM to IgG, IgA or IgE) while keeping what it recognises.", "match": ["class switch recombination", "class switching", "class switch"]},
  "retinoic acid": {"def": "A signal made from vitamin A. In the gut it tells new immune cells to come back to the gut wall.", "match": ["retinoic acid"]},
  "E. coli": {"def": "Escherichia coli, a bacterium that lives harmlessly in the gut, but some strains cause urinary infections or food poisoning.", "match": ["E. coli", "Escherichia coli"]},
  "pili": {"def": "Hair-like strands on a bacterium’s surface, tipped with a protein that grips the cells it infects.", "match": ["pili", "pilus"]},
  "cystitis": {"def": "Inflammation of the bladder, usually from a bacterial infection: burning, frequent and urgent urination.", "match": ["cystitis"]},
  "pyuria": {"def": "White blood cells in the urine, a sign of infection or inflammation of the urinary tract.", "match": ["pyuria"]},
  "pyelonephritis": {"def": "An infection that has climbed to the kidney, with fever and pain in the back. It needs prompt treatment.", "match": ["pyelonephritis"]},
  "nitrofurantoin": {"def": "An antibiotic that concentrates in the urine, used for bladder infections.", "match": ["nitrofurantoin"]},
  "tetanus": {"def": "A disease caused by a toxin from soil bacteria in a wound, making muscles lock in spasm. Vaccination prevents it.", "match": ["tetanus"]},
  "spores": {"def": "Tough, dormant forms of some bacteria that survive heat, drying and disinfectants for years and wake when conditions suit.", "match": ["spores", "spore"]},
  "toxoid": {"def": "A bacterial toxin made harmless, used as a vaccine so the body learns to make antitoxin.", "match": ["toxoid"]},
  "antitoxin": {"def": "Antibodies that bind a toxin and stop it working.", "match": ["antitoxin"]},
  "tetanospasmin": {"def": "The tetanus toxin. It travels up nerves to the spinal cord and stops the nerve cells that let muscles relax.", "match": ["tetanospasmin", "tetanus toxin"]},
  "lockjaw": {"def": "Spasm of the jaw muscles, so the mouth cannot open: often the first sign of tetanus.", "match": ["lockjaw", "trismus"]},
  "retrograde transport": {"def": "Carriage of material back along a nerve fibre from its ending to the cell body.", "match": ["retrograde axonal transport", "retrograde transport"]},
  "first-pass metabolism": {"def": "The share of an oral drug that the gut wall and liver destroy before it reaches the rest of the body.", "match": ["first-pass metabolism", "first pass", "first-pass"]},
  "bioavailability": {"def": "The fraction of a dose that reaches the bloodstream unchanged. An injection into a vein has 100%.", "match": ["bioavailability"]},
  "volume of distribution": {"def": "How much blood the drug in the body would need to fill to match its blood level. A drug stored in tissues has a volume far bigger than the body.", "match": ["volume of distribution"]},
  "cytochrome P450": {"def": "A family of liver enzymes that change drugs so that they can be removed. Some drugs speed them up or slow them down.", "match": ["cytochrome P450", "CYP2D6", "CYP1A2"]},
  "P-glycoprotein": {"def": "A pump in the gut lining and the kidney that pushes some drugs, such as digoxin, back out of the body.", "match": ["P-glycoprotein"]},
  "β₁ receptors": {"def": "The receptors through which adrenaline and noradrenaline speed up the heart and make it beat harder. β-blockers block them.", "match": ["β₁ receptors", "β₁ receptor"]},
  "propranolol": {"def": "A β-blocker taken by mouth, for angina, fast heart rhythms, migraine and the shaking of anxiety.", "match": ["propranolol"]},
  "digoxin": {"def": "A heart drug from the foxglove that slows the heart in atrial fibrillation and makes each beat a little stronger.", "match": ["digoxin"]},
  "loading dose": {"def": "A larger first dose that fills a drug’s store in the body quickly, followed by smaller doses to keep it topped up.", "match": ["loading dose"]},
  "steady state": {"def": "The level a drug settles at when it is taken regularly and as much is removed between doses as each dose adds.", "match": ["steady state"]},
  "therapeutic drug monitoring": {"def": "Measuring a drug’s blood level to adjust the dose, for drugs whose useful and toxic levels are close.", "match": ["therapeutic drug monitoring"]},
  "biliverdin": {"def": "The green pigment made when haem is first cut open, quickly turned into yellow bilirubin.", "match": ["biliverdin"]},
  "haem oxygenase": {"def": "The enzyme that cuts the haem ring, freeing its iron and making biliverdin and a little carbon monoxide.", "match": ["haem oxygenase-1", "haem oxygenase"]},
  "transferrin": {"def": "The blood protein that carries iron to the bone marrow and other tissues.", "match": ["transferrin"]},
  "conjugated bilirubin": {"def": "Bilirubin with glucuronic acid attached by the liver, so that it dissolves in water and can go into bile.", "match": ["conjugated bilirubin"]},
  "Gilbert’s syndrome": {"def": "A common, harmless slowness of the liver’s bilirubin enzyme, giving a mild yellow tinge when fasting or ill.", "match": ["Gilbert’s syndrome"]},
  "jaundice": {"def": "Yellow skin and eyes from too much bilirubin in the blood.", "match": ["jaundice"]},
  "urobilinogen": {"def": "The colourless substance gut bacteria make from bilirubin. Most becomes stercobilin, some is absorbed and leaves in urine.", "match": ["urobilinogen"]},
  "stercobilin": {"def": "The brown pigment of stool, made from bilirubin by gut bacteria.", "match": ["stercobilin"]},
  "urobilin": {"def": "A yellow pigment in urine, made from bilirubin by gut bacteria and the air.", "match": ["urobilin"]},
  "kernicterus": {"def": "Brain damage in a newborn from very high levels of unbound bilirubin.", "match": ["kernicterus"]},
  "photon": {"def": "A single packet of light energy.", "match": ["photons", "photon"]},
  "fovea": {"def": "The small central pit of the retina, packed with cones, where vision is sharpest.", "match": ["fovea", "foveal"]},
  "opsin": {"def": "A light-catching protein in rods and cones that holds a molecule of retinal.", "match": ["opsins", "opsin"]},
  "transducin": {"def": "The G protein in rods and cones that passes on the signal from a light-activated opsin.", "match": ["transducin"]},
  "bipolar cells": {"def": "Retinal cells that carry signals from rods and cones to ganglion cells.", "match": ["bipolar cells", "bipolar cell", "bipolars"]},
  "retinal ganglion cells": {"def": "The retina’s output cells, whose axons make up the optic nerve.", "match": ["retinal ganglion cells", "ganglion cells", "ganglion cell"]},
  "optic chiasm": {"def": "Where the two optic nerves meet under the brain and the fibres from the nasal half of each retina cross.", "match": ["optic chiasm", "chiasm"]},
  "lateral geniculate nucleus": {"def": "The relay in the thalamus that passes visual signals from the eyes to the visual cortex.", "match": ["lateral geniculate nucleus", "LGN"]},
  "visual cortex": {"def": "The part of the occipital lobe that first receives signals from the eyes, V1.", "match": ["primary visual cortex", "visual cortex"]},
  "Edinger–Westphal nucleus": {"def": "Nerve cells in the midbrain that send the command to narrow the pupil and to focus near.", "match": ["Edinger–Westphal nuclei", "Edinger–Westphal nucleus", "Edinger-Westphal"]},
  "oculomotor nerve": {"def": "Cranial nerve III, which moves most eye muscles, lifts the lid and narrows the pupil.", "match": ["oculomotor nerve"]},
  "consensual reflex": {"def": "The narrowing of one pupil when light shines into the other eye.", "match": ["consensual reflex", "consensual response"]},
  "pinna": {"def": "The visible outer ear, whose folds help locate sounds.", "match": ["pinnae", "pinna"]},
  "eardrum": {"def": "The thin membrane across the end of the ear canal that vibrates with sound.", "match": ["eardrum", "tympanic membrane"]},
  "stapes": {"def": "The smallest bone in the body, the last of the three middle-ear bones, which pushes on the oval window.", "match": ["stapes"]},
  "basilar membrane": {"def": "The membrane along the cochlea whose stiffness changes from base to apex, so each pitch makes it vibrate most at its own place.", "match": ["basilar membrane"]},
  "tip links": {"def": "Fine protein strands between a hair cell’s stereocilia that pull ion channels open when the bundle bends.", "match": ["tip links", "tip link"]},
  "prestin": {"def": "The motor protein that makes outer hair cells change length, amplifying soft sounds.", "match": ["prestin"]},
  "superior olive": {"def": "A brainstem relay that compares the two ears’ timing and loudness to locate sounds.", "match": ["superior olivary complex", "superior olive"]},
  "inferior colliculus": {"def": "A midbrain relay where nearly all auditory pathways meet.", "match": ["inferior colliculus"]},
  "auditory cortex": {"def": "The part of the temporal lobe that first receives hearing signals, in Heschl’s gyrus.", "match": ["primary auditory cortex", "auditory cortex"]},
  "decibel": {"def": "A logarithmic unit of sound level: every 20 dB is a tenfold change in sound pressure.", "match": ["decibels", "decibel"]},
  "asthma": {"def": "Inflamed, oversensitive airways that narrow in attacks and open again between them.", "match": ["asthma"]},
  "bronchoconstriction": {"def": "Narrowing of the airways as the smooth muscle in their walls tightens.", "match": ["bronchoconstriction"]},
  "V/Q mismatch": {"def": "Parts of the lung getting too little air for their blood, or too little blood for their air, so less oxygen gets into the blood.", "match": ["V/Q mismatch", "low V/Q units"]},
  "A–a gradient": {"def": "The gap between the oxygen pressure in the alveoli and in arterial blood. It is small in healthy lungs and widens when gas exchange fails.", "match": ["A–a gradient"]},
  "ST elevation": {"def": "A raised line between the QRS complex and the T wave of the ECG: a sign that a whole thickness of heart wall is short of blood.", "match": ["ST elevation"]},
  "ischaemia": {"def": "Too little blood for what a tissue needs.", "match": ["ischaemia"]},
  "cardiogenic shock": {"def": "Shock from a heart that pumps too little blood for the body.", "match": ["cardiogenic shock"]},
  "primary PCI": {"def": "Opening a blocked coronary artery with a balloon and stent as the first treatment of a heart attack.", "match": ["primary PCI"]},
  "osmoreceptors": {"def": "Nerve cells in the brain that sense how concentrated the blood is and drive thirst and ADH.", "match": ["osmoreceptors", "osmoreceptor"]},
  "heat stroke": {"def": "A core temperature above about 40 °C with a failing brain: confusion, collapse or fits. An emergency.", "match": ["heat stroke"]},
  "rhabdomyolysis": {"def": "Breakdown of muscle cells, which spills myoglobin and potassium into the blood and can harm the kidneys.", "match": ["rhabdomyolysis"]},
  "shivering": {"def": "Quick, involuntary muscle contractions that turn fuel into heat.", "match": ["shivering"]},
  "cold diuresis": {"def": "Passing more urine in the cold, as blood pushed out of the skin makes the centre feel overfull.", "match": ["cold diuresis"]},
  "ketones": {"def": "Acids the liver makes from fat when insulin is low. The brain and muscle can burn them, but in quantity they turn the blood acid.", "match": ["ketones", "ketone", "β-hydroxybutyrate"]},
  "ketoacidosis": {"def": "Blood turned acid by ketones, which happens when there is almost no insulin. It needs insulin, fluid and potassium into a vein.", "match": ["ketoacidosis"]},
  "Kussmaul breathing": {"def": "Deep as well as fast breathing in a severe acidosis: it blows off carbon dioxide to hold the acidity back.", "match": ["Kussmaul breathing", "Kussmaul"]},
  "osmotic diuresis": {"def": "Water dragged out in the urine by something dissolved in it that the kidney can’t reabsorb, such as the glucose of uncontrolled diabetes.", "match": ["osmotic diuresis"]},
  "pulse pressure": {"def": "The gap between the systolic and diastolic pressures. It narrows when each beat moves less blood, as in a heavy bleed.", "match": ["pulse pressure"]},
  "lipolysis": {"def": "The breakdown of stored fat into fatty acids and glycerol. Insulin holds it back; without insulin it runs unchecked.", "match": ["lipolysis"]},
  "splanchnic": {"def": "To do with the blood supply of the gut, liver, spleen and pancreas: the first bed the body closes down when it is short of blood.", "match": ["splanchnic"]}
}
};
