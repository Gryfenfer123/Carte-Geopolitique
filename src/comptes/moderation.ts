// Écrans de la validation : « À valider » et « Journal » (Paramètres, modérateurs et administrateurs), « Mes propositions » (Mon compte).
// La vraie barrière est la base (supabase/acces/acces_v6.sql) : ces écrans ne font que lire et appeler ses fonctions.
// Tout texte venant de la base est posé avec textContent, jamais interprété.
// Tant que la migration n'est pas passée, les tables n'existent pas : chaque écran le dit simplement, sans erreur.
import type { SupabaseClient } from "@supabase/supabase-js";
import { ACTION_LIBELLE, STATUT_LIBELLE, aMontrer, changements, encoreOuverte, enCsv, erreurValidation, resume, titre, type Contribution, type Ligne } from "./moderationModele";
import "./moderation.css";

const LOT = 50;
const COLONNES = "id, at, author, action, table_name, label, before, after, statut, reviewed_by, reviewed_at, note";
const CONTRIBUTION = `id, author, label, status, opened_at, last_action_at, note, journal_modifications!inner(${COLONNES})`;

function n<K extends keyof HTMLElementTagNameMap>(tag: K, classe?: string, texte?: string) {
  const e = document.createElement(tag);
  if (classe) e.className = classe;
  if (texte !== undefined) e.textContent = texte;
  return e;
}
function bouton(texte: string, classe = "set-btn") {
  const b = n("button", classe, texte);
  b.type = "button";
  return b;
}
const quand = (iso: string) =>
  globalThis.atlasFormats?.instant(new Date(iso), { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }) ??
  new Date(iso).toLocaleString("fr-FR", { dateStyle: "medium", timeStyle: "short" });

/** Comptes ayant laissé une trace dans le journal, et la façon de les nommer. */
async function auteurs(supabase: SupabaseClient): Promise<{ liste: [string, string][]; nom: (id: string | null) => string }> {
  const { data } = await supabase.rpc("auteurs_contributions");
  const liste = ((data ?? []) as { id: string; nom: string | null }[]).map((p): [string, string] => [p.id, p.nom || "Compte sans nom"]);
  const m = new Map(liste);
  return { liste, nom: (id) => (id && m.get(id)) || "Compte supprimé" };
}

/** Avant / après d'une action. */
function detail(l: Ligne): HTMLElement {
  const li = n("li", "mod-ligne");
  li.append(n("strong", undefined, `${ACTION_LIBELLE[l.action]} — ${l.label ?? "élément"}`));
  const ch = changements(l);
  if (!ch.length) li.append(n("p", "set-help", "Aucun détail à afficher."));
  for (const c of ch) {
    const bloc = n("div", "mod-champ");
    bloc.append(n("span", "mod-nom", c.champ));
    if (l.action !== "ajout" && c.avant) bloc.append(n("del", "mod-avant", c.avant));
    if (l.action !== "suppression") bloc.append(n("ins", "mod-apres", c.apres || "(vide)"));
    li.append(bloc);
  }
  return li;
}

/** Bloc repliable ; le contenu n'est construit qu'à l'ouverture (une contribution peut compter des centaines de lignes). */
function details(titre: string, lignes: Ligne[]): HTMLDetailsElement {
  const d = n("details", "mod-details");
  d.append(n("summary", undefined, titre));
  d.addEventListener("toggle", () => {
    if (!d.open || d.querySelector("ul")) return;
    const ul = n("ul", "mod-lignes");
    ul.append(...lignes.map(detail));
    d.append(ul);
  });
  return d;
}

/** Nombre de contributions en attente ; 0 si la validation n'est pas encore en service. */
export async function compterAValider(supabase: SupabaseClient): Promise<number> {
  const { count, error } = await supabase.from("contributions").select("id, journal_modifications!inner(id)", { count: "exact", head: true })
    .eq("status", "en_attente").eq("journal_modifications.statut", "en_attente");
  return error ? 0 : count ?? 0;
}

