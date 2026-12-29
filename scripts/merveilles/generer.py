#!/usr/bin/env python3
"""Merveilles du monde : écrit public/data/raw/MERVEILLES.json (carte, dossier) et public/data/fiches/merveille.json (fiches).

Modifier les textes ICI puis relancer : python3 scripts/merveilles/generer.py
Règle : rien qui ne soit dans une des sources citées par la fiche (docs/sources/merveilles.md). Une rubrique absente
s'affiche « pas encore documenté ».
"""
import json, pathlib
from photos import PHOTOS

RACINE = pathlib.Path(__file__).resolve().parents[2]
LE = "2026-12-29"
unesco_noms = {b["i"]: b for b in json.loads((RACINE / "public/data/raw/UNESCO_PM.json").read_text())["biens"]}
unesco_fiches = {}
for p in (RACINE / "public/data/fiches/patrimoine").glob("*.json"):
    unesco_fiches.update(json.loads(p.read_text()))

def src(titre, url):
    return {"titre": titre, "url": url, "consulte": LE}

N7 = [src("Swissinfo : les 21 candidats aux sept nouvelles merveilles", "https://swissinfo.ch/eng/culture/search-narrows-for-seven-new-world-wonders/4935534"),
      src("NBC News : les sept nouvelles merveilles choisies (Lisbonne, juillet 2007)", "https://www.nbcnews.com/news/amp/wbna19652635")]
NAT = [src("New7Wonders : les sept merveilles de la nature (premier décompte, 11 novembre 2011)", "https://about.new7wonders.com/2011/11/11/the-new7wonders-of-nature-are/")]
NG = src("National Geographic Education : Seven Wonders of the Ancient World", "https://education.nationalgeographic.org/resource/seven-wonders-ancient-world/")
WH = src("World History Encyclopedia : The Seven Wonders", "https://www.worldhistory.org/The_Seven_Wonders/")
WHT = src("World History Encyclopedia : chronologie des Sept Merveilles", "https://worldhistory.org/timeline/The_Seven_Wonders")
HIST = src("HISTORY : Seven Wonders of the Ancient World", "https://www.history.com/topics/ancient-history/sevens-wonders-of-the-ancient-world")
WHC_ = src("World History Encyclopedia : Colossus of Rhodes", "https://www.worldhistory.org/Colossus_of_Rhodes/")
WHP = src("World History Encyclopedia : Lighthouse of Alexandria", "https://www.worldhistory.org/Lighthouse_of_Alexandria/")

def whc(i):
    return src(f"UNESCO, Centre du patrimoine mondial : {unesco_noms[i]['n']}", f"https://whc.unesco.org/fr/list/{i}/")

LISTE = []
FICHES = {}
CATS = {"antique": "Merveille du monde antique", "nouvelle": "Nouvelle merveille du monde (vote de 2007)",
        "finaliste": "Finaliste du vote des nouvelles merveilles (non lauréat)", "naturelle": "Merveille naturelle (New7Wonders of Nature, 2011)"}

