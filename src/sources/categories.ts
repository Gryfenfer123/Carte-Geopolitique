// Les grandes catégories de la page « Sources » et le classement de chaque référence. Sans DOM.

export type RefRegistre = { registre: string; section: string; titre: string; url: string; usage: string; licence: string };

export type CategorieId =
  | "pays" | "genealogie" | "frises" | "groupes" | "indicateurs" | "carte" | "historique" | "sciences" | "culture" | "images" | "site";

export type Categorie = { id: CategorieId; titre: string; quoi: string; pourquoi: string };

/** Une ligne de la page. `groupe` = sous-partie dans la catégorie. */
export type Reference = { categorie: CategorieId; groupe: string; titre: string; url: string; usages: string[]; licence?: string };

export const CATEGORIES: Categorie[] = [
  { id: "pays", titre: "Pays, dossiers et fiches",
    quoi: "Les textes des dossiers, les informations clés de chaque pays, les dirigeants, les langues, les hymnes et les hémicycles.",
    pourquoi: "Chaque information écrite dans une fiche doit pouvoir être retrouvée à son origine : texte officiel, organisme de référence, ou plusieurs sources indépendantes qui concordent." },
  { id: "genealogie", titre: "Arbres généalogiques",
    quoi: "Les personnes, les liens de famille, les dates et les règnes des dynasties.",
    pourquoi: "Une date ou une filiation n'est jamais écrite de mémoire : elle vient d'une source consultée, que l'on peut revérifier." },
  { id: "frises", titre: "Frises chronologiques",
    quoi: "Le découpage des périodes, les événements et les règnes placés sur les frises.",
    pourquoi: "Elles justifient les dates retenues et le découpage enseigné, en particulier là où les historiens ne s'accordent pas." },
  { id: "groupes", titre: "Groupes et organisations",
    quoi: "La composition, l'histoire et le fonctionnement des organisations internationales et des groupes de pays.",
    pourquoi: "Pour la liste des membres ou les règles d'une organisation, elle-même fait autorité : ses sites et ses traités sont pris en priorité." },
  { id: "indicateurs", titre: "Indicateurs et économie",
    quoi: "Les chiffres comparables d'un pays à l'autre (population, richesse, niveau de vie, budgets, monnaies…).",
    pourquoi: "Les statistiques viennent d'organismes qui les calculent de la même façon pour tous les pays, ce qui permet de comparer." },
  { id: "carte", titre: "La carte",
    quoi: "Le fond de carte, les frontières, les mers, les ressources, les infrastructures, les conflits et les calques.",
    pourquoi: "Un tracé affiché engage autant qu'un texte : chaque calque indique d'où viennent ses données et sa licence." },
  { id: "historique", titre: "Carte historique",
    quoi: "Les frontières du passé, les noms des États, leurs familles de couleurs et leurs drapeaux.",
    pourquoi: "Les frontières anciennes sont des reconstitutions : ces sources disent sur quels travaux elles reposent." },
  { id: "sciences", titre: "Sciences (encyclopédie)",
    quoi: "Les schémas et explications de géologie, biologie, santé, chimie et astronomie.",
    pourquoi: "Les agences scientifiques et les manuels universitaires fixent les valeurs et le vocabulaire repris dans les schémas." },
  { id: "culture", titre: "Patrimoine et culture",
    quoi: "Le patrimoine mondial, les Merveilles du monde et les fêtes nationales.",
    pourquoi: "L'organisme qui tient la liste (l'UNESCO, par exemple) ou le texte officiel font foi." },
  { id: "images", titre: "Images et photographies",
    quoi: "Toutes les images du site : auteur, origine, licence et contenus où elles apparaissent.",
    pourquoi: "Créditer les auteurs est obligatoire pour beaucoup de licences, et il faut pouvoir savoir si une image est réutilisable." },
  { id: "site", titre: "Fonctionnement du site",
    quoi: "La présentation, les polices, les textes juridiques, les comptes et la sécurité.",
    pourquoi: "Ces références ne portent pas sur la géopolitique : elles expliquent des choix de fabrication et des obligations légales." },
];

