# Textes juridiques du site — guide pour Martin

> **Brouillons de travail, à relire ensemble.** Rien n'est publié tant que les **[À COMPLÉTER]** ne sont pas remplis et que Martin n'a pas dit « on publie ».
> Claude n'est pas avocat : ces textes appliquent les règles officielles (sources dans `docs/sources/acces.md`), mais **une relecture par un juriste (ou par l'avocat qui montera la structure SAS / association) est recommandée avant d'ouvrir le site largement**.

## Les 4 documents (et à quoi ils servent)
| Fichier | Obligatoire ? | Pour qui / pourquoi |
|---|---|---|
| `mentions-legales.md` | **Oui** (loi LCEN 2004, art. 6-III ; son absence est un délit) | Dire **qui édite** le site et **qui l'héberge**. |
| `politique-de-confidentialite.md` | **Oui** (RGPD art. 13-14) | Dire **quelles données** on garde, **pourquoi**, **combien de temps**, et **comment s'en servir de ses droits**. |
| `conditions-de-contribution.md` | Non obligatoire mais **indispensable** pour ton projet | Le « contrat » entre le site et celui qui contribue : licence, retrait, suppression de compte. |
| `registre-des-traitements.md` | Recommandé (RGPD art. 30) — **interne, non publié** | Ton carnet de bord RGPD : en cas de contrôle CNIL, c'est la première chose demandée. |

## Les choix de Martin (28/12/2026) et comment ils sont traduits
1. **« Entre-deux » sur ce que le contributeur met sur le site.** Une phrase comme « tout ce que je mets appartient au site » **ne marche pas en France** : le droit moral de l'auteur est *inaliénable* (on ne peut pas y renoncer d'avance, art. L121-1 du Code de la propriété intellectuelle) et on ne peut pas céder « toutes ses œuvres futures » (art. L131-1). La solution propre, et celle que tu décris :
   - le contributeur **reste auteur** et accorde au site une **licence non exclusive, limitée au service** (afficher, conserver, corriger, mettre en page…) ;
   - le site **s'interdit** de vendre ou de donner ces contenus à des tiers pour leur propre usage ;
   - **si le site devient payant ou change de nature**, préavis de 30 jours et **le contributeur peut retirer** ses contributions sans justification pendant 60 jours (c'est le « il ne se retrouve pas piégé ») ;
   - si tu crées une **SAS ou une association**, la licence peut passer à cette structure **à condition qu'elle reprenne les mêmes engagements**.
2. **Retrait de ce qu'on a mis : encadré, pas libre.** Retrait possible pour un **motif légitime** (liste précise : atteinte à ses droits ou à sa vie privée, erreur prouvée, danger/harcèlement, contenu illicite, changement de nature du site). **Pas** pour simple convenance ni pour aller chez un concurrent. *Limite légale honnête* : un auteur garde en droit français un « droit de retrait/repentir » qu'on ne peut pas supprimer par contrat (il doit alors **indemniser** le site, art. L121-4). Le texte l'encadre sans mentir sur ce point.
3. **Suppression de compte = on efface la personne, pas son travail.** Sont effacés : mail, nom, favoris, demandes. Les contenus restent, signés « Ancien contributeur ». Le RGPD l'admet : le droit à l'effacement a des exceptions (art. 17-3), et la CNIL et la Commission européenne acceptent l'**anonymisation** à la place de la suppression quand elle suffit.
4. **15 ans minimum** (âge du consentement numérique en France), case à cocher.
5. **Éditeur : provisoire.** Aujourd'hui, **2 cofondateurs, à titre non professionnel**. La loi permet à un particulier non professionnel de ne publier **que les coordonnées des hébergeurs** (en leur ayant donné son identité). Mais l'adresse de contact RGPD reste obligatoire. Dès qu'une structure (SAS/association) existe, on remplace l'éditeur et on lui transfère la licence (clause prévue).
   - *Et Wikipédia ?* Le site est édité par la **Wikimedia Foundation**, une **association à but non lucratif américaine** (organisme 501(c)(3)). En France, l'association **Wikimédia France** (loi 1901) est un relais local, pas l'éditeur. Les contenus sont sous licence libre (**CC BY-SA**). Pour toi, une **association loi 1901** serait l'équivalent le plus proche si tu veux rester non lucratif ; une **SAS** si tu prévois une offre payante.

## Ce que **toi** tu dois fournir (les [À COMPLÉTER])
- Nom/prénom des deux cofondateurs **ou** choix de l'anonymat (hébergeurs seulement) — et le **directeur de la publication** (une personne nommée, même si l'éditeur est anonyme, l'hébergeur doit la connaître).
- Une **adresse mail de contact** (pour les demandes RGPD et les signalements). Idéalement `contact@ton-domaine` quand le domaine existe.
- Coordonnées **exactes de Supabase** (je n'ai pas pu les vérifier : à copier depuis supabase.com/privacy).
- Le **fournisseur d'envoi de mails** choisi (Resend recommandé) et le **CAPTCHA** (Turnstile) : leurs noms sont déjà dans le texte avec la mention « à venir ».

## Ce que le site doit faire ensuite pour respecter ces textes (chantiers, dans l'ordre)
1. Pages « Mentions légales », « Confidentialité », « Conditions de contribution » + liens en bas de l'écran et dans le panneau compte.
2. **Cases à cocher à l'inscription** (15 ans ; lu et accepté confidentialité + conditions) — preuve : date + version du texte acceptée, enregistrées en base.
3. **Supprimer mon compte** (bouton, avec confirmation par mot de passe) + **exporter mes données** (fichier téléchargeable).
4. **Demande de retrait** d'une contribution (formulaire + file de traitement pour les admins).
5. **CAPTCHA** à l'inscription.
6. **Suppression automatique des comptes inactifs** (3 ans) avec mail de prévenance.
7. Nettoyage : polices et ressources externes, durée de vie des codes, etc. (voir registre).