def merveille(k, cle, cat, nom, lieu, pays, iso, ll, etat, sources, champs, unesco=None, ville=None, approx="", illus=False, note_unesco=""):
    """champs : {rubrique: (texte, [numéros de source])}"""
    sources = list(sources)
    base = []
    if cat in ("nouvelle", "finaliste"):
        base = list(range(len(sources), len(sources) + len(N7))); sources += N7
    if cat == "naturelle":
        base = list(range(len(sources), len(sources) + len(NAT))); sources += NAT
    iu = None
    if unesco:
        iu = len(sources); sources.append(whc(unesco))
    c = {"nom": (nom, base or [0]), "pays": (pays, [iu if iu is not None else 0]), "localisation": (lieu, [iu if iu is not None else 0]),
         "categorie": (CATS[cat], base or [0])}
    for cle_r, val in champs.items():
        texte, s = val if isinstance(val, tuple) else (val, ["u"])
        c[cle_r] = (texte, [iu if x == "u" else x for x in s])
    if unesco:
        f = unesco_fiches[str(unesco)]
        crit = f" Critères {f['crit']}." if f.get("crit") else ""
        peril = " Inscrit aussi sur la Liste du patrimoine mondial en péril (données UNESCO consultées le 28 décembre 2026)." if f.get("peril") else ""
        c["unesco"] = (f"Patrimoine mondial depuis {f['annee']}, au sein du bien « {unesco_noms[unesco]['n']} ».{crit}{peril}{(' ' + note_unesco) if note_unesco else ''}", [iu])
    elif note_unesco:
        c["unesco"] = (note_unesco, [0])
    FICHES[cle] = {"sources": sources, "champs": {a: {"texte": t, "s": s} for a, (t, s) in c.items()}}
    fichier, auteur, licence = PHOTOS[k][:3]
    LISTE.append({"k": cle, "n": nom, "c": cat, "p": iso, "pays": pays, "ll": ll, "etat": etat, "approx": approx, "u": unesco, "ville": ville,
                  "photo": {"f": fichier, "a": auteur, "l": licence, "illustration": illus}})

# ---------------------------------------------------------------- Antiquité
merveille("gizeh", "pyramide-de-kheops", "antique", "Grande pyramide de Gizeh (Khéops)", "Plateau de Gizeh, rive ouest du Nil", "Égypte", ["EGY"], [31.1342, 29.9792], "Conservée", [NG, src("Simple Wikipedia : New7Wonders of the World (statut honorifique de Gizeh)", "https://simple.wikipedia.org/wiki/New7Wonders_of_the_World")], {
 "date": ("Vers 2560 av. J.-C. (chantier d'environ vingt ans).", [0]),
 "presentation": ("Tombeau du pharaon Khéops, c'est la plus ancienne des sept merveilles et la seule encore debout.", [0]),
 "caracteristiques": ("Environ 2,3 millions de blocs de pierre ; environ 147 m à l'origine, 138 m aujourd'hui ; côtés d'environ 230 m.", [0]),
 "histoire": ("Elle appartient à la nécropole de Memphis, capitale de l'Ancien Empire égyptien. Lors du vote des nouvelles merveilles (2007), les pyramides de Gizeh, d'abord candidates, ont été retirées de la compétition après les protestations égyptiennes et ont reçu un statut honorifique.", ["u", 1]),
 "importance": "Les ensembles funéraires de Memphis (tombes, mastabas, temples, pyramides) étaient comptés dès l'Antiquité parmi les merveilles du monde.",
 "conservation": ("Conservée. Elle a perdu environ 9 m de hauteur avec le temps.", [0])},
 unesco=86, ville=["capitale", "Le Caire"])
merveille("babylone", "jardins-suspendus-de-babylone", "antique", "Jardins suspendus de Babylone", "Babylone (Irak actuel), à environ 85 km au sud de Bagdad — emplacement supposé", "Irak", ["IRQ"], [44.4211, 32.5425], "Existence et localisation discutées", [NG, HIST, WH], {
 "date": ("La tradition les attribue au règne de Nabuchodonosor II (605-562 av. J.-C.).", [0]),
 "presentation": ("Jardins que des auteurs anciens situent à Babylone. Aucun vestige ne permet aujourd'hui de les identifier avec certitude.", [0, 2]),
 "histoire": ("Ils ne sont mentionnés nulle part dans l'histoire babylonienne connue ; les récits viennent d'auteurs extérieurs.", [2]),
 "importance": "Leur lien avec Babylone a nourri la culture artistique, populaire et religieuse.",
 "conservation": ("Aucun reste identifié. S'ils ont existé, ils sont perdus.", [0, 2]),
 "incertitudes": ("Leur existence même n'est pas prouvée : les preuves directes manquent, et beaucoup de spécialistes les considèrent comme un récit légendaire. Le point sur la carte marque le site de Babylone, pas des jardins retrouvés.", [0, 1, 2])},
 unesco=278, approx="Site de Babylone : l'existence et l'emplacement des jardins ne sont pas établis.", illus=True,
 note_unesco="C'est la cité de Babylone qui est inscrite, et non des jardins retrouvés.")