export async function dessinerValidation(supabase: SupabaseClient, zone: HTMLElement, compteur: (n: number) => void, traite: () => void): Promise<void> {
  const s = n("section", "set-section");
  s.append(n("h3", undefined, "Contributions à valider"));
  const [rep, { nom }, total] = await Promise.all([
    supabase.from("contributions").select(CONTRIBUTION).eq("status", "en_attente").eq("journal_modifications.statut", "en_attente").order("last_action_at").limit(LOT),
    auteurs(supabase),
    compterAValider(supabase),
  ]);
  compteur(total);
  if (rep.error) { s.append(n("p", "set-help", "La validation des contributions n'est pas encore en service.")); zone.replaceChildren(s); return; }
  const liste = (rep.data as unknown as Contribution[]).filter(aMontrer);
  if (!liste.length) { s.append(n("p", "set-help", "Rien à valider.")); zone.replaceChildren(s); return; }
  s.append(n("p", "set-help", `Rien de ceci n'est visible sur le site tant que tu n'as pas validé.${total > liste.length ? ` Les ${liste.length} plus anciennes sur ${total}.` : ""}`));
  const recharger = () => { void dessinerValidation(supabase, zone, compteur, traite); traite(); };
  const ul = n("ul", "set-users");
  for (const c of liste) {
    const lignes = [...c.journal_modifications].sort((a, b) => a.id - b.id);
    const li = n("li", "set-user");
    const id = n("div", "set-user-id");
    id.append(n("strong", undefined, titre(c)), n("span", undefined, `${nom(c.author)} · ${quand(c.last_action_at)} · ${resume(lignes)}`));
    if (encoreOuverte(c.last_action_at, Date.now())) id.append(n("span", undefined, "Modifiée il y a moins de 30 minutes : l'auteur y travaille peut-être encore."));
    const motif = n("input", "mod-motif");
    motif.type = "text"; motif.maxLength = 500; motif.placeholder = "Motif du refus (facultatif)"; motif.setAttribute("aria-label", "Motif du refus");
    const msg = n("p", "set-user-msg");
    msg.setAttribute("role", "status");
    const actions = n("div", "set-user-actions");
    const oui = bouton("Valider"), non = bouton("Refuser", "set-btn set-btn-quiet");
    let forcer = false;
    const traiter = async (valider: boolean) => {
      oui.disabled = non.disabled = true;
      const { error } = valider
        ? await supabase.rpc("valider_contribution", { p_id: c.id, p_vu: c.last_action_at, p_forcer: forcer })
        : await supabase.rpc("refuser_contribution", { p_id: c.id, p_note: motif.value.trim() || null });
      if (!error) return recharger();
      const e = erreurValidation(error);
      msg.className = "set-user-msg set-error";
      msg.textContent = e.texte;
      if (e.forcable) { forcer = true; oui.textContent = "Valider quand même"; }
      oui.disabled = non.disabled = false;
    };
    oui.addEventListener("click", () => void traiter(true));
    non.addEventListener("click", () => void traiter(false));
    actions.append(oui, non, motif);
    li.append(id, details("Voir le détail", lignes), msg, actions);
    ul.append(li);
  }
  s.append(ul);
  zone.replaceChildren(s);
}

function choix(titre: string, options: [string, string][], change: () => void): HTMLSelectElement {
  const s = n("select", "set-role");
  s.setAttribute("aria-label", titre);
  for (const [v, t] of options) { const o = n("option", undefined, t); o.value = v; s.append(o); }
  s.addEventListener("change", change);
  return s;
}

