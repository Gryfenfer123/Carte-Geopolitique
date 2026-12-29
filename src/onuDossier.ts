// Boutons du dossier de l'ONU : afficher sur la carte les opérations de maintien de la paix. Branché depuis groupHero.ts.
import { changerOnu, etatOnu, surChangementOnu } from "./onuEtat";
import type { ModeOMP } from "./onuModel";

const BOUTONS: [ModeOMP, string][] = [["en-cours", "Opérations en cours"], ["terminees", "Opérations terminées"], ["toutes", "Toutes depuis 1948"]];

// Même casque que sur la carte (onuCarte.ts).
const CASQUE =
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path class="onu-dome" d="M3.5 15.5C3.5 9.2 7.300 5 12 5s8.500 4.200 8.500 10.500Z"/><path class="onu-bord" d="M2 16h20v2.200c0 .5-.4.8-.9.8H2.900c-.5 0-.9-.3-.9-.8Z"/></svg>';

export const estOnu = (nom: string): boolean => /^ONU\b/.test(nom);

/** `degager` retire ce qui gênerait la lecture des casques (surlignage bleu des membres, panneau latéral). */
export function barreOnu(degager: () => void): HTMLElement {
  // Encadré « Maintien de la paix » : MÊMES textes qu'avant (titre, phrase d'introduction, trois boutons, note sur ce qui n'est pas compté),
  // seulement structurés : en-tête (casque + titre), introduction, choix, puis la note dans un cadre à part.
  const bar = document.createElement("section");
  bar.className = "onu-barre onu-encadre";
  const entete = document.createElement("header");
  entete.className = "onu-entete";
  const casque = document.createElement("span");
  casque.className = "onu-entete-casque";
  casque.setAttribute("aria-hidden", "true");
  casque.innerHTML = CASQUE;
  const intitule = document.createElement("div");
  const titre = document.createElement("h3");
  titre.textContent = "Maintien de la paix";
  const sur = document.createElement("p");
  sur.className = "onu-sur";
  sur.textContent = "Sur la carte";
  intitule.append(titre, sur);
  entete.append(casque, intitule);
  const aide = document.createElement("p");
  aide.className = "onu-intro";
  aide.textContent = "Chaque casque bleu est une opération. La première date de 1948. Un second clic masque l'affichage.";
  const ligne = document.createElement("div");
  ligne.className = "onu-choix";
  const boutons = BOUTONS.map(([m, nom]) => {
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = nom;
    b.addEventListener("click", () => {
      const deja = etatOnu() === m;
      changerOnu(deja ? null : m);
      if (!deja) {
        degager();
        document.getElementById("dossier-view")?.classList.remove("open"); // on veut voir la carte
      }
    });
    ligne.append(b);
    return [m, b] as const;
  });
  const autres = document.createElement("p");
  autres.className = "onu-note";
  autres.textContent =
    "Ne sont pas comptées ici : les missions politiques ou de consolidation de la paix (par exemple en Afrique du Sud en 1992-1994, ou les bureaux BINUB et BINUSIL), " +
    "et les forces d'États ou d'organisations régionales, même autorisées par l'ONU (guerre de Corée, guerre du Golfe). Liste suivie : celle du Département des opérations de paix.";
  bar.append(entete, aide, ligne, autres);
  const maj = () => boutons.forEach(([m, b]) => b.setAttribute("aria-pressed", String(etatOnu() === m)));
  maj();
  const off = surChangementOnu(maj);
  const obs = new MutationObserver(() => {
    if (!bar.isConnected) {
      off();
      obs.disconnect();
    }
  });
  queueMicrotask(() => obs.observe(document.body, { childList: true, subtree: true }));
  return bar;
}
