#!/usr/bin/env python3
"""Génère public/data/biologie/arbre.json (arbre de l'évolution du vivant). Chaque phrase porte le numéro de sa source.
Une information sans source n'est pas écrite (champ absent)."""
import json, pathlib

S = []
def src(titre, url):
    S.append({"titre": titre, "url": url}); return len(S) - 1
adw = lambda n: src(f"Animal Diversity Web (université du Michigan), « {n} »", f"https://animaldiversity.org/accounts/{n}/")
ucmp = lambda t, p: src(f"UCMP (université de Californie à Berkeley), {t}", "https://ucmp.berkeley.edu/" + p)
ue = lambda t, p: src(f"Understanding Evolution (Berkeley), {t}", "https://evolution.berkeley.edu/what-are-evograms/" + p)
so = lambda t, p: src(f"Smithsonian, Human Origins Program, {t}", "https://humanorigins.si.edu/evidence/" + p)
fm = lambda t, p: src(f"Florida Museum of Natural History, Fossil Horses : {t}", "https://www.floridamuseum.ufl.edu/fossil-horses/gallery/" + p)
doi = lambda t, d: src(t, "https://doi.org/" + d)

ICS = src("Commission internationale de stratigraphie, Charte chronostratigraphique internationale v2024/12", "https://stratigraphy.org/ICSchart/ChronostratChart2024-12.pdf")
BURKI = doi("Burki et al., The New Tree of Eukaryotes, Trends in Ecology & Evolution, 2020", "10.1016/j.tree.2019.08.008")
SPANG = doi("Spang et al., Complex archaea that bridge the gap between prokaryotes and eukaryotes, Nature, 2015", "10.1038/nature14447")
ADL = doi("Adl et al., Revisions to the Classification of Eukaryotes, J. Eukaryot. Microbiol., 2019", "10.1111/jeu.12691")
OPI = doi("Liu et al., A taxon-rich and genome-scale phylogeny of Opisthokonta, PLoS Biology, 2024", "10.1371/journal.pbio.3002794")
SCHULTZ = doi("Schultz et al., Ancient gene linkages support ctenophores as sister to other animals, Nature, 2023", "10.1038/s41586-023-05936-6")
DUNN = doi("Dunn et al., Broad phylogenomic sampling improves resolution of the animal tree of life, Nature, 2008", "10.1038/nature06614")
HEIM = doi("Heimberg et al., microRNAs reveal the interrelationships of hagfish, lampreys, and gnathostomes, PNAS, 2010", "10.1073/pnas.1010350107")
COEL = doi("Amemiya et al., The African coelacanth genome provides insights into tetrapod evolution, Nature, 2013", "10.1038/nature12027")
CHIARI = doi("Chiari et al., Turtles as the sister group of birds and crocodiles, BMC Biology, 2012", "10.1186/1741-7007-10-65")
TARVER = doi("Tarver et al., The Interrelationships of Placental Mammals, Genome Biology and Evolution, 2016", "10.1093/gbe/evv261")
MURPHY = doi("Murphy et al., Molecular phylogenetics and the origins of placental mammals, Nature, 2001", "10.1038/35054550")
NIKAIDO = doi("Nikaido et al., Hippopotamuses are the closest extant relatives of whales, PNAS, 1999", "10.1073/pnas.96.18.10261")
CHIMP = doi("Chimpanzee Sequencing and Analysis Consortium, Initial sequence of the chimpanzee genome, Nature, 2005", "10.1038/nature04072")
PLANT = doi("One Thousand Plant Transcriptomes Initiative, Nature, 2019", "10.1038/s41586-019-1693-2")
LAND = doi("Donoghue et al., The evolutionary emergence of land plants, Current Biology, 2021", "10.1016/j.cub.2021.07.038")
SOLTIS = doi("Soltis et al., Origin and early evolution of angiosperms, Ann. N.Y. Acad. Sci., 2008", "10.1196/annals.1438.005")
HIPP = doi("Vincelette et al., Hipparion tracks and horses' toes, Royal Society Open Science, 2023", "10.1098/rsos.230358")
SAHEL = doi("Williams et al., Earliest evidence of hominin bipedalism in Sahelanthropus tchadensis, Science Advances, 2026", "10.1126/sciadv.adv0130")
U_BACT = ucmp("Introduction to the Bacteria", "bacteria/bacteria.html")
U_ARCH = ucmp("Introduction to the Archaea", "archaea/archaea.html")
U_EUK = ucmp("Introduction to the Eukaryota", "alllife/eukaryota.html")
U_FUNG = ucmp("Introduction to the Fungi", "fungi/fungi.html")
U_PLA = ucmp("Introduction to the Plantae", "plants/plantae.html")
U_ANTH = ucmp("Introduction to the Anthophyta", "anthophyta/anthophyta.html")
U_MAM = ucmp("The Hall of Mammals", "mammal/mammal.html")
U_HAG = ucmp("Introduction to the Myxini", "vertebrates/basalfish/myxini.html")
U_PROT = ucmp("The Proterozoic Eon", "precambrian/proterozoic.php")
U_CAM = ucmp("The Cambrian Period", "cambrian/cambrian.php")
U_ORD = ucmp("The Ordovician Period", "ordovician/ordovician.php")
U_SIL = ucmp("The Silurian Period", "silurian/silurian.php")
U_DEV = ucmp("The Devonian Period", "devonian/devonian.php")
U_CAR = ucmp("The Carboniferous Period", "carboniferous/carboniferous.php")
U_PER = ucmp("The Permian Period", "permian/permian.php")
U_TRI = ucmp("The Triassic Period", "mesozoic/triassic/triassic.php")
U_JUR = ucmp("The Jurassic Period", "mesozoic/jurassic/jurassic.php")
U_CRE = ucmp("The Cretaceous Period", "mesozoic/cretaceous/cretaceous.php")
W_UE = ue("The evolution of whales", "the-evolution-of-whales/")
B_UE = ue("The origin of birds", "the-origin-of-birds/")
T_UE = ue("The origin of tetrapods", "the-origin-of-tetrapods/")
A = {n: adw(n) for n in "Animalia Porifera Cnidaria Arthropoda Annelida Nematoda Echinodermata Chordata Vertebrata Actinopterygii Reptilia Aves Mammalia Monotremata Metatheria Primates Carnivora Rodentia Lagomorpha Artiodactyla Cetartiodactyla Perissodactyla Chiroptera Cetacea Equidae Hominidae Pan_troglodytes Homo_sapiens Hippopotamus_amphibius Crocodylia Testudines Mollusca Bilateria Sarcopterygii Amphibia Chondrichthyes".split()}

