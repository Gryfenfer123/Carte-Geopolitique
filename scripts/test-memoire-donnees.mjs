// Sécurités de la mémoire (src/memoireDonnees.ts) avec une fausse base : npm run test:memoire
import assert from "node:assert/strict";
import { build } from "vite";

const sortie = await build({
  configFile: false, logLevel: "silent",
  build: { write: false, minify: false, lib: { entry: "src/memoireDonnees.ts", formats: ["es"] } },
});
const code = (Array.isArray(sortie) ? sortie[0] : sortie).output[0].code;

// Faux stockage de l'appareil : il survit d'une « visite » à l'autre.
const disque = new Map();
const plusTard = (objet, nom) => queueMicrotask(() => objet[nom]?.());
globalThis.indexedDB = {
  open() {
    const demande = { result: {
      createObjectStore() {},
      transaction() {
        const transaction = { objectStore: () => ({
          get: (k) => ({ result: structuredClone(disque.get(k)) }),
          put: (v, k) => ({ result: (disque.set(k, structuredClone(v)), k) }),
          clear: () => ({ result: disque.clear() }),
        }) };
        queueMicrotask(() => plusTard(transaction, "oncomplete"));
        return transaction;
      },
    } };
    plusTard(demande, "onsuccess");
    return demande;
  },
};
let visites = 0;

async function scenario(tactile, lignes = { dossier_entries: [{ id: "a", title: "un" }], genealogy_members: [{ id: "m", title: "x" }] }) {
  const appels = [];
  let retenir = null;
  const fausseBase = async (adresse, options = {}) => {
    const url = new URL(adresse), table = url.pathname.split("/v1/")[1], methode = options.method ?? "GET";
    appels.push(`${methode} ${table}${url.searchParams.get("order") === "ctid" ? " (préchargement)" : ""}`);
    if (retenir) await retenir;
    return new Response(JSON.stringify(lignes[table] ?? []), { status: 200 });
  };
  let charge;
  globalThis.window = { fetch: fausseBase, matchMedia: () => ({ matches: tactile }), addEventListener: (_, f) => (charge = f) };
  globalThis.document = { addEventListener() {}, visibilityState: "visible" };
  globalThis.BroadcastChannel = undefined;
  const vraiDelai = globalThis.setTimeout;
  globalThis.setTimeout = (f) => vraiDelai(f, 5);
  const m = await import("data:text/javascript," + encodeURIComponent(code + `\n// ${tactile} ${++visites}`));
  const fetch = m.avecMemoire(fausseBase);
  const jeton = (sub) => `Bearer x.${btoa(JSON.stringify({ role: sub ? "authenticated" : "anon", sub }))}.y`;
  const lire = async (table, sub = "") => {
    const avant = appels.length;
    const r = await fetch(`https://b.test/rest/v1/${table}?select=*&id=eq.${table === "dossier_entries" ? "a" : "m"}`, { headers: { Authorization: jeton(sub), apikey: "k" } });
    return { base: appels.length > avant, lignes: await r.json() };
  };
  const ecrire = (table, method) => fetch(`https://b.test/rest/v1/${table}?id=eq.a`, { method, headers: { Authorization: jeton("") } });
  const pause = () => new Promise((r) => vraiDelai(r, 80));
  m.demarrerPrechargement();
  await lire("dossier_entries");
  charge?.();
  await pause();
  return { appels, lignes, lire, ecrire, pause, tenir: (p) => (retenir = p) };
}

const tel = await scenario(true);
assert.equal(tel.appels.filter((a) => a.includes("préchargement")).length, 0, "téléphone : rien n'est préchargé");

const s = await scenario(false);
assert.equal((await s.lire("dossier_entries")).base, false, "lecture servie de la mémoire");
assert.equal((await s.lire("genealogy_members")).base, false);

