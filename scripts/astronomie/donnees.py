# Construit public/data/astronomie/astres.json. Chaque chiffre vient des pages listées dans docs/sources/astronomie.md
# (consultées le 2026-12-30). Rien n'est estimé ici : seules les masses des lunes (GM ÷ G) et les unités sont calculées.
# Usage : python3 scripts/astronomie/donnees.py
import json, pathlib

def fr(x, d=None):
    if d is None: d = 0 if x == int(x) else len(str(x).split(".")[1])
    return f"{x:,.{d}f}".replace(",", "\u202f").replace(".", ",")

A = []
def astre(id, nom, cat, type_, presentation, sections, couleur, parent=None, a=None, e=0, rayon=None, image=None, liens=(), akm=None):
    o = {"id": id, "nom": nom, "cat": cat, "type": type_, "presentation": presentation, "couleur": couleur,
         "sections": [{"titre": t, "lignes": [{"l": l, "t": v} for l, v in ls]} for t, ls in sections if ls],
         "liens": list(liens)}
    for k, v in (("parent", parent), ("a", a), ("e", e or None), ("rayon", rayon), ("akm", akm)):
        if v is not None: o[k] = v
    if image:
        page = "https://commons.wikimedia.org/wiki/File:" + image[0]
        # Les huit planètes ont leur photo dans le site (nette et sans dépendre d'un autre serveur) ; les autres astres sont lus chez Commons.
        url = f"data/astronomie/images/{id}.webp" if cat == "planete" else "https://commons.wikimedia.org/wiki/Special:FilePath/" + image[0] + "?width=900"
        o["image"] = {"url": url, "legende": image[1], "auteur": image[2], "licence": image[3], "page": page}
    A.append(o)

PD = "Domaine public"
# ───────── Soleil
astre("soleil", "Soleil", "etoile", "Étoile (naine jaune, type spectral G2 V)",
 "Le Soleil est l'étoile au centre du Système solaire. Sa gravité retient tous les autres objets ; il concentre 99,8 % de la masse du système.",
 [("Nature et composition", [("Classification", "Naine jaune, type G2 V"), ("Composition", "Essentiellement hydrogène et hélium, sous forme de plasma"),
     ("Surface visible (photosphère)", "Environ 91 % d'hydrogène et 8,9 % d'hélium (en nombre d'atomes), puis oxygène, carbone, néon, azote, fer…")]),
  ("Structure interne", [("De l'intérieur vers l'extérieur", "Cœur, zone radiative, zone convective, photosphère, chromosphère, région de transition, couronne")]),
  ("Chiffres", [("Masse", "1,9884 × 10³⁰ kg"), ("Diamètre", "1\u202f391\u202f400 km (rayon moyen 695\u202f700 km)"), ("Gravité à la surface", "274 m/s²"),
     ("Luminosité", "3,828 × 10²⁶ W"), ("Densité moyenne", "1,408 g/cm³"), ("Rotation", "609 heures à 16° de latitude (elle varie selon la latitude)")]),
  ("Températures", [("Cœur", "Environ 15 millions de °C"), ("Surface", "Environ 5\u202f500 °C (température effective 5\u202f772 K)"), ("Couronne", "Jusqu'à environ 2 millions de °C, bien plus chaude que la surface")]),
  ("Énergie et vie de l'étoile", [("Production d'énergie", "Fusion de l'hydrogène en hélium dans le cœur"), ("Âge", "Environ 4,5 milliards d'années"),
     ("Cycle de vie", "Un peu moins de la moitié de sa vie. Dans environ 5 milliards d'années, il deviendra une géante rouge puis une naine blanche.")]),
  ("Importance", [("Pour le Système solaire", "Sa lumière et son énergie rendent la vie possible sur Terre ; le vent solaire forme une bulle magnétique (l'héliosphère) au-delà des planètes.")])],
 "#ffcc55", rayon=695700, liens=["mercure", "venus", "terre"])

# ───────── Planètes  (rayon moyen et masse : JPL ; distance, température : NSSDC ; a, e : JPL « approximate positions »)
def planete(id, nom, type_, pres, a, e, dist, rayon, masse, g, rot, rev, temp, lunes, couleur, extra, liens, image=None):
    chiffres = [("Position", pres[1]), ("Distance moyenne au Soleil", f"{dist} millions de km ({fr(a,2)} UA)"), ("Diamètre", f"{fr(round(2*rayon))} km (diamètre moyen)"),
                ("Masse", masse), ("Gravité à l'équateur", f"{fr(g,2)} m/s²"), ("Rotation (jour sidéral)", rot), ("Révolution (année)", rev),
                ("Température moyenne", temp), ("Satellites naturels connus", lunes)]
    astre(id, nom, "planete", type_, pres[0], [("En chiffres", chiffres)] + extra, couleur, a=a, e=e, rayon=rayon, image=image, liens=liens)

