// Fenêtre « Paramètres » : « Apparence » (police, couleurs de la carte) pour tout le monde ; comptes et rôles, tableau « qui peut quoi »
// et journal des changements de rôle pour les seuls administrateurs.
//
// POURQUOI un module à part : main.ts, dossier.ts et style.css ne doivent pas grossir (CONVENTIONS). main.ts n'appelle ici
// qu'UNE fonction (`majParametres`) quand le compte change. La vraie barrière reste la base (RLS, design_v5.sql) :
// ces rubriques ne sont dessinées que pour les administrateurs, et même forcées à la main elles ne changeraient rien.

import type { SupabaseClient } from "@supabase/supabase-js";
import { MATRICE, ROLES, ROLE_DESCRIPTION, ROLE_LIBELLE, normaliserRole, peutAdministrer, peutEditer, verifierChangement, type Compte, type Role } from "./access";
import { sectionDemandes } from "../comptes/demandesAdmin";
import { sectionRetraits } from "../comptes/retraitsAdmin";
import { compterSignalements, sectionSignalements } from "../signalement/admin";
import { compterAValider, dessinerJournal, dessinerValidation } from "../comptes/moderation";
import { noterRole } from "../dbGuard";
import { rubriqueLangue } from "../langues/reglage";
import { rubriqueRegion } from "../preferences/region";
import { rubriqueAccessibilite } from "../preferences/rubrique";
import { rubriquePolice } from "../preferences/policeRubrique";
import { rubriqueSauvegarde } from "../sauvegarde/rubrique";
import "./parametres.css";
import { initFenetres } from "./fenetres";

type Profil = { id: string; username: string | null; role: string } | null;

const ICONE = `<svg class="icon-svg" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1Z"/></svg>`;

let panneau: HTMLElement | null = null;
let bouton: HTMLElement | null = null;
let courant: { supabase: SupabaseClient; moi: NonNullable<Profil> } | null = null;
let moderation: SupabaseClient | null = null; // connexion à la base quand le compte peut valider

function noeud<K extends keyof HTMLElementTagNameMap>(tag: K, classe?: string, texte?: string): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  if (classe) e.className = classe;
  if (texte !== undefined) e.textContent = texte; // textContent : les noms et e-mails des comptes ne sont jamais interprétés comme du HTML
  return e;
}

const dateCourte = (iso: string | null) =>
  iso ? (globalThis.atlasFormats?.instant(new Date(iso), { day: "numeric", month: "short", year: "numeric" }) ?? new Date(iso).toLocaleDateString("fr-FR")) : "jamais";

// Rubriques de la fenêtre : on ne propose que ce qui existe réellement. `moderateur` : modérateurs et administrateurs ; `admin` : administrateurs.
type Acces = { admin: boolean; moderateur?: boolean };
const RUBRIQUES: ({ id: string; titre: string } & Acces)[] = [
  { id: "apparence", titre: "Apparence", admin: false },
  { id: "langue", titre: "Langue et région", admin: false },
  { id: "accessibilite", titre: "Accessibilité", admin: false },
  { id: "validation", titre: "À valider", admin: false, moderateur: true },
  { id: "journal", titre: "Journal", admin: false, moderateur: true },
  { id: "demandes", titre: "Demandes", admin: true },
  { id: "comptes", titre: "Comptes et droits", admin: true },
  { id: "sauvegarde", titre: "Sauvegarde", admin: true },
];
let rubriqueActive = "apparence"; // gardée d'une ouverture à l'autre
let estAdmin = false;
let estModerateur = false;
const permise = (r: Acces) => (!r.admin || estAdmin) && (!r.moderateur || estModerateur);

const page = (id: string) => panneau?.querySelector<HTMLElement>(`#set-page-${id}`) ?? null;

/** Affiche une rubrique, et elle seule ; une rubrique réservée aux administrateurs retombe sur la première. */
function choisirRubrique(id: string): void {
  if (!panneau) return;
  if (!RUBRIQUES.some((r) => r.id === id && permise(r))) id = RUBRIQUES[0].id;
  rubriqueActive = id;
  for (const r of RUBRIQUES) {
    const p = page(r.id);
    if (p) p.hidden = r.id !== id;
    const o = panneau.querySelector<HTMLElement>(`#set-onglet-${r.id}`);
    if (o) {
      o.hidden = !permise(r);
      o.setAttribute("aria-selected", String(r.id === id));
      o.tabIndex = r.id === id ? 0 : -1;
      o.classList.toggle("actif", r.id === id);
    }
  }
}

function fermer(): void {
  panneau?.classList.remove("open");
}

