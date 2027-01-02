// Comparateur : l'image à télécharger (demande de Martin, 2026-12-31 : réutilisable, par exemple à l'écran en direct
// avec OBS). Elle reprend exactement ce qui est affiché : mêmes pays, mêmes encres, mêmes données, même thème.
// 1920 px de large (format vidéo) et au moins 1080 de haut ; plus haute s'il y a beaucoup de données.
import { geoCentroid, geoMercator, geoPath } from "d3";
import { longueurs, rangEnFrancais } from "./comparateurModel";
import { variableEncre, type Donnee, type PaysCompare, type Vue } from "./comparateurTypes";
import { territoirePrincipal } from "./design/stamp";
import { ecrireMentionPng } from "./pngProvenance";

type Feature = GeoJSON.Feature<GeoJSON.Geometry, Record<string, unknown>>;

const L = 1920;
const MARGE = 72;

const uniteDe = (d: Donnee) => (d.unite && !d.ouiNon && !d.libelle.includes(d.unite) ? d.unite : "");

export async function telechargerImage(vue: Vue, contour: (iso: string) => Feature | undefined, racine: HTMLElement): Promise<void> {
  const style = getComputedStyle(racine);
  const jeton = (nom: string) => style.getPropertyValue(nom).trim();
  const encre = (p: PaysCompare) => jeton(variableEncre(p.encre));
  const titres = jeton("--font-display");
  const texte = jeton("--font-ui");
  await Promise.all([document.fonts.load(`600 40px ${titres}`), document.fonts.load(`400 20px ${texte}`), document.fonts.load(`700 20px ${texte}`)]);

  const face = vue.pays.length === 2;
  const lignes = vue.groupes.reduce((n, g) => n + g.donnees.length, 0);
  const groupesTitres = vue.groupes.filter((g) => g.titre).length;
  const hautAvant = vue.distinguent.length || vue.rapprochent.length ? 132 + 30 * vue.pays.length : 0;
  const blocs = [vue.distinguent, vue.rapprochent].filter((b) => b.length).length;
  const H = Math.max(1080, 294 + blocs * hautAvant + lignes * 74 + groupesTitres * 56 + 110);

  const toile = document.createElement("canvas");
  toile.width = L;
  toile.height = H;
  const c = toile.getContext("2d")!;
  c.fillStyle = jeton("--d-paper");
  c.fillRect(0, 0, L, H);

  const ecrire = (t: string, x: number, y: number, police: string, couleur: string, cote: CanvasTextAlign = "left", max?: number) => {
    c.font = police;
    c.fillStyle = couleur;
    c.textAlign = cote;
    c.textBaseline = "alphabetic";
    let s = t;
    if (max && c.measureText(s).width > max) {
      while (s.length > 1 && c.measureText(s + "…").width > max) s = s.slice(0, -1);
      s += "…";
    }
    c.fillText(s, x, y);
  };
  const filet = (y: number) => {
    c.fillStyle = jeton("--d-line-2");
    c.fillRect(MARGE, y, L - 2 * MARGE, 1.5);
  };
  const silhouette = (p: PaysCompare, x: number, y: number, l: number, h: number) => {
    const f = contour(p.iso);
    const forme = f && territoirePrincipal(f);
    if (!forme) return;
    const projection = geoMercator().rotate([-geoCentroid(forme)[0], 0]);
    projection.fitExtent([[x, y], [x + l, y + h]], forme);
    c.beginPath();
    geoPath(projection, c)(forme);
    c.fillStyle = encre(p);
    c.fill();
  };

  // Colonnes des valeurs : les deux bords en face à face, à droite en tableau.
  const colonne = 310;
  const debutColonnes = L - MARGE - colonne * vue.pays.length;
  vue.pays.forEach((p, i) => {
    if (face) {
      const droite = i === 1;
      silhouette(p, droite ? L - MARGE - 150 : MARGE, 60, 150, 140);
      ecrire(p.nom, droite ? L - MARGE - 180 : MARGE + 180, 148, `600 64px ${titres}`, encre(p), droite ? "right" : "left", 620);
    } else {
      const x = debutColonnes + colonne * (i + 1);
      silhouette(p, x - 130, 50, 130, 100);
      ecrire(p.nom, x, 200, `600 34px ${titres}`, encre(p), "right", colonne - 20);
    }
  });
  if (face) ecrire("face à", L / 2, 130, `italic 400 30px ${titres}`, jeton("--d-ink-2"), "center");
  ecrire(vue.titre, face ? L / 2 : MARGE, face ? 176 : 130, `600 ${face ? 24 : 44}px ${face ? texte : titres}`, jeton("--d-ink"), face ? "center" : "left");

  let y = 250;
  const valeur = (d: Donnee, i: number, x: number, base: number, cote: CanvasTextAlign, taille: number) => {
    const v = d.valeurs[i];
    ecrire(v.v === null ? "pas de chiffre" : v.texte, x, base, `600 ${v.v === null ? 20 : taille}px ${v.v === null ? texte : titres}`, encre(vue.pays[i]), cote, 260);
    if (v.v !== null) ecrire([v.rang ? `${rangEnFrancais(v.rang)} sur ${d.total}` : "", v.annee ?? ""].filter(Boolean).join(" · "), x, base + 24, `400 17px ${texte}`, jeton("--d-ink-2"), cote);
  };

  for (const g of vue.groupes) {
    if (g.titre) {
      ecrire(g.titre, MARGE, y + 36, `600 30px ${titres}`, jeton("--d-ink"));
      y += 56;
    }
    for (const d of g.donnees) {
      filet(y);
      const unite = uniteDe(d);
      if (face) {
        const milieu = L / 2;
        ecrire(d.libelle, milieu, y + (unite ? 34 : 44), `700 22px ${texte}`, jeton("--d-ink"), "center", 440);
        if (unite) ecrire(unite, milieu, y + 58, `400 17px ${texte}`, jeton("--d-ink-2"), "center", 440);
        const barres = longueurs(d.valeurs.map((x) => x.v));
        vue.pays.forEach((p, i) => {
          valeur(d, i, i ? L - MARGE : MARGE, y + 36, i ? "right" : "left", 34);
          if (d.ouiNon || !d.valeurs[i].v) return;
          const large = (barres[i] / 100) * 340;
          c.fillStyle = encre(p);
          c.fillRect(i ? milieu + 240 : milieu - 240 - large, y + 30, large, 14);
        });
      } else {
        ecrire(d.libelle, MARGE, y + (unite ? 34 : 44), `700 22px ${texte}`, jeton("--d-ink"), "left", debutColonnes - MARGE - 20);
        if (unite) ecrire(unite, MARGE, y + 58, `400 17px ${texte}`, jeton("--d-ink-2"), "left", debutColonnes - MARGE - 20);
        vue.pays.forEach((_p, i) => valeur(d, i, debutColonnes + colonne * (i + 1), y + 36, "right", 30));
      }
      y += 74;
    }
  }

  // Les valeurs mises en avant ferment l'image (demande de Martin, 2027-01-01).
  if (hautAvant) y += 24;
  for (const [titre, donnees] of [["Ce qui les distingue", vue.distinguent], ["Ce qui les rapproche", vue.rapprochent]] as const) {
    if (!donnees.length) continue;
    ecrire(titre, MARGE, y + 24, `600 30px ${titres}`, jeton("--d-ink"));
    const large = (L - 2 * MARGE - 40) / 3;
    donnees.forEach((d, k) => {
      const x = MARGE + k * (large + 20);
      c.fillStyle = jeton("--d-paper-2");
      c.fillRect(x, y + 42, large, 70 + 30 * vue.pays.length);
      ecrire(d.libelle, x + 20, y + 74, `700 21px ${texte}`, jeton("--d-ink"), "left", large - 40);
      ecrire(uniteDe(d), x + 20, y + 98, `400 17px ${texte}`, jeton("--d-ink-2"), "left", large - 40);
      vue.pays.forEach((p, i) => {
        const base = y + 130 + i * 30;
        const v = d.valeurs[i];
        ecrire(p.nom, x + 20, base, `400 19px ${texte}`, encre(p), "left", large / 2);
        ecrire(v.rang ? `${v.texte}  (${rangEnFrancais(v.rang)})` : v.texte, x + large - 20, base, `700 19px ${texte}`, encre(p), "right", large / 2 - 20);
      });
    });
    y += hautAvant;
  }

  ecrireMentionPng(c, { droite: L - MARGE, bas: H - 36, taille: 20, couleur: jeton("--d-ink-2"), police: texte });

  const blob = await new Promise<Blob | null>((fini) => toile.toBlob(fini, "image/png"));
  if (!blob) return;
  const lien = document.createElement("a");
  lien.href = URL.createObjectURL(blob);
  lien.download = `comparaison-${vue.pays.map((p) => p.iso.toLowerCase()).join("-")}.png`;
  lien.click();
  setTimeout(() => URL.revokeObjectURL(lien.href), 1000);
}