J = " (comptage du JPL, consulté le 30 décembre 2026)"
planete("mercure", "Mercure", "Planète rocheuse (tellurique)", ("La planète la plus petite et la plus proche du Soleil, couverte de cratères.", "1ʳᵉ planète"),
 0.387, 0.2056, "57,9", 2439.4, "3,301 × 10²³ kg", 3.70, "58,65 jours terrestres", "88 jours", "167 °C (de −180 °C la nuit à 430 °C le jour)", "Aucun", "#a9a29a",
 [("Atmosphère", [("Exosphère", "Pas de véritable atmosphère : une exosphère très ténue (oxygène, sodium, hydrogène, hélium, potassium).")]),
  ("Intérieur", [("Noyau", "Grand noyau métallique (environ 2\u202f074 km de rayon, ~85 % du rayon), partiellement fondu d'après les indices disponibles."), ("Manteau et croûte", "Environ 400 km d'épaisseur.")]),
  ("Géologie", [("Surface", "Cratères, grands bassins (Caloris), falaises formées par le refroidissement de l'intérieur."), ("Glace", "Les cratères polaires toujours à l'ombre pourraient contenir de la glace d'eau (hypothèse).")]),
  ("Exploration", [("Mission", "La sonde MESSENGER (NASA) a photographié Mercure.")]),
  ("Anneaux", [("Anneaux", "Aucun")])], ["soleil", "venus"],
 image=("Mercury_in_true_color.jpg", "Mercure en couleurs naturelles, sonde MESSENGER (2008)", "NASA / Johns Hopkins APL / Arizona State University / Carnegie Institution", PD))
planete("venus", "Vénus", "Planète rocheuse (tellurique)", ("Presque de la taille de la Terre, enveloppée d'une atmosphère très dense : c'est la planète la plus chaude.", "2ᵉ planète"),
 0.723, 0.0068, "108,2", 6051.8, "4,867 × 10²⁴ kg", 8.87, "243 jours terrestres, à l'envers (rétrograde)", "225 jours", "464 °C", "Aucun", "#e6c17a",
 [("Atmosphère", [("Composition", "Surtout du dioxyde de carbone, avec d'épais nuages d'acide sulfurique."), ("Pression au sol", "Environ 92 à 93 fois celle de la Terre."), ("Vents", "Environ 360 km/h au sommet des nuages.")]),
  ("Intérieur et surface", [("Structure", "Noyau de fer, manteau rocheux chaud, croûte mince. Pas de champ magnétique propre."), ("Géologie", "Volcans, montagnes déformées, très peu de cratères ; surface d'environ 150 millions d'années (estimation)."), ("Hauts plateaux", "Ishtar Terra et Aphrodite Terra")]),
  ("Particularités", [("Jour et année", "Un jour sidéral y est plus long qu'une année. Le Soleil se lève à l'ouest.")]),
  ("Exploration", [("Venera (URSS)", "Sondes de 1961 à 1984 ; dix ont atteint la surface."), ("Mariner 10 (NASA)", "Survol en 1974."), ("Magellan (NASA)", "Cartographie radar, mission terminée en 1994.")]),
  ("Anneaux", [("Anneaux", "Aucun")])], ["mercure", "terre"],
 image=("Venus_from_Mariner_10.jpg", "Les nuages de Vénus, sonde Mariner 10 (1974) : couleurs reconstituées à partir de filtres orange et ultraviolet", "NASA / JPL-Caltech", PD))
planete("terre", "Terre", "Planète rocheuse (tellurique)", ("Notre planète : la seule connue où l'eau liquide persiste en surface et où la vie existe.", "3ᵉ planète"),
 1.000, 0.0167, "149,6", 6371.0, "5,972 × 10²⁴ kg", 9.80, "23 h 56 min (le jour solaire dure 24 h)", "365,25 jours", "15 °C", "1 (la Lune)", "#4f8fd8",
 [("Atmosphère", [("Composition", "Environ 78 % d'azote, 21 % d'oxygène, 1 % d'autres gaz (argon, dioxyde de carbone, néon…).")]),
  ("Intérieur", [("Noyau interne", "Solide, fer et nickel, environ 1\u202f221 km de rayon."), ("Noyau externe", "Liquide, environ 2\u202f300 km d'épaisseur."), ("Manteau", "Environ 2\u202f900 km de roche chaude et visqueuse."), ("Croûte", "Environ 30 km sous les continents, 5 km sous les océans.")]),
  ("Particularités", [("Océans", "Environ 71 % de la surface, 3,6 km de profondeur moyenne."), ("Champ magnétique", "Produit par le noyau en fusion ; il dévie le vent solaire et crée les aurores.")]),
  ("Anneaux", [("Anneaux", "Aucun")])], ["lune", "venus", "mars"],
 image=("The_Earth_seen_from_Apollo_17.jpg", "La Terre photographiée par l'équipage d'Apollo 17 (7 décembre 1972)", "NASA / équipage d'Apollo 17", PD))
