#!/usr/bin/env python3
"""Territoires ultramarins : tracés (public/data/raw/OUTRE_MER.json) et fiches (public/data/fiches/outremer.json).

Usage : python3 -I scripts/carte/gen_outre_mer.py <ne_10m_admin_0_map_units.geojson> <dossier factbook.json>
Sources détaillées : docs/sources/carte.md. Aucun chiffre n'est saisi ici sans sa source.
"""
import glob, json, math, pathlib, sys

RACINE = pathlib.Path(__file__).resolve().parents[2]
NE, FB = sys.argv[1], sys.argv[2]
DATE = "2026-12-28"

def src(titre, url):
    return {"titre": titre, "url": url, "consulte": DATE}

SOURCES = {
    "fb": src("CIA, The World Factbook (copie publique factbook.json, domaine public ; la publication est arrêtée)", "https://github.com/factbook/factbook.json"),
    "const": src("Constitution du 4 octobre 1958, article 72-3 (texte publié par le Sénat)", "https://www.senat.fr/reglement/reglement116.html"),
    "insee": src("Insee, « Départements, régions et collectivités d'outre-mer » (définition)", "https://www.insee.fr/fr/metadonnees/definition/c2316"),
    "vp": src("Vie publique, « Outre-mer : des statuts de plus en plus différenciés »", "https://www.vie-publique.fr/eclairage/19622-outre-mer-des-statuts-de-plus-en-plus-differencies"),
    "loi46": src("Loi n° 46-451 du 19 mars 1946 (classement comme départements)", "https://mjp.univ-perp.fr/france/loi1946-451.htm"),
    "vpnc": src("Vie publique, projet de loi constitutionnelle sur la Nouvelle-Calédonie (rejeté le 2 avril 2026)", "https://www.vie-publique.fr/loi/300461-etat-de-la-nouvelle-caledonie-projet-de-loi-constitutionnelle"),
    "ep": src("Parlement européen, fiche « Régions ultrapériphériques »", "https://www.europarl.europa.eu/factsheets/en/sheet/100/regioni-ultraperiferiche"),
    "cbs": src("CBS (Pays-Bas), « The Dutch Caribbean 15 years after the dissolution of the Netherlands Antilles »", "https://www.cbs.nl/en-gb/longread/diversen/2025/the-dutch-caribbean-15-years-after-the-dissolution-of-the-netherlands-antilles"),
    "chagos": src("Al Jazeera, « Mauritius agrees roadmap with UK over Chagos islands » (18 décembre 2026)", "https://www.aljazeera.com/news/2026/12/18/mauritius-agrees-roadmap-with-uk-over-chagos-islands-pm"),
    "owid": src("Banque mondiale, population totale (recoupée avec l'ONU, World Population Prospects 2024)", "https://data.worldbank.org/indicator/SP.POP.TOTL"),
}

# --- Fiches --------------------------------------------------------------------------------------------------------
T = []  # (slug, nom, type, pays souverain, unités Natural Earth, code factbook, code ISO3, champs {clé: (texte, sources)})

def t(slug, nom, type_, etat, ne, fb=None, iso=None, **champs):
    T.append(dict(slug=slug, nom=nom, type=type_, etat=etat, ne=ne, fb=fb, iso=iso, champs=champs))

F = ["fb"]
# France
def drom(slug, nom, ne, hist=None, extra=None):
    champs = dict(
        statut=("Département et région d'outre-mer (article 73 de la Constitution) : les lois et règlements nationaux y sont applicables de plein droit.", ["const", "vp", "insee"]),
        rattachement=("Partie intégrante de la République française et région ultrapériphérique de l'Union européenne.", ["const", "ep"]),
        administration=extra or ("Collectivité territoriale française ; le droit commun peut être adapté à sa situation (article 73).", ["const", "vp"]),
    )
    champs["histoire"] = hist or ("Ancienne colonie, devenue département français par la loi du 19 mars 1946.", ["loi46"])
    t(slug, nom, "Département et région d'outre-mer", "France", [ne], **champs)

drom("guadeloupe", "Guadeloupe", "Guadeloupe")
drom("martinique", "Martinique", "Martinique", extra=("Collectivité unique (Assemblée de Martinique) depuis janvier 2016 (loi du 27 juillet 2011).", ["vp"]))
drom("guyane", "Guyane", "French Guiana", extra=("Collectivité unique (Assemblée de Guyane) depuis janvier 2016 (loi du 27 juillet 2011).", ["vp"]))
drom("la-reunion", "La Réunion", "Reunion")
drom("mayotte", "Mayotte", "Mayotte", hist=("Département depuis le 31 mars 2011, après un référendum en 2009.", ["vp"]),
     extra=("« Département-Région de Mayotte », collectivité unique depuis le 1er janvier 2026 (loi du 11 août 2025).", ["vp"]))

