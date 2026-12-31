#!/usr/bin/env python3
"""Écrit public/data/cellule/cellule.json : textes des fiches, reformulés à partir des sources numérotées ci-dessous."""
import json, pathlib

B = "https://openstax.org/books/biology-2e/pages/"
SOURCES = [
    ("OpenStax, Biology 2e, 4.3 Eukaryotic Cells", B + "4-3-eukaryotic-cells"),                      # 0
    ("OpenStax, Biology 2e, ch. 4 (résumé)", B + "4-chapter-summary"),                                # 1
    ("OpenStax, Biology 2e, 4.4 The Endomembrane System and Proteins", B + "4-4-the-endomembrane-system-and-proteins"),  # 2
    ("OpenStax, Biology 2e, ch. 5 Membranes (résumé)", B + "5-chapter-summary"),                      # 3
    ("OpenStax, Biology 2e, ch. 7 Respiration (résumé)", B + "7-chapter-summary"),                    # 4
    ("OpenStax, Biology 2e, ch. 8 Photosynthèse (résumé)", B + "8-chapter-summary"),                  # 5
    ("OpenStax, Biology 2e, ch. 15 Gènes et protéines (résumé)", B + "15-chapter-summary"),           # 6
    ("OpenStax, Biology 2e, ch. 10 Reproduction de la cellule (résumé)", B + "10-chapter-summary"),   # 7
    ("OpenStax, Biology 2e, ch. 9 Communication cellulaire (résumé)", B + "9-chapter-summary"),       # 8
    ("OpenStax, Biology 2e, ch. 14 ADN (résumé)", B + "14-chapter-summary"),                          # 9
    ("OpenStax, Biology 2e, ch. 6 Métabolisme (résumé)", B + "6-chapter-summary"),                    # 10
    ("OpenStax, Biology 2e, 4.1 Studying Cells", B + "4-1-studying-cells"),                           # 11
    ("OpenStax, Microbiology, 3.2 Foundations of Modern Cell Theory", "https://openstax.org/books/microbiology/pages/3-2-foundations-of-modern-cell-theory"),  # 12
    ("OpenStax, Biology 2e, 3.4 Proteins (résumé ch. 3)", B + "3-chapter-summary"),                   # 13
    ("Kang et al., Current Progress in Tonoplast Proteomics (PMC3584717)", "https://pmc.ncbi.nlm.nih.gov/articles/PMC3584717/"),  # 14
    ("A physical perspective on cytoplasmic streaming (PMC4590424)", "https://pmc.ncbi.nlm.nih.gov/articles/PMC4590424/"),  # 15
]
RUBRIQUES = ["Définition", "Structure", "Fonction principale", "Fonctionnement", "Relations avec les autres organites", "Importance pour la cellule"]

def lg(l, t, *s): return {"l": l, "t": t, "s": list(s)}
def fiche(titre, *couples):
    lignes = [lg(RUBRIQUES[i], t, *s) for i, (t, s) in enumerate(couples)]
    return {"titre": titre, "sections": [{"titre": "Comprendre", "lignes": lignes}]}

