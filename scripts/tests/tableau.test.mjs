// Tableau « Favoris » : relecture, espaces, liens, et surtout la règle de sauvegarde (ne rien écraser de plus récent).
import assert from "node:assert/strict";

const memoire = new Map();
globalThis.localStorage = { getItem: (k) => memoire.get(k) ?? null, setItem: (k, v) => memoire.set(k, String(v)), removeItem: (k) => memoire.delete(k) };
globalThis.window = globalThis;

const M = await import("../../node_modules/.cache/tableau/tableauModel.js");
const { creerStockage } = await import("../../node_modules/.cache/tableau/tableauStore.js");

const carte = (id, x, y) => ({ id, ref: "r:" + id, titre: id, type: "Pays", contexte: "", extrait: "", teinte: 1, x, y, w: 200, h: 100 });
const t = M.vide();
t.cartes.push(carte("a", 0, 0), carte("b", 600, 0));
t.espaces.push({ id: "e", nom: "E", description: "", couleur: 1, x: -20, y: -20, w: 300, h: 200 });
assert.deepEqual(M.contenu(t, "e"), ["a"], "un espace emporte ce qui est dedans, pas le reste");
assert.ok(M.lier(t, "a", "b"));
M.lier(t, "b", "a");
assert.equal(t.liens.length, 1, "un seul lien par paire");
assert.equal(M.lire(JSON.parse(JSON.stringify(t))).cartes.length, 2);
assert.equal(M.lire({ cartes: [null, {}], liens: [{ de: "x", vers: "y" }] }).liens.length, 0, "données abîmées écartées");
M.retirer(t, new Set(["a"]));
assert.equal(t.liens.length, 0, "retirer une carte retire ses liens");
const p = M.placeLibre([carte("a", 0, 0)], 0, 0, 200, 100);
assert.ok(Math.abs(p.x) >= 224 || Math.abs(p.y) >= 124, "pas de carte posée sur une autre");
// Trois liens partant d'un même côté : trois points de départ différents.
const eventail = [carte("s", 0, 0), carte("u", 600, -200), carte("v", 600, 0), carte("w", 600, 200)];
const departs = M.tracer(eventail, ["u", "v", "w"].map((v) => ({ id: v, de: "s", vers: v, fleche: true }))).map((x) => x.depart.x + "," + x.depart.y);
assert.equal(new Set(departs).size, 3);

// --- sauvegarde, avec une fausse base ---
let ligne = null, horloge = 0, erreur = null;
const base = {
  from: () => ({
    select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: erreur ? null : ligne, error: erreur }) }) }),
    upsert: (v) => ({ select: () => ({ single: async () => {
      if (erreur) return { data: null, error: erreur };
      ligne = { data: v.data, updated_at: "t" + ++horloge };
      return { data: ligne, error: null };
    } }) }),
  }),
};
const avec = (id) => ({ ...M.vide(), cartes: [carte(id, 0, 0)] });
const noms = (x) => x.cartes.map((c) => c.id);
let s = creerStockage(base, () => {});
s.enregistrer(avec("anonyme"));                       // avant connexion
assert.deepEqual(noms(await s.charger("u1")), ["anonyme"], "le tableau préparé avant connexion est repris");
await s.envoyer();
assert.deepEqual(noms(ligne.data), ["anonyme"]);
ligne = { data: avec("autre-appareil"), updated_at: "t99" };
s = creerStockage(base, () => {});
assert.deepEqual(noms(await s.charger("u1")), ["autre-appareil"], "le compte, plus récent, l'emporte");
erreur = { code: "XX", message: "réseau" };
s.enregistrer(avec("hors-ligne"));
await s.envoyer();
assert.deepEqual(noms(ligne.data), ["autre-appareil"]);
erreur = null;
s = creerStockage(base, () => {});
assert.deepEqual(noms(await s.charger("u1")), ["hors-ligne"]);
await s.envoyer();
assert.deepEqual(noms(ligne.data), ["hors-ligne"], "le travail fait hors ligne est envoyé ensuite");
erreur = { code: "XX" };
memoire.clear();
assert.equal(await creerStockage(base, () => {}).charger("u2"), null, "compte illisible sans copie : on n'écrit rien");
console.log("✔ tableau : tous les tests passent");
