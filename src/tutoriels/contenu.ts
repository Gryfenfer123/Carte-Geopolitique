// Textes des tutoriels. Ajouter un tutoriel = ajouter un objet à la liste (le menu se met à jour seul).
// La visite générale décrit ce que l'on fait, pas l'emplacement des boutons : la navigation du site peut changer.
import type { Tutoriel } from "./modele";

const DANS_TABLEAU = (reste: string) => "#favorites-panel " + reste;

export const TUTORIELS: Tutoriel[] = [
  {
    id: "visite",
    titre: "La visite générale",
    resume: "L'essentiel du site en quelques étapes.",
    etapes: [
      { titre: "Bienvenue", texte: "Cet atlas sert à comprendre les relations internationales : une carte du monde, des dossiers par pays et des outils pour comparer et organiser. Cette visite dure deux minutes environ. Vous pouvez l'arrêter à tout moment." },
      { titre: "La carte", lieu: "carte", texte: "La carte est le point de départ. Faites-la glisser pour vous déplacer et zoomez avec la molette. Cliquez sur un pays : une fiche réunit ses informations clés, et le bouton « Ouvrir le dossier » mène au détail." },
      { titre: "La recherche", lieu: "carte", cibles: ["#search"], texte: "Le chemin le plus court. Tapez un nom de pays, d'organisation ou de sujet, puis choisissez un résultat : la page s'ouvre directement." },
      { titre: "Les outils", lieu: "carte", cibles: ["#rail"], texte: "Indicateurs, groupes de pays, comparaison, histoire, encyclopédie : chaque outil ouvre sa propre vue. Fermez-la, ou utilisez le bouton Retour du navigateur, pour revenir à la carte." },
      { titre: "Les calques", lieu: "carte", cibles: ["#legend-pill"], texte: "La légende permet d'afficher ou de masquer des éléments sur la carte, comme les ports ou les câbles." },
      { titre: "Les sources", lieu: "carte", cibles: ['#rail [data-rail="sources"]'], texte: "La page Sources dit d'où viennent les informations et les images du site." },
      { titre: "Votre compte", lieu: "carte", cibles: ["#auth-trigger"], texte: "La consultation est libre. Un compte sert à garder vos favoris et à les retrouver d'un appareil à l'autre." },
      { titre: "Et maintenant", lieu: "carte", cibles: ["#tutoriels-bouton"], texte: "Des tutoriels plus précis expliquent certains outils, à commencer par les favoris. Vous les retrouvez ici quand vous voulez." },
    ],
  },
  {
    id: "favoris",
    titre: "Les favoris",
    resume: "Votre tableau pour rassembler des pages et organiser vos idées.",
    etapes: [
      { titre: "Un tableau à vous", lieu: "carte", cibles: ['#rail [data-rail="favoris"]'], texte: "Les favoris ne sont pas une simple liste : c'est un grand tableau blanc où vous posez des pages du site, puis les reliez et les regroupez, par exemple pour préparer un exposé. Il faut un compte, car le tableau est personnel." },
      { titre: "L'étoile « Favori »", lieu: "carte", texte: "Sur les pages du site, le bouton « Favori » (une étoile) envoie la page sur votre tableau. Un second clic la retire." },
      { titre: "Ouvrir le tableau", lieu: "favoris", cibles: [DANS_TABLEAU(".tb-identite")], texte: "Voici votre tableau. Il s'enregistre tout seul : cette ligne indique si tout est bien sauvegardé. Sans connexion, un bouton propose de vous connecter et les outils restent grisés." },
      { titre: "Poser des pages", lieu: "favoris", cibles: [DANS_TABLEAU(".tb-groupe:first-child > :first-child")], texte: "« + Pages » ouvre la liste des pages du site. Cherchez-en une puis cliquez dessus, ou faites-la glisser à l'endroit voulu." },
      { titre: "Écrire et regrouper", lieu: "favoris", cibles: [DANS_TABLEAU(".tb-groupe:first-child")], texte: "« + Texte » ajoute vos notes. « + Espace » dessine une zone à laquelle vous donnez un nom et une couleur : rangez-y les cartes d'un même thème." },
      { titre: "Déplacer et relier", lieu: "favoris", cibles: [DANS_TABLEAU(".tb-surface")], texte: "Faites glisser une carte pour la déplacer. Pour relier deux cartes : choisissez-en une, cliquez sur « Relier », puis sur la seconde. Un double-clic sur une carte ouvre sa page." },
      { titre: "S'y retrouver", lieu: "favoris", cibles: [DANS_TABLEAU(".tb-groupe:nth-child(3)")], texte: "Faites glisser le fond pour vous déplacer, Ctrl et molette pour zoomer. « Tout voir » recadre l'ensemble. Une erreur ? Le bouton « Annuler » revient en arrière." },
    ],
  },
];