COM = ("Collectivité d'outre-mer (article 74 de la Constitution) : statut propre fixé par une loi organique.", ["const", "vp"])
RF = ("Partie de la République française (article 72-3 de la Constitution).", ["const"])
t("saint-pierre-et-miquelon", "Saint-Pierre-et-Miquelon", "Collectivité d'outre-mer", "France", ["Saint Pierre and Miquelon"], "sb", "SPM",
  statut=COM, rattachement=RF,
  histoire=("Peuplé par les Français au début du XVIIe siècle ; dernier vestige des possessions françaises d'Amérique du Nord. Collectivité d'outre-mer depuis 2003.", F),
  economie=("Pêche (principale exportation), soutien financier important de l'État ; monnaie : euro ; tourisme et aquaculture en développement.", F),
  geographie=("Archipel de l'Atlantique Nord, surtout rocheux ; climat froid et humide, brouillards fréquents.", F))
t("saint-barthelemy", "Saint-Barthélemy", "Collectivité d'outre-mer", "France", ["Saint Barthelemy"], "tb", "BLM",
  statut=COM, rattachement=RF,
  administration=("Ancienne commune de Guadeloupe devenue collectivité à part (loi organique du 21 février 2007).", ["vp"]),
  histoire=("Colonisée par la France en 1648, vendue à la Suède en 1784 (d'où le nom de Gustavia), rachetée par la France en 1877.", F),
  economie=("Commerce de luxe hors taxes et tourisme ; dépend des importations.", F),
  geographie=("Île vallonnée des Antilles, entourée de récifs ; climat tropical.", F))
t("saint-martin", "Saint-Martin (partie française)", "Collectivité d'outre-mer", "France", ["Saint Martin"], "rn", "MAF",
  statut=COM, rattachement=("Partie de la République française et région ultrapériphérique de l'Union européenne.", ["const", "ep"]),
  administration=("Collectivité séparée de la Guadeloupe (loi organique du 21 février 2007).", ["vp"]),
  histoire=("Île partagée en 1648 entre la France et les Pays-Bas ; la France en détient environ 61 %. Esclavage aboli en 1848.", F),
  economie=("Très dépendante du tourisme ; dévastée par l'ouragan Irma en 2017.", F))
t("wallis-et-futuna", "Wallis-et-Futuna", "Collectivité d'outre-mer", "France", ["Wallis and Futuna"], "wf", "WLF",
  statut=COM, rattachement=RF,
  histoire=("Peuplé vers 800 av. J.-C. ; missionnaires catholiques français installés à partir de 1837.", F),
  economie=("Économie surtout agricole, très dépendante des subventions françaises et des envois d'argent de Nouvelle-Calédonie.", F),
  geographie=("Îles volcaniques basses du Pacifique ; climat tropical.", F))
t("polynesie-francaise", "Polynésie française", "Collectivité d'outre-mer autonome (« pays d'outre-mer »)", "France", ["French Polynesia"], "fp", "PYF",
  statut=("Collectivité d'outre-mer (article 74), dotée d'une large autonomie ; souvent appelée « pays d'outre-mer ».", ["const", "vp", "fb"]),
  rattachement=RF,
  administration=("Statut fixé par la loi organique du 27 février 2004 ; l'Assemblée de Polynésie est élue au suffrage universel tous les cinq ans ; un président dirige le gouvernement.", ["vp"]),
  histoire=("Archipels peuplés il y a environ 2 000 ans ; Tahiti visitée par les Européens à partir de 1767.", F),
  economie=("Petite économie insulaire fondée sur le tourisme, avec un fort financement français.", F),
  geographie=("Cinq archipels (Société, Marquises, Tuamotu, Gambier, Australes) : 118 îles et atolls, dont 67 habités.", F))
t("nouvelle-caledonie", "Nouvelle-Calédonie", "Collectivité à statut particulier", "France", ["New Caledonia"], "nc", "NCL",
  statut=("Collectivité à statut particulier, régie par le titre XIII de la Constitution (ni département, ni collectivité de l'article 74). Son avenir institutionnel est en discussion.", ["const", "vp", "vpnc"]),
  rattachement=("Partie de la République française.", ["const"]),
  administration=("Trois provinces (accords de Matignon de 1988) et un Congrès ; large autonomie issue de l'accord de Nouméa (1998).", ["vp"]),
  histoire=("Annexée par la France en 1853, colonie pénitentiaire à partir de 1864, territoire d'outre-mer en 1946. Trois référendums ont rejeté l'indépendance (2018, 2020, 2021, ce dernier boycotté en partie).", ["fb", "vp"]),
  particularites=("Accord de Bougival (juillet 2025), complété en janvier 2026 ; sa traduction constitutionnelle a été rejetée par l'Assemblée nationale le 2 avril 2026.", ["vpnc"]),
  economie=("Très grandes réserves de nickel, tourisme, aide française importante ; coût de la vie élevé et inégalités persistantes.", F),
  geographie=("Grande île montagneuse bordée de plaines côtières et îles voisines ; climat tropical.", F))