N = []
def n(id, nom, sci, parent, parente=None, car=None, repro=None, repart=None, diver=None, ex=None, part=None, appar=None, classif=None, repere=None):
    """Chaque information est un couple (texte, [sources]). appar = (période, texte, [sources])."""
    d = {"id": id, "nom": nom, "sci": sci, "parent": parent}
    if repere: d["repere"] = repere
    for k, v in (("classification", classif), ("parente", parente), ("repro", repro), ("repartition", repart), ("diversite", diver), ("exemples", ex), ("particularites", part)):
        if v: d[k] = {"t": v[0], "s": v[1]}
    if car: d["car"] = [{"t": t, "s": s} for t, s in car]
    if appar: d["appar"] = {"periode": appar[0], "t": appar[1], "s": appar[2]}
    N.append(d)

n("vivant", "Tous les êtres vivants", "", None, parente=("Les arbres de parenté actuels réunissent les bactéries, les archées et les eucaryotes. La position exacte des branches les plus profondes reste étudiée.", [BURKI, SPANG]))
n("bacteries", "Bactéries", "Bacteria", "vivant", classif=("Un des trois domaines du vivant.", [U_ARCH]),
  car=[("Cellules sans noyau (contrairement aux eucaryotes).", [U_ARCH])],
  diver=("Certaines produisent des antibiotiques, d'autres vivent en symbiose dans l'intestin ou sur les racines et fixent l'azote.", [U_BACT]),
  appar=("precambrien", "Les plus anciens fossiles connus, vieux d'environ 3,5 milliards d'années, sont ceux d'organismes ressemblant à des bactéries.", [U_BACT]))
n("arch_euc", "Archées et eucaryotes", "", "vivant", parente=("Les études récentes indiquent que la cellule à l'origine des eucaryotes est apparue à l'intérieur des archées : le groupe des Lokiarchées forme avec les eucaryotes une même branche.", [SPANG]))
n("archees", "Archées", "Archaea", "arch_euc", classif=("Un des trois domaines du vivant, reconnu à la fin des années 1970 par les travaux de Carl Woese.", [U_ARCH]),
  car=[("Cellules sans noyau, génétiquement très différentes des bactéries.", [U_ARCH])],
  parente=("« Archées » désigne ici les archées actuelles : certaines sont plus proches des eucaryotes que des autres archées.", [SPANG]),
  ex=("Des organismes producteurs de méthane ou vivant à haute température.", [U_ARCH]))
n("eucaryotes", "Eucaryotes", "Eukaryota", "arch_euc", classif=("Un des trois domaines du vivant.", [U_ARCH]),
  car=[("Cellules avec noyau, cytosquelette et membranes internes.", [U_ARCH])],
  parente=("Les grandes branches des eucaryotes sont appelées « supergroupes » ; leur disposition a beaucoup changé avec l'étude des génomes.", [BURKI, ADL]),
  ex=("Animaux, plantes, champignons et de nombreux organismes unicellulaires (protistes).", [U_EUK]))
n("opisthocontes", "Opisthocontes", "Opisthokonta", "eucaryotes", parente=("Branche qui réunit les animaux, les champignons et leurs proches unicellulaires : les champignons sont plus proches des animaux que des plantes.", [OPI, U_FUNG]))
n("champignons", "Champignons", "Fungi", "opisthocontes",
  car=[("Décomposent la matière organique morte et recyclent les nutriments.", [U_FUNG])],
  parente=("Chimiquement et génétiquement plus proches des animaux que des autres organismes.", [U_FUNG]),
  diver=("La plupart des plantes vasculaires dépendent de champignons associés à leurs racines (mycorhizes).", [U_FUNG]),
  ex=("Champignons de Paris, truffes, morilles, levures.", [U_FUNG]))
n("animaux", "Animaux", "Animalia (Metazoa)", "opisthocontes",
  car=[("Organismes pluricellulaires qui se nourrissent d'autres êtres vivants.", [A["Animalia"]]), ("Cellules sans paroi rigide.", [A["Animalia"]])],
  repro=("La plupart se reproduisent de façon sexuée (ovules et spermatozoïdes) ; le développement passe par un zygote, une blastula et une gastrula.", [A["Animalia"]]),
  parente=("La place des éponges et des cténaires à la base des animaux reste débattue : l'arbre les laisse au même niveau.", [SCHULTZ, DUNN]),
  appar=("precambrien", "De rares fossiles (spicules d'éponges, tubes de vers probables) sont connus dès l'Édiacarien, juste avant le Cambrien.", [U_CAM]))
n("eponges", "Éponges", "Porifera", "animaux",
  car=[("Corps percé de pores et de canaux où l'eau circule.", [A["Porifera"]]), ("Pas de vrais tissus ni d'organes.", [A["Porifera"]])],
  repro=("Sexuée et asexuée (bourgeons, gemmules).", [A["Porifera"]]), repart=("Surtout marines ; environ 150 espèces en eau douce.", [A["Porifera"]]),
  diver=("Environ 5 000 espèces connues.", [A["Porifera"]]))
n("ctenaires", "Cténaires", "Ctenophora", "animaux", parente=("Une étude des chromosomes (2023) les place à part de tous les autres animaux ; la question était débattue depuis longtemps.", [SCHULTZ]))
n("cnid_bil", "Cnidaires et bilatériens", "", "animaux", parente=("Cnidaires, bilatériens et éponges partagent des réarrangements de chromosomes absents chez les cténaires.", [SCHULTZ]))
n("cnidaires", "Cnidaires", "Cnidaria", "cnid_bil",
  car=[("Symétrie rayonnée.", [A["Cnidaria"]]), ("Des tissus mais pas de vrais organes ; une seule ouverture sert de bouche et d'anus.", [A["Cnidaria"]])],
  repro=("Les polypes bourgeonnent ; les méduses et certains polypes produisent des cellules sexuelles.", [A["Cnidaria"]]),
  ex=("Méduses, hydres, anémones de mer, coraux.", [A["Cnidaria"]]))
