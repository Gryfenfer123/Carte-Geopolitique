// Bouton « Signaler » (demande de Martin, 2026-12-31 : préparer la mise en ligne, avec des contenus écrits par plusieurs
// personnes). Tout élément portant `data-signaler` ou menant à #signaler ouvre le même formulaire ; l'endroit concerné est
// prérempli d'après l'écran où l'on a cliqué. Obligation et sources : docs/sources/securite.md.
import type { SupabaseClient } from "@supabase/supabase-js";
import { TYPES, emplacement, messageRefus, probleme, type Saisie } from "./modele";

function n<K extends keyof HTMLElementTagNameMap>(tag: K, classe?: string, texte?: string) { const e = document.createElement(tag); if (classe) e.className = classe; if (texte !== undefined) e.textContent = texte; return e; }
/** Texte (ou saisie) d'un élément, seulement s'il est visible. */
function lu(selecteur: string): string {
  const e = document.querySelector(selecteur);
  if (!e?.checkVisibility({ visibilityProperty: true })) return "";
  return e instanceof HTMLInputElement ? e.value : e.textContent ?? "";
}

function endroit(origine: Element | null): string {
  if (origine?.closest("#timeline-view")) return emplacement(["Frise", lu("#timeline-title"), lu("#tl-point-card h3")]);
  if (origine?.closest("#genealogy-view")) return emplacement(["Arbre", lu("#genealogy-title"), lu("#gen-m-name")]);
  if (origine?.closest("#dossier-view")) return emplacement([lu("#dossier-title-text"), lu("#dossier-theme-heading"), lu("#dossier-read-title")]);
  return lu("#fiche-title") && document.getElementById("fiche-panel")?.classList.contains("open") ? emplacement(["Fiche", lu("#fiche-title")]) : "";
}

function champ(libelle: string, controle: HTMLElement): HTMLLabelElement { const l = n("label", "sig-champ"); l.append(n("span", undefined, libelle), controle); return l; }

function ouvrir(supabase: SupabaseClient, origine: Element | null): void {
  if (document.querySelector(".sig-fenetre")) return;
  const d = n("dialog", "sig-fenetre"); d.setAttribute("aria-labelledby", "sig-titre");
  const f = n("form"); f.noValidate = true;
  const titre = n("h2", undefined, "Signaler"); titre.id = "sig-titre";
  const x = n("button", "sig-fermer", "×"); x.type = "button"; x.setAttribute("aria-label", "Fermer"); x.addEventListener("click", () => d.close());

  const type = n("select"); for (const t of TYPES) { const o = n("option", undefined, t.libelle); o.value = t.id; type.append(o); }
  const ou = n("input"); ou.maxLength = 500; ou.value = endroit(origine); ou.placeholder = "Page, titre, personne…";
  const message = n("textarea"); message.maxLength = 3000; message.rows = 5;
  const nom = n("input"); nom.maxLength = 120; nom.autocomplete = "name";
  const email = n("input"); email.type = "email"; email.maxLength = 254; email.autocomplete = "email";
  const foi = n("input"); foi.type = "checkbox";
  const ligneFoi = n("label", "sig-foi"); ligneFoi.append(foi, n("span", undefined, "Je pense de bonne foi que ces informations sont exactes et complètes."));
  const contact = n("div", "sig-contact"); contact.append(champ("Nom (facultatif)", nom), champ("E-mail (facultatif)", email));
  const aide = n("p", "sig-aide", "Sans e-mail, nous ne pourrons pas vous répondre. Nom et e-mail ne sont lus que par les administrateurs, puis effacés un an après la décision. ");
  // Nouvel onglet : le message en cours d'écriture n'est pas perdu.
  const lien = n("a", "sig-lien", "Confidentialité"); lien.href = "#legal-confidentialite"; lien.target = "_blank"; lien.rel = "noopener"; aide.append(lien);
  const erreur = n("p", "sig-erreur"); erreur.setAttribute("role", "alert"); erreur.hidden = true;
  const envoyer = n("button", "sig-envoyer", "Envoyer"); envoyer.type = "submit";

  const libelleMessage = champ("", message);
  const suivre = () => {
    ligneFoi.hidden = type.value !== "illicite";
    libelleMessage.firstElementChild!.textContent = type.value === "erreur" ? "Quelle est l'erreur ? Si possible, donnez une source." : "Expliquez le problème et pourquoi ce contenu devrait changer ou être retiré.";
  };
  type.addEventListener("change", suivre); suivre();

  f.addEventListener("input", () => { erreur.hidden = true; }); // le message ne reste pas après correction
  f.addEventListener("submit", async (e) => {
    e.preventDefault();
    const s: Saisie = { type: type.value as Saisie["type"], emplacement: ou.value, message: message.value, nom: nom.value, email: email.value, bonneFoi: foi.checked };
    const dire = (t: string) => { erreur.textContent = t; erreur.hidden = false; };
    const p = probleme(s); if (p) { dire(p); return; }
    envoyer.disabled = true; erreur.hidden = true;
    const r = await supabase.rpc("signaler", { p_type: s.type, p_emplacement: s.emplacement, p_message: s.message, p_nom: s.nom, p_email: s.email, p_bonne_foi: s.type === "illicite" && s.bonneFoi });
    envoyer.disabled = false;
    if (r.error) { dire(messageRefus(r.error)); return; }
    const fermer = n("button", "sig-envoyer", "Fermer"); fermer.type = "button"; fermer.addEventListener("click", () => d.close());
    const merci = n("p", "sig-merci", `Signalement reçu, merci. Un administrateur va l'examiner. Référence : ${String(r.data)}`); merci.setAttribute("role", "status");
    f.replaceChildren(x, titre, merci, fermer); fermer.focus();
  });
  // Les raccourcis et les « Échap » des écrans placés dessous ne doivent pas réagir à ce qu'on tape ici.
  d.addEventListener("keydown", (e) => e.stopPropagation());
  d.addEventListener("close", () => d.remove());
  f.append(x, titre, champ("Que signalez-vous ?", type), champ("Où ?", ou), libelleMessage, contact, ligneFoi, aide, erreur, envoyer);
  d.append(f); document.body.append(d); d.showModal(); (ou.value ? message : ou).focus();
}

/** À appeler une fois au démarrage. */
export function initSignalement(supabase: SupabaseClient): void {
  document.addEventListener("click", (e) => {
    const b = (e.target as Element | null)?.closest?.('[data-signaler], a[href="#signaler"]');
    if (!b) return;
    e.preventDefault(); ouvrir(supabase, b);
  });
  if (location.hash === "#signaler") { history.replaceState(null, "", location.pathname + location.search); ouvrir(supabase, null); }
}
