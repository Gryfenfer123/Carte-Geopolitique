# Chantier « acces » — journal

## Dernières nouvelles (la plus récente en haut)
- 2026-12-31 — **`acces_v6` exécutée ; modification ouverte aux contributeurs.** Un contributeur voit désormais les boutons d'ajout et de modification des fiches, membres d'arbre et points de frise ; la structure (thèmes, sections, périodes, catégories, légende) reste aux administrateurs, les règnes et le rangement des arbres aux modérateurs. Pastille « En attente » sur ses ajouts (carte de fiche, carte d'arbre, carte de point). Sur un élément publié, sa modification part une seule fois (« Enregistrer », ou sortie du champ dans un arbre), pas à chaque frappe. Règles écrites une fois dans `src/modeEdition.ts` et `src/design/modeEdition.css`. Corrigé au passage : fermer le panneau d'un membre pendant la saisie pouvait créer un doublon.
  Vérifié sur une base locale, avec le vrai site et un faux compte de chaque rôle : boutons visibles, texte, membre et point ajoutés ou modifiés, contenu publié inchangé pour les autres. Non vérifié : le site en ligne avec un vrai compte contributeur.
  Prochaine étape : essai avec un vrai contributeur, puis bouton « Signaler » (chantier `securite`).
- 2026-12-31 — **Validation des contributions : migration refaite et écrans construits** (suite dans le chantier `securite`). `acces_v1` (jamais exécutée) devient `acces_v6`. Écrans : « À valider » et « Journal » dans Paramètres (modérateurs et administrateurs), « Mes propositions » dans « Mon compte » (contributeurs) ; code dans `src/comptes/moderation*.ts`. Vérifié sur une base locale (Postgres 16 + PostgREST) avec de faux comptes : proposition invisible des autres, validation, refus avec motif, retrait par l'auteur, avertissement si l'élément a changé entre-temps, code piégé jamais exécuté. Non vérifié : base en ligne (**migration PAS ENCORE EXÉCUTÉE**, les écrans disent « pas encore en service »), vrai compte contributeur.
  Prochaine étape : exécuter `acces_v6`, puis ouvrir les boutons de modification aux contributeurs (aujourd'hui le site ne les leur montre pas) et la pastille « en attente » sur les éléments.
- 2026-12-30 — **Réglage « Apparence » retiré de « Mon compte »** (réponse de Martin à la tâche n° 12 : le mode sombre est déjà sur le site, pas besoin d'un réglage de compte). Le bouton lune / soleil du site reste, et le choix continue de suivre le compte d'un appareil à l'autre en arrière-plan (`src/comptes/apparence.ts`, rien supprimé en base). Vérifié : typecheck, check:repo, build. Non vérifié : fenêtre « Mon compte » à l'écran avec un vrai compte.
- 2026-12-28 — **Mode sombre propre à chaque compte** (demande de Martin) : « Apparence » dans « Mon compte », choix gardé dans les métadonnées du compte (`src/comptes/apparence.ts`, aucune migration) ; à la déconnexion, retour au choix du visiteur. Erreurs rouges et pastille du comparateur plus lisibles en Nuit. L'éditeur de texte reste blanc (demande antérieure de Martin).
  Prochaine étape : essai par Martin avec son compte sur deux appareils.
- 2026-12-28 (nuit) — **Go de Martin** pour la modération. Migration écrite : `supabase/acces/acces_v1.sql` (numéro réservé) + test `scripts/acces/test_moderation.sql` (faux comptes lecteur/contributeur/modérateur/admin, tout annulé à la fin). **Pas encore exécutée** : le premier essai (migration + test dans une transaction annulée) a attendu une confirmation du connecteur Supabase restée sans réponse (délai dépassé). À relancer ; ne pas considérer la migration comme appliquée tant que `select to_regclass('public.journal_modifications')` est vide. Un vrai contributeur existe déjà (compte f081f053) : ses ajouts passeront en attente dès l'application.
- 2026-12-28 — **Modération des contributeurs** (demande de Martin) : tout ajout/modification/suppression d'un contributeur est « en attente » jusqu'à validation par un modérateur ou un administrateur. **Précisions du soir** : la structure (fiches, catégories, sections, emplacements) reste réservée aux administrateurs ; validation par **contribution** regroupée, pas par clic. Spec écrite : `docs/specs/moderation.md` (avec un **journal** de toutes les modifications, en attente et effectives, demandé par Martin). Rien n'est encore appliqué en base (changement de droits : accord de Martin demandé avant exécution).
- 2026-12-26 — la conception des rôles a été réalisée par le chantier `design` à la demande de Martin (migration `design_v5`, onglet Paramètres) : voir `docs/DECISIONS.md`. Reste pour `acces` : propositions à valider, licences, ouverture au public.
- 2026-10-23 — chantier créé par la conversation de pilotage ; audit des droits actuels préparé (`scripts/acces/audit-droits.sql`,
  à exécuter par Martin en lecture seule) ; prochaine étape : lire les résultats, puis concevoir les rôles.

## Feuille de route d'ouverture (voulue par Martin, 2026-10-23, dans cet ordre)
1. **Rôles et panneau d'administration** (ce chantier, en premier) : lecture seule / contributeur (modifie certains éléments) /
   éditeur (modifie tout) / administrateur (gère aussi les comptes et les rôles) ; panneau de contrôle pour les administrateurs ;
   règles d'accès vérifiées en base (la vraie barrière est la RLS, pas les boutons masqués).
2. **Sources et droits** : tout ce qui est récupéré est sourcé ; licences respectées (auteur + licence affichés pour les images
   Wikimedia, textes sous licence) ; juridiquement propre avant toute ouverture. Les 209 portraits de `schema_v60` sont des liens
   directs Wikimedia SANS mention d'auteur/licence : à traiter.
3. **Explications techniques pour Martin** : comment fonctionnent Supabase, GitHub, l'hébergement ; perspectives (serveurs, coûts,
   limites de l'offre gratuite, montée en charge).
4. **Protection et structure** : protéger le projet, éventuelle société (SAS) avec les associés, conditions d'utilisation,
   éventuelle partie premium (abonnement). Point à discuter avec un professionnel du droit ; le dépôt GitHub est PUBLIC et sans
   licence déclarée (à décider : licence ou dépôt privé).

## Conception proposée (à valider avec Martin avant de coder)
- Rôles : `reader` (compte, lecture + favoris), `contributor`, `editor`, `admin`. Table `profiles.role` existante à étendre.
- Une seule fonction de décision en base (`has_role(...)`) utilisée par TOUTES les règles RLS ; le navigateur ne fait que masquer.
- Les contributeurs publient d'abord directement (avec historique et retour arrière) ; une file de « propositions à valider »
  viendra à l'ouverture publique.
- Panneau d'administration : liste des comptes, changement de rôle, journal des modifications récentes.
- Toute migration de droits est annoncée clairement à Martin avant exécution (irréversible = demander d'abord).

## Journal
- 2026-10-30 : audit complet (`docs/audits/AUDIT_2026-10-30.md`). Premier chantier technique : garde-fou global des échecs de base
  (`src/dbGuard.ts`, `npm run test:dbguard`). Vérifié : 16 cas de logique pure, et dans un navigateur avec base simulée (démarrage normal sans alerte,
  lecture 500, écriture 403, suppression « 0 ligne », réseau coupé). Non vérifié : contre la vraie base (mon navigateur de test ne l'atteint pas) — à regarder à l'usage.
  Suite : filtrer les schémas des liens (`link_url`), puis `acces_v1` (droits trop ouverts) après accord de Martin.
- 2026-11-01 : vérification des licences d'images (demande de Martin : tout doit être libre). Registre : `docs/sources/images.md` ; script `scripts/images/verifier-licences-wikimedia.js`.
  Vérifié : 302 fichiers Commons, aucun non libre. Non vérifiable : 874 fichiers téléversés (origine perdue), dont 40 couvertures manifestement issues du web (Adobe Stock, Getty…) et ~33 photos récentes de personnes vivantes. Aucune image supprimée ni modifiée (accord de Martin à demander).

## 2026-11-02 — Migrations par l'IA + barème de preuve
- Décision de Martin : l'IA exécute elle-même les migrations (connecteur Supabase) ; Martin ne copie plus rien. Mis à jour : `CLAUDE.md` (règles 6, 8, 10), `docs/CONVENTIONS.md` (§0, §5, §7), `docs/BASE_DE_DONNEES.md`. Les en-têtes des anciens fichiers SQL (« à coller dans SQL Editor ») ne sont pas modifiés (migrations exécutées).
- Décision de Martin : barème de preuve maximal (`docs/sources/README.md`). Vérification globale ouverte par la France : `docs/audits/VERIF_FRANCE.md`.
- Reste hors dépôt : instructions du projet claude.ai et documents `claude/lisez-moi-chaque-session.md` / `claude/contexte-complet-projet.md` (dire encore « Martin exécute les migrations »).
- 2026-11-02 (précision de Martin) : désaccord entre spécialistes → convention enseignée retenue et notée ; énorme désaccord sans convention → rien écrit + question à Martin (`docs/sources/README.md` §3).

## 2026-12-28 — Inscription / création de compte (correctif)
- Constat (Martin) : après « Créer le compte », attente sans fin, aucune confirmation ; lien du mail qui ne mène nulle part.
- Causes trouvées dans le code : (1) quand Supabase attend la confirmation par mail, `signUp` renvoie **sans session** et le site n'affichait rien (bouton bloqué sur « Patientez… ») ; (2) aucun `emailRedirectTo` : le lien du mail renvoie vers la « Site URL » réglée dans Supabase ; (3) lien expiré/déjà utilisé : l'erreur arrive dans l'adresse (`#error=otp_expired`) et n'était pas lue ; (4) pas de délai maximum d'attente ; (5) **base** : `handle_new_user()` utilisait la partie avant le @ comme nom, or `profiles.username` est UNIQUE → `alex@hotmail` puis `alex@gmail` faisait échouer la 2e inscription.
- Corrigé : `src/inscription.ts` (logique pure, testée : `npm run test:inscription`) + `src/main.ts` (écran « Vérifiez votre boîte mail », message « compte déjà existant », messages d'erreur clairs, délai de 20 s, lien de retour = le site, message pour lien expiré) ; migration `supabase/acces/acces_v2.sql` **exécutée par Claude** (non destructive), essai annulé : deux adresses de même début reçoivent des noms différents, rôle « lecteur ».
- **Reste à régler par Martin dans Supabase (Authentication, non modifiable depuis le connecteur)** : voir message de livraison (Site URL / Redirect URLs, envoi des mails).

## 2026-12-28 (après-midi) — Refonte complète des comptes (voir `docs/specs/comptes.md`)
Demande de Martin : « que le site marche comme n'importe quel autre site » — inscription (nom + mail + mot de passe), connexion par mail OU nom, mot de passe oublié, mail de confirmation par un vrai service d'envoi, demande pour devenir contributeur (mail confirmé obligatoire), renvoi du code.
Décisions de Martin : accès immédiat après inscription (rôle lecteur) ; mail de confirmé nécessaire pour demander à être contributeur ; nom d'utilisateur **unique et non modifiable** ; pas de nom de domaine pour l'instant (à acheter, accompagnement demandé).
Fait (code) : `src/comptes/` (`validation.ts` pur + testé, `serveur.ts`, `ecrans.ts`, `demandesAdmin.ts`, `comptes.css`), `src/main.ts` simplifié (écrans déplacés), `src/design/parametres.ts` (section « Demandes pour devenir contributeur », 1 appel), fonction serveur `supabase/functions/connexion/` (connexion par nom ou mail sans exposer les mails ; « mot de passe oublié » par nom), migration `supabase/acces/acces_v3.sql` + test `scripts/acces/test_comptes.sql`, `scripts/check-repo.mjs` (le mot « service_role » est autorisé comme NOM DE RÔLE dans supabase/*.sql|ts ; les vraies clés restent détectées).
Vérifié : `test:comptes`, `test:inscription`, `check:repo`, `build` ; parcours complet inscription → code → demande contributeur sur ordinateur et mobile avec réponses Supabase **simulées** (aucune erreur console).
**Non vérifié / en attente** : exécution de `acces_v3.sql` (connecteur : confirmation de Martin en attente), déploiement de la fonction `connexion`, envoi réel de mails (SMTP à brancher par Martin), lien « mot de passe oublié » réel, écran « nouveau mot de passe ».
Ordre des migrations du chantier : `acces_v2` exécutée, `acces_v3` (comptes) puis `acces_v6` (ex-`acces_v1`, modération, exécutée le 2026-12-31) — v1 et v3 ne touchent pas aux mêmes objets.

### 2026-12-28 (soir) — comptes : base + fonction en place
`acces_v3` exécutée (accord de Martin à chaque confirmation du connecteur) ; test annulé 18/18 ; fonction `connexion` déployée et testée (inconnu / mauvais mot de passe / mauvaise action / « oubli » = réponses attendues). Écrans poussés avec ce commit.
**Toujours en attente** : envoi réel de mails (domaine + SMTP Resend à brancher par Martin), « Confirm email » à désactiver dans Supabase, Site URL / Redirect URLs, essai avec une vraie adresse. Pages légales, CAPTCHA, suppression de compte : étapes suivantes.

## 2026-12-28 — Images d'origine inconnue (demande n° 1 de Martin : « remplace-les par des images libres »)
- Couvertures (39) : remplacées par des fichiers Wikimedia Commons, `supabase/images/images_v1.sql` (exécutée par Claude). Anciennes adresses et cadrages dans la table privée `images_remplacees` ; aucun fichier supprimé. Vérifié : 0 couverture téléversée restante, planche contact relue (Robert Ier, baptême de Clovis, cavalier de Magdebourg et portrait de Charlemagne non revus à l'œil). Portraits (833) : voir ci-dessous.

- 2026-12-28 (demande n° 1, suite) : images_v2 exécutée — 530 portraits remplacés (contrôle en base : 530/530),
  anciennes adresses dans `images_remplacees`. **Restent 303 fiches** avec une photo d'origine inconnue
  (pas d'image libre fiable trouvée, ou candidate écartée au tri). Décision de Martin attendue : les garder ou les retirer.

### 2026-12-28 (soir, 2) — textes légaux publiés dans le site + droits RGPD
Fait : `acces_v5` exécutée (essai annulé 15/15). Site : `src/legal/` (lecteur Markdown pur testé `npm run test:legal`, fenêtre des 3 pages lues dans `docs/legal/`, liens en bas de la carte + dans le panneau de compte, adresse partageable `#legal-…`, bandeau « version provisoire » tant qu'il reste des [À COMPLÉTER]) ; `src/comptes/compteDonnees.ts` (2 cases à l'inscription : 15 ans + acceptation, version `2026-12-28-v1` ; demande d'accord aux comptes existants ; export JSON ; demande de retrait ; suppression avec mot de passe + « SUPPRIMER ») ; `retraitsAdmin.ts` (file dans Paramètres). Corrigé au passage : le panneau de compte ne défilait pas (bas inaccessible).
Textes : cofondateurs Martin Duchez et Mathis Savarieau ; **interdiction d'entraîner des IA de tiers** (§ 4) ; **§ 10 protection de l'ensemble des données du site** (extraction massive, IA, revente) ; mentions légales : paragraphe de propriété intellectuelle.
Vérifié : essai navigateur (ordinateur + mobile, Supabase simulé) : liens, fenêtre, Échap, adresse partagée, refus sans cases, consentement envoyé, export, demande de retrait, suppression refusée sans « SUPPRIMER » puis acceptée. **Non vérifié** : suppression réelle d'un vrai compte sur le site en ligne ; relecture juridique ; blancs restants (e-mail de contact, date, adresse Supabase, fournisseur de mails, directeur de la publication à confirmer).
À faire plus tard : CAPTCHA (après nom de domaine), suppression automatique des comptes inactifs 3 ans, brancher `proposed_by` (modération `acces_v1`) — déjà couvert par la suppression.

## 2026-12-29 — Export PDF réservé au mode édition
- Demande de Martin : en mode lecture, aucun export PDF. Droit distinct `peutExporterPdf` (`src/design/access.ts`, modérateur et administrateur, les seuls à avoir le mode édition) + mode édition, vérifiés par `src/droitExport.ts`.
- Exports concernés (les seuls PDF du site) : frises chronologiques, carte historique (ajouté le même jour par une autre conversation) et tableau « Favoris ». Arbres, hémicycles et encyclopédie n'ont pas d'export PDF. **Tout nouvel export PDF doit passer par `exportPdfAutorise()`** et avoir son bouton masqué (`src/droitExport.css`).
- Pas de contrôle serveur possible ni nécessaire : le PDF est fabriqué dans le navigateur à partir de ce qui est déjà affiché. Les exports d'images (PNG de la carte et des frises) ne sont pas concernés.