planete("mars", "Mars", "Planète rocheuse (tellurique)", ("La « planète rouge », froide et désertique, qui a connu de l'eau liquide par le passé.", "4ᵉ planète"),
 1.524, 0.0934, "228", 3389.5, "6,417 × 10²³ kg", 3.71, "24 h 37 min", "687 jours (1,88 an)", "−65 °C (d'environ −143 °C à 20 °C)", "2 (Phobos et Déimos)" + J, "#c96a3d",
 [("Atmosphère", [("Composition", "Mince, surtout du dioxyde de carbone, avec azote et argon. Grandes tempêtes de poussière.")]),
  ("Intérieur", [("Noyau", "Fer, nickel et soufre (1\u202f500 à 2\u202f100 km de rayon)."), ("Manteau et croûte", "Manteau rocheux ; croûte de 10 à 50 km.")]),
  ("Géologie", [("Valles Marineris", "Le plus grand canyon du Système solaire (environ 3\u202f870 km)."), ("Olympus Mons", "Le plus grand volcan du Système solaire."), ("Eau", "Glace près des pôles ; écoulements d'eau salée saisonniers signalés sur certaines pentes."), ("Couleur", "Due à l'oxydation du fer.")]),
  ("Exploration", [("Rovers", "Curiosity et Perseverance (recherche de traces de vie ancienne)."), ("ESCAPADE", "Deux sondes jumelles parties étudier le vent solaire à Mars, arrivée prévue en 2027.")]),
  ("Anneaux", [("Anneaux", "Aucun")])], ["phobos", "deimos", "terre", "ceinture-asteroides"],
 image=("OSIRIS_Mars_true_color.jpg", "Mars en couleurs naturelles, sonde Rosetta (2007)", "ESA & MPS for OSIRIS Team", "CC BY-SA 3.0 IGO"))
planete("jupiter", "Jupiter", "Géante gazeuse", ("La plus grande planète : un géant d'hydrogène et d'hélium.", "5ᵉ planète"),
 5.203, 0.0484, "778,5", 69911, "1,898 × 10²⁷ kg", 24.79, "9 h 55 min", "11,86 ans", "−110 °C", "115" + J, "#d9b38c",
 [("Atmosphère et nuages", [("Composition", "Hydrogène et hélium, avec des nuages d'ammoniac et d'eau (probablement trois couches)."), ("Grande Tache rouge", "Tempête observée depuis plus de 300 ans, qui plonge à environ 500 km sous les nuages."), ("Pôles", "Huit cyclones au nord, cinq au sud (sonde Juno).")]),
  ("Intérieur", [("Structure", "L'hydrogène devient liquide puis conducteur comme un métal sous la pression."), ("Cœur", "Plus grand que prévu et « dilué », d'après Juno.")]),
  ("Anneaux", [("Anneaux", "Très discrets, faits de poussières sombres ; découverts par Voyager 1 en 1979.")]),
  ("Exploration", [("Missions", "Voyager 1, Galileo, Juno ; Europa Clipper (lancée en octobre 2024) vers Europe.")])],
 ["io", "europe", "ganymede", "callisto", "amalthee", "troyens"],
 image=("Jupiter_and_its_shrunken_Great_Red_Spot.jpg", "Jupiter et la Grande Tache rouge (télescope Hubble, 2014)", "NASA, ESA, A. Simon", PD))
planete("saturne", "Saturne", "Géante gazeuse", ("La planète aux grands anneaux, moins dense que l'eau.", "6ᵉ planète"),
 9.537, 0.0539, "1\u202f432", 58232, "5,683 × 10²⁶ kg", 10.44, "10 h 39 min", "29,45 ans", "−140 °C", "293" + J + ". La page NASA en indiquait 274 en mars 2025.", "#e3cf9a",
 [("Atmosphère", [("Aspect", "Bandes jaunes, brunes et grises, courants-jets et tempêtes."), ("Vents", "Environ 500 m/s à l'équateur."), ("Pôle nord", "Un courant-jet de forme hexagonale.")]),
  ("Intérieur", [("Structure", "Cœur dense (métaux et roches), puis hydrogène métallique liquide, puis hydrogène liquide.")]),
  ("Anneaux", [("Étendue", "Jusqu'à environ 282\u202f000 km de la planète ; les anneaux principaux ont environ 10 m d'épaisseur."), ("Composition", "Des milliards de blocs de glace et de roche."), ("Division de Cassini", "Vide d'environ 4\u202f700 km entre les anneaux A et B.")]),
  ("Exploration", [("Voyager", "Survols au début des années 1980."), ("Cassini", "En orbite de 2004 au 15 septembre 2017.")])],
 ["titan", "encelade", "rhea", "japet", "dione", "tethys", "mimas", "hyperion", "phoebe"],
 image=("Saturn_during_Equinox.jpg", "Saturne en couleurs naturelles, sonde Cassini (2008), assemblage de plusieurs prises de vue", "NASA / JPL / Space Science Institute", PD))