SANS = ("Territoire sans population permanente, dont le régime et l'organisation sont fixés par la loi (article 72-3 de la Constitution).", ["const"])
t("terres-australes-et-antarctiques-francaises", "Terres australes et antarctiques françaises", "Territoire à statut particulier", "France", ["French Southern and Antarctic Lands"], "fs",
  statut=SANS, rattachement=RF, administration=("Personnalité morale depuis la loi du 21 février 2007 ; statut issu de la loi du 6 août 1955.", ["vp"]),
  population=("Aucun habitant permanent ; seulement des scientifiques, des militaires et des pêcheurs de passage.", F),
  geographie=("Cinq districts : Crozet, Kerguelen, Saint-Paul et Amsterdam, îles Éparses, terre Adélie (en Antarctique, où les revendications sont gelées par le traité de 1959).", F))
t("clipperton", "Clipperton (île de la Passion)", "Possession sans statut de collectivité", "France", ["Clipperton Island"], "ip",
  statut=SANS, rattachement=RF, administration=("Administrée directement par le ministre chargé des Outre-mer.", F),
  population=("Inhabitée.", F),
  histoire=("Annexée par la France en 1855, occupée par le Mexique à partir de 1897, attribuée à la France par un arbitrage en 1931.", F),
  geographie=("Atoll corallien isolé du Pacifique Nord ; climat tropical.", F))

# Royaume-Uni
UK = lambda auto: ("Territoire britannique d'outre-mer" + (" doté d'une autonomie interne" if auto else "") + ". Il ne fait pas partie du Royaume-Uni.", F)
RUK = ("Sous souveraineté britannique ; le monarque britannique est le chef de l'État.", F)
def bot(slug, nom, ne, fb, iso, auto=True, **champs):
    champs.setdefault("statut", UK(auto))
    champs.setdefault("rattachement", RUK)
    t(slug, nom, "Territoire britannique d'outre-mer", "Royaume-Uni", [ne] if ne else [], fb, iso, **champs)

bot("anguilla", "Anguilla", "Anguilla", "av", "AIA",
    histoire=("Colonisée par les Anglais en 1650 ; séparée de Saint-Christophe en 1971, dépendance britannique distincte depuis 1980.", F),
    economie=("Petite économie très dépendante du tourisme, dette publique élevée.", F))
bot("bermudes", "Bermudes", "Bermuda", "bd", "BMU",
    histoire=("Peuplées en 1609 par des naufragés anglais ; autonomes depuis 1620. L'indépendance a été rejetée par référendum en 1995.", F),
    economie=("Tourisme, construction et surtout place financière internationale.", F))
bot("iles-vierges-britanniques", "Îles Vierges britanniques", "British Virgin Islands", "vi", "VGB",
    histoire=("Installation néerlandaise en 1648, annexion anglaise en 1672 ; autonomie accordée en 1967.", F),
    economie=("Tourisme et services financiers ; considérées comme un paradis fiscal ; vulnérables aux ouragans.", F))
bot("iles-caimans", "Îles Caïmans", "Cayman Islands", "cj", "CYM",
    histoire=("Colonisées par les Britanniques aux XVIIIe et XIXe siècles ; restées britanniques à la fin de la fédération des Indes occidentales (1962).", F),
    economie=("Grande place financière offshore : les services pèsent plus de 85 % de l'activité ; tourisme.", F))
bot("iles-turques-et-caiques", "Îles Turques-et-Caïques", "Turks and Caicos Islands", "tk", "TCA",
    histoire=("Rattachées à la Jamaïque jusqu'en 1962 ; gouverneur propre depuis 1973. L'indépendance prévue en 1982 a été abandonnée.", F),
    economie=("Tourisme ; dépendance aux combustibles fossiles.", F))
bot("montserrat", "Montserrat", "Montserrat", "mh", "MSR",
    histoire=("Colonisée en 1632, confirmée britannique en 1783. L'éruption de la Soufrière Hills (depuis 1995) a fait fuir les deux tiers de la population.", F),
    economie=("Infrastructures détruites par le volcan ; reconstruction, nouveau port, géothermie et solaire.", F))
bot("iles-falkland", "Îles Falkland (Malouines)", "Falkland Islands", "fk", "FLK",
    statut=("Territoire britannique d'outre-mer autonome. L'Argentine le revendique.", F),
    histoire=("Le Royaume-Uni y établit une garnison en 1833 ; invasion argentine et guerre en 1982 ; référendum de 2013 : 99,8 % pour rester britanniques.", F),
    economie=("Pêche, tourisme ; découvertes d'hydrocarbures en mer.", F))
