// Entrée de l'outil « Comparer des monnaies » depuis la carte du pays : un bouton dans la ligne « Monnaie » des infos clés.
// Ajouté de l'extérieur (la carte du pays n'est pas modifiée). L'écran lui-même n'est chargé qu'au premier clic.
import type { SupabaseClient } from "@supabase/supabase-js";
import { uneSeuleFois } from "./chargementDiffere";

export function initDevisesCarte(supabase: SupabaseClient, echec: () => void) {
  let table: Promise<Record<string, string[]>> | null = null;
  const lireTable = () =>
    (table ??= fetch(import.meta.env.BASE_URL + "data/raw/devises_pays.json")
      .then((r) => (r.ok ? (r.json() as Promise<Record<string, string[]>>) : Promise.reject(new Error(String(r.status)))))
      .catch((e) => ((table = null), Promise.reject(e))));
  const charger = uneSeuleFois(async () => (await import("./devises")).initDevises(supabase), echec);

  let codes: string[] = [];
  const bouton = document.createElement("button");
  bouton.type = "button";
  bouton.className = "devises-ouvrir";
  bouton.innerHTML = `Taux et conversion<span aria-hidden="true">→</span>`;
  bouton.addEventListener("click", () => void charger().then((e) => e.ouvrir(codes[0], codes)).catch(() => {}));

  // La carte redessine ses lignes à chaque ouverture ou modification : on replace le bouton quand il le faut.
  function placer() {
    const faits = document.querySelector<HTMLElement>('#fiche-panel [data-sec="infos"] .card-facts');
    if (!faits) return;
    if (!codes.length) return bouton.remove();
    const ligne = faits.querySelector('.card-fact[data-genre="monnaie"] .card-fact-txt');
    if (ligne) {
      if (bouton.parentElement !== ligne) ligne.appendChild(bouton);
    } else if (bouton.previousElementSibling !== faits) faits.after(bouton);
  }
  let surveille = false;
  let demande = 0;

  return {
    pays(isoA3: string) {
      const numero = ++demande;
      codes = [];
      bouton.remove();
      const faits = document.querySelector('#fiche-panel [data-sec="infos"] .card-facts');
      if (faits && !surveille) {
        surveille = true;
        new MutationObserver(placer).observe(faits, { childList: true });
      }
      void lireTable()
        .then((t) => {
          if (numero !== demande) return;
          codes = t[isoA3] ?? [];
          placer();
        })
        .catch(() => {});
    },
  };
}