merveille("zeus", "statue-de-zeus-a-olympie", "antique", "Statue de Zeus à Olympie", "Temple de Zeus, sanctuaire d'Olympie (Péloponnèse)", "Grèce", ["GRC"], [21.63, 37.6378], "Disparue", [NG, WH, WHT], {
 "date": ("Milieu du Ve siècle av. J.-C. (consacrée vers 430).", [2]),
 "presentation": ("Statue colossale de Zeus assis sur un trône, œuvre du sculpteur athénien Phidias.", [0, 1]),
 "caracteristiques": ("Environ 12 m de haut ; ivoire et or, trône orné d'or, de pierres précieuses et d'ébène.", [0, 1]),
 "histoire": ("Placée dans le temple de Zeus à Olympie, où se tenaient les Jeux olympiques antiques. Elle aurait ensuite été emportée à Constantinople.", ["u", 1]),
 "importance": ("Représentation la plus célèbre du roi des dieux grecs ; le sanctuaire d'Olympie réunissait l'une des plus fortes concentrations de chefs-d'œuvre antiques.", [0, "u"]),
 "conservation": ("Disparue : la statue n'existe plus. Le site d'Olympie et les vestiges du temple se visitent.", [0, "u"]),
 "incertitudes": ("La date et les circonstances de sa destruction sont débattues (incendie à Olympie ou à Constantinople, à la fin de l'Antiquité). L'image montrée est une reconstitution du XIXe siècle.", [1])},
 unesco=517, approx="Emplacement du temple qui abritait la statue.", illus=True,
 note_unesco="C'est le site d'Olympie qui est inscrit ; la statue a disparu.")

merveille("artemis", "temple-d-artemis-a-ephese", "antique", "Temple d'Artémis à Éphèse", "Éphèse, près de Selçuk (ouest de la Turquie)", "Turquie", ["TUR"], [27.3639, 37.9497], "Détruit (quelques vestiges)", [NG, WHT], {
 "date": ("Version la plus célèbre achevée vers 550 av. J.-C.", [0]),
 "presentation": ("Grand temple grec dédié à Artémis, qui attirait des pèlerins de tout le bassin méditerranéen.", [0, "u"]),
 "caracteristiques": ("Environ 115 m sur 55 m, avec 127 colonnes ioniques et un riche décor sculpté.", [0]),
 "histoire": ("Incendié volontairement en 356 av. J.-C. (Hérostrate), reconstruit, puis pillé et détruit par les Goths au IIIe siècle apr. J.-C.", [0, 1]),
 "importance": "L'une des sept merveilles de l'Antiquité, au cœur de la cité antique d'Éphèse.",
 "conservation": ("Il n'en reste que peu de vestiges, dont une colonne remontée.", [0, "u"])},
 unesco=1018)

merveille("mausolee", "mausolee-d-halicarnasse", "antique", "Mausolée d'Halicarnasse", "Halicarnasse, aujourd'hui Bodrum (sud-ouest de la Turquie)", "Turquie", ["TUR"], [27.4241, 37.0379], "Détruit (fondations et fragments)", [NG, HIST], {
 "date": ("Vers 353-350 av. J.-C.", [0]),
 "presentation": ("Tombeau monumental de Mausole, souverain de Carie, voulu par Artémise II. Son nom a donné le mot « mausolée ».", [0, 1]),
 "caracteristiques": ("Environ 41 m de haut, avec un riche décor sculpté ; architectes grecs Pythéos et Satyros.", [0]),
 "histoire": ("Détruit par des séismes au Moyen Âge ; ses pierres ont été réemployées dans la forteresse voisine. Des reliefs sont conservés au British Museum, à Londres.", [0, 1]),
 "importance": ("L'une des sept merveilles de l'Antiquité.", [0]),
 "conservation": ("Détruit : il reste des éléments de fondations et des fragments épars.", [0])})

