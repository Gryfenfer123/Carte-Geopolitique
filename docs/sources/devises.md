# Sources — chantier « devises » (taux de change)

| Donnée | Titre | Lien précis | Licence | Fiabilité / remarque | Consulté |
|---|---|---|---|---|---|
| Taux quotidiens (actuels et historiques) | Frankfurter, API v2 : moyenne des taux publiés par des banques centrales et organismes officiels | https://api.frankfurter.dev/v2/rates — méthode : https://frankfurter.dev/methodology/ | Logiciel MIT ; chaque fournisseur garde ses conditions (https://frankfurter.dev/license/, beaucoup n'en publient aucune) | Intermédiaire qui reprend des sources de référence ; le taux affiché est SON calcul (moyenne, valeurs aberrantes écartées, parités officielles appliquées) | 2026-12-28 |
| Liste des monnaies | Frankfurter, API v2 | https://api.frankfurter.dev/v2/currencies | idem | seules les entrées de type « currency » sont gardées | 2026-12-28 |
| Monnaie de chaque pays | Unicode CLDR, currencyData et codeMappings (version 49) | https://github.com/unicode-org/cldr-json/tree/main/cldr-json/cldr-core/supplemental | Unicode License v3 | référence internationale | 2026-12-28 |
| Codes ISO 4217 (contrôle) | SIX, liste officielle ISO 4217 (publiée le 2026-09-17) | https://www.six-group.com/dam/download/financial-information/data-center/iso-currrency/lists/list-one.xml | publiée librement par l'agence de maintenance | agence officielle de la norme | 2026-12-28 |

Fichier produit : `public/data/raw/devises_pays.json` (script `scripts/devises/construire_devises_pays.py`).

## Contrôle contre la source de référence
Banque centrale européenne, taux de référence EUR (https://data-api.ecb.europa.eu/service/data/EXR/D.USD+GBP+CHF+JPY.EUR.SP00.A), 2026-12-24 et 2008-07-15, USD/GBP/CHF/JPY : écart < 0,6 % (moyenne de plusieurs banques, heures de relevé différentes).

## Limites connues (dites aussi dans la fenêtre)
- Taux de référence officiels : pas le prix d'une banque, ni le taux de rue des pays à contrôle des changes.
- Passé de certaines monnaies (ex. riyal iranien dans les années 1990) : sauts brusques venant des taux publiés ; non vérifiés un par un.
- La licence de réutilisation n'est pas publiée par tous les fournisseurs : **à revoir avant l'ouverture au public / la partie payante**.