function creerPanneau(): HTMLElement {
  // Fenêtre centrée au-dessus de la carte (et non plus panneau latéral). L'élément garde l'id et la classe `open` du panneau :
  // le menu de gauche, « un seul panneau ouvert à la fois » et les autres fermetures automatiques continuent de fonctionner.
  const p = noeud("div", "panel side-panel");
  p.id = "settings-panel";
  p.setAttribute("aria-labelledby", "set-titre"); // role=dialog, voile, Échap et clic à côté : fenetres.ts
  const croix = noeud("button", "close-x");
  croix.type = "button";
  croix.id = "set-fermer";
  croix.title = "Fermer les paramètres";
  croix.setAttribute("aria-label", "Fermer les paramètres");
  croix.addEventListener("click", fermer);
  const titre = noeud("h2", undefined, "Paramètres");
  titre.id = "set-titre";

  const nav = noeud("div", "set-nav");
  nav.setAttribute("role", "tablist");
  nav.setAttribute("aria-label", "Rubriques des paramètres");
  const contenu = noeud("div", "set-contenu");
  for (const r of RUBRIQUES) {
    const o = noeud("button", "set-onglet", r.titre);
    o.type = "button";
    o.id = `set-onglet-${r.id}`;
    o.setAttribute("role", "tab");
    o.setAttribute("aria-controls", `set-page-${r.id}`);
    o.addEventListener("click", () => choisirRubrique(r.id));
    nav.appendChild(o);
    const pg = noeud("section", "set-page");
    pg.id = `set-page-${r.id}`;
    pg.setAttribute("role", "tabpanel");
    pg.setAttribute("aria-labelledby", o.id);
    contenu.appendChild(pg);
  }
  nav.addEventListener("keydown", (e) => {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp" && e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    const visibles = RUBRIQUES.filter(permise);
    const i = visibles.findIndex((r) => r.id === rubriqueActive);
    const sens = e.key === "ArrowDown" || e.key === "ArrowRight" ? 1 : -1;
    const suivante = visibles[(i + sens + visibles.length) % visibles.length];
    choisirRubrique(suivante.id);
    document.getElementById(`set-onglet-${suivante.id}`)?.focus();
    e.preventDefault();
  });
  const cadre = noeud("div", "set-cadre");
  cadre.append(nav, contenu);
  p.append(titre, croix, cadre);


  contenu.querySelector("#set-page-langue")!.appendChild(rubriqueLangue());
  contenu.querySelector("#set-page-langue")!.appendChild(rubriqueRegion());
  contenu.querySelector("#set-page-accessibilite")!.appendChild(rubriqueAccessibilite());
  contenu.querySelector("#set-page-sauvegarde")!.appendChild(rubriqueSauvegarde());
  const couleurs = document.getElementById("appearance-section"); // créée par src/indicators.ts, réutilisée telle quelle
  if (couleurs) {
    couleurs.hidden = false;
    (couleurs as HTMLDetailsElement).open = true; // la rubrique a sa propre page : plus de bloc à déplier
    contenu.querySelector("#set-page-apparence")!.appendChild(couleurs);
  }
  contenu.querySelector("#set-page-apparence")!.appendChild(rubriquePolice());
  document.body.appendChild(p); // au <body> comme la fiche pays : le menu de gauche (shell.ts) repère ainsi le panneau ouvert

  // Le contenu (liste des comptes) se recharge à chaque ouverture : jamais une liste périmée.
  new MutationObserver(() => {
    const ouvert = p.classList.contains("open");
    if (ouvert) {
      choisirRubrique(rubriqueActive);
      if (courant) void dessiner(courant.supabase, courant.moi);
      if (moderation) dessinerModeration(moderation);
    }
  }).observe(p, { attributes: true, attributeFilter: ["class"] });
  choisirRubrique(rubriqueActive);
  return p;
}

function creerBouton(): HTMLElement | null {
  const groupe = document.querySelector("#rail .rail-group-tools");
  if (!groupe) return null;
  const b = noeud("button", "rail-item");
  b.type = "button";
  b.dataset.rail = "parametres";
  b.title = "Paramètres";
  b.setAttribute("aria-label", "Paramètres");
  b.innerHTML = `${ICONE}<span class="rail-label">Paramètres</span>`;
  b.addEventListener("click", () => {
    document.getElementById("auth-panel")?.setAttribute("hidden", "");
    panneau?.classList.toggle("open");
    if (panneau?.classList.contains("open")) document.getElementById("set-fermer")?.focus(); // le clavier reste dans la fenêtre
  });
  groupe.appendChild(b);
  return b;
}

