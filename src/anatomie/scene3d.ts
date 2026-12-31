// Atlas d'anatomie : affichage 3D (three.js). Ne connaît que des pièces : couches et fiches sont gérées par atlas.ts.
// L'image n'est recalculée que lorsqu'elle change, pour ne pas vider la batterie.
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import type { Geometrie } from "./modele";
import type { Boite } from "./reperes";

export type Piece = THREE.Mesh<THREE.BufferGeometry, THREE.MeshStandardMaterial>;

export function creerScene(hote: HTMLElement, choisir: (cle: string | null) => void, survol: (cle: string | null) => void) {
  const rendu = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  rendu.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  const toile = rendu.domElement;
  toile.tabIndex = 0;
  toile.setAttribute("aria-label", "Corps humain en trois dimensions. Faites glisser pour tourner, molette pour zoomer.");
  hote.append(toile);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 5, 20000);
  scene.add(camera, new THREE.HemisphereLight(0xffffff, 0x54463e, 1.6));
  const lampe = new THREE.DirectionalLight(0xffffff, 1.6);
  lampe.position.set(-1, 1.2, 1.5);
  camera.add(lampe);

  const commandes = new OrbitControls(camera, toile);
  commandes.screenSpacePanning = true;
  commandes.minDistance = 40;
  commandes.maxDistance = 9000;
  commandes.zoomToCursor = true;

  let demande = 0;
  const dessiner = (): void => {
    if (!demande)
      demande = requestAnimationFrame(() => {
        demande = 0;
        rendu.render(scene, camera);
      });
  };
  commandes.addEventListener("change", dessiner);

  const pieces = new Map<string, Piece>();
  const ajouter = (g: Geometrie, couleur: number): void => {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(g.positions, 3));
    geo.setIndex(new THREE.BufferAttribute(g.indices, 1));
    geo.computeVertexNormals();
    const mat = new THREE.MeshStandardMaterial({ color: couleur, roughness: 0.65, metalness: 0.02, side: THREE.DoubleSide });
    const m: Piece = new THREE.Mesh(geo, mat);
    m.name = g.cle;
    m.visible = false;
    pieces.set(g.cle, m);
    scene.add(m);
  };

  const rayon = new THREE.Raycaster();
  const viser = (e: PointerEvent): string | null => {
    const r = toile.getBoundingClientRect();
    rayon.setFromCamera(new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1), camera);
    // Une peau translucide ne doit pas empêcher de désigner ce qu'on voit à travers.
    const cibles = [...pieces.values()].filter((p) => p.visible && p.material.opacity > 0.9);
    return rayon.intersectObjects(cibles, false)[0]?.object.name ?? null;
  };
  let appui: { x: number; y: number } | null = null;
  toile.addEventListener("pointerdown", (e) => (appui = { x: e.clientX, y: e.clientY }));
  toile.addEventListener("pointerup", (e) => {
    if (appui && Math.hypot(e.clientX - appui.x, e.clientY - appui.y) < 6) choisir(viser(e));
    appui = null;
  });
  let attente = 0;
  toile.addEventListener("pointermove", (e) => {
    if (e.pointerType !== "mouse" || e.buttons || attente) return;
    attente = window.setTimeout(() => {
      attente = 0;
      survol(viser(e));
    }, 80);
  });
  toile.addEventListener("pointerleave", () => survol(null));

  /** Place la caméra pour que la boîte tienne à l'écran, vue depuis la direction donnée. */
  const cadrer = (boite: Boite, direction?: [number, number, number]): void => {
    const min = new THREE.Vector3(...boite.min);
    const max = new THREE.Vector3(...boite.max);
    const centre = min.clone().add(max).multiplyScalar(0.5);
    const taille = max.clone().sub(min);
    const dir = direction ? new THREE.Vector3(...direction) : camera.position.clone().sub(commandes.target);
    if (dir.lengthSq() === 0) dir.set(0, 0, 1);
    dir.normalize();
    const demi = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    const largeur = Math.abs(dir.z) * taille.x + Math.abs(dir.x) * taille.z;
    const distance = Math.max(taille.y / 2 / demi, largeur / 2 / demi / camera.aspect, 60) * 1.1 + Math.abs(dir.x) * (taille.x / 2) + Math.abs(dir.z) * (taille.z / 2);
    commandes.target.copy(centre);
    camera.position.copy(centre).addScaledVector(dir, distance);
    commandes.update();
    dessiner();
  };

  const boiteDe = (cles: string[]): Boite | null => {
    const b = new THREE.Box3();
    for (const c of cles) {
      const p = pieces.get(c);
      if (p) b.expandByObject(p);
    }
    return b.isEmpty() ? null : { min: b.min.toArray(), max: b.max.toArray() };
  };

  const zoomer = (facteur: number): void => {
    camera.position.sub(commandes.target).multiplyScalar(facteur).add(commandes.target);
    commandes.update();
    dessiner();
  };

  const observateur = new ResizeObserver(() => {
    const { clientWidth: l, clientHeight: h } = toile; // la toile rétrécit quand le lecteur d'animation est ouvert
    if (!l || !h) return;
    rendu.setSize(l, h, false);
    camera.aspect = l / h;
    camera.updateProjectionMatrix();
    dessiner();
  });
  observateur.observe(toile);

  const detruire = (): void => {
    observateur.disconnect();
    cancelAnimationFrame(demande);
    commandes.dispose();
    for (const p of pieces.values()) {
      p.geometry.dispose();
      p.material.dispose();
    }
    rendu.dispose();
    rendu.forceContextLoss();
  };

  return { pieces, ajouter, cadrer, boiteDe, zoomer, dessiner, detruire };
}
