// Actualités : des LIENS vers des articles et des posts, rattachés à des pays. Rien du contenu des médias n'est recopié.
// Logique pure, sans écran ni base.
export type Actu = { id: string; url: string; titre: string; source: string; publie_le: string | null; pays: string[] };
export type Saisie = Omit<Actu, "id">;

const MEDIAS: [string, string][] = [
  ["rfi.fr", "RFI"],
  ["france24.com", "France 24"],
  ["courrierinternational.com", "Courrier international"],
];

/** Nom du média d'après l'adresse : connu, sinon le nom du site. Vide si l'adresse n'est pas lisible. */
export function sourceDepuis(url: string): string {
  let hote: string;
  try {
    hote = new URL(url.trim()).hostname.replace(/^www\./, "");
  } catch {
    return "";
  }
  return MEDIAS.find(([d]) => hote === d || hote.endsWith("." + d))?.[1] ?? hote;
}

/** Ce qui manque pour enregistrer, en clair ; chaîne vide si tout va bien. */
export function refus(s: Saisie): string {
  if (!/^https?:\/\/\S+\.\S+/i.test(s.url)) return "Collez une adresse complète, qui commence par https://";
  if (s.url.length > 2000) return "Cette adresse est trop longue.";
  if (!s.titre || s.titre.length > 300) return "Écrivez un titre (300 caractères au plus).";
  if (!s.source || s.source.length > 100) return "Indiquez le média (100 caractères au plus).";
  if (!s.pays.length) return "Choisissez au moins un pays.";
  return "";
}

/** Les plus récentes d'abord ; sans date, à la fin. */
export function trier(liste: Actu[]): Actu[] {
  return [...liste].sort((a, b) => (b.publie_le ?? "").localeCompare(a.publie_le ?? ""));
}

export function dateLisible(iso: string | null): string {
  if (!iso) return "";
  const d = new Date(iso + "T12:00:00");
  return Number.isNaN(d.getTime()) ? "" : d.toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" });
}