F = {
 "membrane": fiche("Membrane plasmique",
  ("La fine enveloppe qui sépare l'intérieur de la cellule de son milieu.", [0]),
  ("Une double couche de phospholipides, avec des protéines enchâssées (certaines la traversent), du cholestérol et des sucres fixés sur la face extérieure. On la décrit comme une « mosaïque fluide ».", [3]),
  ("Contrôler ce qui entre et ce qui sort.", [0]),
  ("Certaines molécules diffusent du plus concentré vers le moins concentré ; d'autres passent par des canaux ou des transporteurs. Des pompes déplacent des substances contre cette pente en dépensant de l'ATP. La membrane peut aussi englober des particules (endocytose) ou rejeter le contenu d'une vésicule à l'extérieur (exocytose).", [3]),
  ("Elle fait partie du système de membranes internes : les vésicules venues de l'appareil de Golgi fusionnent avec elle.", [1, 2]),
  ("Elle délimite la cellule ; les sucres de sa surface servent à la reconnaissance entre cellules. Dans les cellules qui absorbent, elle forme des replis (microvillosités) qui augmentent sa surface.", [0, 3])),
 "cytoplasme": fiche("Cytoplasme",
  ("Toute la région comprise entre la membrane plasmique et l'enveloppe du noyau.", [0]),
  ("Les organites, le cytosquelette et le cytosol qui les baigne. Il contient 70 à 80 % d'eau et a une consistance semi-fluide due surtout aux protéines.", [0]),
  ("Lieu où se trouvent les organites et où se déroulent de nombreuses réactions.", [0]),
  ("Des sucres, des acides aminés, des acides nucléiques, des acides gras et des ions y circulent ; la synthèse des protéines s'y déroule.", [0]),
  ("Il entoure tous les organites ; les vésicules s'y déplacent le long du cytosquelette.", [1]),
  ("Beaucoup de réactions indispensables à la vie de la cellule s'y produisent.", [0])),
 "cytosol": fiche("Cytosol",
  ("La partie gélatineuse du cytoplasme, dans laquelle les structures sont en suspension.", [0]),
  ("De l'eau contenant de nombreuses molécules dissoutes et des ions (sodium, potassium, calcium).", [0]),
  ("Servir de milieu aux réactions et aux échanges entre organites.", [0]),
  ("La première étape de la dégradation du glucose (glycolyse) se déroule dans le cytoplasme, hors des mitochondries.", [4]),
  ("Les organites y sont en suspension et des ribosomes y sont libres.", [0]),
  ("Il apporte les matières premières nécessaires aux organites.", [0])),
 "noyau": fiche("Noyau",
  ("L'organite qui renferme l'ADN ; c'est souvent le plus visible de la cellule.", [0]),
  ("Une enveloppe à double membrane percée de pores, de la chromatine dans un liquide (nucléoplasme) et un ou des nucléoles.", [0]),
  ("Conserver l'information génétique et commander la fabrication des protéines et des ribosomes.", [0]),
  ("Les gènes y sont copiés en ARN messager ; l'ARN messager achevé sort par les pores pour être traduit par les ribosomes.", [6]),
  ("Son enveloppe externe est en continuité avec le réticulum endoplasmique.", [0]),
  ("Avant une division, l'ADN qu'il contient est recopié pour être réparti entre les deux cellules filles.", [7])),
 "enveloppe": fiche("Enveloppe nucléaire",
  ("La limite du noyau.", [0]),
  ("Deux membranes, chacune faite d'une double couche de phospholipides.", [0]),
  ("Séparer le contenu du noyau du cytoplasme.", [0]),
  ("Les échanges se font par les pores qui la traversent.", [0]),
  ("Sa membrane externe se prolonge dans le réticulum endoplasmique ; des ribosomes peuvent s'y fixer.", [0]),
  ("Elle met l'ADN à part, ce qui caractérise les cellules eucaryotes.", [1])),
 "pores": fiche("Pores nucléaires",
  ("Des passages à travers l'enveloppe nucléaire.", [0]),
  ("Des ouvertures réparties sur toute l'enveloppe.", [0]),
  ("Contrôler les entrées et les sorties du noyau.", [0]),
  ("Ils laissent passer des ions, des molécules et des ARN entre le noyau et le cytoplasme.", [0]),
  ("Les sous-unités des ribosomes, assemblées dans le nucléole, sortent par eux.", [0]),
  ("Sans eux, les consignes du noyau n'atteindraient pas les ribosomes.", [0, 6])),
 "nucleole": fiche("Nucléole",
  ("Une région sombre à l'intérieur du noyau.", [0]),
  ("De la chromatine condensée portant les gènes de l'ARN ribosomique, associée à des protéines. Il n'est pas entouré d'une membrane propre.", [0]),
  ("Assembler les sous-unités des ribosomes.", [0]),
  ("L'ARN ribosomique y est associé à des protéines, puis les sous-unités quittent le noyau par les pores.", [0]),
  ("Il prépare les ribosomes qui travailleront dans le cytoplasme et sur le réticulum.", [0]),
  ("La fabrication de toutes les protéines dépend des ribosomes qu'il prépare.", [0])),
 "chromatine": fiche("Chromatine et ADN",
  ("L'ADN associé à des protéines.", [0]),
  ("Déroulée et enchevêtrée en temps normal ; elle se compacte en chromosomes bien visibles quand la cellule se prépare à se diviser. L'ADN est une double hélice de deux brins complémentaires (A avec T, G avec C).", [0, 9]),
  ("Porter l'information génétique.", [0]),
  ("Les gènes sont copiés en ARN messager (transcription).", [6]),
  ("Elle se trouve dans le noyau ; les mitochondries et les chloroplastes ont en plus leur propre ADN.", [0]),
  ("Une cellule humaine ordinaire compte 46 chromosomes.", [7])),
 "ribosomes": fiche("Ribosomes",
  ("De très petites structures qui fabriquent les protéines.", [0]),
  ("Deux sous-unités, une grande et une petite, faites d'ARN et de protéines. Ils n'ont pas de membrane.", [0]),
  ("Synthétiser les protéines.", [0]),
  ("Ils lisent l'ARN messager par groupes de trois lettres et enchaînent les acides aminés apportés par les ARN de transfert, jusqu'au signal de fin.", [6]),
  ("Libres dans le cytoplasme, ils sont isolés ou en chapelets ; fixés au réticulum rugueux, ils y font entrer les protéines qu'ils fabriquent.", [0, 2]),
  ("Ils existent dans presque toutes les cellules et sont très nombreux dans celles qui produisent beaucoup de protéines.", [0])),
 "rer": fiche("Réticulum endoplasmique rugueux",
  ("Un réseau de membranes couvert de ribosomes.", [2]),
  ("Des membranes en continuité avec l'enveloppe nucléaire, délimitant un espace intérieur (la lumière) ; les ribosomes lui donnent son aspect granuleux.", [2]),
  ("Modifier les protéines et fabriquer des phospholipides.", [1, 2]),
  ("Les protéines entrent dans sa lumière, s'y replient et peuvent recevoir des sucres ; elles repartent dans des vésicules.", [2]),
  ("Ses vésicules rejoignent l'appareil de Golgi.", [2]),
  ("Il est très développé dans les cellules qui sécrètent beaucoup de protéines, comme celles du foie.", [2])),
 "rel": fiche("Réticulum endoplasmique lisse",
  ("La partie du réticulum qui porte peu ou pas de ribosomes.", [2]),
  ("Des membranes en continuité avec le réticulum rugueux.", [2]),
  ("Fabriquer des lipides, des glucides et des hormones stéroïdes.", [1, 2]),
  ("Il neutralise aussi des médicaments et des poisons et met en réserve des ions calcium.", [2]),
  ("À la différence du rugueux, il ne sert pas à la synthèse des protéines ; les deux se prolongent l'un dans l'autre.", [2]),
  ("Dans les muscles, une forme spécialisée stocke le calcium nécessaire à la contraction.", [2])),
 "golgi": fiche("Appareil de Golgi",
  ("Un empilement de sacs membraneux aplatis.", [2]),
  ("Une face tournée vers le réticulum (face cis) et une face opposée (face trans).", [2]),
  ("Modifier, trier, étiqueter et expédier les protéines et les lipides.", [1, 2]),
  ("Les vésicules du réticulum fusionnent avec la face cis ; le contenu reçoit notamment de courtes chaînes de sucres, puis repart en vésicules par la face trans.", [2]),
  ("Il reçoit du réticulum et envoie vers d'autres organites ou vers la membrane plasmique ; avec le réticulum, il participe à la formation des lysosomes.", [1, 2]),
  ("Il est abondant dans les cellules qui sécrètent beaucoup. Chez les plantes, il fabrique aussi des sucres complexes destinés à la paroi.", [2])),
 "mitochondrie": fiche("Mitochondries",
  ("Les organites qui produisent l'essentiel de l'ATP, la molécule qui transporte l'énergie.", [1, 0]),
  ("Ovales, avec une membrane externe et une membrane interne repliée en crêtes ; l'espace intérieur est la matrice. Elles ont leur propre ADN et leurs ribosomes.", [0]),
  ("Réaliser la respiration cellulaire.", [0]),
  ("La glycolyse commence dans le cytoplasme ; la suite a lieu dans la mitochondrie. Les complexes de la membrane interne utilisent l'oxygène et créent une accumulation d'ions hydrogène qui sert à fabriquer l'ATP. Du dioxyde de carbone est rejeté.", [4, 0]),
  ("Elles utilisent les produits de la dégradation du sucre et fournissent l'ATP dépensé ailleurs, par exemple par les pompes de la membrane.", [4, 3]),
  ("Les cellules très actives, comme les cellules musculaires, en contiennent beaucoup.", [0])),
 "lysosome": fiche("Lysosomes",
  ("Des vésicules de digestion, présentes dans les cellules animales.", [0, 2]),
  ("Une membrane renfermant des enzymes capables de découper les grosses molécules.", [2]),
  ("Digérer et recycler.", [1]),
  ("Ils fusionnent avec une vésicule contenant par exemple un microbe, que leurs enzymes détruisent ; ils recyclent aussi les organites usés.", [1, 2]),
  ("Ils naissent par bourgeonnement de membranes du réticulum et du Golgi.", [1]),
  ("Ils débarrassent la cellule des déchets et des intrus. Chez les plantes, la digestion se fait dans la vacuole.", [1, 0])),
 "peroxysome": fiche("Peroxysomes",
  ("De petits organites ronds.", [0]),
  ("Une seule membrane entourant des enzymes.", [0]),
  ("Dégrader des acides gras et des acides aminés et neutraliser des toxiques.", [0]),
  ("Leurs réactions peuvent produire de l'eau oxygénée, que des enzymes transforment en eau et en oxygène.", [0]),
  ("Leurs tâches complètent celles des autres organites de dégradation.", [0]),
  ("Ceux du foie neutralisent l'alcool.", [0])),
 "vesicules": fiche("Vésicules",
  ("De petits sacs entourés d'une membrane.", [0]),
  ("Une membrane et son contenu ; elles sont en général plus petites que les vacuoles.", [0]),
  ("Stocker et transporter.", [0]),
  ("Elles se détachent d'une membrane, se déplacent, puis fusionnent avec une autre.", [0, 2]),
  ("Elles relient réticulum, Golgi, lysosomes et membrane plasmique.", [2]),
  ("Elles acheminent protéines et lipides à la bonne destination.", [2])),
 "centrosome": fiche("Centrosome",
  ("Un centre d'organisation des microtubules, près du noyau des cellules animales.", [0]),
  ("Une paire de centrioles placés à angle droit, chacun formé de neuf triplets de microtubules.", [0]),
  ("Organiser les microtubules.", [0]),
  ("Il se duplique avant la division ; les centrioles pourraient aider à séparer les chromosomes, mais leur rôle exact reste discuté.", [0]),
  ("Il fait partie de l'organisation du cytosquelette.", [0]),
  ("La plupart des cellules végétales n'en ont pas et se divisent pourtant.", [0])),
 "cytosquelette": fiche("Cytosquelette",
  ("Un réseau de fibres de protéines dans le cytoplasme.", [1]),
  ("Trois familles, de la plus fine à la plus épaisse : microfilaments (actine), filaments intermédiaires, microtubules.", [1]),
  ("Donner sa forme à la cellule et permettre les mouvements.", [1]),
  ("Les microtubules servent de rails aux protéines motrices qui tirent les vésicules et séparent les chromosomes à la division ; les filaments intermédiaires résistent à la traction.", [1]),
  ("Il maintient le noyau et des organites en place et guide les vésicules.", [1]),
  ("Il forme aussi les cils et les flagelles de certaines cellules.", [1])),
 "paroi": fiche("Paroi cellulaire",
  ("Une couche rigide située à l'extérieur de la membrane plasmique des cellules végétales.", [0]),
  ("Surtout de la cellulose, un long enchaînement de glucose. Les champignons et les bactéries ont aussi des parois, de composition différente.", [0]),
  ("Protéger, soutenir et donner sa forme à la cellule.", [0]),
  ("La vacuole gorgée d'eau pousse contre elle ; quand l'eau manque, le soutien diminue et la plante se fane.", [0]),
  ("Le Golgi fournit une partie de ses sucres ; des plasmodesmes la traversent.", [2, 1]),
  ("Elle est absente des cellules animales.", [0])),
 "chloroplaste": fiche("Chloroplastes",
  ("Les organites de la photosynthèse, chez les plantes et les algues.", [0, 5]),
  ("Deux membranes d'enveloppe ; à l'intérieur, des sacs (thylakoïdes), empilés en grana, baignant dans le stroma. Ils ont leur propre ADN et leurs ribosomes.", [0]),
  ("Fabriquer des sucres à partir de dioxyde de carbone, d'eau et de lumière, en libérant de l'oxygène.", [0, 5]),
  ("Sur les thylakoïdes, la chlorophylle (un pigment vert) capte la lumière et sert à produire de l'ATP et du NADPH ; dans le stroma, le cycle de Calvin les utilise pour fixer le CO₂.", [5]),
  ("Les sucres produits sont ensuite utilisés par la respiration dans les mitochondries : les plantes ont les deux.", [5]),
  ("Ils permettent à la plante de produire sa propre matière organique.", [0])),
 "vacuole": fiche("Vacuole centrale",
  ("Un grand sac rempli de liquide dans la cellule végétale.", [0]),
  ("Une membrane (le tonoplaste) entourant un liquide ; elle peut occuper l'essentiel du volume de la cellule.", [0, 14]),
  ("Stocker et réguler l'eau.", [0, 14]),
  ("En se remplissant d'eau, elle pousse contre la paroi (turgescence) et permet à la cellule de grandir sans fabriquer beaucoup de cytoplasme.", [0]),
  ("Ses enzymes dégradent des molécules, un rôle proche de celui des lysosomes.", [0]),
  ("Elle soutient la plante : en perdant son eau, celle-ci se fane.", [0])),
 "tonoplaste": fiche("Tonoplaste",
  ("La membrane de la vacuole.", [14, 15]),
  ("Une membrane portant de nombreuses protéines de transport.", [14]),
  ("Séparer le contenu de la vacuole du cytoplasme.", [15]),
  ("Ses transporteurs règlent les passages de substances entre vacuole et cytoplasme.", [14]),
  ("Il est au contact du cytosol, avec lequel il échange.", [15]),
  ("Il contribue à la turgescence et au stockage.", [14])),
 "plasmodesmes": fiche("Plasmodesmes",
  ("Des canaux reliant des cellules végétales voisines.", [1]),
  ("Des passages à travers les parois.", [1]),
  ("Relier et faire communiquer les cellules.", [1]),
  ("Ils établissent une continuité directe d'une cellule à sa voisine.", [1]),
  ("Chez les animaux, les jonctions communicantes jouent un rôle comparable, avec une structure différente.", [1]),
  ("Ils permettent aux cellules d'un tissu de fonctionner ensemble.", [1])),
}