bot("gibraltar", "Gibraltar", "Gibraltar", "gi", "GIB",
    statut=("Territoire britannique d'outre-mer autonome. L'Espagne en conteste la souveraineté.", F),
    histoire=("Cédé à la Grande-Bretagne par le traité d'Utrecht (1713) ; en 1967 et 2002, ses habitants ont refusé de quitter le Royaume-Uni ou de partager la souveraineté.", F),
    economie=("Services financiers, activité portuaire et tourisme ; revenu élevé.", F))
bot("sainte-helene-ascension-tristan", "Sainte-Hélène, Ascension et Tristan da Cunha", "Saint Helena", "sh", "SHN", auto=False,
    histoire=("Île découverte par les Portugais en 1502, britannique au XVIIe siècle ; lieu d'exil de Napoléon (1815-1821).", F),
    economie=("Aide financière britannique importante ; activités militaires et pêche sportive.", F),
    geographie=("Trois ensembles d'îles très isolés de l'Atlantique Sud.", F))
bot("pitcairn", "Îles Pitcairn", "Pitcairn Islands", "pc", "PCN", auto=False,
    histoire=("Refuge des mutins du Bounty et de leurs compagnons tahitiens à partir de 1789-1790.", F),
    economie=("Très petite économie (timbres, artisanat, miel), aidée par le Royaume-Uni et l'Union européenne.", F),
    geographie=("Quatre petites îles du Pacifique Sud, une seule habitée.", F))
bot("georgie-du-sud", "Géorgie du Sud-et-les îles Sandwich du Sud", "South Georgia and the Islands", "sx", None, auto=False,
    statut=("Territoire britannique d'outre-mer, également revendiqué par l'Argentine ; administré depuis les Falkland.", F),
    population=("Aucun habitant permanent ; scientifiques à Grytviken.", F),
    histoire=("Sous administration britannique depuis 1908, sauf une brève occupation argentine en 1982.", F))
bot("territoire-britannique-de-l-ocean-indien", "Territoire britannique de l'océan Indien (Chagos)", "British Indian Ocean Territory", "io", None, auto=False,
    statut=("Territoire britannique d'outre-mer. Un traité signé le 22 mai 2025 reconnaît la souveraineté de Maurice, mais il n'est pas en vigueur (discussions en cours en décembre 2026).", ["fb", "chagos"]),
    rattachement=("Administré depuis Londres par un commissaire ; base militaire américano-britannique sur Diego Garcia.", F),
    population=("Aucun habitant permanent ; uniquement le personnel de la base.", F),
    histoire=("Détaché de la colonie de Maurice en 1965 ; l'archipel des Chagos en constitue aujourd'hui l'essentiel.", F))
for slug, nom, ne, fb in [("akrotiri", "Akrotiri (base souveraine, Chypre)", "Akrotiri Sovereign Base Area", "ax"), ("dhekelia", "Dhekelia (base souveraine, Chypre)", "Dhekelia Sovereign Base Area", "dx")]:
    t(slug, nom, "Zone de base souveraine", "Royaume-Uni", [ne], fb,
      statut=("Forme particulière de territoire britannique d'outre-mer, à vocation militaire.", F),
      rattachement=("Souveraineté britannique conservée à l'indépendance de Chypre (traité de 1960).", F),
      administration=("Administrateur qui est aussi le commandant des forces britanniques à Chypre.", F))
CD = ("Dépendance de la Couronne : ne fait pas partie du Royaume-Uni et s'administre elle-même ; le Royaume-Uni assure sa défense et sa représentation internationale.", F)
for slug, nom, ne, fb, iso, hist, eco in [
    ("jersey", "Jersey", "Jersey", "je", "JEY", "Vestige du duché médiéval de Normandie ; occupée par l'Allemagne pendant la Seconde Guerre mondiale.", "Banque et finance offshore, fiscalité faible, tourisme."),
    ("guernesey", "Guernesey", "Guernsey", "gk", "GGY", "Vestige du duché médiéval de Normandie ; occupée par l'Allemagne pendant la Seconde Guerre mondiale.", "Secteur financier important ; fiscalité autonome."),
    ("ile-de-man", "Île de Man", "Isle of Man", "im", "IMN", "Norvégienne jusqu'au XIIIe siècle, puis écossaise et anglaise ; achetée par le gouvernement britannique en 1765.", "Services financiers et tourisme ; revenu élevé."),
]:
    t(slug, nom, "Dépendance de la Couronne britannique", "Royaume-Uni", [ne], fb, iso, statut=CD, histoire=(hist, F), economie=(eco, F))

# États-Unis
def us(slug, nom, type_, ne, fb, iso, statut, **champs):
    champs.setdefault("rattachement", ("Sous souveraineté des États-Unis ; ce n'est pas un État fédéré.", F))
    t(slug, nom, type_, "États-Unis", [ne], fb, iso, statut=(statut, F), **champs)