// Registre (nom du fichier docs/sources/<nom>.md) → catégorie et nom de la sous-partie.
const REGISTRES: Record<string, [CategorieId, string]> = {
  acces: ["site", "Comptes et textes juridiques"], accueil: ["site", "Page d'accueil"], actualites: ["pays", "Actualités"],
  anatomie: ["sciences", "Anatomie"], "arbres-completude": ["genealogie", "Complétude des arbres"],
  "arbres-photos": ["images", "Portraits des arbres (relevé)"], arbres: ["genealogie", "Dynasties"],
  astronomie: ["sciences", "Astronomie"], biologie: ["sciences", "Biologie"], carte: ["carte", "Calques et données"],
  cellule: ["sciences", "La cellule"], chimie: ["sciences", "Chimie"], comparateur: ["indicateurs", "Comparateur"],
  design: ["pays", "Informations clés et dirigeants"], devises: ["indicateurs", "Monnaies et taux de change"],
  dossiers: ["pays", "Dossiers"], favoris: ["site", "Favoris"], quiz: ["site", "Quiz"], frises: ["frises", "Frises"], groupes: ["groupes", "Organisations"],
  hemicycles: ["pays", "Hémicycles"], historique: ["historique", "Frontières et noms"],
  historique_drapeaux: ["historique", "Drapeaux"], historique_familles: ["historique", "Familles de couleurs"],
  historique_liens_retires: ["historique", "Corrections"], images: ["images", "Licences vérifiées"],
  indicateurs: ["indicateurs", "Indicateurs"], langues: ["pays", "Langues"], merveilles: ["culture", "Merveilles du monde"],
  onu: ["groupes", "ONU : maintien de la paix"], plans: ["carte", "Plans de villes"], sciences: ["sciences", "Sciences de la Terre et énergie"],
  securite: ["site", "Sécurité"], seisme: ["sciences", "Séismes"], unesco: ["culture", "UNESCO"], volcan: ["sciences", "Volcans"],
};

export function classerRegistre(r: RefRegistre): Reference {
  const [categorie, nom] = REGISTRES[r.registre] ?? ["site", r.registre];
  return { categorie, groupe: r.section ? `${nom} — ${r.section}` : nom, titre: r.titre, url: r.url, usages: r.usage ? [r.usage] : [], licence: r.licence };
}

/** Sources écrites dans le code : le début de leur « usage » dit à quelle partie elles appartiennent. */
export function classerIntegree(si: { titre: string; url: string; usage: string }): Reference {
  const debut = si.usage.split(/ : | \(|, /)[0].trim();
  const categorie: CategorieId =
    /^(Encyclopédie|Biologie|Santé|Chimie)/.test(debut) ? "sciences"
    : /^Carte historique/.test(debut) ? "historique"
    : /^(Carte|Ports|ZEE|Ressources|Régions)/.test(debut) ? "carte"
    : /^Convertisseur/.test(debut) ? "indicateurs"
    : /^(UNESCO|Merveilles|Royaume-Uni)/.test(debut) ? "culture"
    : "pays";
  return { categorie, groupe: debut, titre: si.titre, url: si.url, usages: [si.usage] };
}

/** Une même adresse dans une même sous-partie n'apparaît qu'une fois, avec tous ses usages. */
export function fusionner(refs: Reference[]): Reference[] {
  const vues = new Map<string, Reference>();
  const out: Reference[] = [];
  for (const r of refs) {
    const cle = r.url ? `${r.categorie}|${r.groupe}|${r.url}` : "";
    const deja = cle ? vues.get(cle) : undefined;
    if (!deja) {
      const neuve = { ...r, usages: [...r.usages] };
      if (cle) vues.set(cle, neuve);
      out.push(neuve);
      continue;
    }
    for (const u of r.usages) if (!deja.usages.includes(u)) deja.usages.push(u);
    deja.licence ||= r.licence;
  }
  return out;
}