planete("uranus", "Uranus", "Géante de glaces", ("Une géante bleu-vert qui roule presque couchée sur son orbite.", "7ᵉ planète"),
 19.189, 0.0473, "2\u202f867", 25362, "8,681 × 10²⁵ kg", 8.87, "17 h 14 min, rétrograde", "84 ans", "−195 °C (minimum mesuré : −224 °C)", "29" + J + ". La page NASA en indiquait 28.", "#8fd3da",
 [("Atmosphère", [("Composition", "Surtout hydrogène et hélium, un peu de méthane (qui lui donne sa couleur)."), ("Vents", "Jusqu'à environ 900 km/h.")]),
  ("Intérieur", [("Structure", "Plus de 80 % de la masse : un fluide dense d'eau, de méthane et d'ammoniac autour d'un petit cœur rocheux.")]),
  ("Particularités", [("Inclinaison", "Axe incliné de 97,8° ; peut-être la trace d'une ancienne collision (hypothèse).")]),
  ("Anneaux", [("Anneaux", "Neuf anneaux intérieurs étroits et sombres, plus deux anneaux extérieurs.")]),
  ("Exploration", [("Voyager 2", "Seul survol, en 1986.")])],
 ["miranda", "ariel", "umbriel", "titania", "oberon"],
 image=("Uranus2.jpg", "Uranus vue par Voyager 2 (1986)", "NASA / JPL-Caltech", PD))
planete("neptune", "Neptune", "Géante de glaces", ("La planète la plus lointaine, balayée par les vents les plus violents du Système solaire.", "8ᵉ planète"),
 30.070, 0.0086, "4\u202f515", 24622, "1,024 × 10²⁶ kg", 11.15, "16 h 7 min", "164,8 ans", "−200 °C", "16" + J, "#4a6fd6",
 [("Atmosphère", [("Composition", "Hydrogène, hélium et un peu de méthane."), ("Vents", "Plus de 2\u202f000 km/h.")]),
  ("Intérieur", [("Structure", "Fluide dense d'eau, de méthane et d'ammoniac autour d'un petit cœur rocheux ; pas de surface solide.")]),
  ("Anneaux", [("Anneaux", "Au moins cinq anneaux principaux et quatre arcs dans l'anneau Adams.")]),
  ("Découverte", [("1846", "Position calculée par Urbain Le Verrier, observée par Johann Galle : première planète trouvée par le calcul.")]),
  ("Exploration", [("Voyager 2", "Seul survol, à l'été 1989.")])],
 ["triton", "nereide", "protee", "ceinture-kuiper"],
 image=("Neptune_Voyager2_color_calibrated.png", "Neptune, sonde Voyager 2 (1989) : couleurs recalibrées, plus proches de la teinte réelle", "NASA / Voyager 2 / PDS, traitement Ardenau4", "CC0"))

# ───────── Planètes naines
UAI = ("Statut", "Planète naine selon l'Union astronomique internationale (2006) : elle tourne autour du Soleil, est presque ronde, mais n'a pas « nettoyé » son orbite.")
def naine(id, nom, pres, a, e, rayon, lignes, extra, couleur, liens, image=None):
    astre(id, nom, "naine", "Planète naine", pres, [("Classification", [UAI]), ("En chiffres", [("Distance moyenne au Soleil", f"{fr(a,1)} UA")] + lignes)] + extra,
          couleur, a=a, e=e, rayon=rayon, liens=liens, image=image)
naine("ceres", "Cérès", "Le plus gros objet de la ceinture d'astéroïdes et la seule planète naine du Système solaire intérieur.", 2.77, 0.080, 469.7,
 [("Diamètre", "939 km"), ("Masse", "9,38 × 10²⁰ kg"), ("Densité", "2,16 g/cm³"), ("Gravité", "0,27 m/s²"), ("Rotation", "9 h 4 min"), ("Révolution", "4,6 ans")],
 [("Découverte", [("Date", "1ᵉʳ janvier 1801, par Giuseppe Piazzi à Palerme")]), ("Exploration", [("Dawn (NASA)", "Première planète naine visitée par une sonde.")])], "#8d8a86", ["ceinture-asteroides", "vesta"])
naine("pluton", "Pluton", "Ancienne « neuvième planète », reclassée planète naine en 2006, dans la ceinture de Kuiper.", 39.48, None, 1188.3,
 [("Diamètre", "2\u202f377 km"), ("Masse", "1,302 × 10²² kg"), ("Gravité", "0,62 m/s²"), ("Rotation", "6,39 jours, rétrograde"), ("Révolution", "248 ans"), ("Température de surface", "De 24 à 38 K (environ −249 à −235 °C)"), ("Satellites connus", "5" + J)],
 [("Atmosphère", [("Composition", "99 % d'azote, 0,5 % de méthane, traces de monoxyde de carbone."), ("Pression", "Environ 13 microbars")]),
  ("Découverte et exploration", [("Découverte", "1930, par Clyde Tombaugh"), ("New Horizons (NASA)", "Survol le 14 juillet 2015.")])], "#d8c3a5", ["charon", "ceinture-kuiper"],
 ("Nh-pluto-in-true-color_2x_JPEG-edit.jpg", "Pluton vue par New Horizons (14 juillet 2015)", "NASA", PD))