merveille("colosse", "colosse-de-rhodes", "antique", "Colosse de Rhodes", "Ville de Rhodes, île de Rhodes — emplacement exact inconnu", "Grèce", ["GRC"], [28.2278, 36.4511], "Disparu", [NG, WHC_], {
 "date": ("Construit d'environ 292 à 280 av. J.-C.", [0, 1]),
 "presentation": ("Statue géante en bronze du dieu Soleil Hélios, œuvre de Charès de Lindos.", [0, 1]),
 "caracteristiques": ("Environ 33 m de haut.", [0, 1]),
 "histoire": ("Renversé par un séisme vers 226 av. J.-C., une cinquantaine d'années après son achèvement ; ses débris sont restés à terre pendant des siècles.", [0, 1]),
 "importance": ("L'une des sept merveilles de l'Antiquité ; son souvenir reste attaché à la ville et à son port.", [0, "u"]),
 "conservation": ("Disparu : aucun vestige identifié.", [1]),
 "incertitudes": ("Ni son emplacement exact (souvent placé près du port) ni son apparence ne sont connus. L'image est une gravure imaginée bien plus tard.", [1])},
 unesco=493, ville=None, approx="Rhodes, près du port : l'emplacement exact n'est pas connu.", illus=True,
 note_unesco="C'est la ville médiévale de Rhodes qui est inscrite, pas le Colosse.")

merveille("phare", "phare-d-alexandrie", "antique", "Phare d'Alexandrie", "Île de Pharos, port d'Alexandrie", "Égypte", ["EGY"], [29.886, 31.2148], "Détruit", [NG, WHP], {
 "date": ("Vers 280 av. J.-C., sous Ptolémée Ier puis Ptolémée II.", [0, 1]),
 "presentation": ("Tour monumentale construite pour guider les navires vers le port d'Alexandrie.", [1]),
 "caracteristiques": ("Plus de 100 m de haut, en trois parties : base carrée, étage octogonal, sommet cylindrique.", [0, 1]),
 "histoire": ("Endommagé par plusieurs séismes (notamment au XIVe siècle) ; au XVe siècle, le fort Qaitbay est bâti à son emplacement avec une partie de ses pierres.", [0]),
 "importance": ("Il a donné son nom, « phare », à ce type de tour lumineuse.", [1]),
 "conservation": ("Détruit : plus rien ne se dresse sur le site.", [0]),
 "incertitudes": ("Le rôle d'architecte souvent prêté à Sostrate de Cnide est discuté (il a pu en être le financeur). L'image est une reconstitution du début du XXe siècle.", [1])},
 ville=["metropole", "Alexandrie"], approx="Emplacement du fort Qaitbay.", illus=True)

# ---------------------------------------------------------------- Lauréats 2007
def monde(k, cle, cat, nom, lieu, pays, iso, ll, unesco, champs, ville=None, etat="Conservé", **kw):
    champs.setdefault("histoire", None)
    champs = {a: b for a, b in champs.items() if b}
    if cat == "nouvelle":
        champs.setdefault("importance", ("L'une des sept nouvelles merveilles désignées en 2007 par le vote organisé par la fondation New7Wonders.", [1]))
    if cat == "finaliste":
        champs.setdefault("importance", ("L'un des 21 finalistes du vote de la fondation New7Wonders en 2007, sans figurer parmi les sept lauréats.", [0, 1]))
    merveille(k, cle, cat, nom, lieu, pays, iso, ll, etat, [], champs, unesco=unesco, ville=ville, **kw)
