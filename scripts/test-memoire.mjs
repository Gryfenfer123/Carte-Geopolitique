// Tests du répondeur en mémoire (src/memoireRequetes.ts) : npm run test:memoire
import assert from "node:assert/strict";
import { repondre } from "../src/memoireRequetes.ts";

const t = [
  { id: "a", owner: "FRA", position: 2, name: "x,y", pinned: true, note: null, date: "2026-01-02T00:00:00+00:00" },
  { id: "b", owner: "FRA", position: 1, name: "z", pinned: false, note: "n", date: "2026-01-01T00:00:00+00:00" },
  { id: "c", owner: "DEU", position: 2, name: "w", pinned: false, note: "m", date: "2026-01-03T00:00:00+00:00" },
];
const ids = (q, table = t) => repondre(table, new URLSearchParams(q))?.map((l) => l.id) ?? null;

assert.deepEqual(ids("select=*&owner=eq.FRA"), ["a", "b"]);
assert.deepEqual(ids("owner=eq.FRA&order=position.asc"), ["b", "a"]);
assert.deepEqual(ids("order=date.desc"), ["c", "a", "b"]);
assert.deepEqual(ids("id=in.(a,c)"), ["a", "c"]);
assert.deepEqual(ids('name=in.("x,y",w)'), ["a", "c"]);
assert.deepEqual(ids("or=(id.in.(a),owner.eq.DEU)"), ["a", "c"]);
assert.deepEqual(ids("pinned=eq.true"), ["a"]);
assert.deepEqual(ids("note=is.null"), ["a"]);
assert.deepEqual(ids("note=neq.n"), ["c"]);
assert.deepEqual(ids("order=name.asc"), null, "tri sur du texte libre : laissé à la base");
const u = [
  { id: "bbbbbbbb-0000-0000-0000-000000000000", code: "FRA" },
  { id: "aaaaaaaa-0000-0000-0000-000000000000", code: "DEU" },
];
assert.deepEqual(ids("order=id.asc", u), [u[1].id, u[0].id], "identifiants : triables");
assert.deepEqual(ids("order=code.asc,id.asc", u), [u[1].id, u[0].id], "codes pays : triables");
assert.deepEqual(ids("order=code.asc", [...u, { id: "x", code: "fr-x" }]), null, "formes mêlées : laissé à la base");
assert.deepEqual(ids("order=position.asc"), null, "égalité : laissée à la base");
assert.deepEqual(ids("offset=1&limit=1"), ["b"]);
assert.equal(ids("inconnue=eq.1"), null);
assert.equal(ids("select=id,autre(id)"), null);
assert.equal(ids("name=ilike.%25x%25"), null);
assert.equal(ids("owner=eq.FRA", []), null);
const grande = Array.from({ length: 1001 }, (_, i) => ({ id: i }));
assert.equal(ids("select=id", grande), null, "plus de 1 000 lignes : laissé à la base");
assert.deepEqual(repondre(t, new URLSearchParams("select=id,owner&id=eq.a")), [{ id: "a", owner: "FRA" }]);
const pages = [{ id: 2, k: "a" }, { id: 1, k: "b" }, { id: 3, k: "a" }];
assert.deepEqual(ids("order=id.asc&offset=0&limit=2", pages), [1, 2]);
assert.deepEqual(ids("order=id.asc&offset=2&limit=2", pages), [3], "page suivante, même tri");
assert.deepEqual(ids("k=eq.a&order=id.asc&offset=0&limit=2", pages), [2, 3], "un autre filtre n'hérite pas du tri gardé");
console.log("Répondeur en mémoire : tous les tests passent");