n("bilateriens", "Bilatériens", "Bilateria", "cnid_bil", car=[("Symétrie bilatérale (un côté gauche et un côté droit).", [A["Bilateria"]])])
n("protostomiens", "Protostomiens", "Protostomia", "bilateriens", parente=("Groupe confirmé par les analyses de nombreux gènes, avec deux grandes branches : les animaux qui muent et les lophotrochozoaires.", [DUNN]))
n("ecdysozoaires", "Animaux qui muent", "Ecdysozoa", "protostomiens", car=[("Croissance par mues.", [DUNN])])
n("arthropodes", "Arthropodes", "Arthropoda", "ecdysozoaires",
  car=[("Corps segmenté et pattes articulées.", [A["Arthropoda"]]), ("Squelette externe fait surtout de chitine, changé par mue.", [A["Arthropoda"]])],
  diver=("Plus d'espèces que tous les autres embranchements animaux réunis.", [A["Arthropoda"]]),
  ex=("Insectes, crustacés, araignées, scorpions, mille-pattes.", [A["Arthropoda"]]))
n("nematodes", "Nématodes", "Nematoda", "ecdysozoaires",
  car=[("Vers ronds entourés d'une cuticule souple.", [A["Nematoda"]]), ("Muscles uniquement dans le sens de la longueur.", [A["Nematoda"]])],
  repro=("La plupart ont des sexes séparés ; le développement est en général direct.", [A["Nematoda"]]))
n("lophotrochozoaires", "Lophotrochozoaires", "Lophotrochozoa", "protostomiens", parente=("Réunit notamment les mollusques et les annélides.", [DUNN]))
n("mollusques", "Mollusques", "Mollusca", "lophotrochozoaires", ex=("Palourdes, escargots, calmars.", [A["Mollusca"]]))
n("annelides", "Annélides", "Annelida", "lophotrochozoaires",
  car=[("Corps divisé en segments (anneaux).", [A["Annelida"]]), ("Muscles circulaires et longitudinaux ; tube digestif complet.", [A["Annelida"]])],
  ex=("Vers de terre, vers marins (polychètes), sangsues.", [A["Annelida"]]))
n("deuterostomiens", "Deutérostomiens", "Deuterostomia", "bilateriens", parente=("Branche des échinodermes et des chordés.", [DUNN]))
n("echinodermes", "Échinodermes", "Echinodermata", "deuterostomiens",
  car=[("Adultes à symétrie rayonnée (souvent à cinq branches), larves à symétrie bilatérale.", [A["Echinodermata"]]), ("Squelette interne fait de petites plaques (ossicules).", [A["Echinodermata"]])],
  repro=("Sexes le plus souvent séparés.", [A["Echinodermata"]]), repart=("Tous les océans ; aucun en eau douce ni sur terre.", [A["Echinodermata"]]),
  diver=("Environ 7 000 espèces vivantes et 13 000 espèces éteintes connues par les fossiles.", [A["Echinodermata"]]), ex=("Étoiles de mer, oursins, concombres de mer.", [A["Echinodermata"]]))
n("chordes", "Chordés", "Chordata", "deuterostomiens",
  car=[("Une notocorde (tige de soutien) à au moins un stade de la vie.", [A["Chordata"]]), ("Un cordon nerveux dorsal creux.", [A["Chordata"]])])
n("vertebres", "Vertébrés", "Vertebrata", "chordes",
  car=[("Une colonne vertébrale qui remplace plus ou moins la notocorde.", [A["Vertebrata"]]), ("Un crâne et un squelette interne d'os ou de cartilage.", [A["Vertebrata"]])],
  appar=("ordovicien", "Des poissons cuirassés sans mâchoires de l'Ordovicien comptent parmi les plus anciens fossiles de vertébrés.", [U_ORD]))
n("cyclostomes", "Poissons sans mâchoires actuels", "Cyclostomata", "vertebres",
  parente=("Les myxines et les lamproies forment un même groupe.", [HEIM]),
  part=("Les poissons sans mâchoires fossiles ne sont pas tous de ce groupe : « sans mâchoires » décrit un état primitif, pas une parenté.", [U_HAG]))
n("myxines", "Myxines", "Myxini", "cyclostomes", car=[("Ni mâchoires ni vraies vertèbres ; crâne partiel en cartilage.", [U_HAG])])
n("lamproies", "Lamproies", "Petromyzontiformes", "cyclostomes")
n("gnathostomes", "Vertébrés à mâchoires", "Gnathostomata", "vertebres", car=[("Des mâchoires.", [HEIM])],
  appar=("silurien", "Les premiers poissons à mâchoires apparaissent dans les fossiles du Silurien.", [U_SIL]))
n("chondrichthyens", "Poissons cartilagineux", "Chondrichthyes", "gnathostomes", ex=("Requins, raies et leurs proches.", [A["Chondrichthyes"]]))
n("osteichthyens", "Vertébrés osseux", "Osteichthyes", "gnathostomes", parente=("Comprend les poissons osseux et, parmi leurs descendants, tous les vertébrés à quatre membres.", [T_UE]),
  part=("« Poissons osseux » sans les tétrapodes ne serait pas un groupe de parenté.", [T_UE]))
n("actinopterygiens", "Poissons à nageoires rayonnées", "Actinopterygii", "osteichthyens",
  car=[("Nageoires soutenues par des rayons osseux.", [T_UE])], diver=("Près de 24 000 espèces, soit environ la moitié des vertébrés actuels.", [A["Actinopterygii"]]),
  appar=("silurien", "Premiers fossiles à la fin du Silurien ou au début du Dévonien.", [A["Actinopterygii"]]))
n("sarcopterygiens", "Vertébrés à nageoires charnues", "Sarcopterygii", "osteichthyens", car=[("Membres ou nageoires recouverts de muscles.", [T_UE])])
n("coelacanthes", "Cœlacanthes", "Actinistia", "sarcopterygiens", parente=("Le dipneuste, et non le cœlacanthe, est le plus proche parent vivant des tétrapodes.", [COEL]),
  part=("Longtemps cru éteint depuis 70 millions d'années, jusqu'à la découverte d'un cœlacanthe vivant en 1938.", [COEL]))