# Dans ces fiches, les sources sont : 0 = liste des candidats, 1 = résultat du vote, "u" = UNESCO.
monde("muraille", "grande-muraille-de-chine", "nouvelle", "Grande Muraille de Chine", "Nord de la Chine (point placé à Badaling, près de Pékin)", "Chine", ["CHN"], [116.0069, 40.3542], 438, {
 "date": "Unification vers 220 av. J.-C. sous Qin Shi Huang ; travaux poursuivis jusque sous les Ming (1368-1644).",
 "presentation": "Immense système de fortifications, présenté par l'UNESCO comme le plus gigantesque ouvrage de génie militaire du monde.",
 "histoire": "L'empereur Qin Shi Huang réunit des tronçons existants en un système défensif contre les invasions venues du nord.",
 "caracteristiques": "Une importance historique et stratégique qui n'a d'égale que sa valeur architecturale."}, approx="Ouvrage long de plusieurs milliers de kilomètres : le point marque Badaling.")
monde("petra", "petra", "nouvelle", "Pétra", "Entre la mer Rouge et la mer Morte (sud de la Jordanie)", "Jordanie", ["JOR"], [35.4433, 30.3306], 326, {
 "presentation": "Cité caravanière nabatéenne, mi-construite et mi-taillée dans le roc, au creux d'un cirque de montagnes.",
 "histoire": "Habitée depuis la préhistoire, elle fut dans l'Antiquité un carrefour entre l'Arabie, l'Égypte et la Syrie-Phénicie.",
 "caracteristiques": "Mélange de traditions orientales anciennes et d'architecture hellénistique."})
monde("christ", "christ-redempteur", "nouvelle", "Christ Rédempteur", "Mont Corcovado, Rio de Janeiro", "Brésil", ["BRA"], [-43.2106, -22.9519], 1100, {
 "presentation": "Statue du Christ dressée au sommet du Corcovado, qui domine la ville et la baie de Guanabara.",
 "importance": ("Image de Rio connue dans le monde entier ; désignée en 2007 parmi les sept nouvelles merveilles.", ["u", 1])}, ville=["metropole", "Rio de Janeiro"], etat="Conservée",
 note_unesco="La statue est comprise dans le paysage culturel inscrit.")
monde("machu", "machu-picchu", "nouvelle", "Machu Picchu", "Versant oriental des Andes, à 2 430 m d'altitude", "Pérou", ["PER"], [-72.5456, -13.1633], 274, {
 "date": "Époque de l'apogée de l'Empire inca.",
 "presentation": "Cité inca de montagne, au milieu de la forêt tropicale.",
 "caracteristiques": "Murailles, terrasses et rampes gigantesques qui prolongent les escarpements rocheux ; flore et faune très variées du bassin supérieur de l'Amazone.",
 "histoire": "Probablement la création urbaine la plus stupéfiante de l'Empire inca à son apogée."}, etat="Conservé (ruines)")
monde("chichen", "chichen-itza", "nouvelle", "Chichén Itzá", "Péninsule du Yucatán", "Mexique", ["MEX"], [-88.5686, 20.6831], 483, {
 "date": "Une histoire de près de mille ans.",
 "presentation": "Ville sacrée, l'un des plus grands centres mayas du Yucatán.",
 "histoire": "Embellie au fil des siècles par différents peuples : Mayas et Toltèques.",
 "caracteristiques": "La pyramide El Castillo (temple de Kukulcán), le temple des Guerriers et l'observatoire circulaire El Caracol."}, etat="Conservé (site archéologique)")
monde("colisee", "colisee", "nouvelle", "Colisée de Rome", "Centre antique de Rome", "Italie", ["ITA"], [12.4922, 41.8903], 91, {
 "presentation": "Amphithéâtre antique, l'un des monuments majeurs de la Rome impériale.",
 "conservation": "Le monument a fait l'objet de restaurations à partir du XIXe siècle."}, ville=["capitale", "Rome"], etat="Conservé (en partie)")