us("porto-rico", "Porto Rico", "Territoire non incorporé (« commonwealth »)", "Puerto Rico", "rq", "PRI",
   "Territoire non incorporé et organisé des États-Unis, avec le statut de « commonwealth » : autonomie interne et Constitution propre (1952).",
   histoire=("Espagnol à partir de 1493, cédé aux États-Unis en 1898 ; citoyenneté américaine en 1917 ; gouverneurs élus depuis 1948.", F),
   economie=("Industrie et tourisme ; pauvreté élevée, dépendance aux importations d'énergie, ouragans.", F),
   geographie=("Grande île montagneuse des Antilles, plaine côtière au nord ; climat tropical marin.", F))
us("guam", "Guam", "Territoire non incorporé organisé", "Guam", "gq", "GUM", "Territoire non incorporé et organisé des États-Unis.",
   administration=("Relations avec le gouvernement fédéral suivies par le ministère de l'Intérieur (Office of Insular Affairs).", F),
   histoire=("Peuplée vers 1500 av. J.-C. (Chamorros) ; colonie espagnole à partir de 1668.", F),
   economie=("Tourisme et bases militaires américaines.", F),
   geographie=("Île volcanique du Pacifique entourée de récifs ; climat tropical.", F))
us("iles-vierges-americaines", "Îles Vierges américaines", "Territoire non incorporé organisé", "United States Virgin Islands", "vq", "VIR", "Territoire non incorporé et organisé des États-Unis.",
   histoire=("Îles danoises aux XVIIe-XIXe siècles (sucre, esclavage aboli en 1848), achetées par les États-Unis en 1917.", F),
   economie=("Tourisme, rhum ; dette publique élevée ; ouragans.", F))
us("samoa-americaines", "Samoa américaines", "Territoire non incorporé, non organisé", "American Samoa", "aq", "ASM", "Territoire non incorporé et non organisé des États-Unis.",
   administration=("Administré par le ministère de l'Intérieur américain (Office of Insular Affairs).", F),
   histoire=("Peuplées vers 1000 av. J.-C. ; convoitées au XIXe siècle par les puissances occidentales.", F),
   economie=("Tourisme, thon (conserveries) et emploi public.", F),
   geographie=("Cinq îles volcaniques et deux atolls coralliens.", F))
us("mariannes-du-nord", "Îles Mariannes du Nord", "Commonwealth en union politique avec les États-Unis", "Northern Mariana Islands", "cq", "MNP", "« Commonwealth » en union politique avec les États-Unis, sous leur souveraineté.",
   histoire=("Peuplées vers 1500 av. J.-C. ; colonie espagnole à partir de 1668.", F),
   economie=("Tourisme asiatique, dépendance à l'énergie importée.", F))

# Pays-Bas
def pn(slug, nom, ne, fb, iso, **champs):
    champs["statut"] = ("Pays constitutif du royaume des Pays-Bas, autonome pour ses affaires intérieures ; défense et affaires étrangères relèvent du Royaume.", F)
    champs["rattachement"] = ("Membre du royaume des Pays-Bas.", ["fb", "cbs"])
    t(slug, nom, "Pays autonome du royaume des Pays-Bas", "Pays-Bas", [ne], fb, iso, **champs)
pn("aruba", "Aruba", "Aruba", "aa", "ABW", histoire=("Néerlandaise depuis 1636 ; sortie des Antilles néerlandaises en 1986 ; a renoncé à l'indépendance complète en 1990.", F),
   economie=("Très dépendante du tourisme, dette publique élevée.", F))
pn("curacao", "Curaçao", "Curaçao", "uc", "CUW", histoire=("Prise à l'Espagne en 1634, centre de la traite négrière ; pays autonome depuis la dissolution des Antilles néerlandaises (2010).", ["fb", "cbs"]),
   economie=("Tourisme, finance, raffinage du pétrole.", F))
pn("sint-maarten", "Sint Maarten", "Sint Maarten", "nn", "SXM", histoire=("Île de Saint-Martin partagée avec la France depuis 1648 ; pays autonome depuis 2010.", F),
   economie=("Tourisme ; récessions liées aux ouragans et au Covid-19.", F))
t("pays-bas-caribeens", "Pays-Bas caribéens (Bonaire, Saint-Eustache, Saba)", "Communes à statut particulier", "Pays-Bas", ["Caribbean Netherlands"],
  statut=("« Entités publiques » (communes à statut particulier) faisant partie du pays des Pays-Bas lui-même.", ["cbs"]),
  rattachement=("Partie caribéenne des Pays-Bas depuis la dissolution des Antilles néerlandaises, le 10 octobre 2010.", ["cbs"]),
  population=("Au 1er janvier 2025 : Bonaire environ 26 600, Saint-Eustache environ 3 300, Saba environ 2 200.", ["cbs"]))