n("dipn_tetra", "Dipneustes et tétrapodes", "", "sarcopterygiens", parente=("Plus proches entre eux que des cœlacanthes.", [COEL]))
n("dipneustes", "Dipneustes (poissons à poumons)", "Dipnoi", "dipn_tetra")
n("tetrapodes", "Tétrapodes", "Tetrapoda", "dipn_tetra",
  car=[("Descendants d'un ancêtre à quatre membres (certains, comme les serpents, les ont perdus).", [T_UE])],
  appar=("devonien", "Les premiers tétrapodes terrestres apparaissent au Dévonien.", [U_DEV]))
n("amphibiens", "Amphibiens", "Amphibia", "tetrapodes", ex=("Grenouilles, salamandres, cécilies.", [A["Amphibia"]]),
  part=("Leurs œufs n'ont pas d'amnios, contrairement à ceux des amniotes.", [A["Reptilia"]]))
n("amniotes", "Amniotes", "Amniota", "tetrapodes", car=[("Œuf protégé par une membrane, l'amnios.", [A["Reptilia"]])],
  appar=("carbonifere", "L'œuf amniotique est l'une des grandes innovations du Carbonifère.", [U_CAR]))
n("synapsides", "Synapsides", "Synapsida", "amniotes", parente=("Une des deux grandes branches des amniotes ; les mammifères en font partie, mais tous les synapsides n'étaient pas des mammifères.", [U_MAM]))
n("sauropsides", "Sauropsides (reptiles et oiseaux)", "Sauropsida", "amniotes", parente=("Tortues, lézards, serpents, crocodiles et oiseaux.", [A["Reptilia"]]),
  part=("Les « reptiles actuels » sans les oiseaux ne forment pas un groupe de parenté complet.", [A["Reptilia"], B_UE]),
  car=[("Écailles de corne (aujourd'hui ou chez leurs ancêtres).", [A["Reptilia"]])])
n("lepidosaures", "Lézards, serpents et sphénodons", "Lepidosauria", "sauropsides")
n("tort_archo", "Tortues et archosaures", "", "sauropsides", parente=("Les génomes placent les tortues comme le groupe le plus proche des crocodiles et des oiseaux.", [CHIARI]))
n("tortues", "Tortues", "Testudines", "tort_archo", car=[("Une carapace formée par les côtes et une partie de la colonne vertébrale.", [A["Testudines"]])],
  appar=("trias", "Les plus anciennes tortues connues datent du Trias supérieur.", [A["Testudines"]]))
n("archosaures", "Archosaures", "Archosauria", "tort_archo", parente=("Les crocodiliens et les oiseaux sont les seuls survivants de ce groupe.", [A["Crocodylia"]]))
n("crocodiles", "Crocodiles et alligators", "Crocodylia", "archosaures",
  repro=("Tous pondent sur la terre ferme.", [A["Crocodylia"]]), repart=("Surtout sous les tropiques.", [A["Crocodylia"]]), diver=("23 espèces.", [A["Crocodylia"]]),
  appar=("trias", "La plupart de leurs adaptations existaient déjà à la fin du Trias.", [A["Crocodylia"]]))
n("dinosaures", "Dinosaures (dont les oiseaux)", "Dinosauria", "archosaures", parente=("Les oiseaux sont issus de petits dinosaures carnivores, les théropodes.", [B_UE]),
  part=("Les dinosaures non aviens sont éteints depuis la fin du Crétacé ; les oiseaux, eux, sont encore là.", [U_CRE]))
n("oiseaux", "Oiseaux", "Aves", "dinosaures",
  car=[("Des plumes, un bec sans dents.", [A["Aves"]]), ("Œufs à coquille dure et soins prolongés aux jeunes.", [A["Aves"]])],
  diver=("Environ 10 000 espèces.", [A["Aves"]]), appar=("jurassique", "Les premiers oiseaux, dont Archaeopteryx, datent du Jurassique.", [U_JUR]))
n("mammiferes", "Mammifères", "Mammalia", "synapsides",
  car=[("Des poils.", [A["Mammalia"]]), ("Les petits sont nourris de lait produit par des glandes mammaires.", [A["Mammalia"]])],
  diver=("Environ 5 000 espèces.", [A["Mammalia"]]), repart=("Tous les continents et tous les océans.", [A["Mammalia"]]))
n("monotremes", "Monotrèmes", "Monotremata", "mammiferes", car=[("Pondent des œufs tout en allaitant.", [U_MAM, A["Monotremata"]])],
  appar=("cretace", "Le plus ancien fossile qui leur est attribué date du début du Crétacé.", [A["Monotremata"]]),
  ex=("Ornithorynque et échidnés.", [A["Monotremata"]]))
n("theriens", "Thériens (marsupiaux et placentaires)", "Theria", "mammiferes", parente=("Une étude moléculaire ancienne a proposé un autre regroupement (monotrèmes avec marsupiaux) ; on suit ici la classification enseignée.", [A["Mammalia"]]))
n("marsupiaux", "Marsupiaux", "Metatheria", "theriens", car=[("Mammifères à poche.", [U_MAM])],
  diver=("Environ 272 espèces.", [A["Metatheria"]]), repart=("Surtout Amérique centrale et du Sud, et Australasie.", [A["Metatheria"]]), ex=("Kangourous, opossums, diable de Tasmanie.", [U_MAM]))
n("placentaires", "Placentaires", "Eutheria (Placentalia)", "theriens", parente=("Trois grands ensembles : Afrothériens (éléphants…), Xénarthres (paresseux, tatous) et Boréoeuthériens (tous les autres).", [TARVER]))
n("autres_plac", "Éléphants, paresseux, tatous…", "Atlantogenata", "placentaires", parente=("Afrothériens et Xénarthres forment ensemble une branche.", [TARVER]))
n("euarchontoglires", "Primates, rongeurs et lapins", "Euarchontoglires", "placentaires", parente=("Branche des primates et des Glires (rongeurs et lagomorphes).", [MURPHY]))
n("primates", "Primates", "Primates", "euarchontoglires",
  car=[("Yeux tournés vers l'avant (vision en relief).", [A["Primates"]]), ("Pouce et gros orteil opposables, adaptations à la vie dans les arbres.", [A["Primates"]])],
  diver=("Environ 233 espèces vivantes.", [A["Primates"]]))