def q(l, t, *s): return lg(l, t, *s)
F["reperes"] = {"titre": "L'essentiel sur la cellule", "sections": [
 {"titre": "La cellule", "lignes": [
  q("Qu'est-ce qu'une cellule ?", "La plus petite unité du vivant. Un être vivant est fait d'une cellule (les bactéries) ou de beaucoup (un humain).", 11),
  q("D'où vient la théorie cellulaire ?", "Robert Hooke emploie le mot « cellule » en 1665 en observant du liège ; van Leeuwenhoek observe des microbes dans les années 1670. Au XIXe siècle, Schleiden, Schwann, Remak et Virchow contribuent à établir la théorie : les êtres vivants sont faits de cellules et toute cellule vient d'une autre cellule.", 11, 12, 1),
  q("Quelle est la taille des cellules ?", "Les cellules bactériennes mesurent environ 0,1 à 5 micromètres ; les cellules eucaryotes, environ 10 à 100 micromètres. Un globule rouge humain mesure près de 8 micromètres. Un micromètre est un millième de millimètre.", 1, 11)]},
 {"titre": "Vie de la cellule", "lignes": [
  q("Comment les cellules communiquent-elles ?", "Elles émettent des molécules signal que des récepteurs reconnaissent : tout près (paracrine), à distance par le sang (hormones), sur elles-mêmes (autocrine), ou directement par des jonctions entre voisines.", 8),
  q("Comment obtiennent-elles de l'énergie ?", "En dégradant du glucose pour fabriquer de l'ATP : glycolyse dans le cytoplasme puis, avec de l'oxygène, respiration dans les mitochondries. Sans oxygène, la fermentation permet à la glycolyse de continuer. Les plantes captent aussi la lumière par la photosynthèse.", 4, 5),
  q("Comment se reproduisent-elles ?", "Une cellule eucaryote traverse une longue phase de préparation (interphase) où elle copie son ADN, puis la mitose répartit les chromosomes, et le cytoplasme se partage : par un anneau qui se resserre (animaux) ou par une nouvelle cloison (plantes). Les bactéries se divisent sans mitose.", 7)]},
 {"titre": "Molécules", "lignes": [
  q("Qu'est-ce que l'ADN ?", "La molécule qui porte l'information génétique : une double hélice de deux brins complémentaires, où A s'apparie avec T et G avec C.", 9, 0),
  q("Qu'est-ce qu'une protéine ?", "Une ou des chaînes d'acides aminés (20 sont courants) repliées. Elles peuvent être enzymes, transporteurs, hormones ou éléments de structure.", 13),
  q("Qu'est-ce que le métabolisme ?", "L'ensemble des réactions chimiques d'une cellule : celles qui dégradent des molécules et libèrent de l'énergie (catabolisme) et celles qui en construisent en en dépensant (anabolisme).", 10)]},
 {"titre": "Comparer", "lignes": [
  q("Eucaryotes et procaryotes", "La cellule eucaryote a un noyau et des organites entourés de membranes ; la cellule procaryote n'en a pas. Voir la fiche « Cellule bactérienne ».", 0, 1),
  q("Cellule animale et cellule végétale", "La végétale a en plus une paroi, des chloroplastes et une grande vacuole ; l'animale a des centrioles et des lysosomes.", 0)]},
]}
F["procaryote"] = {"titre": "Cellule bactérienne (procaryote)", "sections": [{"titre": "Organisation générale", "lignes": [
  q("Qui sont les procaryotes ?", "Des êtres unicellulaires : les bactéries et les archées.", 1),
  q("Ce qu'elle possède", "Une membrane plasmique, un cytoplasme, des ribosomes et de l'ADN non entouré d'une membrane.", 1),
  q("Enveloppes", "La plupart ont une paroi (de peptidoglycane chez les bactéries) et beaucoup une capsule.", 1),
  q("Différences avec la cellule eucaryote", "Pas de noyau ni d'organites à membrane ; une taille bien plus petite (0,1 à 5 micromètres) ; chez les bactéries, un chromosome circulaire unique.", 0, 1)]}]}
