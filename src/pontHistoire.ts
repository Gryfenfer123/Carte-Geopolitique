// Pont entre les frises chronologiques et la vue historique (demande de Martin, 2026-12-27) : ce que chaque écran affiche de l'autre.
// Les deux écrans ne se connaissent pas : ils appellent ce module, et main.ts lui dit comment ouvrir l'un et l'autre.

import type { SupabaseClient } from "@supabase/supabase-js";
import { chargerDonnees } from "./historiqueVue";
import { nomAffiche, nomDeLigne, formatAnnee, formatPeriode } from "./historiqueModel";
import { ouvrirFicheDifferee } from "./historiqueFicheLien";
import { etatsAutourDe, paysDeLUnite, UNITES_PAR_PAYS } from "./pontHistoireModel";
import type { Boite } from "./historiqueComparaisonModel";

type Liens = {
  supabase: SupabaseClient;
  nomPays: (iso: string) => string | null;
  ouvrirFrise: (friseId: string, eventId: string) => Promise<void>;
  fermerFrise: () => void;
  ouvrirVue: (annee: number, boite: Boite | null) => Promise<void>;
};

let liens: Liens | null = null;
export function brancherPont(l: Liens): void {
  liens = l;
}

function creer<K extends keyof HTMLElementTagNameMap>(balise: K, classe: string, texte?: string): HTMLElementTagNameMap[K] {
  const e = document.createElement(balise);
  e.className = classe;
  if (texte !== undefined) e.textContent = texte;
  return e;
}
function bouton(texte: string, classe: string, surClic: () => void): HTMLButtonElement {
  const b = creer("button", classe, texte);
  b.type = "button";
  b.addEventListener("click", surClic);
  return b;
}

/** Bouton « ← Retour à la frise » posé sur la carte historique quand on y arrive depuis une frise. */
function boutonRetour(friseId: string, eventId: string): void {
  document.getElementById("pont-retour")?.remove();
  const vue = document.getElementById("historical-view");
  if (!vue) return;
  const b = bouton("← Retour à la frise", "btn-primary pont-retour", () => {
    b.remove();
    document.getElementById("historical-view-close")?.click();
    void liens?.ouvrirFrise(friseId, eventId);
  });
  b.id = "pont-retour";
  vue.append(b);
  document.getElementById("historical-view-close")?.addEventListener("click", () => b.remove(), { once: true });
}

async function voirCarte(annee: number, boite: Boite | null, friseId: string, eventId: string): Promise<void> {
  liens?.fermerFrise();
  await liens?.ouvrirVue(annee, boite);
  boutonRetour(friseId, eventId);
}

/** États principaux de chaque lignée (liste sourcée). Sans elle, le lien marche quand même, classé par superficie. */
function principauxDesLignees(): Promise<Set<string>> {
  return fetch(import.meta.env.BASE_URL + "data/historique/familles_sources.json")
    .then((r) => r.json())
    .then((f: { familles: Record<string, { principaux: string[] }> }) => new Set(Object.values(f.familles).flatMap((x) => x.principaux)))
    .catch(() => new Set<string>());
}

/** Dans la carte d'un événement d'une frise de pays : « Vue historique » (fiche des États de l'année, ou la carte). */
export function blocVueHistorique(ownerType: string, ownerId: string, annee: number, friseId: string, eventId: string): HTMLElement {
  const bloc = creer("div", "pont-bloc");
  if (ownerType !== "country" || !liens) return bloc;
  bloc.append(creer("p", "pont-titre", `Vue historique · ${formatAnnee(annee)}`));
  const rang = creer("div", "tl-card-actions");
  rang.append(bouton("Voir la carte à cette date", "btn-small", () => void voirCarte(annee, null, friseId, eventId)));
  bloc.append(rang);
  const unites = UNITES_PAR_PAYS[ownerId];
  if (!unites) return bloc;
  void Promise.all([chargerDonnees(), principauxDesLignees()])
    .then(([{ index, nomsFr, couleurs }, principaux]) => {
      if (!couleurs) return;
      const lignes = index.lignes.map((l) => ({ meta: l[0], nomSource: nomDeLigne(index, l), debut: l[1], fin: l[2], aire: l[5] }));
      for (const { etat, annee: an, debut, fin } of etatsAutourDe(lignes, couleurs.unite_de, unites, annee, principaux)) {
        rang.append(
          bouton(`Fiche : ${nomAffiche(nomsFr, etat.nomSource)} (${formatPeriode(debut, fin)}) →`, "btn-small tl-primary", () => {
            void ouvrirFicheDifferee(
              { meta: etat.meta, annee: an },
              { voirSurLaCarte: (v) => void voirCarte(v.annee, v.boite, friseId, eventId), retour: { libelle: "← Retour à la frise" } },
            );
          }),
        );
      }
    })
    .catch((e) => console.warn("Pont frise → vue historique", e));
  return bloc;
}