# Danemark, Norvège
t("groenland", "Groenland", "Territoire autonome du royaume du Danemark", "Danemark", ["Greenland"], "gl", "GRL",
  statut=("Territoire autonome du royaume du Danemark : autonomie interne depuis 1979, élargie après le référendum de 2008.", F),
  rattachement=("Partie du royaume du Danemark. Il a quitté la Communauté européenne en 1985 et reste un « pays et territoire d'outre-mer » associé à l'Union.", F),
  administration=("Parlement du Groenland (Inatsisartut) et gouvernement autonome.", F),
  histoire=("Peuplement inuit ancien, Vikings au Xe siècle, colonisation danoise à partir du XVIIIe siècle ; intégré au royaume en 1953.", F),
  economie=("Pêche (principale exportation), soutien financier danois ; tourisme et ressources minières convoitées.", F),
  geographie=("Plus grande île du monde, couverte de glace à environ 80 % ; climat arctique.", F))
t("iles-feroe", "Îles Féroé", "Territoire autonome du royaume du Danemark", "Danemark", ["Faroe Islands"], "fo", "FRO",
  statut=("Territoire autonome du royaume du Danemark (loi d'autonomie de 1948).", F),
  rattachement=("Partie du royaume du Danemark, hors Union européenne.", F),
  administration=("Autonomie sur la plupart des affaires intérieures et le commerce extérieur ; justice, défense et une partie des affaires étrangères restent danoises.", F),
  histoire=("Vikings au IXe siècle ; liées politiquement au Danemark depuis le XIVe siècle.", F),
  economie=("Saumon et pêche, très faible chômage, secteur informatique en croissance.", F),
  geographie=("Archipel rocheux et découpé de l'Atlantique Nord ; climat doux et brumeux.", F))
t("svalbard", "Svalbard", "Archipel norvégien sous régime de traité", "Norvège", ["Svalbard"], "sv",
  statut=("Territoire norvégien : le traité du 9 février 1920 reconnaît la souveraineté de la Norvège et encadre son exercice.", F),
  rattachement=("Administré par un gouverneur résidant à Longyearbyen, sous l'autorité du ministère de la Justice.", F),
  histoire=("Base baleinière aux XVIIe et XVIIIe siècles ; la Norvège en prend possession en 1925.", F),
  economie=("Charbon (compagnies norvégienne et russe), tourisme et recherche ; réserve mondiale de semences.", F),
  geographie=("Archipel arctique montagneux, en grande partie englacé.", F))
t("jan-mayen", "Jan Mayen", "Île norvégienne", "Norvège", ["Jan Mayen"], "jn",
  statut=("Territoire sous souveraineté norvégienne depuis 1929.", F),
  population=("Aucun habitant permanent.", F),
  geographie=("Île volcanique de l'Arctique ; le Beerenberg est le volcan actif le plus septentrional du monde.", F))
t("ile-bouvet", "Île Bouvet", "Dépendance norvégienne inhabitée", "Norvège", ["Bouvet Island"], "bv",
  statut=("Territoire norvégien inhabité ; réserve naturelle depuis 1971.", F),
  histoire=("Découverte en 1739 ; le Royaume-Uni a renoncé à sa revendication au profit de la Norvège en 1929.", F),
  population=("Inhabitée.", F),
  geographie=("Île volcanique presque entièrement couverte de glaciers, l'une des plus isolées du monde.", F))

# Nouvelle-Zélande
def libre(slug, nom, ne, fb, depuis, hist, eco):
    t(slug, nom, "État en libre association avec la Nouvelle-Zélande", "Nouvelle-Zélande", [ne], fb,
      statut=("Autonome en libre association avec la Nouvelle-Zélande" + depuis + " : pleine compétence sur ses affaires intérieures.", F),
      rattachement=("La Nouvelle-Zélande apporte sur demande une aide en matière de défense et d'affaires étrangères. Ce n'est pas un territoire colonial.", F),
      histoire=(hist, F), economie=(eco, F))
libre("iles-cook", "Îles Cook", "Cook Islands", "cw", "", "Peuplées par des Polynésiens vers l'an 900 ; premiers Européens en 1595.", "Tourisme, coprah et fruits tropicaux.")
libre("niue", "Niue", "Niue", "ne", " depuis 1974", "Peuplée depuis les Samoa puis les Tonga ; James Cook débarque en 1774.", "Forte émigration ; tourisme, agriculture de subsistance, timbres.")
t("tokelau", "Tokelau", "Territoire non autonome de Nouvelle-Zélande", "Nouvelle-Zélande", ["Tokelau"], "tl",
  statut=("Territoire non autonome (au sens de l'ONU) de Nouvelle-Zélande, avec ses propres institutions.", F),
  rattachement=("Fait partie du royaume de Nouvelle-Zélande.", F),
  histoire=("Peuplé vers l'an 1000 ; raids esclavagistes péruviens en 1863.", F),
  economie=("Aide néo-zélandaise et envois d'argent ; énergie surtout solaire.", F),
  geographie=("Trois atolls coralliens bas (Atafu, Nukunonu, Fakaofo).", F))

