# Registre des traitements de données personnelles (RGPD, art. 30) — document INTERNE, non publié

Responsable : les éditeurs (voir mentions légales). Tenu par Claude à la demande de Martin ; à mettre à jour à chaque nouvelle fonction qui touche aux comptes.

| # | Traitement | Finalité | Données | Personnes | Base légale | Destinataires / sous-traitants | Durée | Sécurité |
|---|---|---|---|---|---|---|---|---|
| 1 | Comptes | Créer, connecter, sécuriser | e-mail, nom, empreinte du mot de passe, date de création, date de confirmation du mail | Inscrits (≥15 ans) | Service demandé (6-1-b) | Supabase (UE-Paris) | Vie du compte ; **inactivité 3 ans → suppression** (à mettre en place) | HTTPS, RLS, mots de passe hachés |
| 2 | Rôles et demandes | Droits d'écriture | rôle, historique des changements de rôle, demandes de contributeur (message ≤500 car.) | Inscrits | 6-1-b | Admins | Vie du compte | fonctions réservées aux admins (RPC) |
| 3 | Contributions et journal de modération | Alimenter, relire, corriger l'atlas | contenus, auteur (identifiant), dates, avant/après | Contributeurs | 6-1-b + 6-1-f | Admins, modérateurs | Contenus conservés ; auteur **anonymisé** à la suppression du compte | RLS, journal non effaçable |
| 4 | Favoris | Confort | tableau de favoris | Inscrits | 6-1-b | — | Vie du compte | RLS (chacun le sien) |
| 5 | Preuve d'acceptation | Preuve du consentement/acceptation | date + version des textes | Inscrits | 6-1-f | — | Vie du compte | — |
| 6 | Mails transactionnels | Code de confirmation, mot de passe oublié | e-mail | Inscrits | 6-1-b | [Resend — à venir] | Selon prestataire | TLS, domaine authentifié (SPF/DKIM/DMARC) |
| 7 | Anti-abus | Éviter inscriptions automatiques | IP, jeton CAPTCHA | Visiteurs qui s'inscrivent | 6-1-f | [Cloudflare Turnstile — à venir] | Selon prestataire | — |
| 8 | Journaux d'hébergement | Sécurité, obligations des hébergeurs | IP, requêtes | Visiteurs | 6-1-f / obligation légale | GitHub, Supabase | Selon hébergeurs (≈1 an max.) | — |

Transferts hors UE : GitHub (États-Unis), Supabase Inc., [Resend], [Cloudflare] — clauses contractuelles types / Data Privacy Framework (à vérifier à la signature de chaque contrat).
Points ouverts : durée de vie des codes (réglage Supabase), politique d'inactivité à automatiser, contrat de sous-traitance (DPA) à accepter chez Supabase et Resend, étude d'impact **non nécessaire** (pas de données sensibles ni de profilage).


## Ajout 2026-12-28
- **Consentements** (`consentements`) : compte, version des textes acceptée, date. Base : intérêt légitime (preuve de l'acceptation). Durée : celle du compte.
- **Demandes de retrait** (`demandes_retrait`) : objet, référence, motif, décision. Conservées après suppression du compte **sans lien avec la personne** (preuve du traitement de la demande).

## Ajout 2026-12-29 — plans de villes

À l'ouverture d'un plan, le navigateur du visiteur contacte OpenStreetMap (tuiles, Nominatim : texte cherché), overpass-api.de, Wikidata, Wikipédia et Wikimedia Commons. Données transmises : adresse IP, zone ou lieu consulté. Aucune donnée de compte ; rien n'est enregistré par le site (cache local du navigateur seulement, 30 jours).

## Ajout 2026-12-31 — limite des tentatives de connexion

- **Tentatives de connexion** (`tentatives_connexion`) : empreintes (md5) de l'identifiant saisi et de l'adresse IP, heure. Une empreinte d'adresse IP reste une donnée personnelle. Personnes : toute personne qui essaie de se connecter ou demande un nouveau mot de passe. Base : intérêt légitime (6-1-f, sécurité). Durée : une heure, effacement à la tentative suivante. Accès : fonction serveur seulement.
- **Profils** : la liste des comptes n'est plus lisible publiquement ; chacun lit le sien, les administrateurs les lisent tous.

## Ajout 2026-12-31 — signalements

- **Signalements** (`signalements`) : type, endroit, message, nom et e-mail facultatifs, décision, administrateur qui a décidé. Le compte de la personne n'est pas enregistré. Personnes : tout visiteur. Base : intérêt légitime (6-1-f) et obligation légale pour les contenus illicites (6-1-c, règlement (UE) 2022/2065, art. 16). Durée : nom et e-mail effacés automatiquement un an après la décision (durée choisie par nous, aucun texte ne la fixe) ; le reste est gardé comme preuve du traitement. Accès : administrateurs. Contre les envois en masse : empreinte de l'adresse IP dans `tentatives_connexion`, une heure.