n("glires", "Glires", "Glires", "euarchontoglires", parente=("Les rongeurs et les lagomorphes sont les plus proches parents l'un de l'autre.", [MURPHY]))
n("rongeurs", "Rongeurs", "Rodentia", "glires", car=[("Une paire d'incisives à croissance continue à chaque mâchoire.", [A["Rodentia"]])],
  diver=("Plus de 2 000 espèces, plus de 40 % des mammifères.", [A["Rodentia"]]), repart=("Partout sauf l'Antarctique, la Nouvelle-Zélande et quelques îles.", [A["Rodentia"]]))
n("lagomorphes", "Lagomorphes", "Lagomorpha", "glires", car=[("Deux paires d'incisives à la mâchoire supérieure.", [A["Lagomorpha"]])],
  diver=("Environ 80 espèces.", [A["Lagomorpha"]]), ex=("Lièvres, lapins, pikas.", [A["Lagomorpha"]]))
n("laurasiatheres", "Laurasiathériens", "Laurasiatheria", "placentaires", parente=("Cétartiodactyles, périssodactyles, carnivores, chauves-souris… L'ordre dans lequel ces branches se sont séparées n'est pas établi : elles sont au même niveau.", [MURPHY, TARVER]))
n("cetartio", "Cétartiodactyles", "Cetartiodactyla", "laurasiatheres", parente=("Regroupe les ongulés à doigts pairs et les cétacés, qui en descendent.", [A["Cetartiodactyla"], NIKAIDO]),
  ex=("Vaches, chameaux, cerfs, hippopotames, baleines, dauphins.", [A["Cetartiodactyla"], W_UE]))
n("whippomorphes", "Hippopotames et cétacés", "Whippomorpha", "cetartio", parente=("Les hippopotames sont les plus proches parents vivants des baleines, sans en être les ancêtres.", [W_UE, NIKAIDO]))
n("hippopotames", "Hippopotames", "Hippopotamidae", "whippomorphes", ex=("Hippopotame amphibie (Hippopotamus amphibius).", [A["Hippopotamus_amphibius"]]),
  repart=("L'hippopotame amphibie vit dans les rivières et les lacs d'Afrique.", [A["Hippopotamus_amphibius"]]))
n("cetaces", "Baleines et dauphins", "Cetacea", "whippomorphes", car=[("Toute la vie dans l'eau.", [A["Cetacea"]])],
  diver=("Au moins 83 espèces vivantes : baleines à fanons et cétacés à dents.", [A["Cetacea"]]), repart=("Tous les océans, et certains lacs et fleuves.", [A["Cetacea"]]),
  appar=("paleogene", "Les premiers cétacés, encore terrestres, ont évolué il y a plus de 50 millions d'années.", [W_UE]))
n("perissodactyles", "Périssodactyles", "Perissodactyla", "laurasiatheres", car=[("Le poids passe par le doigt du milieu (doigts impairs).", [A["Perissodactyla"]])], ex=("Chevaux, tapirs, rhinocéros.", [A["Perissodactyla"]]))
n("chevaux", "Chevaux, ânes et zèbres", "Equidae", "perissodactyles", car=[("Un seul doigt utile à chaque patte chez les espèces actuelles.", [HIPP, A["Equidae"]])],
  repart=("À l'état sauvage, surtout Afrique de l'Est et du Proche-Orient à la Mongolie.", [A["Equidae"]]))
n("carnivores", "Carnivores", "Carnivora", "laurasiatheres", parente=("Ordre issu d'une diversification de la fin du Paléocène.", [A["Carnivora"]]),
  part=("Tous ne mangent pas que de la viande.", [A["Carnivora"]]), diver=("Environ 270 espèces.", [A["Carnivora"]]), appar=("paleogene", "Diversification à la fin du Paléocène.", [A["Carnivora"]]))
n("chiropteres", "Chauves-souris", "Chiroptera", "laurasiatheres", diver=("Environ 925 espèces, deuxième ordre de mammifères après les rongeurs.", [A["Chiroptera"]]),
  repart=("Partout sauf les régions polaires et quelques îles isolées.", [A["Chiroptera"]]), appar=("paleogene", "Le plus ancien fossile de chauve-souris date du début de l'Éocène.", [A["Chiroptera"]]))
n("hominides", "Hominidés (grands singes et humains)", "Hominidae", "primates", diver=("Humains, chimpanzés, gorilles et orangs-outans.", [A["Hominidae"]]),
  appar=("neogene", "Les fossiles d'hominidés remontent au Miocène, en Afrique et en Asie.", [A["Hominidae"]]))
n("orangs", "Orangs-outans", "Pongo", "hominides", parente=("Un peu moins proches de nous que les chimpanzés et les gorilles.", [A["Hominidae"]]))
n("grands_afr", "Gorilles, chimpanzés et humains", "Homininae", "hominides", parente=("Ces trois lignées forment une même branche.", [A["Hominidae"]]))
n("gorilles", "Gorilles", "Gorilla", "grands_afr")
n("pan_homo", "Chimpanzés et humains", "", "grands_afr", parente=("Les deux lignées ont divergé à partir d'un ancêtre commun.", [CHIMP]))
n("chimpanze", "Chimpanzé", "Pan troglodytes", "pan_homo", repart=("Forêts tropicales d'Afrique, de la Gambie à l'Ouganda.", [A["Pan_troglodytes"]]),
  parente=("Son espèce sœur est le bonobo (Pan paniscus).", [A["Pan_troglodytes"]]))
n("humain", "Humain", "Homo sapiens", "pan_homo", repart=("Tous les continents, avec des installations permanentes partout sauf en Antarctique.", [A["Homo_sapiens"]]),
  parente=("Nous ne descendons pas du chimpanzé : nous partageons avec lui un ancêtre commun.", [CHIMP]))
