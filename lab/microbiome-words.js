// The stops of War of the microbiome at the four reading levels, word for word from microbiome-ride-script.md, in the form
// the organ pages keep their texts in (sections.<section>.<id>). For organs/gut.html when the rides are promoted.
// Each text is a row of the fact-check ledger: after changing one, run node fact-check/scan.mjs --update, and check its row again.
const MICROBIOME_WORDS = {
 "spore": {
  "name": "A spore in the stomach",
  "ms": "This tiny capsule is a spore: a germ that is fast asleep in a tough coat. Stomach acid kills many germs, but it can’t get through the coat. The spore rides on.",
  "hs": "C. difficile spreads as spores, a dormant form with a tough coat. People swallow them from hands and surfaces. Stomach acid kills the active form of this bacterium, but not the spore, which passes through the pylorus unharmed.",
  "college": "C. difficile is an obligate anaerobe, so outside the gut it lasts as a dormant spore, resistant to heat, many disinfectants and antibiotics. Active (vegetative) cells barely survive normal gastric acid. Spores are not killed by it.",
  "phd": "Vegetative cells had only marginal survival in human gastric contents at low pH, but survived as well as in buffer above pH 5 (Jump et al., 2007). That is one proposed reason for the association between proton-pump inhibitors and C. difficile infection. It is not proof that the drugs cause it."
 },
 "wake": {
  "name": "Bile wakes the spore",
  "ms": "Your body squirts bile into the small intestine to help digest fat. For the spore, bile is an alarm clock: it tells it that it has reached a gut. It wakes up and climbs out of its coat.",
  "hs": "Bile salts, helped by the amino acid glycine, tell the spore that it is inside a gut. It germinates: it takes up water, sheds its coat and becomes an active bacterium that can feed and divide.",
  "college": "Cholate derivatives such as taurocholate, a primary bile salt, act together with glycine as co-germinants. In mice, spores could germinate in the contents of the small intestine both with and without antibiotics, so waking up is not where a healthy gut wins.",
  "phd": "The co-germinants were identified in vitro (Sorg and Sonenshein, 2008). In mice, spores germinated within 6 hours, and ex vivo work pointed to the small intestine as the site; in caecal contents they did not germinate (Koenigsknecht et al., 2015). In another study, antibiotics lifted that block (Theriot et al., 2014). Other authors place germination in the colon, and the site in humans has not been shown directly."
 },
 "crowd": {
  "name": "Into the crowd",
  "ms": "Welcome to the large intestine, the most crowded place in your body. Trillions of bacteria live here, of many different kinds. The newcomer is one among trillions, and every good spot is taken.",
  "hs": "About 38 trillion bacteria live in and on you, nearly all of them in the colon. That is roughly as many as your own cells. A healthy community fills the space and uses the food, which makes it hard for a newcomer to settle. This is called colonisation resistance.",
  "college": "Bacterial density rises from about 10⁸ per gram where the contents enter the caecum to about 10¹¹ per gram in stool. Colonisation resistance is the sum of several effects: competition for nutrients, inhibitory substances made by residents, and the host’s own barrier.",
  "phd": "The estimate is 3.8 × 10¹³ bacteria in a 70 kg reference man, against 3.0 × 10¹³ human cells, which replaced the old 10:1 ratio (Sender et al., 2016). Resistance depends on which species are present as well as on how many: in mice and in hospital patients it went with particular taxa, among them Clostridium scindens (Buffie et al., 2015)."
 },
 "hungry": {
  "name": "Nothing left to eat",
  "ms": "The newcomer is hungry, but its neighbours eat everything first. Some of them also make chemicals that slow it down. It can’t grow and it can’t multiply.",
  "hs": "Resident bacteria use up the sugars and amino acids that C. difficile needs. Some also change bile acids into forms that stop it growing, at least in the laboratory, and some make their own antibiotics. Scientists are still working out which of these matters most.",
  "college": "C. difficile must take in proline and some other amino acids, and it gets energy by fermenting amino acids in pairs (Stickland fermentation). Resident clostridia compete for the same ones. They also convert primary bile acids to secondary ones such as deoxycholate, which lets spores germinate but blocks the growth of the cells.",
  "phd": "The bile acid explanation is popular but disputed. C. scindens protected mice in a way that depended on secondary bile acids (Buffie et al., 2015), and in vitro it secretes a tryptophan-derived antibiotic (Kang et al., 2019). But 7α-dehydroxylating bacteria also protected mice that lack cholic acid, probably by using up Stickland nutrients (Aguirre et al., 2021). Secondary bile acids may be a marker of resistance more than its cause."
 },
 "neighbours": {
  "name": "Good neighbours",
  "ms": "Most of life here isn’t war at all. Bacteria share out the fibre you can’t digest, and the leftovers of one kind are food for another. In return for a home, they feed the cells of your gut wall.",
  "hs": "Bacteria break down fibre together: some cut it up, and others turn the pieces into short-chain fatty acids. One of these, butyrate, is the main fuel of the cells that line the colon. A well-fed lining is a stronger wall.",
  "college": "Cross-feeding links the species: degraders such as Bacteroides and Ruminococcus bromii release sugars and acetate that butyrate producers such as Faecalibacterium use. Colonocytes get about 70% of their energy from butyrate.",
  "phd": "Friend and foe depend on the setting. In mice, the resident Bacteroides thetaiotaomicron frees sialic acid from mucus and makes succinate, and C. difficile can live on both once antibiotics have removed the species that normally use them (Ng et al., 2013; Ferreyra et al., 2014)."
 },
 "wall": {
  "name": "The slippery wall",
  "ms": "Even if the germ drifts to the edge, it meets a layer of slime. The part next to your cells is packed so tightly that bacteria can’t get in. Your body keeps making more, which pushes them away.",
  "hs": "The colon’s mucus has two layers. Bacteria live in the loose outer one, but the dense inner one keeps them off the cells. Goblet cells renew it all the time. Antibodies called IgA stick to bacteria and help to hold them away from the wall.",
  "college": "The inner layer is a tight network of the mucin MUC2, attached to the epithelium. Enzymes loosen it into the outer layer, where bacteria live. Secretory IgA, made by plasma cells under the lining, clumps and traps microbes so that they are swept away, and the epithelium adds antimicrobial peptides such as LL-37.",
  "phd": "The two layers were first described in mice (Johansson et al., 2008), and biopsies show that the inner layer of the normal human sigmoid colon also keeps bacteria out (Johansson et al., 2014). It is not a perfect defence: mucus can also feed C. difficile (Furtado et al., 2024). Antibodies seem to protect against illness more than carriage: colonised patients who stayed well had larger rises in IgG against toxin A (Kyne et al., 2000)."
 },
 "swept": {
  "name": "Swept out",
  "ms": "The germ never found a place to stay. It leaves with your poo, and you never knew it was there. Your microbes and your body did the job together.",
  "hs": "With no food and nowhere to settle, the bacterium is carried out in the stool. Many people meet C. difficile and never fall ill. Some healthy adults even carry it for a while without knowing.",
  "college": "In studies of healthy adults, between 0 and 15% carried C. difficile without symptoms, and carriage often passes. Being colonised is not the same as being infected: illness needs a strain that makes toxin, room to grow and a host who is open to it.",
  "phd": "Between 18 and 90% of healthy infants carry it, usually without illness; why they are spared is not settled (Furuya-Kanamori et al., 2015). Carriage makes diagnosis harder, because a test that finds the organism or its toxin gene cannot by itself tell infection from carriage."
 },
 "thinned": {
  "name": "A thinned-out colon",
  "ms": "This person has been taking antibiotics. The medicine fought off an infection, but it also wiped out many helpful bacteria. Look how empty it is. For the newcomer, that means room to grow.",
  "hs": "Antibiotics can’t tell harmful bacteria from helpful ones. Many residents are gone, and with them much of the colon’s resistance to newcomers. The risk of C. difficile infection is highest during the course and in the month after it.",
  "college": "In a Dutch case-control study the risk was 7–10 times higher during antibiotic treatment and in the first month after it, and still raised for up to three months. Most antibiotics carry some risk. In studies outside hospital it was highest with clindamycin, then fluoroquinolones and cephalosporins. The infection is still rare there: 0.03% of 37 million American outpatients given antibiotics were treated for it within 90 days.",
  "phd": "The case-control odds ratios were 6.7–10.4 up to one month and 2.7 from one to three months (Hensgens et al., 2012). In community cases it was about 20 for clindamycin, and not raised for tetracyclines (Deshpande et al., 2013). Insurance codes, which can miss cases, show it in 0.03% of outpatients given antibiotics (Zhang et al., 2022). Among hospital stays with antibiotics it was about 2.4% (Stevens et al., 2011)."
 },
 "feast": {
  "name": "A feast for the newcomer",
  "ms": "Now nobody else is eating the food. The germ feasts on it, grows and splits in two, again and again. Soon there is a whole colony.",
  "hs": "Sugars and amino acids that the residents would have eaten are left over, and C. difficile uses them. The bacteria that changed bile acids and made natural antibiotics have gone too. Nothing holds it back.",
  "college": "In mice, antibiotics raise primary bile acids, which wake spores, and lower secondary ones. They also leave more sugar alcohols and other carbohydrates, such as mannitol and sorbitol, which C. difficile can grow on.",
  "phd": "Free sialic acid and succinate also rise after antibiotics in mice, and mutants of C. difficile that cannot use them compete poorly (Ng et al., 2013; Ferreyra et al., 2014). The evidence for each nutrient comes mainly from mice and cultures. How much each one matters in people is not known."
 },
 "toxins": {
  "name": "Toxins get into the lining",
  "ms": "The germ stays outside your cells, but it makes two poisons. They get into the cells of the gut wall and knock down the tiny threads that hold each cell in shape. The cells shrink into balls, and gaps open in the wall.",
  "hs": "C. difficile harms you with toxins A and B, and strains that make neither can live in the gut without causing illness. The toxins enter the lining cells and switch off proteins that keep the cell’s skeleton in order. The cells round up, the seals between them fail, and the wall starts to leak.",
  "college": "Both toxins enter by receptor-mediated endocytosis and transfer glucose from UDP-glucose to Rho, Rac and Cdc42. This inactivates these GTPases, so the actin skeleton collapses, tight junctions open and cells die.",
  "phd": "Classic forms of toxin B bind frizzled proteins, blocking Wnt signalling as well (Tao et al., 2016). Those of hypervirulent clade 2 strains bind TFPI in the crypts (Luo et al., 2022). In a cell line, toxin A’s killing of cells depended on its glucosyltransferase activity, and breaking up actin was not enough (Gerhard et al., 2008). In sheets of human colon cells, doses too low to kill still made the sheet leak (Schneemann et al., 2023)."
 },
 "neutrophils": {
  "name": "Neutrophils pour in",
  "ms": "The damaged wall calls for help, and white blood cells rush in. They fight the germs, but the fight makes the wall sore and swollen. Water leaks into the gut, and that gives diarrhoea.",
  "hs": "Damaged cells send out chemical alarms that call neutrophils from the blood. The colon becomes inflamed (colitis), and fluid leaks into it: watery diarrhoea, cramps and fever. In bad cases yellowish patches called pseudomembranes cover the wall.",
  "college": "Epithelial and immune cells release IL-1β, IL-8 and TNF-α, and vessels become leaky. Pseudomembranes are made of neutrophils, fibrin, mucus and dead cells. Severe infection can lead to toxic megacolon, perforation and septic shock.",
  "phd": "Neutrophil inflammation is the hallmark of the disease, and a stronger response goes with worse outcomes (Jose and Madan, 2016). So the body’s answer does part of the damage. Drugs that slow the gut, such as loperamide, should not be offered (NICE NG199)."
 },
 "treated": {
  "name": "Treated, but spores remain",
  "ms": "A different antibiotic kills the germs, and the person feels better. But a few have gone back to sleep as spores, and the medicine can’t touch those. The helpful bacteria haven’t come back yet either, so the illness may return.",
  "hs": "Vancomycin or fidaxomicin kills the active bacteria. Spores survive, and the community is still thin, so they can wake and start again. In about one person in four the infection comes back.",
  "college": "Treatment removes the vegetative cells but not the spores, and vancomycin also harms residents, so resistance to the next attack stays low. The infection returns in about 20–30% of people after a first episode and in 40–50% after a second.",
  "phd": "NICE (NG199) lists oral vancomycin first for a first episode, and fidaxomicin when it comes back within 12 weeks. A return may be a relapse with the same strain or a new infection with another one, and the two are hard to tell apart in practice. Fidaxomicin spares more of the residents: in one trial vancomycin cut Bacteroides and its relatives a further 100- to 10,000-fold, and fidaxomicin let the main groups persist (Louie et al., 2012)."
 },
 "return": {
  "name": "The residents return",
  "ms": "When the illness keeps coming back, doctors can give the person gut bacteria from a healthy donor. The newcomers settle in, eat the food and fill the space. The best defence turned out to be good neighbours.",
  "hs": "In a faecal microbiota transplant, bacteria from the stool of a healthy, carefully screened donor are put into the gut. They rebuild the community, and resistance returns. It is used for infections that keep coming back, not for a first one.",
  "college": "In the first randomised trial, 81% were cured after one infusion of donor stool, against 31% with vancomycin alone. Six trials together show that transplants roughly double the chance of a cure compared with other treatment. In England, NICE says to consider one for adults who have had two or more previous episodes.",
  "phd": "A Cochrane review found a risk ratio of 1.92 for resolution (95% CI 1.36–2.71; 320 people, moderate certainty), with too few events to settle safety (Minkoff et al., 2023). Resistant organisms have been passed on, so donors are screened. Purified bacterial spores by mouth cut recurrence from 40% to 12% at 8 weeks (Feuerstadt et al., 2022), which supports the idea that the residents themselves are the treatment."
 }
};