# Australie
def au(slug, nom, ne, fb, statut, **champs):
    t(slug, nom, "Territoire extérieur australien", "Australie", [ne], fb, statut=(statut, F), **champs)
au("ile-christmas", "Île Christmas", "Christmas Island", "kt", "Territoire extérieur de l'Australie, administré depuis Canberra.",
   histoire=("Annexée par le Royaume-Uni en 1888 (phosphates), transférée à l'Australie en 1958.", F),
   economie=("Phosphates, services publics, centre de rétention de migrants, tourisme.", F))
au("iles-cocos", "Îles Cocos (Keeling)", "Cocos (Keeling) Islands", "ck", "Territoire extérieur de l'Australie, administré depuis Canberra.",
   histoire=("Annexées par le Royaume-Uni en 1857, dominées par la famille Clunies-Ross jusqu'en 1978.", F),
   geographie=("Atolls coralliens bas de l'océan Indien.", F))
au("ile-norfolk", "Île Norfolk", "Norfolk Island", "nf", "Territoire de l'Australie, administré par le gouvernement australien.",
   histoire=("Colonie pénitentiaire britannique par deux fois ; des descendants des mutins du Bounty s'y installent en 1856.", F),
   economie=("Tourisme et réexportations.", F))
au("iles-heard-et-macdonald", "Îles Heard-et-McDonald", "Heard Island and McDonald Islands", "hm", "Territoire extérieur de l'Australie, inhabité.",
   population=("Inhabitées.", F),
   histoire=("Découvertes en 1853-1854 ; transférées par le Royaume-Uni à l'Australie en 1947.", F),
   geographie=("Îles subantarctiques volcaniques, très englacées.", F))

# Portugal, Espagne
def rup(slug, nom, ne, etat, type_, statut):
    t(slug, nom, type_, etat, [ne], statut=(statut, ["ep"]),
      rattachement=(f"Partie intégrante du {etat} et région ultrapériphérique de l'Union européenne." if etat == "Portugal" else "Partie intégrante de l'Espagne et région ultrapériphérique de l'Union européenne.", ["ep"]))
rup("acores", "Açores", "Azores", "Portugal", "Région autonome", "Région autonome du Portugal.")
rup("madere", "Madère", "Madeira", "Portugal", "Région autonome", "Région autonome du Portugal.")
rup("canaries", "Îles Canaries", "Canary Islands", "Espagne", "Communauté autonome", "Communauté autonome d'Espagne.")

# Superficie (km²) et population publiées par le Parlement européen pour les régions ultrapériphériques.
EP = {"acores": (2322, 236488), "canaries": (7447, 2258866), "guadeloupe": (1685, 413791), "guyane": (83751, 291774), "madere": (802, 259440),
      "martinique": (1108, 359419), "la-reunion": (2504, 892102), "mayotte": (367, 329208)}
RATTACHEMENT = {"Royaume-Uni": "Relève de la Couronne britannique, sans faire partie du Royaume-Uni.", "Norvège": "Sous souveraineté norvégienne.",
                "Australie": "Sous souveraineté australienne."}
NOMS = {"Noumea": "Nouméa", "Torshavn": "Tórshavn", "Hagatna": "Hagåtña", "The Settlement": "Flying Fish Cove", "Saint Helier": "Saint-Hélier",
        "Saint Peter Port": "Saint-Pierre-Port", "Grand Turk": "Cockburn Town (île de Grand Turk)", "Episkopi Cantonment": "Base d'Episkopi (commune aux deux zones)"}

# --- Chiffres ------------------------------------------------------------------------------------------------------
def nombre(n):
    return f"{int(round(n)):,}".replace(",", " ")

owid = json.load(open(RACINE / "public/data/raw/OWID_DATA.json"))
fichiers_fb = {pathlib.Path(f).stem: f for f in glob.glob(FB + "/*/*.json")}

def factbook(code):
    d = json.load(open(fichiers_fb[code]))
    g, p = d.get("Geography", {}), d.get("People and Society", {})
    aire = next((v.get("text", "") for k, v in g.get("Area", {}).items() if k.strip() == "total"), "")
    pop = p.get("Population", {}).get("total", p.get("Population", {})).get("text", "")
    cap = d.get("Government", {}).get("Capital", {}).get("name", {}).get("text", "")
    return aire, pop, cap

