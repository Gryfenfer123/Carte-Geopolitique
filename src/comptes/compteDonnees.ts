// « Mon compte » : consentement aux Conditions, export de mes données, demande de retrait, suppression du compte.
// Tout texte venant de la base est posé avec textContent. Les vraies barrières sont les fonctions de la base (acces_v5.sql).
import type { SupabaseClient } from "@supabase/supabase-js";
import { AGE_MINIMUM, VERSION_CONDITIONS } from "../legal/version";
import { ouvrirPageLegale } from "../legal/pages";
import { messageAuthFrancais } from "../inscription";
import { confirmerSuppression } from "../confirmerSuppression";

function n<K extends keyof HTMLElementTagNameMap>(tag: K, classe?: string, texte?: string) {
  const e = document.createElement(tag);
  if (classe) e.className = classe;
  if (texte !== undefined) e.textContent = texte;
  return e;
}
const bouton = (texte: string, classe = "auth-submit", type: "button" | "submit" = "button") => { const b = n("button", classe, texte); b.type = type; return b; };
const info = (classe: string, texte: string) => n("div", `cpt-info ${classe}`.trim(), texte);

/** Case « J'ai au moins 15 ans et j'accepte… » avec liens vers les textes. Utilisée à l'inscription et dans « Mon compte ». */
export function casesConsentement(): { noeud: HTMLElement; ok: () => boolean } {
  const wrap = n("div", "cpt-consent");
  const mk = (contenu: (l: HTMLElement) => void) => {
    const l = n("label", "cpt-case"); const c = n("input"); c.type = "checkbox"; c.required = true;
    const s = n("span"); contenu(s); l.append(c, s); wrap.append(l); return c;
  };
  const lien = (txt: string, page: "conditions" | "confidentialite") => {
    const b = bouton(txt, "lg-lien"); b.addEventListener("click", (e) => { e.preventDefault(); ouvrirPageLegale(page); }); return b;
  };
  const c1 = mk((s) => s.append(`J'ai au moins ${AGE_MINIMUM} ans.`));
  const c2 = mk((s) => s.append("J'ai lu et j'accepte les ", lien("Conditions de contribution", "conditions"), " et la ", lien("Politique de confidentialité", "confidentialite"), "."));
  return { noeud: wrap, ok: () => c1.checked && c2.checked };
}

export async function enregistrerConsentement(supabase: SupabaseClient): Promise<string | null> {
  const r = await supabase.rpc("enregistrer_consentement", { p_version: VERSION_CONDITIONS });
  return r.error ? messageAuthFrancais(r.error.message) : null;
}

/** Comptes déjà existants (ou inscrits sans session) : demande d'accepter la version en vigueur. Rien ne s'affiche si c'est fait. */
export async function blocConsentement(supabase: SupabaseClient, zone: HTMLElement, apres: () => void) {
  const { data, error } = await supabase.from("consentements").select("version").eq("version", VERSION_CONDITIONS).limit(1);
  if (error || (data && data.length) || !zone.isConnected) return;
  const bloc = n("div", "cpt-bloc");
  bloc.append(n("h4", undefined, "Conditions du site"), n("p", "cpt-aide", "Merci de confirmer que vous avez pris connaissance des textes en vigueur."));
  const f = n("form", "auth-form"); const cases = casesConsentement(); const err = n("div", "auth-error"); err.hidden = true;
  const bt = bouton("Enregistrer mon accord", "auth-submit", "submit");
  f.append(cases.noeud, err, bt);
  f.addEventListener("submit", async (e) => {
    e.preventDefault(); if (!cases.ok()) return;
    bt.disabled = true; const m = await enregistrerConsentement(supabase);
    if (m) { err.textContent = m; err.hidden = false; bt.disabled = false; } else apres();
  });
  bloc.append(f); zone.append(bloc);
}

