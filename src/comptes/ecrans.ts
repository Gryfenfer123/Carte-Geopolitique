// Comptes : écrans (connexion, inscription, mot de passe oublié, nouveau mot de passe, mon compte).
// Tout le texte saisi ou venant de la base est posé avec textContent : jamais interprété comme du HTML.
// Voir docs/specs/comptes.md. La base reste la vraie barrière (acces_v3.sql) ; ce fichier ne fait que l'interface.
import type { Session, SupabaseClient } from "@supabase/supabase-js";
import { dessinerMesPropositions } from "./moderation";
import { cadreRubriques, section, type Rubrique } from "./compteRubriques";
import { ROLE_LIBELLE, normaliserRole } from "../design/access";
import { adresseRetourMail, avecDelai, erreurLienMail, interpreterInscription, messageAuthFrancais } from "../inscription";
import { connexionServeur, oubliServeur } from "./serveur";
import {
  MDP_MIN, NOM_MAX, codeValide, erreurEmail, erreurMotDePasse, erreurNom, estAdresseMail,
  forceMotDePasse, messageConnexion, secondesAvantRenvoi,
} from "./validation";
import { VERSION_CONDITIONS } from "../legal/version";
import { blocConsentement, blocDonnees, casesConsentement, enregistrerConsentement } from "./compteDonnees";
import { liensLegaux } from "../legal/pages";
import "./comptes.css";

export type Profil = { id: string; username: string | null; role: string; email_verified_at?: string | null } | null;
type Ecran = "connexion" | "inscription" | "oubli" | "oubliEnvoye" | "mailAEnvoyer";
type Options = {
  supabase: SupabaseClient;
  conteneur: HTMLElement;
  etat: () => { session: Session | null; profil: Profil };
  recharger: () => Promise<void>; // relit le profil (rôle, mail confirmé) puis redessine
};

function el<K extends keyof HTMLElementTagNameMap>(tag: K, classe?: string, texte?: string): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  if (classe) e.className = classe;
  if (texte !== undefined) e.textContent = texte;
  return e;
}
function bouton(texte: string, classe: string, type: "button" | "submit" = "button"): HTMLButtonElement {
  const b = el("button", classe, texte);
  b.type = type;
  return b;
}
function champ(libelle: string, nom: string, type: string, auto: string, extra: Partial<HTMLInputElement> = {}) {
  const l = el("label");
  l.append(libelle);
  const i = el("input");
  Object.assign(i, { type, name: nom, autocomplete: auto, required: true }, extra);
  l.append(i);
  return { l, i };
}
function champMdp(libelle: string, nom: string, auto: string) {
  const { l, i } = champ(libelle, nom, "password", auto, { maxLength: 200 });
  l.classList.add("cpt-champ-mdp");
  const oeil = bouton("Afficher", "cpt-oeil");
  oeil.setAttribute("aria-label", "Afficher ou masquer le mot de passe");
  oeil.addEventListener("click", () => {
    i.type = i.type === "password" ? "text" : "password";
    oeil.textContent = i.type === "password" ? "Afficher" : "Masquer";
  });
  l.append(oeil);
  return { l, i };
}
const boite = (classe: string, texte: string) => el("div", `cpt-info ${classe}`.trim(), texte);