monde("taj", "taj-mahal", "nouvelle", "Taj Mahal", "Agra", "Inde", ["IND"], [78.0419, 27.175], 252, {
 "date": "Édifié entre 1631 et 1648.",
 "presentation": "Immense mausolée de marbre blanc.",
 "histoire": "L'empereur moghol Shah Jahan l'a fait construire pour perpétuer le souvenir de son épouse favorite.",
 "caracteristiques": "Considéré comme le joyau le plus parfait de l'art musulman en Inde."})

# ---------------------------------------------------------------- Autres finalistes
monde("acropole", "acropole-d-athenes", "finaliste", "Acropole d'Athènes", "Colline rocheuse au centre d'Athènes", "Grèce", ["GRC"], [23.7261, 37.9717], 404, {
 "date": "Grands travaux de la seconde moitié du Ve siècle av. J.-C.",
 "presentation": "Ensemble de monuments symbole de l'esprit et de la civilisation classiques.",
 "histoire": "Après la victoire sur les Perses et l'établissement de la démocratie, des artistes réunis autour de Phidias réalisent le programme voulu par Périclès."}, ville=["capitale", "Athènes"])
monde("alhambra", "alhambra", "finaliste", "Alhambra de Grenade", "Colline dominant Grenade (Andalousie)", "Espagne", ["ESP"], [-3.59, 37.1775], 314, {
 "presentation": "Forteresse et résidence des émirs, avec les jardins du Generalife.",
 "histoire": "Les émirs qui régnaient sur cette partie de l'Espagne aux XIIIe et XIVe siècles avaient au Generalife leur demeure champêtre."}, ville=["metropole", "Grenade"])
monde("angkor", "angkor", "finaliste", "Angkor", "Nord-ouest du Cambodge (point placé à Angkor Vat)", "Cambodge", ["KHM"], [103.8667, 13.4125], 668, {
 "date": "Capitales successives de l'Empire khmer entre le IXe et le XVe siècle.",
 "presentation": "L'un des principaux sites archéologiques d'Asie du Sud-Est, sur environ 400 km².",
 "caracteristiques": "Le temple d'Angkor Vat et, à Angkor Thom, le temple du Bayon aux innombrables sculptures."}, etat="Conservé (site archéologique)")
monde("moai", "statues-de-l-ile-de-paques", "finaliste", "Statues de l'île de Pâques (moaï)", "Rapa Nui, océan Pacifique (point placé à Ahu Tongariki)", "Chili", ["CHL"], [-109.2769, -27.1258], 715, {
 "date": "Sanctuaires et statues dressés du Xe au XVIe siècle.",
 "presentation": "Personnages géants de pierre, les moaï, dressés par une société d'origine polynésienne.",
 "histoire": "Installée vers l'an 300, cette société a développé sa sculpture monumentale en dehors de toute influence."}, etat="Conservées")
monde("eiffel", "tour-eiffel", "finaliste", "Tour Eiffel", "Bords de Seine, Paris", "France", ["FRA"], [2.2945, 48.8582], 600, {
 "presentation": "Tour métallique, témoin des expositions universelles des XIXe et XXe siècles."}, ville=["capitale", "Paris"], etat="Conservée")
monde("sophie", "sainte-sophie", "finaliste", "Sainte-Sophie", "Istanbul", "Turquie", ["TUR"], [28.98, 41.0083], 356, {
 "date": "532-537.",
 "presentation": "Chef-d'œuvre de l'architecture byzantine, conçu par Anthémius de Tralles et Isidore de Milet.",
 "importance": ("Modèle de toute une famille d'églises puis de mosquées ; finaliste du vote de 2007.", ["u", 0])}, ville=["metropole", "Istanbul"], etat="Conservée")
monde("kiyomizu", "kiyomizu-dera", "finaliste", "Temple Kiyomizu-dera", "Kyoto", "Japon", ["JPN"], [135.785, 34.995], 688, {
 "presentation": "Temple de Kyoto, l'un des monuments historiques de l'ancienne capitale impériale.",
 "histoire": "Kyoto, fondée en 794, fut la capitale impériale du Japon jusqu'au milieu du XIXe siècle et un foyer de l'architecture japonaise en bois."})
