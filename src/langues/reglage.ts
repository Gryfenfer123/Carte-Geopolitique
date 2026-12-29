// Choix de la langue : rubrique « Langue du site » des Paramètres, mémorisé dans le navigateur et,
// quand on est connecté, dans le compte (métadonnées Supabase Auth). Français par défaut.
import type { SupabaseClient } from "@supabase/supabase-js";
import { LANGUES, connue } from "./langues";
import { preparer, type Textes } from "./traduire";
import { appliquer, traduireMessages } from "./ecran";
import "./langues.css";

const CLE = "atlas-langue";
const CLE_META = "langue";
const fichiers = import.meta.glob<Textes>("./textes/*.json", { import: "default" });

let demandee = "fr";
let changer: (code: string) => void = () => {};
let choix: HTMLSelectElement | null = null;

function memorisee(): string {
  try { const c = localStorage.getItem(CLE); return connue(c) ? c : "fr"; } catch { return "fr"; }
}

/** Noms officiels des pays dans chaque langue (base Unicode CLDR, fournie par le navigateur). */
function nomsDesPays(code: string): [string, string][] {
  const fr = new Intl.DisplayNames("fr", { type: "region", fallback: "none" });
  const cible = new Intl.DisplayNames(code, { type: "region", fallback: "none" });
  const A = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  const paires: [string, string][] = [];
  for (const a of A) for (const b of A) {
    const nom = fr.of(a + b), traduit = nom && cible.of(a + b);
    if (nom && traduit && nom !== traduit) paires.push([nom, traduit]);
  }
  return paires;
}

async function poser(code: string): Promise<void> {
  demandee = code;
  const charger = fichiers[`./textes/${code}.json`];
  let dico = null;
  if (charger) {
    try { dico = preparer(await charger(), nomsDesPays(code)); }
    catch (e) { console.error("Langue non chargée :", code, e); }
  }
  if (demandee !== code) return; // un autre choix a été fait pendant le chargement
  const l = LANGUES.find((x) => x.code === code)!;
  document.documentElement.lang = code;
  document.documentElement.dir = l.sens ?? "ltr";
  if (choix) choix.value = code;
  appliquer(dico);
}

function garder(code: string): void {
  try { localStorage.setItem(CLE, code); } catch { /* vaut pour cette visite */ }
}

/** Rubrique à placer dans le panneau Paramètres. */
export function rubriqueLangue(): HTMLElement {
  const s = document.createElement("section");
  s.className = "set-section set-langue";
  const titre = document.createElement("h3");
  titre.textContent = "Langue du site";
  const aide = document.createElement("p");
  aide.className = "set-help";
  aide.textContent = "L'interface du site est affichée dans la langue choisie. Les fiches, dossiers, frises et arbres restent en français tant qu'ils ne sont pas traduits.";
  choix = document.createElement("select");
  choix.className = "set-role";
  choix.setAttribute("translate", "no"); // chaque langue garde son propre nom
  choix.setAttribute("aria-label", "Langue / Language");
  for (const l of LANGUES) choix.add(new Option(l.nom, l.code));
  choix.value = demandee;
  choix.addEventListener("change", () => changer(choix!.value));
  s.append(titre, aide, choix);
  return s;
}

export function initLangues(supabase: SupabaseClient): void {
  let connecte = false;
  changer = (code: string) => {
    garder(code);
    void poser(code);
    if (connecte) void supabase.auth.updateUser({ data: { [CLE_META]: code } }).then(({ error }) => {
      if (error) console.error("Langue non enregistrée dans le compte :", error);
    });
  };
  traduireMessages();
  supabase.auth.onAuthStateChange((_e, session) => {
    connecte = !!session;
    const duCompte = session?.user.user_metadata?.[CLE_META];
    if (connue(duCompte) && duCompte !== demandee) { garder(duCompte); void poser(duCompte); }
  });
  const depart = memorisee();
  if (depart !== "fr") void poser(depart);
}
