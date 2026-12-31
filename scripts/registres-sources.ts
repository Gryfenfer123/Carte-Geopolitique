// Lit les registres docs/sources/*.md et en tire les références affichées dans la page « Sources » du site.
// Seuls sont repris : le titre, l'adresse, ce que la source soutient, sa licence et le titre du paragraphe.
// Les notes de travail (et tout ce qui nomme une personne du projet) restent dans le dépôt.
import { readdirSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import type { Plugin } from "vite";

export type RefRegistre = { registre: string; section: string; titre: string; url: string; usage: string; licence: string };

const LIEN_MD = /\[((?:[^[\]]|\[[^\]]*\])*)\]\((https?:\/\/(?:[^()\s]|\([^()\s]*\))+)\)/g;
const URL_NUE = /https?:\/\/[^\s|<>"`\]]+/g;
const INTERNE = /martin|claude|à relire|à valider|à reprendre/i;

function net(s: string): string {
  const t = s
    .replace(LIEN_MD, "$1")
    .replace(URL_NUE, "")
    .replace(/[*`]+/g, "")
    .replace(/\b[a-z]+_v\d+\b/g, "")
    .replace(/\((?:[^()]|\([^()]*\))*(?:martin|_v\d|migration|demande)(?:[^()]|\([^()]*\))*\)/gi, "")
    .replace(/\b(?=[0-9a-f]*\d)[0-9a-f]{8}(?:-[0-9a-f-]+)?\b/g, "") // identifiants de fiches
    .replace(/\(\s*\)/g, "")
    .replace(/\s+/g, " ")
    .replace(/^[\s·:;,—–-]+|[\s·:;,—–-]+$/g, "");
  if (INTERNE.test(t)) return "";
  return t.length > 220 ? t.slice(0, 217).trimEnd() + "…" : t;
}

function adresseNette(u: string): string {
  let a = u.replace(/[.,;:*'’»]+$/, "");
  while (a.endsWith(")") && a.split(")").length > a.split("(").length) a = a.slice(0, -1);
  return a;
}

function titreParDefaut(url: string): string {
  try {
    const u = new URL(url);
    const fin = decodeURIComponent(u.pathname.split("/").filter(Boolean).pop() ?? "").replace(/[_+]/g, " ");
    return u.hostname.replace(/^www\./, "") + (fin ? " — " + fin.slice(0, 90) : "");
  } catch {
    return url;
  }
}

const cellules = (ligne: string): string[] => ligne.trim().replace(/^\||\|$/g, "").split(/(?<!\\)\|/).map((c) => c.trim());

// Colonnes qui disent à quoi la source a servi, de la plus parlante à la moins parlante.
const COLONNES_USAGE = [/soutient|établit|sert à|utilisée pour/, /^usage|^donnée|^sujet|^élément|^indicateur|^merveille|^planète|^événement/, /^fiche$|^personne|^organisation|^état|^pays|^territoire/, /ce qui a été fait|règle/];

export function lireRegistre(registre: string, texte: string): RefRegistre[] {
  const out: RefRegistre[] = [];
  let section = "";
  let entete: string[] | null = null;
  const lignes = texte.split("\n");
  lignes.forEach((ligne, i) => {
    if (ligne.startsWith("#")) {
      section = ligne.startsWith("##") ? net(ligne.replace(/^#+/, "")) : "";
      entete = null;
      return;
    }
    const tableau = ligne.trim().startsWith("|");
    if (!tableau) entete = null;
    else if (/^\|[\s:|-]+\|?$/.test(ligne.trim())) return;
    else if (/^\|[\s:|-]+\|?$/.test((lignes[i + 1] ?? "").trim())) {
      entete = cellules(ligne).map((c) => c.toLowerCase());
      return;
    }
    if (!/https?:\/\//.test(ligne)) return;
    const cols = tableau ? cellules(ligne) : [];
    const colonne = (motif: RegExp) => {
      const n = entete ? entete.findIndex((c) => motif.test(c)) : -1;
      return n >= 0 ? net(cols[n] ?? "") : "";
    };
    const usage = COLONNES_USAGE.reduce((v, m) => v || colonne(m), "");
    const nomSource = colonne(/^source/);
    const licence = colonne(/licence|droits/);
    const vues = new Set<string>();
    const ajouter = (titre: string, brute: string) => {
      const url = adresseNette(brute);
      if (vues.has(url) || !URL.canParse(url)) return;
      vues.add(url);
      out.push({ registre, section, titre: titre || titreParDefaut(url), url, usage, licence });
    };
    for (const [, titre, url] of ligne.matchAll(LIEN_MD)) ajouter(net(titre), url);
    const reste = ligne.replace(LIEN_MD, " ");
    const nues = reste.match(URL_NUE) ?? [];
    for (const url of nues) ajouter(nues.length === 1 && vues.size === 0 ? nomSource : "", url);
  });
  return out;
}

const DOSSIER = "docs/sources";
const ID = "virtual:registres-sources";

export function registresSources(): Plugin {
  return {
    name: "registres-sources",
    resolveId: (id) => (id === ID ? "\0" + ID : null),
    load(id) {
      if (id !== "\0" + ID) return null;
      const refs = readdirSync(DOSSIER)
        .filter((f) => f.endsWith(".md") && f !== "README.md")
        .sort()
        .flatMap((f) => {
          this.addWatchFile(resolve(DOSSIER, f)); // chemin absolu : en développement, Vite le prend sinon pour un import
          return lireRegistre(f.slice(0, -3), readFileSync(`${DOSSIER}/${f}`, "utf8"));
        });
      return `export default JSON.parse(${JSON.stringify(JSON.stringify(refs))});`;
    },
  };
}