n("plantes", "Plantes au sens large", "Archaeplastida", "eucaryotes", parente=("Plantes vertes, algues rouges et glaucophytes.", [PLANT]))
n("algues_rouges", "Algues rouges", "Rhodophyta", "plantes")
n("plantes_vertes", "Plantes vertes", "Viridiplantae", "plantes", car=[("Couleur verte due à la chlorophylle, qui capte la lumière.", [U_PLA])], diver=("Environ 450 000 à 500 000 espèces.", [PLANT]))
n("plantes_terrestres", "Plantes terrestres", "Embryophyta", "plantes_vertes", ex=("Mousses, fougères, conifères, plantes à fleurs.", [U_PLA]),
  appar=("ordovicien", "Les premières plantes apparaissent à l'Ordovicien.", [U_PLA]))
n("vasculaires", "Plantes à vaisseaux", "Tracheophyta", "plantes_terrestres", car=[("Des vaisseaux qui transportent la sève.", [LAND])],
  appar=("silurien", "Les plus anciens fossiles de plantes vasculaires datent du Silurien.", [U_SIL]))
n("fleurs", "Plantes à fleurs", "Angiospermae", "vasculaires", car=[("La fleur, ensemble de feuilles spécialisées pour la reproduction.", [U_ANTH])],
  ex=("Chênes, lierre, graminées, magnolias.", [U_ANTH]),
  appar=("cretace", "Premiers fossiles au Crétacé inférieur, vers 125 à 132 millions d'années ; les horloges moléculaires suggèrent une origine plus ancienne (140 à 180 millions d'années).", [U_CRE, SOLTIS]))
n("autres_euc", "Autres eucaryotes", "regroupement de commodité", "eucaryotes", repere=True, parente=("Ce bloc n'est pas une branche : il signale les nombreuses lignées, surtout unicellulaires, qui ne sont pas détaillées ici.", [BURKI]))

# ---- Périodes (bornes en millions d'années : charte ICS) ----
def per(id, nom, debut, fin, t, s):
    return {"id": id, "nom": nom, "debut": debut, "fin": fin, "t": t, "s": [ICS] + s}
P = [
 per("precambrien", "Précambrien", 4567, 538.8, "La Terre se forme, la vie apparaît, les cellules eucaryotes évoluent, l'atmosphère s'enrichit en oxygène et, juste avant la fin, les premiers organismes pluricellulaires complexes, dont des animaux.", [U_PROT]),
 per("cambrien", "Cambrien", 538.8, 486.85, "« Explosion cambrienne » : la plupart des grands groupes d'animaux apparaissent dans les fossiles.", [U_CAM]),
 per("ordovicien", "Ordovicien", 486.85, 443.1, "Invertébrés marins très divers ; premiers poissons sans mâchoires connus en abondance ; probables débuts des plantes sur la terre ferme.", [U_ORD]),
 per("silurien", "Silurien", 443.1, 419.62, "Premiers récifs de coraux, poissons à mâchoires, premières preuves solides de vie sur terre et premières plantes à vaisseaux.", [U_SIL]),
 per("devonien", "Dévonien", 419.62, 358.86, "Premières forêts, premiers tétrapodes et premiers arthropodes terrestres ; nombreux poissons.", [U_DEV]),
 per("carbonifere", "Carbonifère", 358.86, 298.9, "Grandes forêts marécageuses (à l'origine du charbon) et apparition de l'œuf amniotique.", [U_CAR]),
 per("permien", "Permien", 298.9, 251.902, "Continents réunis en Pangée ; les conifères apparaissent ; la période se termine par la plus grande extinction connue.", [U_PER]),
 per("trias", "Trias", 251.902, 201.4, "La vie recolonise après l'extinction ; dinosaures et conifères modernes prennent de l'importance.", [U_TRI]),
 per("jurassique", "Jurassique", 201.4, 143.1, "Les dinosaures dominent la terre ferme ; premiers oiseaux.", [U_JUR]),
 per("cretace", "Crétacé", 143.1, 66, "Premières plantes à fleurs ; groupes modernes de mammifères et d'oiseaux ; fin des dinosaures non aviens.", [U_CRE]),
 per("paleogene", "Paléogène", 66, 23.04, "Après la disparition des dinosaures non aviens, des groupes jusque-là secondaires passent au premier plan ; les mammifères se diversifient (carnivores, chauves-souris, premiers cétacés).", [U_CRE, A["Carnivora"], A["Chiroptera"], W_UE]),
 per("neogene", "Néogène", 23.04, 2.58, "Fossiles d'hominidés au Miocène ; premiers hominines vers 6 à 7 millions d'années ; le genre Equus apparaît au Pliocène.", [A["Hominidae"], A["Equidae"], so("Sahelanthropus tchadensis", "human-fossils/species/sahelanthropus-tchadensis")]),
 per("quaternaire", "Quaternaire", 2.58, 0, "Homo erectus puis Homo sapiens ; notre espèce se répand sur la planète.", [so("Homo erectus", "human-fossils/species/homo-erectus"), A["Homo_sapiens"]]),
]