export function blocDonnees(supabase: SupabaseClient, email: string, apresSuppression: (texte: string) => void): HTMLElement {
  const bloc = n("div");

  // 1) export
  const exp = n("section", "set-section"); exp.append(n("h3", undefined, "Télécharger mes données"),
    n("p", "cpt-aide", "Un fichier JSON avec votre profil, vos accords, vos demandes et le nombre de contenus que vous avez ajoutés."));
  const be = bouton("Télécharger (JSON)", "auth-submit"); const ee = n("div", "auth-error"); ee.hidden = true;
  be.addEventListener("click", async () => {
    be.disabled = true; ee.hidden = true;
    const r = await supabase.rpc("exporter_mes_donnees");
    be.disabled = false;
    if (r.error) { ee.textContent = messageAuthFrancais(r.error.message); ee.hidden = false; return; }
    const a = n("a"); const url = URL.createObjectURL(new Blob([JSON.stringify(r.data, null, 2)], { type: "application/json" }));
    a.href = url; a.download = "mes-donnees-carte-geopolitique.json"; document.body.append(a); a.click(); a.remove(); URL.revokeObjectURL(url);
  });
  exp.append(be, ee);

  // 2) demande de retrait
  const ret = n("section", "set-section"); ret.append(n("h3", undefined, "Demander le retrait d'une contribution ou de mon nom"),
    n("p", "cpt-aide", "Le retrait est accordé pour un motif légitime (voir Conditions de contribution, § 6). Réponse sous un mois."));
  const fr = n("form", "auth-form");
  const sel = n("select"); for (const [v, t] of [["contribution", "Retirer une contribution"], ["nom", "Retirer mon nom d'une contribution"], ["autre", "Autre demande"]]) { const o = n("option", undefined, t); o.value = v; sel.append(o); }
  const ref = n("input"); ref.type = "text"; ref.maxLength = 500; ref.required = true; ref.placeholder = "Quelle contribution ? (page, titre, lien)";
  const mot = n("textarea"); mot.maxLength = 2000; mot.required = true; mot.minLength = 10; mot.placeholder = "Motif (au moins 10 caractères)";
  const er = n("div", "auth-error"); er.hidden = true; const br = bouton("Envoyer la demande", "auth-submit", "submit");
  fr.append(sel, ref, mot, er, br);
  const liste = n("div");
  const dessinerListe = async () => {
    const { data } = await supabase.from("demandes_retrait").select("objet, reference, statut, reponse, created_at").order("created_at", { ascending: false }).limit(10);
    liste.replaceChildren();
    for (const d of (data ?? []) as { objet: string; reference: string; statut: string; reponse: string | null; created_at: string }[]) {
      const st = d.statut === "en_attente" ? "en attente" : d.statut === "acceptee" ? "acceptée" : "refusée";
      liste.append(info("", `${globalThis.atlasFormats?.instant(new Date(d.created_at)) ?? new Date(d.created_at).toLocaleDateString("fr-FR")} — ${d.reference} : ${st}${d.reponse ? ` (${d.reponse})` : ""}`));
    }
  };
  fr.addEventListener("submit", async (e) => {
    e.preventDefault(); br.disabled = true; er.hidden = true;
    const r = await supabase.rpc("demander_retrait", { p_objet: sel.value, p_reference: ref.value, p_motif: mot.value });
    br.disabled = false;
    if (r.error) { er.textContent = messageAuthFrancais(r.error.message); er.hidden = false; return; }
    ref.value = ""; mot.value = ""; await dessinerListe(); liste.prepend(info("is-ok", "Demande envoyée. Un administrateur vous répondra."));
  });
  ret.append(fr, liste); void dessinerListe();

  // 3) suppression
  const sup = n("section", "set-section"); sup.append(n("h3", undefined, "Supprimer mon compte"),
    n("p", "cpt-aide", "Votre adresse e-mail, votre nom, vos favoris et vos demandes sont effacés. Vos contributions restent sur le site, sans votre nom (« Ancien contributeur »). Action définitive."));
  const fs = n("form", "auth-form");
  const mdp = n("input"); mdp.type = "password"; mdp.autocomplete = "current-password"; mdp.required = true; mdp.placeholder = "Votre mot de passe";
  const conf = n("input"); conf.type = "text"; conf.required = true; conf.placeholder = "Tapez SUPPRIMER pour confirmer"; conf.autocomplete = "off";
  const es = n("div", "auth-error"); es.hidden = true; const bs = bouton("Supprimer définitivement mon compte", "auth-submit cpt-danger", "submit");
  fs.append(mdp, conf, es, bs);
  fs.addEventListener("submit", async (e) => {
    e.preventDefault(); es.hidden = true;
    if (conf.value.trim() !== "SUPPRIMER") { es.textContent = "Tapez exactement SUPPRIMER pour confirmer."; es.hidden = false; return; }
    bs.disabled = true;
    const v = await supabase.auth.signInWithPassword({ email, password: mdp.value });  // re-vérifie le mot de passe
    if (v.error) { es.textContent = "Mot de passe incorrect."; es.hidden = false; bs.disabled = false; return; }
    if (!(await confirmerSuppression({ titre: "Supprimer définitivement votre compte ?", details: "Vos informations personnelles sont effacées et vous êtes déconnecté. C'est irréversible." }))) { bs.disabled = false; return; }
    const r = await supabase.rpc("supprimer_mon_compte");
    if (r.error) { es.textContent = messageAuthFrancais(r.error.message); es.hidden = false; bs.disabled = false; return; }
    await supabase.auth.signOut();
    apresSuppression("Votre compte a été supprimé. Merci d'avoir contribué.");
  });
  sup.append(fs);

  bloc.append(exp, ret, sup);
  return bloc;
}
