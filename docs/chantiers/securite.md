# Journal du chantier `securite`

- 2026-12-31 — `securite_v6` puis `acces_v6` exécutées et contrôlées dans la base. Boutons de modification ouverts aux contributeurs, détail dans `chantiers/acces.md`. Prochaine étape : bouton « Signaler », licences des images.
- 2026-12-31 — Validation des contributions : migration `acces_v6` et écrans prêts et testés en local, détail dans `chantiers/acces.md`. À exécuter : `securite_v6` d'abord, puis `acces_v6`. Prochaine étape ensuite : bouton « Signaler », licences des images.
- 2026-12-31 — Contrôle avant mise en ligne. securite_v5 : droits inutiles retirés à nouveau (et par défaut pour les futures tables), liste des comptes réservée à l'administrateur. securite_v6 corrige v5 (changer un rôle échoue tant qu’elle n’est pas exécutée) : ÉCRITE, PAS ENCORE EXÉCUTÉE au moment de ce commit. Adresse de retour du mot de passe oublié comparée exactement, actions GitHub figées à une version précise, titre et description de la page, confidentialité et registre complétés (tentatives de connexion). Prochaine étape : validation des contributions (`supabase/acces/acces_v1.sql`, à relire et tester).
- 2026-12-30 — Mentions légales : hébergeurs complétés, gratuit et sans publicité. Prochaine étape : e-mail de contact et directeur de la publication (Martin).
- 2026-12-30 — securite_v4 : limite par compte resserrée ; blocage vérifié en ligne sur un compte inexistant. Vraie connexion non essayée.
- 2026-12-30 — securite_v3 : essais de connexion limités ; la fonction serveur `connexion` (chantier acces) reçoit un appel au compteur. Prochaine étape : textes légaux (informations de Martin).
- 2026-12-30 — Restauration essayée dans une base vierge : 35 728 lignes identiques. Le plan de la base est une photo du jour. Prochaine étape : le mettre à jour automatiquement (accord requis), nom de domaine.
- 2026-12-30 — Copie automatique hebdomadaire active (dépôt privé), premier passage réussi. Prochaine étape : essai de restauration.
- 2026-12-30 — Sauvegarde : bouton dans Paramètres (administrateur) et programme de copie pour un dépôt privé. Prochaine étape : activer la copie automatique, essai de restauration.
- 2026-12-30 — Vite mis à jour en 8.4.6. Prochaine étape : sauvegardes et essai de restauration.
- 2026-12-30 — securite_v2 : droits inutilisés retirés en base. Les tables créées ensuite reçoivent encore les droits par défaut : à refaire ou à régler. Prochaine étape : mise à jour de Vite, sauvegardes.
- 2026-12-29 — Liens limités aux pages web, politique de sécurité du navigateur ajoutée à la construction, images de fiches allégées avant envoi. Prochaine étape : droits superflus en base (accord requis), mise à jour de Vite.
- 2026-12-29 — securite_v1 : envoi de fichiers limité (5 Mo, images). Prochaine étape : liens et politique de sécurité du navigateur.