# ---- Grandes extinctions ----
BARN = doi("Barnosky et al., Has the Earth's sixth mass extinction already arrived?, Nature, 2011", "10.1038/nature09678")
LIU = doi("Liu et al., Rapid marine oxygen fluctuations during the Late Ordovician Mass Extinction, National Science Review, 2026", "10.1093/nsr/nwag616")
LU = doi("Lu et al., Wildfires followed oceanic anoxic events during the Frasnian-Famennian mass extinction, Science Advances, 2026", "10.1126/sciadv.ady4534")
LUH = doi("Lu et al., Synchronous end-Permian mass extinction zenith, PNAS, 2026", "10.1073/pnas.2538105123")
LIND = doi("Lindström et al., Volcanic mercury and mutagenesis in land plants during the end-Triassic mass extinction, Science Advances, 2019", "10.1126/sciadv.aaw4018")
CRIBB = doi("Cribb et al., Ecospace dynamics after the end-Triassic mass extinction, Proc. Royal Society B, 2023", "10.1098/rspb.2023.2232")
SCHULTE = doi("Schulte et al., The Chicxulub asteroid impact and mass extinction, Science, 2010", "10.1126/science.1177265")
def bloc(t, *s): return {"t": t, "s": list(s)}
X = [
 {"id": "ord", "nom": "Fin de l'Ordovicien", "ma": 443.1, "periode": "ordovicien",
  "contexte": bloc("Le continent du Gondwana se place sur le pôle Sud : de grands glaciers se forment et le niveau des mers baisse.", U_ORD),
  "etabli": bloc("Deux vagues successives de disparitions.", LIU),
  "causes": bloc("Refroidissement et chute du niveau marin ; des mers peu profondes privées d'oxygène sont aussi mises en cause (hypothèses).", U_ORD, LIU),
  "touches": bloc("Environ 60 % des genres et 25 % des familles d'invertébrés marins.", U_ORD),
  "suites": bloc("Au Silurien, le climat se stabilise et la vie marine se diversifie de nouveau (crinoïdes, brachiopodes, poissons).", U_SIL)},
 {"id": "dev", "nom": "Dévonien supérieur", "ma": 372.15, "periode": "devonien",
  "contexte": bloc("Crise située notamment à la limite entre les étages Frasnien et Famennien, avec des épisodes de manque d'oxygène dans les océans.", LU),
  "etabli": bloc("Une extinction de masse a lieu vers la fin du Dévonien.", U_DEV),
  "causes": bloc("Débattues : manque d'oxygène des océans, chutes de météorites ou variations du CO2 ont été proposés. Une autre étude attribue le déclin surtout à un ralentissement de l'apparition de nouvelles espèces.", LU, U_DEV, doi("Stigall, Invasive species and biodiversity crises, PLoS ONE, 2010", "10.1371/journal.pone.0015584"))},
 {"id": "perm", "nom": "Permien-Trias", "ma": 251.902, "periode": "permien",
  "contexte": bloc("Continents réunis en une seule masse, la Pangée ; éruptions géantes des trapps de Sibérie.", U_PER, LUH),
  "etabli": bloc("La plus grande extinction connue de l'histoire de la vie ; le pic des éruptions de Sibérie coïncide avec elle.", U_PER, LUH),
  "causes": bloc("Le rôle des éruptions de Sibérie est fortement soutenu ; l'enchaînement exact (incendies, sols lessivés, océans sans oxygène) reste étudié.", LUH, doi("Saito et al., Environmental deterioration preceding the end-Permian mass extinction, Nature Communications, 2023", "10.1038/s41467-023-37717-0")),
  "touches": bloc("La plupart des invertébrés marins ; plus modérément, des reptiles et des synapsides sur terre.", U_PER),
  "suites": bloc("Recolonisation au Trias ; de nouveaux groupes, dont les dinosaures, prennent de l'importance.", U_TRI)},
 {"id": "tri", "nom": "Trias-Jurassique", "ma": 201.4, "periode": "trias",
  "contexte": bloc("Volcanisme intense de la province magmatique de l'Atlantique central, liée à l'ouverture de l'océan.", LIND),
  "etabli": bloc("Extinction importante, en mer comme sur terre, au moment de ce volcanisme.", CRIBB, LIND),
  "causes": bloc("Gaz volcaniques (réchauffement, pluies acides) et rejets toxiques comme le mercure : mécanismes proposés.", LIND, CRIBB),
  "touches": bloc("Les groupes terrestres ont été plus sévèrement touchés que les marins.", CRIBB)},
 {"id": "kpg", "nom": "Crétacé-Paléogène", "ma": 66, "periode": "cretace",
  "contexte": bloc("Impact d'un astéroïde à Chicxulub (Mexique), pendant les grandes éruptions du Deccan en Inde.", SCHULTE),
  "etabli": bloc("Une couche de débris de l'impact est présente dans le monde entier et coïncide avec le début des extinctions.", SCHULTE),
  "causes": bloc("La synthèse de Schulte et al. conclut que l'impact a déclenché l'extinction (obscurité, refroidissement) ; la part du volcanisme reste discutée.", SCHULTE),
  "touches": bloc("Dinosaures non aviens, ptérosaures, ammonites, grands reptiles marins ; les oiseaux, mammifères, crocodiliens ou lézards ont traversé la crise.", U_CRE),
  "suites": bloc("Des groupes jusque-là secondaires prennent la première place.", U_CRE)},
]
X_NOTE = {"t": "Une extinction de masse désigne la perte de plus des trois quarts des espèces en un temps géologiquement court ; cela ne s'est produit que cinq fois en 540 millions d'années.", "s": [BARN]}

