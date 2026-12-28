// Calque « opérations de maintien de la paix » : petits casques bleus, légende avec « Masquer », encadré puis fiche.
// Données : public/data/raw/ONU_OMP.json (générées par scripts/onu/generer.py). Chargées à la première demande.
import L from "leaflet";
import "./design/onu.css";
import { montrerApercu } from "./apercu";
import type { CarteFiches } from "./ficheElement";
import type { ContenuFiche, ElementCarte } from "./ficheElementModel";
import { changerOnu, surChangementOnu } from "./onuEtat";
import { dateTexte, ecarter, filtrer, sigle, statutTexte, terminee } from "./onuModel";
import type { ModeOMP, Operation } from "./onuModel";

export type OptionsOnuCarte = {
  survol: (event: MouseEvent, texte: string) => void;
  finSurvol: () => void;
  volVers: (lonlat: [number, number], zoom: number) => void;
};

const CONSULTE = "2026-12-28";
const SOURCES = [
  { titre: "ONU, Opérations de paix : liste des opérations de maintien de la paix (noms et dates)", url: "https://peacekeeping.un.org/sites/default/files/unpeacekeeping-operationlist%5F1.pdf", consulte: CONSULTE },
  { titre: "Conseil de sécurité, Répertoire : missions de maintien de la paix (contexte et mandats)", url: "https://un.org/securitycouncil/en/content/repertoire/peacekeeping-missions", consulte: CONSULTE },
  { titre: "Bibliothèque Dag Hammarskjöld : opérations de maintien de la paix (dates)", url: "https://research.un.org/en/docs/peacekeeping/pkodocs", consulte: CONSULTE },
];

const CASQUE =
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path class="onu-dome" d="M3.5 15.5C3.5 9.2 7.300 5 12 5s8.500 4.200 8.500 10.500Z"/><path class="onu-bord" d="M2 16h20v2.200c0 .5-.4.8-.9.8H2.900c-.5 0-.9-.3-.9-.8Z"/></svg>';

const jour = (): string => new Date().toISOString().slice(0, 10);

let operations: Operation[] = [];
let chargement: Promise<Operation[]> | null = null;
function charger(): Promise<Operation[]> {
  chargement ??= fetch(import.meta.env.BASE_URL + "data/raw/ONU_OMP.json").then(async (r) => {
    if (!r.ok) throw new Error("HTTP " + r.status);
    return (operations = (await r.json()) as Operation[]);
  });
  chargement.catch(() => (chargement = null));
  return chargement;
}

let options: OptionsOnuCarte | null = null;

const element = (op: Operation): ElementCarte => ({
  categorie: "operation",
  slug: op.k,
  nom: op.n,
  surtitre: terminee(op, jour()) ? "Opération de maintien de la paix terminée" : "Opération de maintien de la paix en cours",
  donnees: [],
  lon: op.ll[1],
  lat: op.ll[0],
  zoom: 6,
});

function contenu(op: Operation): ContenuFiche {
  const sources = [...SOURCES, ...op.src.map(([titre, url]) => ({ titre, url, consulte: CONSULTE }))];
  const tout = sources.map((_, i) => i);
  const champs: ContenuFiche["champs"] = {};
  const ajoute = (cle: string, texte: string, s: number[]) => void (texte && (champs[cle] = { texte, s }));
  const actualite = tout.slice(3);
  ajoute("nom", `${op.n} (en anglais : ${op.en})`, [0]);
  ajoute("sigle", sigle(op), [0]);
  ajoute("lieu", op.lieu, [0, 1]);
  ajoute("creation", dateTexte(op.d), [0, 2]);
  ajoute("fin", op.f ? dateTexte(op.f) : "Aucune date de fin fixée", actualite.length ? actualite : [0, 2]);
  ajoute("statut", statutTexte(op, jour()), actualite.length ? actualite : [0, 2]);
  ajoute("contexte", op.ctx, [1]);
  ajoute("mandat", op.m, [1]);
  ajoute("objectifs", op.o, [1]);
  ajoute("etapes", op.et.join("\n"), [1, ...actualite]);
  return { sources, champs };
}

