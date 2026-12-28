// Lecture du texte « Infos clés » d'un pays (champ libre `countries.key_info`). Logique pure (aucun accès à la page).
//
// Format écrit à la main par Martin, une information par ligne :
//   Monnaie : Couronne islandaise
//   Fête nationale : 17 juin
//   Langue(s) parlée(s) : Islandais
//   Hymne national : Ísland ögrum skorið (« Islande, aux flancs découpés »)
// POURQUOI on ne change pas le format : le texte reste modifiable tel quel dans la fiche (même champ, même enregistrement) ;
// la carte du pays se contente de le LIRE pour l'afficher en lignes lisibles.

export type GenreFait = "monnaie" | "fete" | "langues" | "hymne" | "autre";

export interface Fait {
  /** Libellé tel qu'écrit (vide pour une ligne libre sans « : »). */
  libelle: string;
  valeur: string;
  genre: GenreFait;
}

function genreDe(libelle: string): GenreFait {
  // Sans accents ni ponctuation, en minuscules : « Fête nationale », « fete nationale » et « FÊTE NATIONALE » se valent.
  const n = libelle
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z]/g, "");
  if (n.startsWith("monnaie") || n.startsWith("devise")) return "monnaie";
  if (n.startsWith("fetenationale") || n === "fete") return "fete";
  if (n.startsWith("langue")) return "langues";
  if (n.startsWith("hymne")) return "hymne"; // « Hymne national » (et la faute « Hymne nationale » déjà saisie pour l'Iran)
  return "autre";
}

export function lireInfosCles(texte: string): Fait[] {
  const faits: Fait[] = [];
  for (const brut of texte.split(/\r?\n/)) {
    const ligne = brut.trim();
    if (!ligne) continue;
    const m = /^([^:：]{1,48}?)\s*[:：]\s*(.*)$/.exec(ligne);
    if (m) {
      const valeur = m[2].trim();
      if (!valeur) continue; // « Fête nationale : » sans valeur : rien à afficher
      faits.push({ libelle: m[1].trim(), valeur, genre: genreDe(m[1]) });
    } else {
      faits.push({ libelle: "", valeur: ligne, genre: "autre" });
    }
  }
  return faits;
}