export async function dessinerJournal(supabase: SupabaseClient, zone: HTMLElement): Promise<void> {
  const s = n("section", "set-section");
  s.append(n("h3", undefined, "Journal des modifications"), n("p", "set-help", "Tout ce qui a été ajouté, modifié ou supprimé sur le site. Ce registre ne s'efface pas."));
  const { liste: comptes, nom } = await auteurs(supabase);
  const ul = n("ul", "mod-journal");
  const etat = n("p", "set-help");
  const plus = bouton("Afficher la suite", "set-btn set-btn-quiet"), csv = bouton("Exporter pour un tableur", "set-btn set-btn-quiet");
  let dernier: number | null = null;
  let tour = 0;

  const requete = (limite: number, avant: number | null) => {
    let q = supabase.from("journal_modifications").select(COLONNES).order("id", { ascending: false }).limit(limite);
    if (fStatut.value) q = q.eq("statut", fStatut.value);
    if (fAction.value) q = q.eq("action", fAction.value);
    if (fAuteur.value) q = q.eq("author", fAuteur.value);
    if (fPeriode.value) q = q.gte("at", new Date(Date.now() - Number(fPeriode.value) * 86_400_000).toISOString());
    if (avant !== null) q = q.lt("id", avant);
    return q;
  };
  const charger = async (suite: boolean) => {
    const moi = ++tour;
    plus.disabled = true;
    const { data, error } = await requete(LOT, suite ? dernier : null);
    if (moi !== tour) return; // un autre filtre a été choisi entre-temps
    plus.disabled = false;
    if (!suite) ul.replaceChildren();
    if (error) { etat.textContent = "Le journal n'est pas encore en service."; plus.hidden = csv.hidden = true; return; }
    const lignes = data as unknown as Ligne[];
    for (const l of lignes) {
      const li = n("li");
      li.append(details(`${quand(l.at)} · ${nom(l.author)} · ${ACTION_LIBELLE[l.action]} · ${l.label ?? ""} — ${STATUT_LIBELLE[l.statut]}${l.reviewed_by ? ` par ${nom(l.reviewed_by)}` : ""}${l.note ? ` (${l.note})` : ""}`, [l]));
      ul.append(li);
    }
    dernier = lignes.at(-1)?.id ?? dernier;
    plus.hidden = lignes.length < LOT;
    csv.hidden = !ul.childElementCount;
    etat.textContent = ul.childElementCount ? "" : "Aucune modification pour ces critères.";
  };
  const relire = () => void charger(false);
  const fStatut = choix("État", [["", "Tous les états"], ["en_attente", "En attente"], ["appliquee", "Publiées"], ["refusee", "Refusées"]], relire);
  const fAction = choix("Type d'action", [["", "Toutes les actions"], ["ajout", "Ajouts"], ["modification", "Modifications"], ["suppression", "Suppressions"]], relire);
  const fAuteur = choix("Auteur", [["", "Tous les auteurs"], ...comptes], relire);
  const fPeriode = choix("Période", [["", "Depuis le début"], ["1", "Dernières 24 heures"], ["7", "7 derniers jours"], ["30", "30 derniers jours"], ["365", "12 derniers mois"]], relire);
  plus.addEventListener("click", () => void charger(true));
  csv.addEventListener("click", async () => {
    csv.disabled = true;
    const toutes: Ligne[] = [];
    for (let avant: number | null = null; ; ) {
      const { data, error } = await requete(1000, avant); // la base rend 1000 lignes au plus par demande
      if (error) { etat.textContent = "L'export a échoué. Réessaie dans un instant."; csv.disabled = false; return; }
      const lot = data as unknown as Ligne[];
      toutes.push(...lot);
      if (lot.length < 1000) break;
      avant = lot[lot.length - 1].id;
    }
    const a = n("a");
    a.href = URL.createObjectURL(new Blob([enCsv(toutes, nom)], { type: "text/csv;charset=utf-8" }));
    a.download = `journal-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    window.setTimeout(() => URL.revokeObjectURL(a.href), 10_000);
    csv.disabled = false;
  });
  const filtres = n("div", "mod-filtres");
  filtres.append(fStatut, fAction, fAuteur, fPeriode);
  const pied = n("div", "set-user-actions");
  pied.append(plus, csv);
  await charger(false);
  s.append(filtres, etat, ul, pied);
  zone.replaceChildren(s);
}

/** « Mes propositions » : ce que la personne connectée a proposé, l'état de chaque proposition, et la possibilité de la retirer. */
export async function dessinerMesPropositions(supabase: SupabaseClient, zone: HTMLElement): Promise<void> {
  const { data, error } = await supabase.from("contributions").select(CONTRIBUTION).order("last_action_at", { ascending: false }).limit(LOT);
  if (error) { zone.replaceChildren(n("p", "set-help", "Cette liste n'est pas encore disponible.")); return; }
  const liste = data as unknown as Contribution[];
  if (!liste.length) { zone.replaceChildren(n("p", "set-help", "Tu n'as encore rien proposé.")); return; }
  const ul = n("ul", "set-users");
  for (const c of liste) {
    const li = n("li", "set-user");
    const id = n("div", "set-user-id");
    id.append(n("strong", undefined, titre(c)), n("span", undefined, `${quand(c.last_action_at)} · ${resume(c.journal_modifications)}`));
    if (c.note) id.append(n("span", undefined, `Motif : ${c.note}`));
    li.append(id, n("span", `mod-etat mod-${c.status}`, STATUT_LIBELLE[c.status]), details("Voir le détail", [...c.journal_modifications].sort((a, b) => a.id - b.id)));
    if (c.status === "en_attente") {
      const msg = n("p", "set-user-msg"), actions = n("div", "set-user-actions");
      const retirer = bouton("Retirer ma proposition", "set-btn set-btn-quiet");
      let sur = false;
      retirer.addEventListener("click", async () => {
        if (!sur) { sur = true; retirer.textContent = "Confirmer le retrait"; return; }
        retirer.disabled = true;
        const r = await supabase.rpc("refuser_contribution", { p_id: c.id });
        if (!r.error) { void dessinerMesPropositions(supabase, zone); return; }
        msg.className = "set-user-msg set-error";
        msg.textContent = r.error.code === "P0001" ? "Cette proposition a déjà été traitée." : "La base a refusé l'opération.";
        retirer.disabled = false;
      });
      actions.append(retirer);
      li.append(msg, actions);
    }
    ul.append(li);
  }
  zone.replaceChildren(ul);
}