export const carteOnu: CarteFiches = {
  trouver: (_c, slug) => {
    const op = operations.find((o) => o.k === slug);
    return op ? element(op) : null;
  },
  lister: () => operations.map((o) => ({ slug: o.k, nom: `${o.kf || o.k} — ${o.lieu}` })),
  voir: (e) => {
    const op = operations.find((o) => o.k === e.slug);
    if (!op) return;
    changerOnu(terminee(op, jour()) ? "terminees" : "en-cours");
    options!.volVers([op.ll[1], op.ll[0]], 6);
  },
  contenu: async (_c, slug) => {
    await charger();
    const op = operations.find((o) => o.k === slug);
    return op ? contenu(op) : undefined;
  },
};

function apercu(op: Operation): void {
  montrerApercu({
    categorie: "operation",
    slug: op.k,
    nom: op.n,
    type: `Maintien de la paix · ${terminee(op, jour()) ? "terminée" : "en cours"}`,
    lignes: [
      ["Sigle", sigle(op)],
      ["Lieu", op.lieu],
      ["Début", dateTexte(op.d)],
      ["Fin", op.f ? dateTexte(op.f) : "aucune date fixée"],
    ],
    note: op.st || op.o,
    carte: carteOnu,
  });
}

export function brancherOnuCarte(map: L.Map, hote: Element, o: OptionsOnuCarte): void {
  options = o;
  const pane = map.createPane("onu");
  pane.style.zIndex = "640"; // au-dessus des points (capitales, métropoles) pour rester cliquable
  const calque = L.layerGroup().addTo(map);
  const legende = document.createElement("aside");
  legende.className = "onu-legende";
  legende.hidden = true;
  legende.setAttribute("aria-label", "Légende du maintien de la paix");
  hote.append(legende);
  let mode: ModeOMP | null = null;

  function dessiner(): void {
    calque.clearLayers();
    if (!mode || !operations.length) return;
    const ops = filtrer(operations, mode, jour());
    const zoom = map.getZoom();
    const places = ecarter(ops.map((op) => {
      const p = map.project(op.ll, zoom);
      return [p.x, p.y] as [number, number];
    }), 19);
    ops.forEach((op, i) => {
      const fini = terminee(op, jour());
      const icone = L.divIcon({ className: "onu-casque" + (fini ? " fini" : ""), html: CASQUE, iconSize: [20, 20] });
      const mk = L.marker(map.unproject(places[i], zoom), { icon: icone, pane: "onu" });
      const texte = `${op.kf || op.k} — ${op.lieu} (${op.d.slice(0, 4)}${op.f ? "–" + op.f.slice(0, 4) : ""})`;
      mk.on("mouseover mousemove", (e) => o.survol((e as L.LeafletMouseEvent).originalEvent, texte));
      mk.on("mouseout", o.finSurvol);
      mk.on("click", (e) => {
        L.DomEvent.stopPropagation((e as L.LeafletMouseEvent).originalEvent);
        o.finSurvol();
        apercu(op);
      });
      calque.addLayer(mk);
      mk.getElement()?.setAttribute("aria-label", texte);
    });
  }

  function dessinerLegende(): void {
    legende.replaceChildren();
    legende.hidden = !mode;
    if (!mode || !operations.length) return;
    const titre = document.createElement("h3");
    titre.textContent = "Maintien de la paix de l'ONU";
    legende.append(titre);
    const choix = document.createElement("div");
    choix.className = "onu-choix";
    const defs: [ModeOMP, string][] = [["en-cours", "En cours"], ["terminees", "Terminées"], ["toutes", "Toutes"]];
    for (const [m, nom] of defs) {
      const b = document.createElement("button");
      b.type = "button";
      b.textContent = `${nom} (${filtrer(operations, m, jour()).length})`;
      b.setAttribute("aria-pressed", String(m === mode));
      b.addEventListener("click", () => changerOnu(m));
      choix.append(b);
    }
    const cle = document.createElement("p");
    cle.innerHTML = `<span class="onu-casque">${CASQUE}</span> en cours <span class="onu-casque fini">${CASQUE}</span> terminée`;
    const note = document.createElement("p");
    note.className = "onu-note";
    note.textContent = "Positions indicatives.";
    const masquer = document.createElement("button");
    masquer.type = "button";
    masquer.className = "onu-masquer";
    masquer.textContent = "Masquer";
    masquer.addEventListener("click", () => changerOnu(null));
    legende.append(choix, cle, note, masquer);
  }

  surChangementOnu((m) => {
    mode = m;
    dessiner();
    dessinerLegende();
    if (m && !operations.length) {
      charger()
        .then(() => (dessiner(), dessinerLegende()))
        .catch((err) => console.error("Opérations de maintien de la paix non chargées :", err));
    }
  });
  map.on("zoomend", dessiner);
}