function section(titre: string, aide?: string): HTMLElement {
  const s = noeud("section", "set-section");
  s.appendChild(noeud("h3", undefined, titre));
  if (aide) s.appendChild(noeud("p", "set-help", aide));
  return s;
}

async function dessiner(supabase: SupabaseClient, moi: NonNullable<Profil>): Promise<void> {
  const pDemandes = page("demandes");
  const pComptes = page("comptes");
  if (!pDemandes || !pComptes) return;
  pComptes.replaceChildren(noeud("p", "set-help", "Chargement…"));

  const [rep, journal] = await Promise.all([
    supabase.rpc("admin_list_users"),
    supabase.from("role_changes").select("user_id, old_role, new_role, changed_by, changed_at").order("changed_at", { ascending: false }).limit(15),
  ]);
  if (rep.error) {
    pComptes.replaceChildren(noeud("p", "set-error", "Impossible de charger les comptes. Vérifie ta connexion, puis rouvre l'onglet."));
    console.error("admin_list_users:", rep.error);
    return;
  }
  const comptes = (rep.data ?? []) as Compte[];
  const nom = (id: string | null) => {
    const c = comptes.find((x) => x.id === id);
    return c ? c.username || c.email || "compte" : "compte supprimé";
  };

  // --- Comptes et rôles
  const sComptes = section("Comptes et rôles", "Un nouveau compte est « Lecteur » : il consulte seulement, jusqu'à ce que tu lui donnes un autre rôle.");
  const liste = noeud("ul", "set-users");
  for (const c of comptes) {
    const role = normaliserRole(c.role);
    const li = noeud("li", "set-user");
    const id = noeud("div", "set-user-id");
    id.append(noeud("strong", undefined, (c.username || c.email || "Compte") + (c.id === moi.id ? " (toi)" : "")));
    id.append(noeud("span", undefined, `${c.email ?? ""} · dernière connexion : ${dateCourte(c.last_sign_in_at)}`));
    const choix = noeud("select", "set-role");
    choix.setAttribute("aria-label", `Rôle de ${c.username || c.email || "ce compte"}`);
    for (const r of ROLES) {
      const o = noeud("option", undefined, ROLE_LABEL(r));
      o.value = r;
      o.selected = r === role;
      choix.appendChild(o);
    }
    const message = noeud("p", "set-user-msg");
    const actions = noeud("div", "set-user-actions");
    actions.hidden = true;
    const ok = noeud("button", "set-btn", "Confirmer");
    const non = noeud("button", "set-btn set-btn-quiet", "Annuler");
    ok.type = non.type = "button";
    actions.append(ok, non);
    choix.addEventListener("change", () => {
      const nouveau = choix.value as Role;
      const v = verifierChangement(comptes, c.id, nouveau, moi.id);
      if (!v.ok) {
        message.textContent = v.raison;
        message.className = "set-user-msg set-error";
        choix.value = role;
        actions.hidden = true;
        return;
      }
      message.className = "set-user-msg";
      message.textContent = `Passer ${c.username || c.email || "ce compte"} de « ${ROLE_LABEL(role)} » à « ${ROLE_LABEL(nouveau)} » ?`;
      actions.hidden = false;
    });
    non.addEventListener("click", () => {
      choix.value = role;
      message.textContent = "";
      actions.hidden = true;
    });
    ok.addEventListener("click", async () => {
      ok.disabled = true;
      const { error, data } = await supabase.from("profiles").update({ role: choix.value }).eq("id", c.id).select("id");
      if (error || !data?.length) {
        message.className = "set-user-msg set-error";
        message.textContent = error?.message?.includes("dernier administrateur")
          ? "Il faut garder au moins un administrateur."
          : error?.message?.includes("accepter les conditions") ? error.message
          : "Le changement a été refusé par la base. Rien n'a été modifié.";
        ok.disabled = false;
        return;
      }
      void dessiner(supabase, moi);
    });
    li.append(id, choix, message, actions);
    liste.appendChild(li);
  }
  sComptes.appendChild(liste);

  // --- Qui peut quoi
  const sMatrice = section("Qui peut quoi", "Ces règles sont appliquées par la base de données : masquer un bouton ne suffit pas, la base refuse aussi.");
  const table = noeud("table", "set-matrix");
  const tete = noeud("tr");
  tete.appendChild(noeud("th", undefined, "Action"));
  for (const r of ROLES) {
    const th = noeud("th", undefined, ROLE_LABEL(r));
    th.title = ROLE_DESCRIPTION[r];
    tete.appendChild(th);
  }
  table.appendChild(noeud("thead")).appendChild(tete);
  const corpsTable = noeud("tbody");
  for (const ligne of MATRICE) {
    const tr = noeud("tr");
    tr.appendChild(noeud("td", undefined, ligne.action));
    for (const r of ROLES) {
      const a = ROLES.indexOf(r) >= ROLES.indexOf(ligne.min);
      const td = noeud("td", a ? "set-yes" : "set-no", a ? "✓" : "—");
      td.setAttribute("aria-label", a ? "autorisé" : "non autorisé");
      tr.appendChild(td);
    }
    corpsTable.appendChild(tr);
  }
  table.appendChild(corpsTable);
  sMatrice.appendChild(table);

  // --- Journal
  const sJournal = section("Derniers changements de rôle");
  const lignes = (journal.data ?? []) as { user_id: string; old_role: string | null; new_role: string; changed_by: string | null; changed_at: string }[];
  if (!lignes.length) sJournal.appendChild(noeud("p", "set-help", "Aucun changement enregistré pour l'instant."));
  else {
    const ul = noeud("ul", "set-log");
    for (const l of lignes) {
      ul.appendChild(
        noeud("li", undefined, `${dateCourte(l.changed_at)} — ${nom(l.user_id)} : ${ROLE_LABEL(normaliserRole(l.old_role))} → ${ROLE_LABEL(normaliserRole(l.new_role))} (par ${nom(l.changed_by)})`),
      );
    }
    sJournal.appendChild(ul);
  }

  const sDemandes = await sectionDemandes(supabase, nom, () => void dessiner(supabase, moi));
  const sRetraits = await sectionRetraits(supabase, () => void dessiner(supabase, moi));
  const sSignalements = await sectionSignalements(supabase, () => { void dessiner(supabase, moi); void compterSignalements(supabase).then(afficherSignalements); });
  pDemandes.replaceChildren(sSignalements, sDemandes, sRetraits);
  pComptes.replaceChildren(sComptes, sMatrice, sJournal);
}

