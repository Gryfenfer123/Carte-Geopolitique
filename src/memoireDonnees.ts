// Contenus gardés en mémoire pour ouvrir dossiers, arbres et frises sans attendre la base.
// Après l'affichage de la carte, les tables sont lues en entier ; ensuite chaque lecture simple est
// servie d'ici (src/memoireRequetes.ts). Sécurités : toute écriture oublie la table concernée (tout,
// pour une suppression) ; une autre identité de connexion oublie tout ; au bout de 10 minutes les
// données sont relues. Dans tous les cas douteux, la demande part à la base comme avant.
// Les tables sont aussi gardées sur l'appareil (memoireDisque.ts) : une table n'est retéléchargée que
// si la base (fonction etat_contenu, migration optimisation_v1) dit qu'elle a changé.
import { repondre, type Ligne } from "./memoireRequetes";
import { ecrireCopie, lireCopie, oublierCopies } from "./memoireDisque";

const TABLES = [
  "dossier_sections", "dossier_entries", "dossier_categories", "genealogy_members", "genealogy_relations",
  "genealogy_foreign_states", "genealogy_member_statuses", "genealogy_legend_items", "timeline_events",
  "timeline_placements", "timeline_event_fiches", "timeline_categories", "timeline_reigns", "timeline_items",
  "countries", "country_leaders", "country_links", "groups", "group_categories", "group_members",
  "indicators", "indicator_categories", "indicator_values", "site_sources", "app_settings",
];
const DUREE_MAX = 10 * 60_000;
const CALME_APRES_ECRITURE = 5_000;
// Filet de sécurité : au-delà, on retélécharge même si rien n'a été signalé (restauration de la base…).
const AGE_MAX_COPIE = 7 * 24 * 3600_000;
const TEMOIN = "atlas-copie"; // « une copie existe » : on peut la relire dès l'ouverture

const memoire = new Map<string, { lignes: Ligne[]; lu: number }>();
const versions = new Map<string, number>(); // augmente à chaque oubli : une lecture plus ancienne est jetée
let actif = false, enCours = false, relancer = false, ecritures = 0, identite = "";
let entetes: Headers | null = null;
let base = "";
let minuterie: ReturnType<typeof setTimeout> | undefined;
let reseau: typeof fetch;

function oublier(table: string | null) {
  for (const t of table ? [table] : TABLES) {
    memoire.delete(t);
    versions.set(t, (versions.get(t) ?? 0) + 1);
  }
}

function programmer(delai: number) {
  if (!actif) return;
  clearTimeout(minuterie);
  minuterie = setTimeout(() => void remplir(), delai);
}

async function lireTable(table: string, etat: string | undefined) {
  const version = versions.get(table) ?? 0, qui = identite;
  const lignes: Ligne[] = [], pages: string[] = [];
  for (let debut = 0; ; debut += 1000) {
    // order=ctid : l'ordre de rangement, celui que la base suit quand on ne demande pas de tri.
    const reponse = await reseau(`${base}${table}?select=*&order=ctid&offset=${debut}&limit=1000`, { headers: entetes! });
    if (!reponse.ok) return;
    const texte = await reponse.text();
    const page = JSON.parse(texte) as Ligne[];
    pages.push(texte);
    lignes.push(...page);
    if (page.length < 1000) break;
  }
  if (ecritures || version !== (versions.get(table) ?? 0)) return;
  memoire.set(table, { lignes, lu: Date.now() });
  // « etat » a été demandé avant la lecture : si la table change entre les deux, la copie sera
  // simplement jugée périmée la prochaine fois.
  if (etat) void ecrireCopie(`${qui}|${table}`, { etat, pages, ecrit: Date.now() }).then((ok) => { if (ok !== null) noterTemoin(); });
}

/** Version actuelle de chaque table, ou rien (migration absente, panne) : la copie est alors ignorée. */
async function lireEtats(): Promise<Map<string, string>> {
  try {
    const reponse = await reseau(`${base}rpc/etat_contenu`, { headers: entetes! });
    if (!reponse.ok) return new Map();
    return new Map(((await reponse.json()) as { nom: string; etat: string }[]).map((l) => [l.nom, l.etat]));
  } catch {
    return new Map();
  }
}

const momentLibre = () =>
  new Promise<void>((ok) => (typeof requestIdleCallback === "function" ? requestIdleCallback(() => ok(), { timeout: 1_000 }) : setTimeout(ok, 0)));

/** Reprend la copie de l'appareil si elle est à jour. « avant » : la version relevée avant de demander
 *  l'état à la base — une écriture survenue depuis rend cet état douteux. */
async function reprendreCopie(table: string, etat: string, avant: number) {
  const qui = identite;
  const copie = await lireCopie(`${qui}|${table}`);
  if (!copie || copie.etat !== etat || Date.now() - copie.ecrit > AGE_MAX_COPIE) return false;
  const lignes: Ligne[] = [];
  try {
    for (const page of copie.pages) {
      await momentLibre();
      lignes.push(...(JSON.parse(page) as Ligne[]));
    }
  } catch {
    return false; // copie abîmée : on retélécharge
  }
  if (ecritures || qui !== identite || avant !== (versions.get(table) ?? 0)) return false;
  memoire.set(table, { lignes, lu: Date.now() });
  return true;
}

function noterTemoin() {
  try { localStorage.setItem(TEMOIN, "1"); } catch { /* stockage refusé */ }
}
function temoinPresent() {
  try { return localStorage.getItem(TEMOIN) === "1"; } catch { return false; }
}

