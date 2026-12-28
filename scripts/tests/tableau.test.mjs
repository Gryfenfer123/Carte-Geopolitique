// Tableau « Favoris » : relecture, espaces, liens, et surtout la règle de sauvegarde (ne rien écraser de plus récent).
import assert from "node:assert/strict";

const memoire = new Map();
globalThis.localStorage = { getItem: (k) => memoire.get(k) ?? null, setItem: (k, v) => memoire.set(k, String(v)), removeItem: (k) => memoire.delete(k), key: (i) => [...memoire.keys()][i] ?? null, get length() { return memoire.size; } };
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
// Zones de texte : relues en entier, reliables, emportées par un espace, réunies entre appareils.
{
  const u = M.vide();
  u.cartes.push(carte("a", 600, 0));
  u.espaces.push({ id: "e", nom: "E", description: "", couleur: 1, x: 0, y: 0, w: 500, h: 400 });
  const z = { id: "z", html: "<p><b>x</b></p>", taille: 20, couleur: "#c0392b", fond: "", align: "center", devant: false, x: 20, y: 20, w: 200, h: 100 };
  u.textes.push(z);
  assert.ok(M.lier(u, "z", "a"), "un texte se relie à une carte");
  const relu = M.lire(JSON.parse(JSON.stringify(u)));
  assert.deepEqual(relu.textes, [z]);
  assert.equal(relu.liens.length, 1);
  assert.deepEqual(M.contenu(u, "e"), ["z"]);
  const socle = M.lire({ cartes: u.cartes });
  assert.equal(M.fusion(socle, relu, socle).textes.length, 1, "texte ajouté ici : gardé");
  assert.equal(M.fusion(socle, socle, relu).textes.length, 1, "texte ajouté ailleurs : gardé");
  assert.equal(M.fusion(relu, socle, relu).textes.length, 0, "texte retiré ici : retiré");
  assert.deepEqual(M.lire({ cartes: [] }).textes, [], "ancien tableau sans texte : relu sans erreur");
  M.retirer(relu, new Set(["z"]));
  assert.equal(relu.textes.length + relu.liens.length, 0);
}
assert.equal(M.lire({ cartes: [null, {}], liens: [{ de: "x", vers: "y" }] }).liens.length, 0, "données abîmées écartées");
M.retirer(t, new Set(["a"]));
assert.equal(t.liens.length, 0, "retirer une carte retire ses liens");
const p = M.placeLibre([carte("a", 0, 0)], 0, 0, 200, 100);
assert.ok(Math.abs(p.x) >= 224 || Math.abs(p.y) >= 124, "pas de carte posée sur une autre");
// Trois liens partant d'un même côté : trois points de départ différents.
const eventail = [carte("s", 0, 0), carte("u", 600, -200), carte("v", 600, 0), carte("w", 600, 200)];
const departs = M.tracer(eventail, ["u", "v", "w"].map((v) => ({ id: v, de: "s", vers: v, fleche: true }))).map((x) => x.depart.x + "," + x.depart.y);
assert.equal(new Set(departs).size, 3);

// --- réunir deux versions ---
const avec = (...ids) => ({ ...M.vide(), cartes: ids.map((i) => carte(i, 0, 0)) });
const refs = (x) => (x?.cartes ?? []).map((c) => c.id).sort();
assert.deepEqual(refs(M.fusion(avec("a", "b"), avec("a", "b", "c"), avec("b", "d"))), ["b", "c", "d"], "ajouts des deux côtés gardés, retrait d'ailleurs respecté");
// La même page en plusieurs exemplaires : chacun a son « id » et se retire seul.
{
  const u = M.vide();
  u.cartes.push(carte("a", 0, 0), { ...carte("z", 400, 0), ref: "r:a" }, { ...carte("y", 800, 0), ref: "r:a" });
  assert.equal(M.lire(u).cartes.length, 3);
  assert.equal(M.fusion(M.vide(), u, M.vide()).cartes.length, 3);
  const lien = M.lier(u, "a", "z");
  M.lier(u, "y", "z");
  lien.couleur = "#c0392b";
  assert.deepEqual(M.lire(u).liens.map((l) => l.couleur), ["#c0392b", ""], "chaque lien garde sa couleur");
  assert.equal(M.fusion(M.vide(), u, M.vide()).liens[0].couleur, "#c0392b");
  assert.equal(M.lire({ cartes: u.cartes, liens: [{ de: "a", vers: "z", couleur: "rouge;x" }] }).liens[0].couleur, "", "couleur abîmée écartée");
  M.retirer(u, new Set(["z"]));
  assert.deepEqual(u.cartes.map((c) => c.id), ["a", "y"]);
  assert.equal(u.liens.length, 0);
}

// --- export PDF : découpage en pages et fichier ---
{
  const P = await import("../../node_modules/.cache/tableau/tableauPagination.js");
  const { ecrirePdf } = await import("../../node_modules/.cache/tableau/pdfImages.js");
  const b = (id, x, y, w = 240, h = 112) => ({ id, x, y, w, h });
  const boites = [b("a", 0, 0), b("b", 500, 20), b("c", 2000, 0), b("d", 0, 900), b("grand", 0, 2000, 3000, 2000)];
  const pages = P.paginer(boites, 1200, 800);
  assert.deepEqual(pages.map((p) => p.ids), [["a", "b"], ["c"], ["d"], ["grand"]]);
  assert.ok(pages.slice(0, 3).every((p) => p.w <= 1200 && p.h <= 800));
  const pdf = Buffer.from(ecrirePdf([{ largeur: 100, hauteur: 50, jpeg: new Uint8Array([255, 216, 255, 217]), pxLargeur: 1, pxHauteur: 1 }])).toString("latin1");
  assert.ok(pdf.startsWith("%PDF-1.4") && pdf.endsWith("%%EOF\n"));
  const table = Number(pdf.match(/startxref\n(\d+)/)[1]);
  assert.equal(pdf.slice(table, table + 4), "xref", "la table des objets est à la position annoncée");
}