/** Compteur « À valider (n) » : sur l'onglet et sur le bouton du menu (jamais d'alerte à chaque action, voir docs/specs/moderation.md). */
function afficherCompteur(n: number): void {
  const o = document.getElementById("set-onglet-validation");
  if (o) o.textContent = n ? `À valider (${n})` : "À valider";
  if (!bouton) return;
  bouton.classList.toggle("a-valider", n > 0);
  bouton.title = n ? `Paramètres — ${n} contribution${n > 1 ? "s" : ""} à valider` : "Paramètres";
  bouton.setAttribute("aria-label", bouton.title);
}

/** Signalements en attente : le nombre s'affiche sur l'onglet « Demandes », et la pastille rouge du menu s'allume aussi. */
function afficherSignalements(n: number): void {
  const o = document.getElementById("set-onglet-demandes");
  if (o) o.textContent = n ? `Demandes (${n})` : "Demandes";
  bouton?.classList.toggle("a-signaler", n > 0);
}

function dessinerModeration(supabase: SupabaseClient): void {
  const v = page("validation"), j = page("journal");
  if (v) void dessinerValidation(supabase, v, afficherCompteur, () => { if (j) void dessinerJournal(supabase, j); });
  if (j) void dessinerJournal(supabase, j);
}

const ROLE_LABEL = (r: Role) => ROLE_LIBELLE[r];

/** À appeler quand le compte change (connexion, déconnexion). Les rubriques d'administration suivent le rôle. */
export function majParametres(supabase: SupabaseClient, profil: Profil): void {
  const admin = !!profil && peutAdministrer(profil.role);
  if (!panneau) initFenetres((panneau = creerPanneau()));
  if (!bouton || !bouton.isConnected) bouton = creerBouton();
  courant = admin ? { supabase, moi: profil! } : null;
  estAdmin = admin;
  estModerateur = !!profil && peutEditer(profil.role);
  moderation = estModerateur ? supabase : null;
  noterRole(normaliserRole(profil?.role));
  if (moderation) void compterAValider(moderation).then(afficherCompteur);
  else {
    afficherCompteur(0);
    page("validation")?.replaceChildren();
    page("journal")?.replaceChildren();
  }
  if (admin) void compterSignalements(supabase).then(afficherSignalements);
  if (!admin) {
    afficherSignalements(0);
    page("demandes")?.replaceChildren(); // plus de liste de comptes en mémoire après déconnexion
    page("comptes")?.replaceChildren();
  }
  choisirRubrique(rubriqueActive);
  if (admin && panneau.classList.contains("open")) void dessiner(supabase, profil!);
  if (moderation && panneau.classList.contains("open")) dessinerModeration(moderation);
}
