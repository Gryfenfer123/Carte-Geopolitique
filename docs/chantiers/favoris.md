# Journal du chantier favoris (tableau blanc personnel)

- 2027-01-02 — **quiz depuis les favoris** (demande de Martin) : bouton « Quiz » dans l'en-tête du tableau ; tous les favoris, ou un choix (cases par fiche et par zone, cartes sélectionnées cochées d'avance) ; 5 à 30 questions, trois difficultés ; correction et explication à chaque question ; bilan avec les erreurs. Rien n'est enregistré, rien n'est modifié, aucune donnée ajoutée, aucune migration. Vérifié : `test:quiz`, typage, construction ; navigateur (ordinateur, Jour et Nuit) avec compte et base **simulés**, sans aucune écriture pendant le quiz. Non vérifié : vrai compte et vrai contenu de la base ; la qualité des questions sur l'ensemble des dossiers est à juger à l'usage.
- 2026-12-29 — en-tête du tableau redessiné (`tableau.css`, `tableau.ts`) : bandeau teinté bleu pâle avec filet et ombre, titre et état d’enregistrement sur la même ligne, boutons de même hauteur en trois groupes (ajouter / annuler-exporter / affichage). Aucune donnée ajoutée ; fonctionnement du tableau inchangé.
- 2026-12-29 — étoile jaune au survol (souris et clavier) ou pendant l’appui (tactile) sur tous les boutons Favoris et celui du menu ; l’état réel (vide/pleine) revient ensuite. Style dans `favoris.css` ; au doigt, classe `appui` posée par `favoris.ts`.
- 2026-12-29 — export PDF du tableau (une grande page, ou plusieurs A4 avec vue d’ensemble, sans carte coupée). Dépendance ajoutée : `modern-screenshot` 4.7.0 (MIT) pour photographier chaque élément tel qu’affiché, chargée seulement au clic ; le fichier PDF et le découpage sont écrits ici. Les pages sont des images : texte non sélectionnable. Vérifié : PDF produits dans Chromium (ordinateur, taille téléphone, Jour et Nuit) et relus. Non vérifié : Safari/iPhone, Firefox, vrai appareil, vrai compte.
- 2026-12-28 — couleur de chaque lien (proposées + libre) et même page posable plusieurs fois (« id » = exemplaire, « ref » = page). L’étoile « ★ Favori » d’une page retire tous ses exemplaires (avec « Annuler »). Aucune migration. Un onglet resté sur l’ancienne version peut perdre couleurs et exemplaires s’il enregistre.
- 2026-12-28 — zones de texte (mise en forme, liens, premier/arrière-plan, enregistrées avec le tableau) et images sur les cartes (drapeau, portrait, illustration déjà présents sur le site). Aucune migration. Vérifié : navigateur avec compte simulé (ordinateur, tablette, téléphone), tests automatiques ; portrait testé avec une image de remplacement (Wikimedia injoignable depuis l’atelier). Non vérifié : vrai compte, doigts réels. Un onglet resté sur l’ancienne version peut effacer les textes s’il enregistre : recharger la page sur les autres appareils.
- 2026-12-28 — favoris strictement personnels : connexion obligatoire, copie de l’appareil par compte, changement de compte étanche, droits resserrés (`favoris_v2`, exécutée). Vérifié : base avec deux vrais comptes (essai annulé) ; navigateur avec deux comptes simulés ; tests automatiques.
- 2026-12-28 — audit du bouton favori et plein écran (demandes de Martin). Causes : le seul bouton (entrées) était commun à tous, réservé aux modérateurs, sans rafraîchissement, invisible au toucher ; aucun bouton ailleurs ; la sauvegarde pouvait écraser un autre appareil et perdre les favoris posés hors connexion. Vérifié dans un navigateur sans compte (ordinateur et téléphone) ; la synchronisation connectée n'est vérifiée que par les tests automatiques.
  Petites accroches dans des fichiers d'autres chantiers (dossiers, généalogie, frises, groupes, carte, historique, design), car la demande couvre toutes les pages.
- 2026-12-27 — tableau blanc en ligne (cartes, liens, espaces, zoom, annuler) ; `favoris_v1` exécutée et droits contrôlés — prochaine étape : retours de Martin après essai connecté.
- 2026-12-27 — numéro favoris_v1 réservé.

À FAIRE PAR MARTIN : essayer le tableau en étant connecté (inscrit dans la page « À faire »).

## À savoir
- Seule entrée qui portait l'ancienne étoile commune : « Royaume de Castille et de León » (arbre, Espagne). Un clic sur « ★ Favori » la remet.
- Vu en passant (chantier dossiers) : des textes d'entrées ont une couleur quasi blanche enregistrée, illisible sur fond clair (ex. « La construction de la Sainte-Chapelle »).
- Vu en passant (chantier frises) : la table `timeline_reigns` répond « introuvable » (404) au chargement.

## Dernières nouvelles (la plus récente en haut)

- 2026-12-28 — Bouton d'ajout de zone de texte du tableau : « T Texte » devient « + Texte » (demande de Martin). Libellé seul.
