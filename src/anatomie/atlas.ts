// Atlas d'anatomie : couches, vues, régions, recherche et sélection. Fiches centrales et mode modification :
// mécanique commune des outils scientifiques (outilScientifique.ts).
import "./anatomie.css";
import { ouvrirOutil, type Contexte } from "../outilScientifique";
import { decoder, lirePiece, type Catalogue, type Structure } from "./modele";
import { CORPS, COUCHES, COULEURS_PROPRES, ETAPES, REGIONS, VUES, NOTES_FEMME, nomCouche, nomRegion, type Region } from "./reperes";
import { chercher } from "./recherche";
import { creerScene } from "./scene3d";
import { creerLecteur, type Etape, type Parcours } from "./lecteur";
import { preparer, type Sexe } from "./graisse";

const RACINE = `${import.meta.env.BASE_URL}data/anatomie/`;
const DOSSIER: Record<Sexe, string> = { h: "modele", f: "modele-femme" };
// La femme du modèle d'origine était obèse (Visible Human) : on amincit sa peau pour la silhouette de départ.
const DEPART: Record<Sexe, number> = { h: 0, f: -0.5 };

function el<K extends keyof HTMLElementTagNameMap>(balise: K, classe = "", texte = ""): HTMLElementTagNameMap[K] {
  const e = document.createElement(balise);
  if (classe) e.className = classe;
  if (texte) e.textContent = texte;
  return e;
}
function bouton(texte: string, classe: string, clic: () => void): HTMLButtonElement {
  const b = el("button", classe, texte);
  b.type = "button";
  b.addEventListener("click", clic);
  return b;
}