monde("kremlin", "kremlin-et-place-rouge", "finaliste", "Kremlin et place Rouge", "Centre de Moscou", "Russie", ["RUS"], [37.6178, 55.7517], 545, {
 "date": "Kremlin construit entre le XIVe et le XVIIe siècle.",
 "presentation": "Ancienne résidence du grand-prince et centre religieux ; au pied des remparts, la place Rouge et la basilique Saint-Basile.",
 "histoire": "Lié aux événements historiques et politiques les plus importants de Russie depuis le XIIIe siècle."}, ville=["capitale", "Moscou"])
monde("neuschwanstein", "chateau-de-neuschwanstein", "finaliste", "Château de Neuschwanstein", "Alpes de Bavière", "Allemagne", ["DEU"], [10.7494, 47.5575], 1726, {
 "date": "Règne de Louis II de Bavière (ensemble construit de 1868 à 1886).",
 "presentation": "Château voulu comme un lieu de retraite par le roi Louis II, dans un paysage de montagne.",
 "caracteristiques": "Style romantique et éclectique, inspiré notamment de la Wartbourg, des contes allemands et des opéras de Wagner."})
monde("liberte", "statue-de-la-liberte", "finaliste", "Statue de la Liberté", "Entrée du port de New York", "États-Unis", ["USA"], [-74.0444, 40.6892], 307, {
 "date": "Inaugurée en 1886.",
 "presentation": "« La Liberté éclairant le monde », statue colossale exécutée à Paris par Bartholdi, avec une charpente métallique de Gustave Eiffel.",
 "histoire": "Offerte par la France pour le centenaire de l'indépendance des États-Unis ; elle a accueilli des millions d'immigrants."}, ville=["metropole", "New York"], etat="Conservée")
monde("stonehenge", "stonehenge", "finaliste", "Stonehenge", "Comté du Wiltshire (Angleterre)", "Royaume-Uni", ["GBR"], [-1.8261, 51.1789], 373, {
 "date": "Préhistoire (Néolithique).",
 "presentation": "Cercle mégalithique, l'un des plus célèbres du monde.",
 "incertitudes": "La disposition des pierres suit des significations astronomiques encore mal expliquées."})
monde("opera", "opera-de-sydney", "finaliste", "Opéra de Sydney", "Port de Sydney", "Australie", ["AUS"], [151.2151, -33.8568], 166, {
 "date": "Inauguré en 1973.",
 "presentation": "Œuvre majeure de l'architecture du XXe siècle.",
 "caracteristiques": "Trois groupes de « coquilles » voûtées posées sur une vaste plate-forme."}, ville=["metropole", "Sydney"])
monde("tombouctou", "tombouctou", "finaliste", "Tombouctou", "Ville du nord du Mali", "Mali", ["MLI"], [-3.01, 16.7714], 119, {
 "date": "Âge d'or aux XVe et XVIe siècles.",
 "presentation": "Capitale intellectuelle et spirituelle, centre de diffusion de l'islam en Afrique, avec ses trois grandes mosquées (Djingareyber, Sankoré, Sidi Yahia).",
 "conservation": "Monuments menacés par l'avancée du sable."}, etat="Menacé")

# ---------------------------------------------------------------- Nature (0 = New7Wonders, "u" = UNESCO)
def nature(k, cle, nom, lieu, pays, iso, ll, unesco, champs, **kw):
    champs.setdefault("importance", ("L'une des sept merveilles naturelles désignées par le vote mondial de la fondation New7Wonders (résultats annoncés en 2011).", [0]))
    merveille(k, cle, "naturelle", nom, lieu, pays, iso, ll, "Site naturel", [], champs, unesco=unesco, **kw)