naine("haumea", "Hauméa", "Un monde de la ceinture de Kuiper qui tourne si vite qu'il est allongé comme un ballon de rugby.", 43.1, 0.194, 715,
 [("Taille", "Environ 1\u202f430 km de diamètre moyen (JPL) ; forme allongée"), ("Masse", "4,0 × 10²¹ kg"), ("Densité", "Environ 2,6 g/cm³"), ("Rotation", "3 h 55 min"), ("Révolution", "Environ 282 ans")],
 [("Découverte", [("Histoire", "Découverte disputée : deux équipes la revendiquent, à partir d'observations de 2003 et 2004.")])], "#cfd6da", ["ceinture-kuiper"])
naine("makemake", "Makémaké", "Deuxième objet le plus brillant de la ceinture de Kuiper vu depuis la Terre, après Pluton.", 45.6, 0.159, 714,
 [("Diamètre", "Environ 1\u202f430 km"), ("Masse", "Environ 3,1 × 10²¹ kg"), ("Révolution", "Environ 307 ans"), ("Satellite", "Un connu, surnommé MK 2")],
 [("Découverte", [("Date", "Mars 2005, à l'observatoire Palomar (équipe de Mike Brown)")])], "#c98f6b", ["ceinture-kuiper"])
naine("eris", "Éris", "Un monde lointain presque aussi grand que Pluton ; sa découverte a lancé le débat qui a redéfini le mot « planète ».", 67.9, 0.438, 1200,
 [("Diamètre", "Environ 2\u202f400 km"), ("Masse", "1,66 × 10²² kg"), ("Gravité", "0,77 m/s²"), ("Révolution", "Environ 558 ans"), ("Satellite", "Un connu : Dysnomie")],
 [("Découverte", [("Date", "Annoncée en janvier 2005 (Mike Brown, Chad Trujillo, David Rabinowitz), à partir d'images prises en 2003.")])], "#e8e4dc", ["ceinture-kuiper", "pluton"])

# ───────── Satellites  (GM, rayon : JPL ; distance, période : JPL ; découverte : JPL)
G = 6.6743e-11
def lune(id, nom, parent, gm, r, rho, akm, per, decouverte, couleur, extra=(), pres=None, image=None):
    m = gm * 1e9 / G
    ex = len(str(int(m))) - 1
    exp = str(ex).translate(str.maketrans("0123456789", "⁰¹²³⁴⁵⁶⁷⁸⁹"))
    p = next(x for x in A if x["id"] == parent)
    chiffres = [("Planète principale", p["nom"]), ("Diamètre moyen", f"{fr(round(2*r, 1 if r < 50 else 0))} km"), ("Masse", f"{fr(m/10**ex, 2)} × 10{exp} kg (calculée à partir des mesures du JPL)")]
    if rho: chiffres.append(("Densité", f"{fr(rho, 2)} g/cm³"))
    chiffres += [("Distance moyenne à la planète", f"{fr(akm)} km"), ("Période orbitale", f"{fr(per, 2)} jours")]
    astre(id, nom, "satellite", "Satellite naturel de " + p["nom"], pres or f"Satellite naturel de {p['nom']}.",
          [("En chiffres", chiffres)] + list(extra) + [("Découverte", [("Découverte", decouverte)])], couleur, parent=parent, rayon=r, akm=akm, liens=[parent], image=image)

lune("lune", "Lune", "terre", 4902.800, 1737.4, 3.344, 384400, 27.322, "Connue depuis toujours", "#c9c6bf",
 [("Surface et composition", [("Surface", "Cratères, poussière (régolithe), hauts plateaux clairs et « mers » sombres de lave ancienne."), ("Croûte", "Oxygène, silicium, magnésium, fer, calcium, aluminium.")]),
  ("Intérieur", [("Structure", "Noyau (graine solide, enveloppe liquide), manteau, croûte d'environ 40 à 60 km.")]),
  ("Atmosphère et température", [("Exosphère", "Extrêmement ténue."), ("Température", "Environ 127 °C au soleil, −173 °C à l'ombre.")]),
  ("Origine et exploration", [("Origine probable", "Débris d'une collision entre la Terre et un corps de la taille de Mars."), ("Exploration", "Seul autre astre où des humains sont allés (programme Apollo, 382 kg d'échantillons). De la glace d'eau se trouve dans des cratères polaires.")])],
 "Le seul satellite naturel de la Terre.")