let auRemplissage: (() => void) | null = null;

/** Prévient une fois, quand la mémoire vient d'être remplie pour la première fois. */
export function surMemoirePrete(action: () => void) {
  auRemplissage = action;
}

/** Empreinte des tables en mémoire : tant qu'elle ne change pas, leur contenu n'a pas changé.
 *  null si l'une d'elles n'est pas (ou n'est plus) en mémoire. */
export function tamponMemoire(tables: string[]): string | null {
  const parties = tables.map((t) => {
    const c = memoire.get(t);
    return c && Date.now() - c.lu <= DUREE_MAX ? `${versions.get(t) ?? 0}.${c.lu}` : null;
  });
  return parties.includes(null) ? null : parties.join("/");
}

async function remplir() {
  if (enCours) { relancer = true; return; } // un oubli pendant la lecture : on repassera
  if (ecritures || !entetes) return;
  enCours = true;
  const file = TABLES.filter((t) => !memoire.has(t));
  const avant = new Map(versions);
  let etats = new Map<string, string>();
  const ouvrier = async () => {
    for (let t = file.shift(); t; t = file.shift()) {
      const etat = etats.get(t);
      try {
        if (etat && (await reprendreCopie(t, etat, avant.get(t) ?? 0))) continue;
        await lireTable(t, etat);
      } catch { /* cette table sera demandée à la base comme d'habitude */ }
    }
  };
  try {
    if (file.length) etats = await lireEtats();
    await Promise.all([ouvrier(), ouvrier(), ouvrier()]);
  } finally {
    enCours = false;
    if (relancer) { relancer = false; programmer(1_000); }
    else {
      auRemplissage?.();
      auRemplissage = null;
    }
  }
}

/** Qui demande : « anon » ou l'identifiant de la personne connectée (stable quand le jeton est renouvelé). */
function quiDemande(autorisation: string): string {
  try {
    const jeton = JSON.parse(atob(autorisation.split(".")[1].replace(/-/g, "+").replace(/_/g, "/")));
    return `${jeton.role}:${jeton.sub ?? ""}`;
  } catch {
    return "anon";
  }
}

const canal = typeof BroadcastChannel === "function" ? new BroadcastChannel("atlas-ecritures") : null;
canal?.addEventListener("message", (e) => {
  oublier(e.data as string | null);
  programmer(CALME_APRES_ECRITURE);
});

/** Enveloppe le « fetch » de Supabase. */
export function avecMemoire(suite: typeof fetch): typeof fetch {
  return async (entree, options) => {
    reseau = (...a) => window.fetch(...a);
    const adresse = typeof entree === "string" ? entree : entree instanceof URL ? entree.href : entree.url;
    const debut = adresse.indexOf("/rest/v1/");
    if (debut < 0) return suite(entree, options);
    const methode = (options?.method ?? "GET").toUpperCase();
    const url = new URL(adresse);
    const table = url.pathname.slice(url.pathname.indexOf("/rest/v1/") + 9);

    if (methode !== "GET" && methode !== "HEAD") {
      // Une suppression peut en entraîner d'autres (liens, placements…) : on oublie tout.
      const portee = methode === "DELETE" || table.startsWith("rpc/") ? null : table;
      ecritures++;
      oublier(portee);
      try {
        return await suite(entree, options);
      } finally {
        ecritures--;
        oublier(portee);
        canal?.postMessage(portee);
        programmer(CALME_APRES_ECRITURE);
      }
    }

    const h = new Headers(options?.headers);
    const qui = quiDemande(h.get("Authorization") ?? "");
    base = adresse.slice(0, debut + 9);
    entetes = new Headers({ apikey: h.get("apikey") ?? "", Authorization: h.get("Authorization") ?? "" });
    if (qui !== identite) {
      if (identite) {
        oublier(null);
        programmer(1_000);
        if (qui.startsWith("anon")) void oublierCopies();
      }
      identite = qui;
    }

    const contenu = memoire.get(table);
    if (contenu && methode === "GET" && !h.get("Prefer")) {
      if (Date.now() - contenu.lu > DUREE_MAX) {
        oublier(null);
        programmer(1_000);
      } else {
        const lignes = repondre(contenu.lignes, url.searchParams);
        const unSeul = (h.get("Accept") ?? "").includes("vnd.pgrst.object");
        if (lignes && (!unSeul || lignes.length === 1))
          return new Response(JSON.stringify(unSeul ? lignes[0] : lignes), { status: 200, headers: { "content-type": "application/json" } });
      }
    }
    return suite(entree, options);
  };
}

/** Sur ordinateur et connexion correcte seulement (sur téléphone, on ne consomme pas le forfait). */
/** Ordinateur avec une bonne connexion : on peut charger à l'avance sans coûter de forfait mobile. */
export function connexionConfortable(): boolean {
  const connexion = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
  return !(window.matchMedia("(pointer: coarse)").matches || connexion?.saveData || /2g|3g/.test(connexion?.effectiveType ?? ""));
}

export function demarrerPrechargement() {
  if (!connexionConfortable()) return;
  window.addEventListener("load", () => {
    actif = true;
    programmer(temoinPresent() ? 300 : 2_000); // un premier visiteur charge d'abord sa carte
  });
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible" && [...memoire.values()].some((c) => Date.now() - c.lu > DUREE_MAX)) {
      oublier(null);
      programmer(500);
    }
  });
}
