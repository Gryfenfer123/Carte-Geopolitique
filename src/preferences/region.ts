// Formats régionaux, dans la rubrique « Langue et région ». Présentation seulement : rien n'est converti en base.
import { DEFAUTS_REGION, type Preferences } from "./modele";
import { creerFormats } from "./formats";
import { changerPreferences, suivrePreferences } from "./stockage";

type Cle = keyof typeof DEFAUTS_REGION;

function el<K extends keyof HTMLElementTagNameMap>(tag: K, classe?: string, texte?: string): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  if (classe) e.className = classe;
  if (texte !== undefined) e.textContent = texte;
  return e;
}

const fuseaux = (): string[] => (Intl as unknown as { supportedValuesOf?: (k: string) => string[] }).supportedValuesOf?.("timeZone") ?? ["Europe/Paris", "Europe/London", "America/New_York", "Asia/Tokyo"];

export function rubriqueRegion(): HTMLElement {
  const bloc = el("div", "set-section");
  bloc.append(el("h3", undefined, "Formats régionaux"), el("p", "set-help", "Présentation seulement : aucune valeur enregistrée n’est modifiée ni aucune monnaie convertie. S’applique aux écrans que vous ouvrez ensuite."));
  const majs: ((p: Preferences) => void)[] = [];

  const liste = (cle: Cle, titre: string, choix: [string, string][], aide = "") => {
    const champ = el("label", "pref-champ");
    const s = el("select");
    for (const [v, nom] of choix) s.add(new Option(nom, v));
    s.addEventListener("change", () => changerPreferences({ [cle]: s.value } as Partial<Preferences>));
    champ.append(el("strong", undefined, titre));
    if (aide) champ.append(el("span", "set-help", aide));
    champ.append(s);
    bloc.appendChild(champ);
    majs.push((p) => (s.value = p[cle]));
  };

  liste("date", "Format de date", [["site", "Format du site (12 mars 2026)"], ["jma", "JJ/MM/AAAA"], ["mja", "MM/JJ/AAAA"], ["amj", "AAAA-MM-JJ"]]);
  liste("nombre", "Format des nombres et des montants", [["fr", "1 234,56"], ["en", "1,234.56"], ["point", "1 234.56"]]);
  liste("symbole", "Position du symbole monétaire", [["apres", "Après le montant (12 $)"], ["avant", "Avant le montant ($ 12)"]]);
  liste("decimales", "Décimales des montants", [["auto", "Automatique"], ["0", "Aucune"], ["2", "Deux"]], "Les grands montants abrégés (M, Md) gardent leur forme.");

  // Fuseau : liste internationale avec recherche (on tape une ville).
  const champ = el("label", "pref-champ");
  const saisie = el("input");
  saisie.setAttribute("list", "pref-fuseaux");
  saisie.placeholder = "Fuseau horaire automatique";
  const choix = el("datalist");
  choix.id = "pref-fuseaux";
  for (const f of fuseaux()) choix.append(new Option(f));
  const exemple = el("span", "set-help");
  saisie.addEventListener("change", () => {
    const v = saisie.value.trim();
    if (!v) changerPreferences({ fuseau: "auto" });
    else if (fuseaux().includes(v)) changerPreferences({ fuseau: v });
    else exemple.textContent = "Fuseau inconnu : choisissez-en un dans la liste, ou videz le champ.";
  });
  champ.append(el("strong", undefined, "Fuseau horaire"), el("span", "set-help", "Tapez une ville (ex. Europe/Paris, Asia/Tokyo). Champ vide : automatique."), saisie, choix, exemple);
  bloc.appendChild(champ);
  majs.push((p) => {
    saisie.value = p.fuseau === "auto" ? "" : p.fuseau;
    exemple.textContent = "Maintenant : " + creerFormats(p).instant(new Date(), { day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" });
  });

  liste("distance", "Distances", [["km", "Kilomètres (km)"], ["mi", "Miles (mi)"]], "Le site n’affiche pas encore de distance calculée : les distances écrites dans les textes ne sont pas converties.");
  liste("surface", "Superficies", [["km2", "Kilomètres carrés (km²)"], ["mi2", "Miles carrés (mi²)"]], "Pays, subdivisions, zones maritimes et États historiques. Les textes rédigés ne sont pas convertis.");

  const reset = el("button", "btn-small", "Réinitialiser les formats");
  reset.type = "button";
  reset.addEventListener("click", () => changerPreferences(DEFAUTS_REGION));
  bloc.appendChild(reset);
  suivrePreferences((p) => majs.forEach((f) => f(p)));
  return bloc;
}