async function lireFichier(sexe: Sexe, nom: string): Promise<ArrayBuffer> {
  const r = await fetch(`${RACINE}${DOSSIER[sexe]}/${nom}.bin`);
  if (!r.ok) throw new Error("fichier introuvable");
  const tampon = await r.arrayBuffer();
  const debut = new Uint8Array(tampon, 0, 2);
  if (debut[0] !== 0x1f || debut[1] !== 0x8b) return tampon; // déjà décompressé par le serveur
  return new Response(new Blob([tampon]).stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer();
}

export async function ouvrirAtlas(sexe: Sexe = "h"): Promise<void> {
  const reponse = await fetch(`${RACINE}${DOSSIER[sexe]}/catalogue.json`);
  if (!reponse.ok) throw new Error("Catalogue anatomique introuvable.");
  const catalogue = (await reponse.json()) as Catalogue;
  const animations = await fetch(`${RACINE}parcours.json`).then((r) => (r.ok ? (r.json() as Promise<Parcours[]>) : []));
  await ouvrirOutil({
    nom: "Anatomie et fonctionnement du corps humain",
    retour: "Retour à la Santé",
    donnees: "anatomie/fiches",
    categorie: "sante-anatomie",
    scene: "",
    sansAnimation: true,
    aide: "Outil pédagogique, pas un outil de diagnostic. L'anatomie varie d'une personne à l'autre.",
    legende: () => el("div"),
    autour: (cle) => ({ avant: identification(catalogue, cle) }),
    apres: (contexte) => monter(catalogue, animations, contexte, sexe),
  });
}

/** En tête de fiche : les noms, les systèmes et les régions, tirés du catalogue. */
function identification(catalogue: Catalogue, cle: string): Node[] {
  const concernees = catalogue.structures.filter((s) => (s.f ?? s.c) === cle);
  if (!concernees.length) return [];
  const bloc = el("dl", "an-identite");
  const ligne = (nom: string, valeur: string): void => {
    if (valeur) bloc.append(el("dt", "", nom), el("dd", "", valeur));
  };
  const uniques = (l: string[]): string => [...new Set(l)].join(", ");
  if (concernees.length === 1) {
    ligne("Nom latin", concernees[0].l);
    ligne("Aussi appelé", (concernees[0].y ?? []).join(", "));
  } else ligne("Comprend", concernees.map((s) => s.n).join(", "));
  ligne("Système", uniques(concernees.flatMap((s) => s.s.map(nomCouche))));
  ligne("Région", uniques(concernees.flatMap((s) => s.r.map(nomRegion))));
  return [bloc];
}

function monter(catalogue: Catalogue, animations: Parcours[], contexte: Contexte, sexe: Sexe): void {
  const parCle = new Map(catalogue.structures.map((s) => [s.c, s]));
  const fichierDe = new Map<string, string>();
  for (const [f, { pieces }] of Object.entries(catalogue.fichiers)) for (const p of pieces) fichierDe.set(p[0], f);

  const allumees = new Set<string>(["peau"]);
  const masquees = new Set<string>();
  const chargements = new Map<string, Promise<void>>();
  let isolee: string[] | null = null;
  let choisies: string[] = [];
  let opacitePeau = 1;
  /** Structures mises en avant par l'animation en cours : le reste devient translucide. */
  let animees: Set<string> | null = null;

  const bloc = el("div", "an-atlas");
  const panneau = el("div", "an-panneau");
  const vue = el("div", "an-vue");
  const etat = el("p", "an-etat");
  etat.setAttribute("role", "status");
  const bulle = el("p", "an-bulle");
  bulle.hidden = true;
  const carte = el("div", "an-carte");
  carte.hidden = true;

  const nomPiece = (cle: string): string => {
    const { structure, cote } = lirePiece(cle);
    const s = parCle.get(structure);
    return s ? s.n + (cote ? (cote === "d" ? " (côté droit)" : " (côté gauche)") : "") : cle;
  };

  let scene: ReturnType<typeof creerScene>;
  try {
    scene = creerScene(
      vue,
      (cle) => selectionner(cle ? [cle] : []),
      (cle) => {
        bulle.hidden = !cle;
        if (cle) bulle.textContent = nomPiece(cle);
      },
    );
  } catch {
    contexte.scene.append(el("p", "an-etat", "L'affichage 3D ne fonctionne pas sur cet appareil ou ce navigateur (WebGL indisponible)."));
    return;
  }
  // La fermeture de l'outil retire la page : on libère alors la carte graphique.
  const surveillant = new MutationObserver(() => {
    if (contexte.outil.isConnected) return;
    surveillant.disconnect();
    scene.detruire();
  });
  queueMicrotask(() => surveillant.observe(document.body, { childList: true }));

  // ---- Graisse ---------------------------------------------------------------
  let niveau = 0;
  let deformer: ((n: number) => Float32Array) | null = null;
  const regler = (): void => {
    const peau = scene.pieces.get("peau");
    if (peau) {
      const attribut = peau.geometry.getAttribute("position");
      deformer ??= preparer(new Float32Array(attribut.array as Float32Array), peau.geometry.getIndex()!.array, sexe);
      (attribut.array as Float32Array).set(deformer(DEPART[sexe] + niveau));
      attribut.needsUpdate = true;
      peau.geometry.computeVertexNormals();
      peau.geometry.computeBoundingSphere();
      peau.geometry.computeBoundingBox();
    }
    // La graisse profonde (modèle féminin) grossit autour de son centre.
    for (const [cle, m] of scene.pieces) {
      if (!cle.startsWith("graisse-")) continue;
      m.geometry.computeBoundingBox();
      const b = m.geometry.boundingBox!;
      const k = 1 + 0.25 * niveau;
      m.scale.setScalar(k);
      m.position.set(((b.min.x + b.max.x) / 2) * (1 - k), ((b.min.y + b.max.y) / 2) * (1 - k), ((b.min.z + b.max.z) / 2) * (1 - k));
    }
    scene.dessiner();
  };

  const charger = (fichier: string): Promise<void> => {
    let c = chargements.get(fichier);
    if (!c) {
      c = lireFichier(sexe, fichier).then((tampon) => {
        for (const g of decoder(tampon, catalogue.fichiers[fichier].pieces, catalogue.echelle)) {
          const { structure } = lirePiece(g.cle);
          const couche = COUCHES.find((x) => x.cle === parCle.get(structure)?.s[0]);
          scene.ajouter(g, COULEURS_PROPRES[structure] ?? couche?.couleur ?? 0xcccccc);
        }
        regler();
      });
      chargements.set(fichier, c);
      c.catch(() => chargements.delete(fichier));
    }
    return c;
  };

  const fichiersDe = (couche: string): string[] => {
    const f = new Set<string>();
    for (const [piece, fichier] of fichierDe) if (parCle.get(lirePiece(piece).structure)?.s.includes(couche)) f.add(fichier);
    return [...f];
  };

  const appliquer = (): void => {
    for (const [cle, m] of scene.pieces) {
      const s = parCle.get(lirePiece(cle).structure);
      const enAvant = !!s && !!animees?.has(s.c);
      m.visible = isolee ? isolee.includes(cle) : enAvant || (!!s && !masquees.has(cle) && s.s.some((c) => allumees.has(c)));
      const peau = s?.c === "peau" && !isolee;
      const opacite = animees && !enAvant ? 0.12 : peau ? opacitePeau : 1;
      if (m.material.opacity !== opacite) {
        m.material.opacity = opacite;
        m.material.transparent = opacite < 1;
        m.material.depthWrite = opacite >= 1;
        m.material.needsUpdate = true;
      }
      m.material.emissive.setHex(choisies.includes(cle) ? 0xb06a00 : enAvant ? 0x6a4a00 : 0x000000);
    }
    scene.dessiner();
  };

  const actualiser = async (): Promise<void> => {
    const besoins = [...new Set([...allumees].flatMap(fichiersDe))];
    etat.textContent = "Chargement…";
    try {
      await Promise.all(besoins.map(charger));
      etat.textContent = "";
    } catch {
      etat.textContent = "Une partie du modèle n'a pas pu être chargée (connexion ?). Recochez la couche pour réessayer.";
    }
    appliquer();
  };

  // ---- Sélection -----------------------------------------------------------
  function selectionner(cles: string[]): void {
    choisies = cles;
    carte.replaceChildren();
    carte.hidden = !cles.length;
    if (cles.length) {
      const { structure } = lirePiece(cles[0]);
      const s = parCle.get(structure)!;
      const nom = cles.length === 1 ? nomPiece(cles[0]) : s.n;
      const actions = el("div", "an-rangee");
      actions.append(
        bouton("Lire la fiche", "btn-primary", () => contexte.ouvrir(s.f ?? s.c, null)),
        bouton("Zoomer", "btn-small", () => {
          const b = scene.boiteDe(cles);
          if (b) scene.cadrer(b);
        }),
        bouton(isolee ? "Tout revoir" : "Isoler", "btn-small", () => {
          isolee = isolee ? null : [...cles];
          appliquer();
          selectionner(cles);
        }),
        bouton("Masquer", "btn-small", () => {
          for (const c of cles) masquees.add(c);
          isolee = null;
          selectionner([]);
        }),
        bouton("Fermer", "btn-small", () => selectionner([])),
      );
      carte.append(el("strong", "", nom), el("em", "", s.l), actions);
    }
    appliquer();
  }

  /** Allume la couche de la structure, la met en évidence et la centre. */
  async function montrer(s: Structure, cote = ""): Promise<void> {
    const cles = s.k ? [...s.k].filter((c) => !cote || c === cote).map((c) => `${s.c}-${c}`) : [s.c];
    if (!s.s.some((c) => allumees.has(c))) allumees.add(s.s[0]);
    isolee = null;
    for (const c of cles) masquees.delete(c);
    // La peau cacherait ce qu'on cherche.
    if (s.c !== "peau" && allumees.has("peau")) {
      opacitePeau = Math.min(opacitePeau, 0.15);
      curseur.value = String(Math.round(opacitePeau * 100));
    }
    cocher();
    await actualiser();
    selectionner(cles);
    const b = scene.boiteDe(cles);
    if (b) scene.cadrer({ min: [b.min[0] - 40, b.min[1] - 40, b.min[2] - 40], max: [b.max[0] + 40, b.max[1] + 40, b.max[2] + 40] });
    vue.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }

  // ---- Animations -----------------------------------------------------------
  async function montrerEtape(e: Etape): Promise<void> {
    animees = new Set(e.pieces);
    const fichiers = [...fichierDe].filter(([piece]) => animees?.has(lirePiece(piece).structure)).map(([, f]) => f);
    try {
      await Promise.all([...new Set(fichiers)].map(charger));
    } catch {
      etat.textContent = "Une partie du modèle n'a pas pu être chargée (connexion ?).";
    }
    appliquer();
    const cles = [...scene.pieces.keys()].filter((c) => e.pieces.includes(lirePiece(c).structure));
    const b = scene.boiteDe(cles);
    if (b) scene.cadrer({ min: [b.min[0] - 60, b.min[1] - 60, b.min[2] - 60], max: [b.max[0] + 60, b.max[1] + 60, b.max[2] + 60] }, [0, 0, 1]);
  }
  const lecteur = creerLecteur(
    (e) => void montrerEtape(e),
    () => {
      animees = null;
      appliquer();
    },
  );
  const lancerParcours = (p: Parcours): void => {
    selectionner([]);
    isolee = null;
    masquees.clear();
    allumees.clear();
    for (const c of p.couches) allumees.add(c);
    cocher();
    void actualiser().then(() => lecteur.ouvrir(p));
    vue.scrollIntoView({ block: "nearest", behavior: "smooth" });
  };

  // ---- Panneau --------------------------------------------------------------
  const section = (titre: string, ouverte: boolean): HTMLElement => {
    const d = el("details", "an-section");
    d.open = ouverte;
    d.append(el("summary", "", titre));
    panneau.append(d);
    return d;
  };
  const large = window.matchMedia("(min-width: 900px)").matches;

  // Choix du corps et corpulence
  const corps = section("Corps", true);
  const choixCorps = el("div", "an-rangee");
  for (const [v, nom] of [["h", "Homme"], ["f", "Femme"]] as [Sexe, string][]) {
    const b = bouton(nom, v === sexe ? "btn-primary" : "btn-small", () => {
      if (v === sexe) return;
      [...contexte.outil.querySelectorAll("button")].find((x) => x.textContent?.trim() === "Retour à la Santé")?.click();
      window.setTimeout(() => void ouvrirAtlas(v), 100);
    });
    b.setAttribute("aria-pressed", String(v === sexe));
    choixCorps.append(b);
  }
  const reglageGraisse = el("label", "an-curseur", "Graisse : silhouette de référence");
  const texteGraisse = reglageGraisse.firstChild as Text;
  const graisse = el("input");
  graisse.type = "range";
  graisse.min = "-30";
  graisse.max = "150";
  graisse.value = "0";
  graisse.addEventListener("input", () => {
    niveau = Number(graisse.value) / 100;
    texteGraisse.data = niveau === 0 ? "Graisse : silhouette de référence" : niveau < 0 ? "Graisse : moins que la référence" : niveau < 0.7 ? "Graisse : un peu plus" : "Graisse : beaucoup plus";
    allumees.add("peau");
    cocher();
    void actualiser().then(regler);
  });
  reglageGraisse.append(graisse);
  corps.append(
    choixCorps,
    reglageGraisse,
    el(
      "p",
      "an-note",
      sexe === "h"
        ? "Chez l'homme, la graisse s'accumule surtout autour de la taille et du haut du ventre (forme « pomme »). La graisse profonde, entre les organes, est la plus liée aux risques pour la santé. Illustration, pas une mesure."
        : "Chez la femme, la graisse s'accumule surtout aux hanches, aux cuisses et à la poitrine (forme « poire »). Après la ménopause, elle se déplace davantage vers le ventre. Illustration, pas une mesure.",
    ),
  );

  // Recherche
  const recherche = section("Rechercher", true);
  const champ = el("input", "an-champ");
  champ.type = "search";
  champ.placeholder = "Fémur, hepar, tendon d'Achille…";
  champ.setAttribute("aria-label", "Rechercher une structure par son nom français, latin ou un synonyme");
  const filtre = (libelle: string, choix: [string, string][]): HTMLSelectElement => {
    const s = el("select", "an-champ");
    s.setAttribute("aria-label", libelle);
    s.append(new Option(libelle, ""), ...choix.map(([v, n]) => new Option(n, v)));
    return s;
  };
  const filtreCouche = filtre("Tous les systèmes", COUCHES.map((c) => [c.cle, c.nom]));
  const filtreRegion = filtre("Toutes les régions", [...new Set(REGIONS.map((r) => r.filtre))].map((r) => [r, nomRegion(r)]));
  const resultats = el("div", "an-liste");
  const lister = (cible: HTMLElement, trouvees: Structure[], cote = ""): void => {
    cible.replaceChildren(...trouvees.map((s) => bouton(s.n, "an-resultat", () => void montrer(s, cote))));
  };
  const relancer = (): void => {
    const t = chercher(catalogue.structures, champ.value, filtreCouche.value, filtreRegion.value, 80);
    lister(resultats, t);
    if (!t.length && (champ.value.trim() || filtreCouche.value || filtreRegion.value))
      resultats.append(el("p", "an-note", "Aucune structure trouvée. Certaines ne sont pas présentes dans le modèle 3D."));
  };
  for (const c of [champ, filtreCouche, filtreRegion]) c.addEventListener("input", relancer);
  recherche.append(champ, filtreCouche, filtreRegion, resultats);

  // Couches
  const couches = section("Couches", large);
  const etapes = el("div", "an-rangee");
  etapes.append(
    ...ETAPES.map((e) =>
      bouton(e.nom, "btn-small", () => {
        allumees.clear();
        for (const c of e.couches) allumees.add(c);
        opacitePeau = 1;
        curseur.value = "100";
        isolee = null;
        masquees.clear();
        cocher();
        selectionner([]);
        void actualiser();
      }),
    ),
  );
  couches.append(el("p", "an-note", "Exploration de la surface vers la profondeur :"), etapes);
  const cases = new Map<string, HTMLInputElement>();
  for (const c of COUCHES) {
    if (!fichiersDe(c.cle).length) continue;
    const l = el("label", "an-couche");
    const i = el("input");
    i.type = "checkbox";
    i.addEventListener("change", () => {
      if (i.checked) allumees.add(c.cle);
      else allumees.delete(c.cle);
      isolee = null;
      selectionner([]);
      void actualiser();
    });
    cases.set(c.cle, i);
    const puce = el("span", "an-puce");
    puce.style.background = `#${c.couleur.toString(16).padStart(6, "0")}`;
    const texte = el("span", "", c.cle === "reproducteur" && sexe === "f" ? "Reproducteur féminin" : c.nom);
    const note = sexe === "f" ? NOTES_FEMME[c.cle] : c.note;
    if (note) texte.append(el("small", "", note));
    l.append(i, puce, texte);
    couches.append(l);
  }
  const cocher = (): void => {
    for (const [cle, i] of cases) i.checked = allumees.has(cle);
  };
  const reglagePeau = el("label", "an-curseur", "Opacité de la peau");
  const curseur = el("input");
  curseur.type = "range";
  curseur.min = "5";
  curseur.max = "100";
  curseur.value = "100";
  curseur.addEventListener("input", () => {
    opacitePeau = Number(curseur.value) / 100;
    appliquer();
  });
  reglagePeau.append(curseur);
  couches.append(
    reglagePeau,
    bouton("Réafficher les éléments masqués", "btn-small", () => {
      masquees.clear();
      isolee = null;
      selectionner([]);
    }),
    el("p", "an-note", "Rouge : sang riche en oxygène. Bleu : sang pauvre en oxygène. Les artères pulmonaires sont donc bleues."),
  );

  // Régions
  const regions = section("Régions", large);
  const choixRegions = el("div", "an-rangee");
  const listeRegion = el("div", "an-liste");
  const allerRegion = (r: Region): void => {
    selectionner([]);
    scene.cadrer(r.boite, VUES.find((v) => v.cle === (r.vue ?? "face"))!.direction);
    lister(
      listeRegion,
      catalogue.structures.filter((s) => s.r.includes(r.filtre) && s.c !== "peau" && s.s.some((c) => allumees.has(c))).sort((a, b) => a.n.localeCompare(b.n, "fr")),
      r.cote,
    );
    if (!listeRegion.childElementCount) listeRegion.append(el("p", "an-note", "Cochez une couche (muscles, squelette…) pour voir les structures de cette région."));
  };
  choixRegions.append(...REGIONS.map((r) => bouton(r.nom, "btn-small", () => allerRegion(r))));
  regions.append(choixRegions, listeRegion);

  // Animations et notions
  const anims = section("Animations", large);
  const listeAnims = el("div", "an-rangee");
  const details = section("Vues détaillées", large);
  const listeDetails = el("div", "an-rangee");
  for (const p of animations) (p.detail ? listeDetails : listeAnims).append(bouton(p.titre, "btn-small", () => lancerParcours(p)));
  anims.append(listeAnims);
  details.append(listeDetails);
  const notions = section("Comprendre le corps humain", false);
  const listeNotions = el("div", "an-liste");
  for (const [cle, f] of Object.entries(contexte.fiches)) if (cle.startsWith("theme-")) listeNotions.append(bouton(f.titre, "an-resultat", () => contexte.ouvrir(cle, null)));
  notions.append(listeNotions);

  // Commandes sous la main
  const barre = el("div", "an-commandes");
  barre.append(
    ...VUES.map((v) => bouton(v.nom, "btn-small", () => scene.cadrer(CORPS, v.direction))),
    bouton("Zoom +", "btn-small", () => scene.zoomer(0.75)),
    bouton("Zoom −", "btn-small", () => scene.zoomer(1.33)),
    bouton("Vue générale", "btn-small", () => {
      isolee = null;
      selectionner([]);
      scene.cadrer(CORPS, [0, 0, 1]);
    }),
  );

  const zone = el("div", "an-zone");
  vue.append(etat, bulle, carte, lecteur.boite);
  zone.append(barre, vue, el("p", "an-note", "Glisser : tourner · Molette ou pincement : zoomer · Clic droit ou deux doigts : déplacer"));
  bloc.append(panneau, zone);
  contexte.scene.append(bloc);
  cocher();
  requestAnimationFrame(() => {
    scene.cadrer(CORPS, [0, 0, 1]);
    void actualiser();
  });
}