lune("phobos", "Phobos", "mars", 0.0007087, 11.08, 1.87, 9375, 0.3187, "1877, Asaph Hall", "#8c7f74", [("Particularités", [("Orbite", "Se rapproche lentement de Mars : dans environ 50 millions d'années, elle pourrait s'écraser ou se disloquer."), ("Origine", "Peut-être un astéroïde capturé (hypothèse).")])])
lune("deimos", "Déimos", "mars", 0.0000962, 6.2, 1.47, 23457, 1.2625, "1877, Asaph Hall", "#9d9388", [("Particularités", [("Surface", "Recouverte de poussière meuble."), ("Origine", "Peut-être un astéroïde capturé (hypothèse).")])])
lune("io", "Io", "jupiter", 5959.91547, 1821.49, 3.53, 421800, 1.762732, "1610, Galilée", "#e8cf5a", [("Particularités", [("Volcanisme", "Le monde le plus volcanique du Système solaire.")])])
lune("europe", "Europe", "jupiter", 3202.71210, 1560.80, 3.01, 671100, 3.525463, "1610, Galilée", "#d9d0bd", [("Particularités", [("Surface", "Glace striée de lignes entrecroisées."), ("Océan", "Un océan d'eau liquide pourrait exister sous la glace (hypothèse étudiée).")]), ("Exploration", [("Europa Clipper (NASA)", "Lancée en octobre 2024.")])])
lune("ganymede", "Ganymède", "jupiter", 9887.83275, 2631.20, 1.94, 1070400, 7.155588, "1610, Galilée", "#b7ab9c", [("Particularités", [("Record", "La plus grande lune du Système solaire, plus grande que Mercure.")]), ("Exploration", [("Juno (NASA)", "Survol en juin 2021.")])])
lune("callisto", "Callisto", "jupiter", 7179.28340, 2410.30, 1.83, 1882700, 16.690440, "1610, Galilée", "#7d7266", [("Particularités", [("Surface", "Sombre, marquée de cratères clairs ; peu d'activité actuelle.")])])
lune("amalthee", "Amalthée", "jupiter", 0.16456, 83.5, 1.01, 181400, 0.499918, "1892, Edward Barnard", "#a86a55")
lune("mimas", "Mimas", "saturne", 2.50349, 198.2, 1.15, 186000, 0.942422, "1789, William Herschel", "#cfcfcf")
lune("encelade", "Encelade", "saturne", 7.21037, 252.1, 1.61, 238400, 1.370218, "1789, William Herschel", "#f2f7fb", [("Particularités", [("Océan", "Un océan global sous une épaisse coquille de glace."), ("Intérêt", "Destination prioritaire pour de futures missions.")])])
lune("tethys", "Téthys", "saturne", 41.21353, 531.1, 0.98, 295000, 1.887802, "1684, Jean-Dominique Cassini", "#dcdcd8")
lune("dione", "Dioné", "saturne", 73.11607, 561.4, 1.48, 377700, 2.736916, "1684, Jean-Dominique Cassini", "#cbc9c2")
lune("rhea", "Rhéa", "saturne", 153.94175, 763.5, 1.24, 527200, 4.517503, "1672, Jean-Dominique Cassini", "#c4c0b8")
lune("titan", "Titan", "saturne", 8978.13710, 2574.76, 1.88, 1221900, 15.945448, "1655, Christiaan Huygens", "#d9a441", [("Particularités", [("Taille", "Plus grand que la planète Mercure."), ("Intérêt", "Destination prioritaire pour de futures missions.")])])
lune("hyperion", "Hypérion", "saturne", 0.37049, 135.0, 0.54, 1481500, 21.276658, "1848, W. C. Bond, G. P. Bond et W. Lassell", "#b59d84")
lune("japet", "Japet", "saturne", 120.51511, 734.3, 1.09, 3561700, 79.331002, "1671, Jean-Dominique Cassini", "#a8977f")
lune("phoebe", "Phœbé", "saturne", 0.55479, 106.5, 1.64, 12929400, 550.30391, "1898, William Pickering", "#6d665d")
lune("miranda", "Miranda", "uranus", 4.3, 235.8, 1.18, 129846, 1.413479, "1948, Gerard Kuiper", "#b9bcc0", [("Particularités", [("Place", "La plus petite et la plus proche des cinq grandes lunes d'Uranus.")])])
lune("ariel", "Ariel", "uranus", 83.5, 578.9, 1.54, 190929, 2.520379, "1851, William Lassell", "#d5d3ce", [("Particularités", [("Surface", "Très grêlée, parcourue de vallées et d'escarpements de failles.")])])
lune("umbriel", "Umbriel", "uranus", 85.1, 584.7, 1.52, 265986, 4.144177, "1851, William Lassell", "#77756f")
lune("titania", "Titania", "uranus", 226.9, 788.9, 1.65, 436298, 8.705869, "1787, William Herschel", "#b8a99a")
lune("oberon", "Obéron", "uranus", 205.3, 761.4, 1.66, 583511, 13.463237, "1787, William Herschel", "#a5968a", [("Particularités", [("Rang", "Deuxième plus grande lune d'Uranus.")])])
lune("triton", "Triton", "neptune", 1428.49546, 1352.6, 2.06, 354800, 5.8792, "10 octobre 1846, William Lassell", "#d8c9c3", [("Particularités", [("Froid", "L'une des surfaces les plus froides connues (environ −235 °C), couverte en grande partie d'azote gelé.")]), ("Exploration", [("Voyager 2", "Images en 1989.")])])
# Néréide : le JPL ne donne pas de masse mesurée → pas de masse affichée.
astre("nereide", "Néréide", "satellite", "Satellite naturel de Neptune", "Satellite naturel de Neptune, sur une orbite très allongée.",
 [("En chiffres", [("Planète principale", "Neptune"), ("Diamètre moyen", "340 km (±50 km)"), ("Distance moyenne à la planète", "5\u202f513\u202f900 km"), ("Excentricité de l'orbite", "0,75"), ("Période orbitale", "360,13 jours")]),
  ("Découverte", [("Découverte", "1949, Gerard Kuiper")])], "#9aa0a6", parent="neptune", rayon=170, akm=5513900, liens=["neptune"])
