// Arbre de l'évolution du vivant : la structure (qui est apparenté à qui), la mise en place du dessin et la parenté.
// Logique pure, sans écran. La structure est une constante du code (protégée) ; les textes sont dans
// public/data/sciences/vivant.json. Sources des emboîtements : docs/sources/sciences.md.
export type Noeud = { cle: string; enfants?: Noeud[] };

const n = (cle: string, ...enfants: Noeud[]): Noeud => (enfants.length ? { cle, enfants } : { cle });

export const ARBRE: Noeud = n(
  "vivant",
  n("bacteries"),
  n("archees"),
  n(
    "eucaryotes",
    n(
      "opisthochontes",
      n("champignons"),
      n(
        "animaux",
        n("eponges"),
        n("cnidaires"),
        n(
          "bilateriens",
          n("protostomiens", n("ecdysozoaires", n("arthropodes"), n("nematodes")), n("lophotrochozoaires", n("mollusques"), n("annelides"))),
          n(
            "deuterostomiens",
            n("echinodermes"),
            n(
              "chordes",
              n(
                "vertebres",
                n("chondrichtyens"),
                n("actinopterygiens"),
                n(
                  "sarcopterygiens",
                  n(
                    "tetrapodes",
                    n("amphibiens"),
                    n(
                      "amniotes",
                      n("mammiferes", n("monotremes"), n("theriens", n("marsupiaux"), n("placentaires", n("primates", n("hominides"))))),
                      n("sauropsides", n("lepidosauriens"), n("archelosauriens", n("tortues"), n("archosauriens", n("crocodiliens"), n("oiseaux")))),
                    ),
                  ),
                ),
              ),
            ),
          ),
        ),
      ),
    ),
    n("plantes-vertes", n("plantes-terrestres", n("mousses"), n("plantes-vasculaires", n("fougeres"), n("plantes-graines", n("gymnospermes"), n("angiospermes"))))),
  ),
);

/** Du tronc jusqu'au groupe demandé (les deux compris) ; vide si le groupe n'existe pas. */
export function lignee(cle: string, depuis: Noeud = ARBRE): string[] {
  if (depuis.cle === cle) return [depuis.cle];
  for (const e of depuis.enfants ?? []) {
    const suite = lignee(cle, e);
    if (suite.length) return [depuis.cle, ...suite];
  }
  return [];
}

export function toutes(depuis: Noeud = ARBRE): string[] {
  return [depuis.cle, ...(depuis.enfants ?? []).flatMap(toutes)];
}

/** Dernier groupe commun à deux lignées : plus il est loin du tronc, plus la parenté est proche. */
export function ancetreCommun(a: string, b: string): { cle: string; profondeur: number } {
  const x = lignee(a);
  const y = lignee(b);
  let i = 0;
  while (i < x.length && x[i] === y[i]) i++;
  return { cle: x[i - 1] ?? ARBRE.cle, profondeur: i - 1 };
}

export type Place = { cle: string; x: number; y: number; parent: string | null; branches: number; ouvert: boolean };

/** Position de chaque groupe visible : une colonne par niveau, une ligne par extrémité de branche. */
export function placer(ouverts: ReadonlySet<string>, colonne: number, ligne: number): { places: Place[]; largeur: number; hauteur: number } {
  const places: Place[] = [];
  let rang = 0;
  let max = 0;
  const poser = (noeud: Noeud, profondeur: number, parent: string | null): number => {
    const enfants = noeud.enfants ?? [];
    const ouvert = ouverts.has(noeud.cle) && enfants.length > 0;
    max = Math.max(max, profondeur);
    const ys = ouvert ? enfants.map((e) => poser(e, profondeur + 1, noeud.cle)) : [];
    const y = ouvert ? (ys[0] + ys[ys.length - 1]) / 2 : rang++ * ligne + ligne / 2;
    places.push({ cle: noeud.cle, x: profondeur * colonne, y, parent, branches: enfants.length, ouvert });
    return y;
  };
  poser(ARBRE, 0, null);
  return { places, largeur: (max + 1) * colonne, hauteur: rang * ligne };
}