F["comparaison"] = {"titre": "Animale et végétale : les différences", "sections": [{"titre": "En bref", "lignes": [
  q("Points communs", "Membrane plasmique, cytoplasme, noyau, réticulum, appareil de Golgi, mitochondries, ribosomes, peroxysomes, cytosquelette.", 0),
  q("Forme", "La paroi rigide donne à la cellule végétale sa forme et son soutien ; la cellule animale n'en a pas.", 0),
  q("Organisation", "La cellule végétale a une grande vacuole centrale qui peut occuper l'essentiel du volume, et des chloroplastes ; la plupart des cellules animales ont un centrosome à centrioles et des lysosomes.", 0, 1),
  q("Fonctionnement", "La plante fabrique ses sucres par photosynthèse ; l'animal doit les trouver dans sa nourriture. La digestion cellulaire se fait dans les lysosomes (animal) ou dans la vacuole (plante).", 0),
  q("Division et liaisons", "Partage du cytoplasme par un anneau (animal) ou par une cloison (plante) ; communication par des jonctions (animal) ou des plasmodesmes (plante).", 7, 1)]}]}

# Animations simplifiées : une légende par temps, dans l'ordre du dessin (src/cellule/animations.ts).
ANIMATIONS = [
 {"cle": "membrane", "titre": "Échanges à travers la membrane", "temps": ["Certaines molécules diffusent seules, du plus concentré vers le moins concentré.", "D'autres passent par un canal ou un transporteur.", "Une pompe déplace des ions contre la pente, en dépensant de l'ATP."], "s": [3]},
 {"cle": "transport", "titre": "Entrer et sortir en vésicule", "temps": ["La membrane s'enfonce autour d'une particule.", "Une vésicule se détache à l'intérieur (endocytose).", "À l'inverse, une vésicule fusionne avec la membrane et vide son contenu dehors (exocytose)."], "s": [3, 2]},
 {"cle": "proteine", "titre": "Fabriquer une protéine", "temps": ["Dans le noyau, un gène est copié en ARN messager.", "L'ARN messager sort par un pore nucléaire.", "Un ribosome le lit par groupes de trois lettres et enchaîne les acides aminés.", "La chaîne se replie : la protéine est formée."], "s": [6, 0]},
 {"cle": "atp", "titre": "Produire de l'ATP", "temps": ["Dans le cytoplasme, la glycolyse coupe le glucose en deux.", "Dans la mitochondrie, la dégradation continue et rejette du CO₂.", "La membrane interne utilise l'oxygène et accumule des ions hydrogène.", "Le retour de ces ions sert à fabriquer l'ATP."], "s": [4, 0]},
 {"cle": "vesicules", "titre": "Du réticulum à l'appareil de Golgi", "temps": ["Une protéine est modifiée dans le réticulum rugueux.", "Une vésicule bourgeonne et rejoint la face cis du Golgi.", "La protéine est modifiée et étiquetée en traversant les sacs.", "Une vésicule part de la face trans vers sa destination."], "s": [2]},
 {"cle": "photosynthese", "titre": "La photosynthèse", "vegetale": True, "temps": ["La lumière est captée par la chlorophylle des thylakoïdes.", "L'eau est utilisée et de l'oxygène est libéré ; de l'ATP et du NADPH sont produits.", "Dans le stroma, le cycle de Calvin fixe le CO₂.", "Il en sort des molécules qui servent à fabriquer des sucres."], "s": [5]},
]

sortie = pathlib.Path(__file__).resolve().parents[2] / "public/data/cellule/cellule.json"
sortie.write_text(json.dumps({"sources": [{"titre": t, "url": u} for t, u in SOURCES], "fiches": F, "animations": ANIMATIONS}, ensure_ascii=False, indent=1), encoding="utf-8")
print(len(F), "fiches")