type Evenement = { id: string; titre: string; annee: number; friseId: string; iso: string };

async function evenementsDesFrises(pays: string[], debut: number, fin: number): Promise<Evenement[]> {
  const supabase = liens!.supabase;
  const frises = await supabase.from("dossier_entries").select("id, owner_id").eq("type", "frise").eq("owner_type", "country").in("owner_id", pays);
  if (frises.error) throw frises.error;
  const isoDe = new Map((frises.data as { id: string; owner_id: string }[]).map((f) => [f.id, f.owner_id]));
  if (!isoDe.size) return [];
  const places = await supabase
    .from("timeline_placements")
    .select("frise_entry_id, timeline_events!inner(id, title, date_year)")
    .in("frise_entry_id", [...isoDe.keys()])
    .gte("timeline_events.date_year", debut)
    .lte("timeline_events.date_year", fin);
  if (places.error) throw places.error;
  const vus = new Map<string, Evenement>();
  for (const p of places.data as unknown as { frise_entry_id: string; timeline_events: { id: string; title: string; date_year: number } }[]) {
    const e = p.timeline_events;
    if (!vus.has(e.id)) vus.set(e.id, { id: e.id, titre: e.title, annee: e.date_year, friseId: p.frise_entry_id, iso: isoDe.get(p.frise_entry_id)! });
  }
  return [...vus.values()].sort((a, b) => a.annee - b.annee);
}

/**
 * Section de la fiche d'un État : les événements des frises du pays pendant l'existence de l'État. Null si aucun pays n'est lié.
 * `avantDeQuitter` ferme la fiche quand on part vers la frise.
 */
export function sectionFrises(nomSource: string, debut: number, fin: number, avantDeQuitter: () => void): HTMLElement | null {
  if (!liens) return null;
  const section = creer("section", "fe-section");
  section.append(creer("h3", "", "Sur la frise chronologique"));
  const message = creer("p", "fe-note", "Recherche des événements…");
  section.append(message);
  void chargerDonnees()
    .then(async ({ couleurs }) => {
      const pays = paysDeLUnite(couleurs?.unite_de[nomSource] ?? "");
      if (!pays.length) return void section.remove();
      const evenements = await evenementsDesFrises(pays, debut, fin);
      if (!evenements.length) {
        message.textContent = "Aucun événement de tes frises ne tombe pendant l'existence de cet État.";
        return;
      }
      const noms = [...new Set(evenements.map((e) => liens!.nomPays(e.iso) ?? e.iso))].join(", ");
      message.textContent = `Événements de tes frises (${noms}) datés de l'existence de cet État. Un clic ouvre la frise sur l'événement.`;
      const liste = creer("ol", "fe-membres");
      for (const ev of evenements) {
        const b = bouton("", "fe-membre", () => {
          avantDeQuitter();
          void liens!.ouvrirFrise(ev.friseId, ev.id);
        });
        b.append(creer("span", "fe-membre-nom", ev.titre), creer("span", "fe-membre-periode", formatAnnee(ev.annee)));
        const li = document.createElement("li");
        li.append(b);
        liste.append(li);
      }
      section.append(liste);
    })
    .catch((e) => {
      console.warn("Pont vue historique → frise", e);
      message.textContent = "Impossible de lire les frises (connexion réseau ?).";
    });
  return section;
}
