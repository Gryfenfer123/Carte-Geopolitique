// Drapeaux des territoires de la carte (demande de Martin, 2026-12-29). Logique pure, sans écran.
// Règle : uniquement un drapeau ou emblème PROPRE au territoire, officiel (sources : docs/sources/carte.md). Un territoire qui n'a
// que le drapeau de son État (Guadeloupe, Svalbard…) n'en a aucun ici : on ne présente pas le drapeau d'un État comme un drapeau local.
// Clé = « slug » de public/data/raw/OUTRE_MER.json ; valeur = [fichier de public/drapeaux/territoires, légende].
export type DrapeauTerritoire = [fichier: string, legende: string];

const OUTRE_MER: Readonly<Record<string, readonly DrapeauTerritoire[]>> = {
  "martinique": [["mq", "Drapeau du territoire"]],
  "polynesie-francaise": [["pf", "Drapeau du territoire"]],
  "nouvelle-caledonie": [["fr", "Drapeau français"], ["nc", "Drapeau kanak (même statut officiel)"]],
  "terres-australes-et-antarctiques-francaises": [["tf", "Drapeau du territoire"]],
  "anguilla": [["ai", "Drapeau du territoire"]],
  "bermudes": [["bm", "Drapeau du territoire"]],
  "iles-vierges-britanniques": [["vg", "Drapeau du territoire"]],
  "iles-caimans": [["ky", "Drapeau du territoire"]],
  "iles-turques-et-caiques": [["tc", "Drapeau du territoire"]],
  "montserrat": [["ms", "Drapeau du territoire"]],
  "iles-falkland": [["fk", "Drapeau du territoire"]],
  "gibraltar": [["gi", "Drapeau du territoire"]],
  "pitcairn": [["pn", "Drapeau du territoire"]],
  "georgie-du-sud": [["gs", "Drapeau du territoire"]],
  "territoire-britannique-de-l-ocean-indien": [["io", "Drapeau du territoire"]],
  "jersey": [["je", "Drapeau du territoire"]],
  "guernesey": [["gg", "Drapeau du territoire"]],
  "ile-de-man": [["im", "Drapeau du territoire"]],
  "porto-rico": [["pr", "Drapeau du territoire"]],
  "guam": [["gu", "Drapeau du territoire"]],
  "iles-vierges-americaines": [["vi", "Drapeau du territoire"]],
  "samoa-americaines": [["as", "Drapeau du territoire"]],
  "mariannes-du-nord": [["mp", "Drapeau du territoire"]],
  "aruba": [["aw", "Drapeau du territoire"]],
  "curacao": [["cw", "Drapeau du territoire"]],
  "sint-maarten": [["sx", "Drapeau du territoire"]],
  "groenland": [["gl", "Drapeau du territoire"]],
  "iles-feroe": [["fo", "Drapeau du territoire"]],
  "iles-cook": [["ck", "Drapeau du territoire"]],
  "niue": [["nu", "Drapeau du territoire"]],
  "tokelau": [["tk", "Drapeau du territoire"]],
  "ile-christmas": [["cx", "Drapeau du territoire"]],
  "ile-norfolk": [["nf", "Drapeau du territoire"]],
  "acores": [["pt-20", "Drapeau du territoire"]],
  "madere": [["pt-30", "Drapeau du territoire"]],
  "canaries": [["ic", "Drapeau du territoire"]],
  "sainte-helene-ascension-tristan": [["sh-hl", "Drapeau de Sainte-Hélène"], ["sh-ac", "Drapeau de l’île de l’Ascension"], ["sh-ta", "Drapeau de Tristan da Cunha"]],
};

/** Drapeaux d'un élément de la carte (liste vide : aucun). Les territoires contestés ne sont pas encore renseignés. */
export const drapeauxDe = (categorie: string, slug: string): readonly DrapeauTerritoire[] =>
  (categorie === "outremer" && Object.hasOwn(OUTRE_MER, slug) && OUTRE_MER[slug]) || [];