s.lignes.dossier_entries = [{ id: "a", title: "deux" }];
await s.ecrire("dossier_entries", "PATCH");
let r = await s.lire("dossier_entries");
assert.deepEqual([r.base, r.lignes[0].title], [true, "deux"], "après modification : la base répond");
assert.equal((await s.lire("genealogy_members")).base, false, "les autres tables restent");
await s.pause();
r = await s.lire("dossier_entries");
assert.deepEqual([r.base, r.lignes[0].title], [false, "deux"], "puis la mémoire est à jour");

await s.ecrire("dossier_entries", "DELETE");
assert.equal((await s.lire("genealogy_members")).base, true, "après suppression : tout est oublié");
await s.pause();

assert.equal((await s.lire("genealogy_members", "martin")).base, true, "connexion : tout est relu");
await s.pause();
assert.equal((await s.lire("genealogy_members", "martin")).base, false);

// une lecture commencée avant une modification ne doit pas être gardée
let liberer;
await s.ecrire("dossier_entries", "PATCH");
s.tenir(new Promise((ok) => (liberer = ok)));
await s.pause(); // le préchargement est en attente de réponse
s.tenir(null);
s.lignes.dossier_entries = [{ id: "a", title: "trois" }];
await s.ecrire("dossier_entries", "PATCH");
liberer();
assert.equal((await s.lire("dossier_entries", "martin")).lignes[0].title, "trois");
await s.pause();
assert.equal((await s.lire("dossier_entries", "martin")).lignes[0].title, "trois", "jamais d'ancienne version");
// Copie gardée sur l'appareil.
const tables = () => ({ dossier_entries: [{ id: "a", title: "un" }], genealogy_members: [{ id: "m", title: "x" }] });
const etats = (a, b) => [{ nom: "dossier_entries", etat: a }, { nom: "genealogy_members", etat: b }];
const prechargees = (v) => v.appels.filter((a) => a.includes("préchargement")).map((a) => a.split(" ")[1]);
async function visite(donnees) {
  const v = await scenario(false, donnees);
  await v.pause();
  return v;
}
disque.clear();
await visite({ ...tables(), "rpc/etat_contenu": etats("1", "1") });

let v = await visite({ ...tables(), "rpc/etat_contenu": etats("1", "1") });
assert.ok(!prechargees(v).includes("dossier_entries") && !prechargees(v).includes("genealogy_members"), "rien n'a changé : rien n'est retéléchargé");
assert.equal((await v.lire("dossier_entries")).lignes[0].title, "un");

const change = tables();
change.dossier_entries[0].title = "deux";
v = await visite({ ...change, "rpc/etat_contenu": etats("2", "1") });
assert.ok(prechargees(v).includes("dossier_entries") && !prechargees(v).includes("genealogy_members"), "seule la table modifiée est retéléchargée");
r = await v.lire("dossier_entries");
assert.deepEqual([r.base, r.lignes[0].title], [false, "deux"]);

v = await visite(tables()); // la base ne donne pas d'état (panne, migration absente)
assert.ok(prechargees(v).includes("genealogy_members"), "sans état : la copie n'est jamais utilisée");

v = await visite({ ...tables(), "rpc/etat_contenu": etats("2", "1") });
await v.lire("genealogy_members", "martin");
await v.pause();
await v.lire("genealogy_members"); // déconnexion
await v.pause();
assert.ok(![...disque.keys()].some((k) => k.startsWith("authenticated")), "déconnexion : la copie connectée est effacée");

const vieille = disque.get("anon:|genealogy_members");
if (vieille) {
  disque.set("anon:|genealogy_members", { ...vieille, ecrit: Date.now() - 8 * 24 * 3600_000 });
  v = await visite({ ...tables(), "rpc/etat_contenu": etats("2", "1") });
  assert.ok(prechargees(v).includes("genealogy_members"), "copie de plus de 7 jours : retéléchargée");
}
assert.ok(vieille, "la copie anonyme existe");
console.log("Mémoire : toutes les sécurités passent");
process.exit(0);