# ---- Lignées : repères fossiles, jamais une file d'ancêtres ----
def et(quand, titre, t, *s): return {"quand": quand, "titre": titre, "t": t, "s": list(s)}
L = [
 {"id": "baleines", "nom": "Baleines (cétacés)", "noeud": "cetaces", "note": bloc("Aucun de ces animaux n'est connu comme l'ancêtre direct d'un autre : chacun occupe sa propre branche.", W_UE), "etapes": [
   et("Plus de 50 millions d'années", "Pakicetus", "Un animal terrestre à l'oreille interne semblable à celle des baleines.", W_UE),
   et("Ensuite", "Ambulocetus", "Pattes courtes, mains et pieds élargis en palettes : une vie plus aquatique.", W_UE),
   et("Vers 15 millions d'années", "Du côté des hippopotames", "Les hippopotames, branche voisine, ont eux aussi des ancêtres terrestres.", W_UE)]},
 {"id": "oiseaux", "nom": "Oiseaux", "noeud": "oiseaux", "note": bloc("Les caractères des oiseaux sont apparus en plusieurs étapes, sans « but ».", B_UE), "etapes": [
   et("Jurassique", "Petits théropodes à plumes", "Par exemple Sinosauropteryx, avec de courtes plumes.", B_UE),
   et("Jurassique supérieur", "Archaeopteryx", "Plumes aux ailes et à la queue, mais aussi des dents et une longue queue osseuse.", B_UE),
   et("Crétacé", "Groupes modernes", "Premiers fossiles de groupes d'oiseaux modernes.", U_CRE)]},
 {"id": "chevaux", "nom": "Chevaux", "noeud": "chevaux", "note": bloc("Les équidés forment un buisson d'espèces, pas une file allant vers le cheval actuel.", HIPP, fm("Dinohippus", "dinohippus/")), "etapes": [
   et("Éocène", "Hyracotherium (« Eohippus »)", "Plus ancien équidé connu : 4 doigts à l'avant, 3 à l'arrière ; il mangeait des feuilles.", fm("Hyracotherium", "hyracotherium/")),
   et("Plus tard", "Dinohippus", "Selon les individus, trois doigts ou un seul.", fm("Dinohippus", "dinohippus/")),
   et("Pliocène", "Equus", "Le genre des chevaux, ânes et zèbres actuels apparaît.", A["Equidae"])]},
 {"id": "hominines", "nom": "Hominines", "noeud": "humain", "note": bloc("Plusieurs espèces humaines ont coexisté ; les liens d'ancêtre à descendant entre fossiles restent des hypothèses.", so("Human Family Tree", "human-family-tree"), so("Australopithecus afarensis", "human-fossils/species/australopithecus-afarensis")), "etapes": [
   et("Environ 7 millions d'années", "Sahelanthropus tchadensis", "Peut-être le plus ancien hominine connu ; sa marche debout est soutenue mais discutée.", SAHEL, so("Sahelanthropus tchadensis", "human-fossils/species/sahelanthropus-tchadensis")),
   et("Plus de 3 millions d'années", "Australopithecus afarensis", "Marche debout, petit cerveau, bras adaptés à grimper.", so("Australopithecus afarensis", "human-fossils/species/australopithecus-afarensis")),
   et("Vers 1,9 million d'années", "Homo erectus", "Probablement la première espèce humaine sortie d'Afrique.", so("Homo erectus", "human-fossils/species/homo-erectus")),
   et("Actuel", "Homo sapiens", "Notre espèce, originaire d'Afrique.", so("Homo sapiens", "human-fossils/species/homo-sapiens"), A["Homo_sapiens"])]},
 {"id": "primates", "nom": "Primates", "noeud": "primates", "note": bloc("Beaucoup de traits des primates sont des adaptations à la vie dans les arbres, conservées chez ceux qui l'ont quittée.", A["Primates"]), "etapes": [
   et("Miocène", "Hominidés", "Fossiles connus en Afrique et en Asie.", A["Hominidae"]),
   et("6 à 7 millions d'années", "Hominines", "Séparation entre la lignée humaine et les autres grands singes.", so("Sahelanthropus tchadensis", "human-fossils/species/sahelanthropus-tchadensis"))]},
 {"id": "fleurs", "nom": "Plantes à fleurs", "noeud": "fleurs", "note": bloc("L'origine des plantes à fleurs reste une grande énigme : les âges moléculaires sont plus anciens que les fossiles.", SOLTIS), "etapes": [
   et("Vers 132 à 125 millions d'années", "Premiers fossiles", "Au Crétacé inférieur.", SOLTIS, U_CRE),
   et("Vers 100 millions d'années", "Grande diversification", "Plusieurs lignées se séparent rapidement.", U_CRE, SOLTIS),
   et("Fin du Crétacé", "Formes modernes", "Beaucoup de formes sont déjà reconnaissables.", U_CRE)]},
]

# ---- Photos (scripts/biologie/photos.py) : toujours des espèces actuelles ----
LEG = {"bacteries":"la bactérie Escherichia coli (au microscope)","archees":"l'archée Halobacterium (au microscope)","champignons":"amanite tue-mouches","animaux":"divers animaux",
"eponges":"une éponge (Aplysina archeri)","ctenaires":"un cténaire","cnidaires":"des anémones de mer (planche ancienne)","arthropodes":"un papillon monarque","nematodes":"le ver Caenorhabditis elegans",
"mollusques":"une pieuvre commune","annelides":"un ver de terre","echinodermes":"une étoile de mer","chordes":"un amphioxus","myxines":"une myxine","lamproies":"une lamproie de rivière",
"chondrichthyens":"un grand requin blanc","actinopterygiens":"une perche","coelacanthes":"un cœlacanthe","dipneustes":"un dipneuste d'Australie","amphibiens":"une grenouille rousse",
"lepidosaures":"un sphénodon (tuatara)","tortues":"une tortue verte","crocodiles":"un crocodile du Nil","oiseaux":"un rouge-gorge","monotremes":"un ornithorynque","marsupiaux":"un kangourou roux",
"autres_plac":"un éléphant de savane","rongeurs":"un écureuil roux","lagomorphes":"un lapin de garenne","cetaces":"une baleine à bosse","hippopotames":"un hippopotame","chevaux":"un cheval",
"carnivores":"un lion","chiropteres":"une pipistrelle","orangs":"un orang-outan de Bornéo","gorilles":"un gorille","chimpanze":"un chimpanzé","algues_rouges":"l'algue rouge Chondrus crispus (planche botanique)","plantes_terrestres":"des mousses","vasculaires":"des fougères (planche botanique)","fleurs":"un magnolia","primates":"un lémur catta","eucaryotes":"une amibe"}
fp = pathlib.Path(__file__).with_name("photos.json")
PH = {k: {**v, "leg": LEG[k]} for k, v in (json.loads(fp.read_text(encoding="utf-8")) if fp.exists() else {}).items() if k in LEG}

# Liste des sources pour la page « Sources » (module généré, chargé avec les autres sources intégrées).
ts = pathlib.Path(__file__).resolve().parents[2] / "src/biologie/arbreSources.ts"
ts.write_text("// Généré par scripts/biologie/arbre.py : ne pas modifier à la main.\nexport const SOURCES_ARBRE = [\n" + "".join(
    f"  {{ titre: {json.dumps(x['titre'], ensure_ascii=False)}, url: {json.dumps(x['url'])}, usage: \"Encyclopédie › Sciences › Biologie : arbre de l'évolution du vivant\" }},\n" for x in S) + "];\n", encoding="utf-8")

data = {"photos": PH, "sources": S, "noeuds": N, "periodes": P, "extinctions": X, "noteExtinctions": X_NOTE, "lignees": L,
        "comparaisons": [["humain", "chimpanze"], ["oiseaux", "crocodiles"], ["cetaces", "hippopotames"], ["chiropteres", "chevaux"], ["champignons", "plantes"]]}
ids = {x["id"] for x in N}
assert len(ids) == len(N) and all(x["parent"] is None or x["parent"] in ids for x in N)
out = pathlib.Path(__file__).resolve().parents[2] / "public/data/biologie/arbre.json"
out.write_text(json.dumps(data, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
print(len(N), "groupes", len(S), "sources", out.stat().st_size, "octets")