export function initComptes(o: Options) {
  const { supabase, conteneur } = o;
  let ecran: Ecran = "connexion";
  let recuperation = false;           // arrivée par le lien « mot de passe oublié » : on demande le nouveau mot de passe
  let messageSuivant: { classe: string; texte: string } | null = null; // message affiché une fois sur l'écran suivant
  let dernierEnvoiCode: number | null = null;
  let minuteur: number | undefined;

  const montrer = (...noeuds: Node[]) => { window.clearInterval(minuteur); conteneur.replaceChildren(...noeuds); if (!conteneur.querySelector(".lg-liens")) conteneur.append(liensLegaux("lg-liens lg-liens-compte")); conteneur.parentElement?.classList.toggle("a-rubriques", !!conteneur.querySelector(".set-cadre")); };
  const message = () => { const m = messageSuivant; messageSuivant = null; return m ? boite(m.classe, m.texte) : null; };
  const erreur = () => { const e = el("div", "auth-error"); e.hidden = true; return e; };
  const dire = (e: HTMLElement, t: string) => { e.textContent = t; e.hidden = false; };

  async function envoyerCode(email: string): Promise<string | null> {
    const { error } = await supabase.auth.signInWithOtp({ email, options: { shouldCreateUser: false } });
    if (error) return messageAuthFrancais(error.message);
    dernierEnvoiCode = Date.now();
    return null;
  }

  /** Enveloppe d'un formulaire : bouton bloqué pendant l'attente, erreurs affichées, jamais d'attente sans fin. */
  function formulaire(form: HTMLFormElement, err: HTMLElement, bt: HTMLButtonElement, action: () => Promise<string | null>) {
    const libelle = bt.textContent ?? "";
    form.addEventListener("submit", async (ev) => {
      ev.preventDefault();
      err.hidden = true;
      bt.disabled = true;
      bt.textContent = "Patientez…";
      let e: string | null;
      try { e = await action(); } catch (x) { e = messageAuthFrancais(x instanceof Error ? x.message : ""); }
      if (e) dire(err, e);
      if (e || !form.isConnected) { bt.disabled = false; bt.textContent = libelle; }
    });
  }

  // ---------------------------------------------------------------- connexion
  function ecranConnexion() {
    const f = el("form", "auth-form");
    const id = champ("Adresse e-mail ou nom d'utilisateur", "identifiant", "text", "username", { maxLength: 254, autocapitalize: "none", spellcheck: false });
    const mdp = champMdp("Mot de passe", "password", "current-password");
    const err = erreur();
    const bt = bouton("Se connecter", "auth-submit", "submit");
    const oubli = bouton("Mot de passe oublié ?", "cpt-lien");
    oubli.addEventListener("click", () => { ecran = "oubli"; afficher(); });
    f.append(id.l, mdp.l, err, bt, oubli);
    formulaire(f, err, bt, async () => {
      const ident = id.i.value.trim();
      const r = await connexionServeur(ident, mdp.i.value);
      if (r.ok && r.session) {
        const { error } = await supabase.auth.setSession(r.session);
        return error ? messageAuthFrancais(error.message) : null; // succès : onAuthStateChange met l'écran à jour
      }
      if (!r.ok && (r.code === "reseau" || r.code === "serveur") && estAdresseMail(ident)) {
        // Fonction serveur indisponible : repli direct pour la connexion par adresse e-mail.
        const { error } = await avecDelai(supabase.auth.signInWithPassword({ email: ident, password: mdp.i.value }), 20000);
        return error ? messageAuthFrancais(error.message) : null;
      }
      return messageConnexion(r.ok ? "serveur" : r.code);
    });
    const bas = bouton("Pas de compte ? Créer un compte", "auth-switch");
    bas.addEventListener("click", () => { ecran = "inscription"; afficher(); });
    const m = message();
    montrer(el("h3", undefined, "Se connecter"), ...(m ? [m] : []), f, bas);
  }

  // -------------------------------------------------------------- inscription
  function ecranInscription() {
    const f = el("form", "auth-form");
    const nom = champ("Nom d'utilisateur", "username", "text", "username", { maxLength: NOM_MAX, autocapitalize: "none", spellcheck: false });
    const aideNom = el("p", "cpt-aide", `3 à ${NOM_MAX} caractères : lettres, chiffres, « . », « - », « _ ». Public, et impossible à modifier ensuite.`);
    const mail = champ("Adresse e-mail", "email", "email", "email", { maxLength: 254 });
    const mdp = champMdp("Mot de passe", "password", "new-password");
    const force = el("div", "cpt-force"); force.append(el("i"));
    const aideMdp = el("p", "cpt-aide", `Au moins ${MDP_MIN} caractères.`);
    const mdp2 = champMdp("Confirmer le mot de passe", "password2", "new-password");
    const cases = casesConsentement();
    const err = erreur();
    const bt = bouton("Créer le compte", "auth-submit", "submit");
    f.append(nom.l, aideNom, mail.l, mdp.l, force, aideMdp, mdp2.l, cases.noeud, err, bt);

    let verifie = 0;
    nom.i.addEventListener("blur", async () => {
      const v = nom.i.value.trim();
      const e = v ? erreurNom(v) : null;
      aideNom.className = "cpt-aide" + (e ? " is-ko" : "");
      if (e) { aideNom.textContent = e; return; }
      if (!v) return;
      const n = ++verifie;
      const { data, error } = await supabase.rpc("nom_disponible", { p_nom: v });
      if (n !== verifie || error) return; // en cas de souci on laisse la base trancher à l'envoi
      aideNom.className = "cpt-aide " + (data ? "is-ok" : "is-ko");
      aideNom.textContent = data ? "Ce nom est disponible." : "Ce nom est déjà pris.";
    });
    mdp.i.addEventListener("input", () => {
      const n = forceMotDePasse(mdp.i.value);
      force.dataset.n = String(n);
      (force.firstElementChild as HTMLElement).style.width = `${n * 25}%`;
      const e = mdp.i.value ? erreurMotDePasse(mdp.i.value) : null;
      aideMdp.className = "cpt-aide" + (e ? " is-ko" : "");
      aideMdp.textContent = e ?? `Au moins ${MDP_MIN} caractères. Plus il est long et varié, plus il est sûr.`;
    });

    formulaire(f, err, bt, async () => {
      const n = nom.i.value.trim(), email = mail.i.value.trim();
      const e = erreurNom(n) ?? erreurEmail(email) ?? erreurMotDePasse(mdp.i.value) ?? (mdp.i.value !== mdp2.i.value ? "Les deux mots de passe ne sont pas identiques." : null);
      if (e) return e;
      if (!cases.ok()) return "Cochez les deux cases (âge minimum et acceptation des textes) pour créer le compte.";
      const dispo = await supabase.rpc("nom_disponible", { p_nom: n });
      if (!dispo.error && dispo.data === false) return "Ce nom d'utilisateur est déjà pris.";
      const rep = await avecDelai(
        supabase.auth.signUp({ email, password: mdp.i.value, options: { data: { username: n, conditions: VERSION_CONDITIONS }, emailRedirectTo: adresseRetourMail(window.location) } }),
        20000,
      );
      const res = interpreterInscription(rep, email);
      if (res.type === "erreur") return res.message;
      if (res.type === "deja_inscrit") return "Un compte existe déjà avec cette adresse e-mail. Connectez-vous.";
      if (res.type === "mail_envoye") { // réglage Supabase « Confirm email » encore activé : accès après clic sur le lien
        messageSuivant = { classe: "is-ok", texte: `Compte créé. Un mail a été envoyé à ${res.email} : cliquez sur le lien pour activer le compte, puis connectez-vous.` };
        ecran = "connexion"; afficher();
        return null;
      }
      void enregistrerConsentement(supabase); // version des textes acceptés : aussi envoyée avec l'inscription (securite_v8), pour le cas où la session n'existe pas encore
      const eCode = await envoyerCode(email); // compte créé ET connecté : on envoie tout de suite le code de confirmation
      messageSuivant = eCode
        ? { classe: "is-attention", texte: "Compte créé. Le code de confirmation n'a pas pu être envoyé : utilisez « Renvoyer le code » ci-dessous." }
        : { classe: "is-ok", texte: `Compte créé ! Un code de confirmation vient d'être envoyé à ${email}.` };
      void o.recharger();
      return null;
    });
    const bas = bouton("Déjà un compte ? Se connecter", "auth-switch");
    bas.addEventListener("click", () => { ecran = "connexion"; afficher(); });
    montrer(el("h3", undefined, "Créer un compte"), f, bas);
  }

  // ------------------------------------------------------ mot de passe oublié
  function ecranOubli() {
    const f = el("form", "auth-form");
    const id = champ("Adresse e-mail ou nom d'utilisateur", "identifiant", "text", "username", { maxLength: 254, autocapitalize: "none", spellcheck: false });
    const err = erreur();
    const bt = bouton("Envoyer le lien", "auth-submit", "submit");
    f.append(id.l, err, bt);
    formulaire(f, err, bt, async () => {
      const ident = id.i.value.trim();
      const r = await oubliServeur(ident, adresseRetourMail(window.location));
      if (!r.ok && (r.code === "reseau" || r.code === "serveur") && estAdresseMail(ident)) {
        const { error } = await supabase.auth.resetPasswordForEmail(ident, { redirectTo: adresseRetourMail(window.location) });
        if (error) return messageAuthFrancais(error.message);
      } else if (!r.ok) {
        return messageConnexion(r.code);
      }
      ecran = "oubliEnvoye"; afficher();
      return null;
    });
    const retour = bouton("← Retour à la connexion", "auth-switch");
    retour.addEventListener("click", () => { ecran = "connexion"; afficher(); });
    montrer(el("h3", undefined, "Mot de passe oublié"),
      el("p", "cpt-aide", "Indiquez votre adresse e-mail ou votre nom d'utilisateur : nous vous envoyons un lien pour choisir un nouveau mot de passe."), f, retour);
  }
  function ecranOubliEnvoye() {
    const retour = bouton("← Retour à la connexion", "auth-switch");
    retour.addEventListener("click", () => { ecran = "connexion"; afficher(); });
    montrer(el("h3", undefined, "Vérifiez votre boîte mail"),
      boite("is-ok", "Si un compte correspond, un mail vient d'être envoyé avec un lien pour choisir un nouveau mot de passe. Pensez à regarder les courriers indésirables. Le lien est valable une heure."), retour);
  }

  // -------------------------------------------------------- nouveau mot de passe
  function formNouveauMdp(apres: () => void, titre: string) {
    const f = el("form", "auth-form");
    const m1 = champMdp("Nouveau mot de passe", "password", "new-password");
    const m2 = champMdp("Confirmer le nouveau mot de passe", "password2", "new-password");
    const err = erreur();
    const bt = bouton(titre, "auth-submit", "submit");
    f.append(m1.l, m2.l, err, bt);
    formulaire(f, err, bt, async () => {
      const e = erreurMotDePasse(m1.i.value) ?? (m1.i.value !== m2.i.value ? "Les deux mots de passe ne sont pas identiques." : null);
      if (e) return e;
      const { error } = await avecDelai(supabase.auth.updateUser({ password: m1.i.value }), 20000);
      if (error) return messageAuthFrancais(error.message);
      messageSuivant = { classe: "is-ok", texte: "Mot de passe modifié." };
      apres();
      return null;
    });
    return f;
  }
  function ecranNouveauMdp() {
    montrer(el("h3", undefined, "Choisir un nouveau mot de passe"),
      formNouveauMdp(() => { recuperation = false; afficher(); }, "Enregistrer le mot de passe"));
  }

  // -------------------------------------------------------------- mon compte
  function ecranCompte(session: Session, profil: Profil) {
    const mail = session.user.email ?? "";
    const verifie = !!profil?.email_verified_at;
    const role = normaliserRole(profil?.role ?? "reader");
    const identite = el("div", "cpt-identite");
    const lig = el("p", "cpt-ligne"); lig.append("Rôle : "); lig.append(el("span", "role-tag", ROLE_LIBELLE[role]));
    identite.append(el("strong", undefined, profil?.username || mail || "Compte"), lig,
      el("p", "cpt-ligne", `Adresse : ${mail} — ${verifie ? "confirmée ✓" : "à confirmer"}`));
    const zoneConsent = el("div");
    const profilNoeuds: Node[] = [zoneConsent, section("Profil", null, identite)];
    const m = message();

    if (!verifie) {
      const bloc = el("div", "cpt-bloc");
      bloc.append(el("h4", undefined, "Confirmer mon adresse e-mail"),
        el("p", "cpt-aide", "Entrez le code reçu par mail. Il est nécessaire pour demander à devenir contributeur."));
      const f = el("form", "auth-form");
      const code = champ("Code reçu", "code", "text", "one-time-code", { maxLength: 10, inputMode: "numeric" });
      code.i.classList.add("cpt-code");
      const err = erreur();
      const bt = bouton("Confirmer", "auth-submit", "submit");
      f.append(code.l, err, bt);
      formulaire(f, err, bt, async () => {
        if (!codeValide(code.i.value)) return "Le code contient 6 chiffres.";
        const v = await supabase.auth.verifyOtp({ email: mail, token: code.i.value.trim(), type: "email" });
        if (v.error) return messageAuthFrancais(v.error.message);
        const r = await supabase.rpc("confirmer_mon_email");
        if (r.error) return messageAuthFrancais(r.error.message);
        messageSuivant = { classe: "is-ok", texte: "Adresse e-mail confirmée. Merci !" };
        await o.recharger();
        return null;
      });
      const renvoi = bouton("Renvoyer le code", "cpt-lien");
      const maj = () => {
        const s = secondesAvantRenvoi(dernierEnvoiCode, Date.now());
        renvoi.disabled = s > 0;
        renvoi.textContent = s > 0 ? `Renvoyer le code (dans ${s} s)` : "Renvoyer le code";
      };
      renvoi.addEventListener("click", async () => {
        renvoi.disabled = true;
        const e = await envoyerCode(mail);
        if (e) dire(err, e); else { err.hidden = true; bloc.prepend(boite("is-ok", `Un nouveau code a été envoyé à ${mail}.`)); }
        maj();
      });
      bloc.append(f, renvoi);
      profilNoeuds.push(bloc);
      maj();
      minuteurApres(maj);
    }

    const sortir = bouton("Se déconnecter", "auth-submit cpt-secondaire");
    sortir.addEventListener("click", async () => { await supabase.auth.signOut(); });
    profilNoeuds.push(section("Session", "Fermer la session sur cet appareil.", sortir));

    const rubriques: Rubrique[] = [{ id: "profil", titre: "Profil", noeuds: profilNoeuds }];
    if (role === "reader") {
      const zone = el("div");
      rubriques.push({ id: "contribution", titre: "Contribution", noeuds: [section("Devenir contributeur", "Un contributeur peut ajouter et compléter des contenus du site.", zone)] });
      void blocDemande(zone, verifie);
    }
    if (role === "contributor") {
      const zone = el("div");
      rubriques.push({ id: "propositions", titre: "Mes propositions", noeuds: [section("Mes propositions", "Ce que tu ajoutes ou modifies est publié après validation par un modérateur.", zone)] });
      void dessinerMesPropositions(supabase, zone);
    }
    rubriques.push(
      { id: "securite", titre: "Mot de passe", noeuds: [section("Changer mon mot de passe", `Au moins ${MDP_MIN} caractères.`, formNouveauMdp(() => afficher(), "Changer le mot de passe"))] },
      { id: "donnees", titre: "Mes données", noeuds: [blocDonnees(supabase, mail, (t) => { messageSuivant = { classe: "is-ok", texte: t }; ecran = "connexion"; afficher(); })] },
    );
    montrer(cadreRubriques(rubriques, m ? [m] : [], [liensLegaux("lg-liens lg-liens-compte")]));
    void blocConsentement(supabase, zoneConsent, () => afficher());
  }
  let majRenvoi: (() => void) | null = null;
  function minuteurApres(maj: () => void) { majRenvoi = maj; }

  async function blocDemande(zone: HTMLElement, verifie: boolean) {
    const { data } = await supabase.from("demandes_contributeur").select("statut, message, created_at, motif").order("created_at", { ascending: false }).limit(1);
    const d = data?.[0] as { statut: string; message: string | null; created_at: string; motif: string | null } | undefined;
    if (!zone.isConnected) return;
    if (d?.statut === "en_attente") {
      zone.append(boite("is-attention", `Votre demande du ${globalThis.atlasFormats?.instant(new Date(d.created_at)) ?? new Date(d.created_at).toLocaleDateString("fr-FR")} est en attente de réponse d'un administrateur.`));
      return;
    }
    if (d?.statut === "refusee") zone.append(boite("", `Votre dernière demande a été refusée${d.motif ? ` : ${d.motif}` : "."} Vous pouvez en faire une nouvelle.`));
    const f = el("form", "auth-form");
    const t = el("textarea"); t.maxLength = 500; t.placeholder = "Pourquoi souhaitez-vous contribuer ? (facultatif)";
    const err = erreur();
    const bt = bouton("Envoyer la demande", "auth-submit", "submit");
    bt.disabled = !verifie;
    t.disabled = !verifie;
    f.append(t, err, bt);
    if (!verifie) {
      // Bloc grisé + raison écrite clairement (demande de Martin) ; la base refuse aussi la demande sans mail confirmé.
      zone.classList.add("cpt-inactif");
      zone.append(boite("is-attention", "Nécessite une adresse e-mail confirmée. Confirmez la vôtre avec le code reçu par mail (rubrique « Profil »)."));
    }
    formulaire(f, err, bt, async () => {
      const r = await supabase.rpc("demander_contributeur", { p_message: t.value });
      if (r.error) return messageAuthFrancais(r.error.message);
      messageSuivant = { classe: "is-ok", texte: "Demande envoyée. Un administrateur la traitera." };
      afficher();
      return null;
    });
    zone.append(f);
  }

  // ------------------------------------------------------------------ routeur
  function afficher() {
    const { session, profil } = o.etat();
    if (session && recuperation) { ecranNouveauMdp(); return; }
    if (session) {
      ecranCompte(session, profil);
      if (majRenvoi) { const m = majRenvoi; minuteur = window.setInterval(m, 1000); majRenvoi = null; m(); }
      return;
    }
    ({ connexion: ecranConnexion, inscription: ecranInscription, oubli: ecranOubli, oubliEnvoye: ecranOubliEnvoye, mailAEnvoyer: ecranConnexion }[ecran])();
  }

  return {
    afficher,
    /** Arrivée par le lien du mail « mot de passe oublié » (événement PASSWORD_RECOVERY). */
    nouveauMotDePasse() { recuperation = true; afficher(); },
    /** Lien de mail expiré / déjà utilisé : message sur l'écran de connexion. */
    lienEnErreur(hash: string): boolean {
      const e = erreurLienMail(hash);
      if (!e) return false;
      ecran = "connexion"; messageSuivant = { classe: "is-attention", texte: e };
      return true;
    },
    deconnecte() { ecran = "connexion"; recuperation = false; },
  };
}