lune("protee", "Protée", "neptune", 2.58342, 208.0, None, 117700, 1.1229, "1989, équipe scientifique de Voyager", "#77726c")
next(x for x in A if x["id"] == "protee")["sections"][0]["lignes"][2]["t"] += " — très incertaine"
lune("charon", "Charon", "pluton", 106.1, 606.0, 1.85, 19600, 6.387222, "1978, James Christy", "#a9a29c", pres="La plus grande lune de Pluton.")

# ───────── Astéroïdes, objets transneptuniens, comètes
def petit(id, nom, cat, type_, pres, a, e, rayon, lignes, liens, couleur, extra=(), image=None):
    astre(id, nom, cat, type_, pres, [("En chiffres", lignes)] + list(extra), couleur, a=a, e=e, rayon=rayon, liens=liens, image=image)
petit("vesta", "Vesta", "asteroide", "Astéroïde de la ceinture principale", "L'un des plus gros astéroïdes de la ceinture principale.", 2.36, 0.090, 261,
 [("Diamètre", "523 km (forme 569 × 554 × 453 km)"), ("Masse", "2,59 × 10²⁰ kg (calculée à partir des mesures du JPL)"), ("Distance au Soleil", "2,36 UA"), ("Rotation", "5 h 21 min"), ("Révolution", "3,6 ans")],
 ["ceinture-asteroides", "ceres", "pallas"], "#a89a88", [("Découverte", [("Date", "29 mars 1807, Heinrich Olbers, à Brême")])])
petit("pallas", "Pallas", "asteroide", "Astéroïde de la ceinture principale", "Grand astéroïde à l'orbite très inclinée.", 2.77, 0.231, 256.5,
 [("Diamètre", "513 km (±6 km)"), ("Masse", "2,04 × 10²⁰ kg (calculée à partir des mesures du JPL)"), ("Distance au Soleil", "2,77 UA"), ("Inclinaison de l'orbite", "34,9°"), ("Rotation", "7 h 49 min"), ("Révolution", "4,6 ans")],
 ["ceinture-asteroides", "vesta"], "#8f9499", [("Découverte", [("Date", "28 mars 1802, Heinrich Olbers, à Brême")])])
petit("hektor", "Hector", "asteroide", "Astéroïde troyen de Jupiter", "Astéroïde qui partage l'orbite de Jupiter (un « troyen »).", 5.28, 0.024, 112.5,
 [("Diamètre", "225 km"), ("Distance au Soleil", "5,28 UA"), ("Inclinaison de l'orbite", "18,1°"), ("Révolution", "12,1 ans")], ["troyens", "jupiter"], "#7a6f64",
 [("Découverte", [("Date", "10 février 1907, August Kopff, à Heidelberg")])])
petit("arrokoth", "Arrokoth", "autre", "Objet de la ceinture de Kuiper", "Petit corps formé de deux lobes collés, surnommé « bonhomme de neige rouge ».", 44.1, 0.036, None,
 [("Distance au Soleil", "44,1 UA"), ("Révolution", "Environ 293 ans")], ["ceinture-kuiper", "pluton"], "#b5553f",
 [("Découverte et exploration", [("Découverte", "2014, avec le télescope Hubble (équipe New Horizons)"), ("New Horizons", "Survol le 1ᵉʳ janvier 2019 : l'objet le plus lointain et le plus primitif jamais exploré par une sonde.")])])
petit("sedna", "Sedna", "autre", "Objet transneptunien très lointain", "Un objet dont l'orbite très allongée l'emmène bien au-delà de la ceinture de Kuiper.", 544, 0.86, None,
 [("Demi-grand axe", "Environ 544 UA"), ("Excentricité", "0,86"), ("Rotation", "10 h 16 min"), ("Révolution", "Environ 12\u202f700 ans")], ["ceinture-kuiper", "nuage-oort"], "#c2664a",
 [("Découverte", [("Date", "14 novembre 2003, Palomar (M. Brown, C. Trujillo, D. Rabinowitz)")])])
petit("halley", "Comète de Halley", "comete", "Comète périodique (1P)", "La plus célèbre des comètes : elle revient environ tous les 76 ans.", 17.9, 0.968, 5.5,
 [("Taille du noyau", "Environ 11 km (diamètre effectif), 15 km dans sa plus grande longueur"), ("Demi-grand axe", "17,9 UA"), ("Excentricité", "0,968"), ("Inclinaison", "162° (elle tourne à contresens des planètes)"), ("Période", "Environ 76 ans")],
 ["soleil", "neptune"], "#cfe8ff", [("Histoire et exploration", [("Nom", "Edmond Halley a reconnu la régularité de ses retours."), ("Giotto (ESA)", "Premières images de son noyau en 1986."), ("Étoiles filantes", "Ses poussières produisent les Orionides et les Êta Aquarides.")])])