nature("amazonie", "amazonie", "Amazonie (forêt et fleuve)", "Bassin de l'Amazone, Amérique du Sud (point placé en Amazonie centrale)", "Surtout le Brésil, avec les pays voisins du bassin",
 ["BRA"], [-63.05, -2.3], 998, {
 "presentation": "Forêt tropicale et réseau de fleuves parmi les plus riches de la planète en biodiversité.",
 "caracteristiques": "Forêts inondées (várzea et igapó), lacs et cours d'eau ; arapaïma géant, lamantin, caïman noir, dauphins d'eau douce."},
 approx="Région immense : le point marque l'aire protégée d'Amazonie centrale.", note_unesco="Ce bien ne couvre qu'une partie de l'Amazonie.")
nature("halong", "baie-d-ha-long", "Baie d'Ha Long", "Provinces de Quang Ninh et de Hai Phong (nord-est)", "Viêt Nam", ["VNM"], [107.1611, 20.8328], 672, {
 "presentation": "Paysage marin de 1 133 îles et îlots calcaires.",
 "caracteristiques": "Exemple le plus étendu et le plus connu de karst à tours envahi par la mer."})
nature("iguazu", "chutes-d-iguazu", "Chutes d'Iguazú", "Frontière entre l'Argentine et le Brésil", "Argentine et Brésil", ["ARG", "BRA"], [-54.4447, -25.6867], 303, {
 "presentation": "Cataracte en demi-cercle d'environ 80 m de haut et 2 700 m de long.",
 "caracteristiques": "Cascades multiples sur un front de basalte, entourées d'une forêt subtropicale humide (jaguars, tapirs, caïmans)."},
 note_unesco="Le côté brésilien est inscrit séparément (parc national d'Iguaçu, 1986).")
nature("jeju", "ile-de-jeju", "Île de Jeju", "Au sud de la péninsule coréenne", "Corée du Sud", ["KOR"], [126.53, 33.38], 1264, {
 "presentation": "Île volcanique aux tunnels de lave remarquables.",
 "caracteristiques": "Tunnels de lave de Geomunoreum, cône de tuf de Seongsan Ilchulbong et mont Halla, plus haut sommet de Corée du Sud."})
nature("komodo", "komodo", "Parc national de Komodo", "Petites îles de la Sonde", "Indonésie", ["IDN"], [119.4894, -8.5433], 609, {
 "presentation": "Îles volcaniques, seul habitat des « dragons de Komodo », des lézards géants.",
 "caracteristiques": "Collines de savane sèche, plages de sable blanc et coraux."})
nature("puerto", "riviere-souterraine-de-puerto-princesa", "Rivière souterraine de Puerto Princesa", "Île de Palawan", "Philippines", ["PHL"], [118.9167, 10.1667], 652, {
 "presentation": "Rivière souterraine qui se jette dans la mer, dans un paysage de karst.",
 "caracteristiques": "La rivière subit l'influence des marées ; écosystème complet « de la montagne à la mer »."})
nature("table", "montagne-de-la-table", "Montagne de la Table", "Le Cap", "Afrique du Sud", ["ZAF"], [18.4099, -33.9622], 1007, {
 "presentation": "Montagne au sommet plat qui domine Le Cap.",
 "caracteristiques": "Elle appartient à la région florale du Cap, où pousse le fynbos, une végétation unique au monde."}, ville=["capitale", "Le Cap"])

(RACINE / "public/data/raw/MERVEILLES.json").write_text(json.dumps(LISTE, ensure_ascii=False, separators=(",", ":")))
(RACINE / "public/data/fiches/merveille.json").write_text(json.dumps(FICHES, ensure_ascii=False, separators=(",", ":")))
for f in FICHES.values():
    for c in f["champs"].values():
        assert all(isinstance(x, int) and 0 <= x < len(f["sources"]) for x in c["s"]), c
from collections import Counter
print(len(LISTE), Counter(m["c"] for m in LISTE))