import re
fiches = {}
for x in T:
    ch = dict(x["champs"])
    slug = x["slug"]
    aire = pop = cap = ""
    if x["fb"]:
        aire, pop, cap = factbook(x["fb"])
    m = re.match(r"([\d,]+) sq km", aire)
    if slug in EP:
        ch["superficie"] = (f"{nombre(EP[slug][0])} km².", ["ep"])
        ch.setdefault("population", (f"{nombre(EP[slug][1])} habitants (annuaire régional Eurostat 2025, repris par le Parlement européen).", ["ep"]))
    elif m:
        ch["superficie"] = (f"{nombre(int(m.group(1).replace(',', '')))} km².", F)
    o = owid.get(x["iso"] or "", {}).get("population")
    mp = re.match(r"([\d,]+)\s*\((\d{4})", pop)
    if o:
        ch.setdefault("population", (f"{nombre(o['v'])} habitants ({o['y']}).", ["owid"]))
    elif mp:
        ch.setdefault("population", (f"{nombre(int(mp.group(1).replace(',', '')))} habitants (estimation {mp.group(2)}).", F))
    cap = re.sub(r"\s*\(.*", "", cap).strip()
    if cap and len(cap) < 30 and not cap.startswith("administered"):
        ch["capitale"] = (NOMS.get(cap, cap) + ".", F)
    if x["slug"] == "montserrat":
        ch["capitale"] = ("Plymouth, abandonnée après l'éruption du volcan ; une nouvelle capitale est en construction.", F)
    if "rattachement" not in ch:
        ch["rattachement"] = (RATTACHEMENT[x["etat"]], ch["statut"][1])
    cles = []
    champs = {}
    for k, (texte, s) in ch.items():
        for i in s:
            if i not in cles:
                cles.append(i)
        champs[k] = {"texte": texte, "s": [cles.index(i) for i in s]}
    fiches[slug] = {"sources": [SOURCES[i] for i in cles], "champs": champs}

# --- Tracés --------------------------------------------------------------------------------------------------------
def simplifier(pts, eps):
    if len(pts) < 3:
        return pts
    (x1, y1), (x2, y2) = pts[0], pts[-1]
    dx, dy = x2 - x1, y2 - y1
    n = math.hypot(dx, dy)
    dmax, imax = 0, 0
    for i in range(1, len(pts) - 1):
        x, y = pts[i]
        d = abs(dy * x - dx * y + x2 * y1 - y2 * x1) / n if n else math.hypot(x - x1, y - y1)
        if d > dmax:
            dmax, imax = d, i
    if dmax <= eps:
        return [pts[0], pts[-1]]
    return simplifier(pts[: imax + 1], eps)[:-1] + simplifier(pts[imax:], eps)

def anneau(r):
    large = max(max(p[0] for p in r) - min(p[0] for p in r), max(p[1] for p in r) - min(p[1] for p in r))
    eps = min(0.02, large / 60)
    milieu = len(r) // 2
    s = simplifier(r[: milieu + 1], eps)[:-1] + simplifier(r[milieu:], eps)
    s = [[round(a, 3), round(b, 3)] for a, b in s]
    return s if len(s) >= 4 else [[round(a, 4), round(b, 4)] for a, b in r]

ne = {f["properties"]["GEOUNIT"]: f for f in json.load(open(NE))["features"]}
# Natural Earth ne sépare pas les Canaries : on isole de l'Espagne les polygones situés au large du Maroc.
iles = [p for f in ne.values() if f["properties"]["ADM0_A3"] == "ESP"
        for p in (f["geometry"]["coordinates"] if f["geometry"]["type"] == "MultiPolygon" else [f["geometry"]["coordinates"]])
        if p[0][0][1] < 30 and p[0][0][0] < -12]
assert iles, "Canaries introuvables"
ne["Canary Islands"] = {"properties": {"LABEL_X": -15.6, "LABEL_Y": 28.3}, "geometry": {"type": "MultiPolygon", "coordinates": iles}}
traits = []
for x in T:
    polys, etiquette = [], None
    for nom in x["ne"]:
        f = ne[nom]
        g = f["geometry"]
        parts = g["coordinates"] if g["type"] == "MultiPolygon" else [g["coordinates"]]
        polys += [[anneau(p[0])] for p in parts]
        etiquette = [round(f["properties"]["LABEL_X"], 3), round(f["properties"]["LABEL_Y"], 3)]
    traits.append({"type": "Feature", "properties": {"slug": x["slug"], "nom": x["nom"], "type": x["type"], "etat": x["etat"], "point": etiquette},
                   "geometry": {"type": "MultiPolygon", "coordinates": polys}})

ecrire = lambda chemin, obj: (RACINE / chemin).write_text(json.dumps(obj, ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8")
ecrire("public/data/raw/OUTRE_MER.json", {"type": "FeatureCollection", "features": traits})
ecrire("public/data/fiches/outremer.json", fiches)
print(len(T), "territoires")
for x in T:
    manque = [k for k in ("statut", "rattachement", "population", "superficie", "economie", "histoire") if k not in fiches[x["slug"]]["champs"]]
    if manque:
        print(" ", x["slug"], "sans :", ", ".join(manque))