petit("hale-bopp", "Comète Hale-Bopp", "comete", "Comète à longue période (C/1995 O1)", "La « grande comète de 1997 », visible à l'œil nu pendant 18 mois.", 177, 0.995, 30,
 [("Taille du noyau", "Environ 60 km (±20 km) ; d'autres mesures donnent 30 à 40 km"), ("Excentricité", "0,995"), ("Inclinaison", "89,3°"), ("Période", "Environ 2\u202f400 à 2\u202f500 ans (les sources NASA/JPL diffèrent)"), ("Passage au plus près du Soleil", "1ᵉʳ avril 1997")],
 ["soleil", "nuage-oort"], "#bfe0ff", [("Découverte", [("Date", "23 juillet 1995, Alan Hale et Thomas Bopp, séparément")])])
petit("67p", "67P/Tchourioumov-Guérassimenko", "comete", "Comète périodique", "La première comète autour de laquelle une sonde s'est mise en orbite, puis posée.", 3.46, 0.64, 2,
 [("Taille du noyau", "Environ 4 km"), ("Forme", "Deux lobes (4,1 × 3,2 × 1,3 km et 2,5 × 2,5 × 2 km)"), ("Rotation", "12,4 heures"), ("Période", "Environ 6,5 ans"), ("Distance au Soleil", "De 1,24 à 5,68 UA")],
 ["soleil", "jupiter"], "#d5e4ee", [("Découverte et exploration", [("Découverte", "1969, Klim Tchourioumov et Svetlana Guérassimenko"), ("Rosetta et Philae (ESA)", "Arrivée en août 2014 : premier orbiteur et premier atterrisseur sur une comète.")])],
 image=("Comet_67P_True_color.jpg", "La comète 67P vue par la sonde Rosetta", "ESA/Rosetta/MPS for OSIRIS Team", "CC BY-SA 4.0"))

# ───────── Structures
def structure(id, nom, type_, pres, lignes, liens, couleur, a=None):
    astre(id, nom, "structure", type_, pres, [("Repères", lignes)], couleur, a=a, liens=liens)
structure("ceinture-asteroides", "Ceinture d'astéroïdes", "Ceinture principale, entre Mars et Jupiter", "La zone où se trouvent la plupart des astéroïdes connus. Ils y sont très dispersés : le dessin est schématique.",
 [("Population estimée", "Entre 1,1 et 1,9 million d'astéroïdes de plus de 1 km, et des millions de plus petits (estimation NASA)."), ("Types", "C (les plus courants, sombres), S (pierreux), M (métalliques).")], ["ceres", "vesta", "pallas"], "#a89a88", a=2.7)
structure("troyens", "Troyens de Jupiter", "Astéroïdes partageant l'orbite de Jupiter", "Deux groupes d'astéroïdes qui précèdent et suivent Jupiter, aux points de Lagrange L4 et L5.",
 [("Position", "Environ 60° en avant et en arrière de Jupiter sur la même orbite."), ("Importance", "Le plus grand groupe de troyens connu.")], ["jupiter", "hektor"], "#8b7d6b")
structure("ceinture-kuiper", "Ceinture de Kuiper", "Région glacée au-delà de Neptune", "Un vaste anneau de corps glacés, qui contient Pluton, Hauméa et Makémaké. Dessin schématique.",
 [("Étendue", "D'environ 30 à 50 UA ; le « disque dispersé » s'étend jusqu'à près de 1\u202f000 UA."), ("Objets transneptuniens", "Objets classiques, résonants, dispersés et détachés ; Éris est le plus grand du disque dispersé.")], ["pluton", "haumea", "makemake", "eris", "arrokoth", "sedna"], "#7fa3c4", a=42)
structure("nuage-oort", "Nuage d'Oort", "Réservoir de comètes (théorique)", "Une immense bulle de corps glacés qui entourerait le Système solaire. Son existence est théorique : aucun objet n'y a été observé directement. Dessin schématique.",
 [("Étendue supposée", "Bord interne vers 2\u202f000 à 5\u202f000 UA, bord externe vers 10\u202f000 à 100\u202f000 UA."), ("Forme", "Une sphère épaisse, et non un anneau : le cercle dessiné n'est qu'un repère."), ("Origine de l'idée", "Proposé par Jan Oort en 1950 pour expliquer les comètes à longue période.")], ["hale-bopp", "sedna"], "#9aa9c9", a=2000)

ids = {x["id"] for x in A}
for x in A:
    x["liens"] = [i for i in x["liens"] if i in ids and i != x["id"]]
pathlib.Path(__file__).resolve().parents[2].joinpath("public/data/astronomie/astres.json").write_text(json.dumps(A, ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8")
print(len(A), "fiches")
