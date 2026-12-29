# Comptes : inscription, connexion, mot de passe oublié, confirmation du mail (chantier `acces`)

Décidé avec Martin le 2026-12-28. Objectif : le site fonctionne **comme n'importe quel site web**.

## Ce que voit la personne
| Écran | Contenu |
|---|---|
| **Se connecter** (par défaut) | Champ « adresse e-mail **ou** nom d'utilisateur » + mot de passe (bouton œil pour l'afficher) + lien « Mot de passe oublié ? » + lien « Créer un compte ». |
| **Créer un compte** | Nom d'utilisateur, adresse e-mail, mot de passe (+ confirmation). Vérification en direct : nom libre ? mot de passe assez long ? Accès immédiat, rôle **lecteur**. Un mail avec un **code à 6 chiffres** est envoyé. |
| **Mot de passe oublié** | On saisit son mail **ou** son nom → mail avec lien (réponse toujours la même, qu'un compte existe ou non). Le lien ouvre l'écran **Nouveau mot de passe**. |
| **Mon compte** | Nom, mail, rôle ; état du mail (« à confirmer » + bouton **Renvoyer le code** / champ du code) ; bouton **Demander à devenir contributeur** (actif seulement si le mail est confirmé) ; changer le mot de passe ; se déconnecter. |

## Règles
- **Un seul mot de passe par compte**, obligatoire (pas de connexion sans mot de passe). Au moins 8 caractères.
- **Nom d'utilisateur** : unique (majuscules/minuscules ignorées), 3 à 20 caractères parmi lettres, chiffres, `.`, `-`, `_`. **Non modifiable** ensuite (décision de Martin) ; seul un admin peut le corriger. Il est public (affiché dans le journal de modération).
- **Mail confirmé** : l'accès n'est pas bloqué avant. Il est **obligatoire pour demander à devenir contributeur** (vérifié par la base, pas seulement par le site). Le code peut être **renvoyé** à tout moment (pause de 60 s entre deux envois).
- **Demande contributeur** : table `demandes_contributeur` ; l'**admin** accepte/refuse depuis « Paramètres » ; l'acceptation passe le rôle à `contributor` (noté dans `role_changes`).
- Messages d'erreur identiques pour « compte inconnu » et « mauvais mot de passe » (pas d'indice pour deviner qui est inscrit).

## Comment c'est construit (simple)
- **Connexion par nom ou mail** : une petite fonction serveur Supabase (`supabase/functions/connexion/`) retrouve le mail à partir du nom **sans jamais le montrer au navigateur**, puis connecte. Elle gère aussi « mot de passe oublié par nom ».
- **Confirmation du mail** : code à 6 chiffres envoyé par Supabase (avec `shouldCreateUser:false`) ; quand le code est bon, la base vérifie dans la session que la preuve vient bien de ce code (`amr = otp`, moins de 15 min) et note `profiles.email_verified_at`. Fonction : `confirmer_mon_email()`.
- **Envoi des mails** : **SMTP personnalisé** (Resend, recommandé) branché dans Supabase → modèles de mails en français, expéditeur `noreply@<domaine de Martin>`. Sans domaine à soi, les mails n'arrivent pas (le service gratuit de Supabase n'envoie qu'aux membres de l'équipe).
- Code du site : module `src/comptes/` (logique pure testée + écrans), branché sur `main.ts` par un seul appel (règle « nouveau module »).

## Ce qui reste à faire par Martin (je l'accompagne pas à pas)
1. Acheter un **nom de domaine** (~8 €/an).
2. Créer un compte **Resend**, ajouter le domaine, copier 3 lignes DNS chez le vendeur du domaine.
3. Dans Supabase : Authentication → SMTP Settings (clé Resend) ; Sign In / Providers → Email : **Confirm email désactivé** ; modèle « Magic link » : y mettre le code ; Site URL + Redirect URLs.
4. (Plus tard) CAPTCHA Cloudflare Turnstile contre les inscriptions automatiques.

## Pas dans cette version (à décider plus tard)
Changement d'adresse mail ; suppression de son compte (RGPD : irréversible, à valider) ; connexion Google ; pages « Mentions légales / Confidentialité » (obligatoires dès qu'on collecte des mails) ; double authentification pour admins.

**Présentation de « Mon compte »** (2026-12-29) : même cadre que « Paramètres » (classes `set-*`), rubriques Profil (dont accord aux textes, confirmation du mail, déconnexion), Contribution (lecteurs), Apparence, Mot de passe, Mes données. Rangement dans `src/comptes/compteRubriques.ts`.

## Droits RGPD dans « Mon compte » (acces_v5, 2026-12-28)
- **Accord aux textes** : 2 cases à l'inscription (15 ans ; Conditions + Confidentialité) ; table `consentements` (version + date) ; un compte sans accord pour la version en vigueur voit un bloc « Conditions du site » dans « Mon compte ».
- **Export** (`exporter_mes_donnees`) : un fichier JSON (profil, mail, accords, demandes, favoris, nombre de contenus par table).
- **Retrait** : formulaire (contribution / nom / autre + motif ≥ 10 caractères, 5 demandes en attente maximum) ; file « Demandes de retrait » dans Paramètres (admin) ; réponse sous un mois.
- **Suppression** (`supprimer_mon_compte`) : après saisie du mot de passe et de « SUPPRIMER » ; efface profil, favoris, demandes, accords, sessions ; met à `NULL` les colonnes auteur de toutes les tables (affichées « Ancien contributeur ») ; le dernier administrateur ne peut pas se supprimer.