// --- sauvegarde, avec une fausse base (une ligne par compte, envoi refusé si la date a bougé) ---
let ligne = null, erreur = null;
const base = {
  from: () => {
    const f = {};
    let action = null;
    const requete = {
      select: () => requete,
      eq: (k, v) => ((f[k] = v), requete),
      update: (l) => ((action = ["update", l]), requete),
      insert: (l) => ((action = ["insert", l]), requete),
      maybeSingle: async () => (erreur ? { data: null, error: erreur } : { data: ligne && structuredClone(ligne), error: null }),
      then: (ok, non) => {
        let r;
        if (erreur) r = { data: null, error: erreur };
        else if (action[0] === "insert") r = ligne ? { data: null, error: { code: "23505" } } : ((ligne = structuredClone(action[1])), { data: [{ updated_at: ligne.updated_at }], error: null });
        else if (ligne && ligne.updated_at === f.updated_at) r = ((ligne = { ...ligne, ...structuredClone(action[1]) }), { data: [{ updated_at: ligne.updated_at }], error: null });
        else r = { data: [], error: null };
        return Promise.resolve(r).then(ok, non);
      },
    };
    return requete;
  },
};
const attendre = () => new Promise((r) => setTimeout(r, 3)); // deux écritures n'ont jamais la même date
const nouveau = () => creerStockage(base, () => {}, (x) => (recu = x));
let recu = null;

// Sans compte : rien n'est gardé, et rien ne passe au premier qui se connecte.
let s = nouveau();
const anonyme = await s.charger(null);
anonyme.cartes.push(carte("anon", 0, 0));
s.enregistrer(anonyme);
assert.equal(memoire.size, 0);
ligne = { user_id: "u1", data: avec("compte"), updated_at: "2026-01-01T00:00:00.000Z" };
assert.deepEqual(refs(await s.charger("u1")), ["compte"]);

// Deux appareils : le second ne doit pas effacer ce que le premier vient d'ajouter.
const telephone = await s.charger("u1");
ligne = { ...ligne, data: { ...ligne.data, cartes: [...ligne.data.cartes, carte("pc", 0, 0)] }, updated_at: "2026-02-02T00:00:00.000Z" };
await attendre();
telephone.cartes.push(carte("tel", 0, 0));
s.enregistrer(telephone);
await s.envoyer();
assert.deepEqual(refs(ligne.data), ["compte", "pc", "tel"]);
assert.deepEqual(refs(recu), ["compte", "pc", "tel"], "l'écran reçoit la version réunie");

// Retour sur l'onglet : un retrait fait ailleurs apparaît.
ligne = { ...ligne, data: avec("pc"), updated_at: "2026-03-03T00:00:00.000Z" };
await s.rafraichir();
assert.deepEqual(refs(recu), ["pc"]);

// Hors ligne : gardé sur l'appareil, envoyé ensuite, y compris après fermeture du site.
erreur = { code: "XX" };
const hl = await s.charger("u1");
hl.cartes.push(carte("hors", 0, 0));
s.enregistrer(hl);
await s.envoyer();
erreur = null;
assert.deepEqual(refs(await nouveau().charger("u1")), ["hors", "pc"], "rouvert plus tard : rien n'est perdu");

erreur = { code: "XX" };
memoire.clear();
assert.equal(await nouveau().charger("u2"), null, "compte illisible sans copie : on n'écrit rien");
// Deux comptes sur le même appareil : chacun le sien, et la copie du précédent est effacée une fois envoyée.
const parCompte = new Map([["u1", avec("de-u1")], ["u2", avec("de-u2")]]);
let lente = null;
const deux = {
  from: () => {
    let qui = null;
    const r = {
      select: () => r,
      eq: (k, v) => (k === "user_id" && (qui = v), r),
      maybeSingle: async () => {
        if (qui === "u1" && lente) await lente.promesse;
        return { data: { data: structuredClone(parCompte.get(qui)), updated_at: "2026-04-04T00:00:00.000Z" }, error: null };
      },
    };
    return r;
  },
};
erreur = null;
memoire.clear();
const m = creerStockage(deux, () => {}, () => {});
assert.deepEqual(refs(await m.charger("u1")), ["de-u1"]);
assert.deepEqual(refs(await m.charger("u2")), ["de-u2"]);
assert.deepEqual([...memoire.keys()], ["atlas-tableau:u2"], "la copie du compte précédent ne reste pas");
await m.charger(null);
assert.equal(memoire.size, 0, "déconnexion : plus rien sur l'appareil");
assert.deepEqual(refs(await m.charger("u1")), ["de-u1"], "à la reconnexion, on retrouve les siens");
// Changement de compte pendant que la lecture du premier n'est pas finie.
await m.charger(null);
let ouvrir;
lente = { promesse: new Promise((ok) => (ouvrir = ok)) };
const premier = m.charger("u1");
await attendre();
const second = m.charger("u2");
assert.deepEqual(refs(await second), ["de-u2"]);
ouvrir();
assert.equal(await premier, null, "la réponse arrivée trop tard est ignorée");
assert.deepEqual([...memoire.keys()], ["atlas-tableau:u2"]);
assert.deepEqual(refs(JSON.parse(memoire.get("atlas-tableau:u2")).data), ["de-u2"]);
console.log("✔ tableau : tous les tests passent");
