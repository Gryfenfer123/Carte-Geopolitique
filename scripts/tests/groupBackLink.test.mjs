// Test de la décision « propose-t-on le retour vers l'organisation ? » (src/groupBackLink.ts, partie sans DOM).
import assert from "node:assert/strict";
import { decideBackTarget, BACK_WINDOW_MS } from "../../node_modules/.cache/groupbacklink/groupBackLink.js";

const base = { orgAtClose: "ue", closedAt: 1000 };
assert.equal(decideBackTarget(base, 1000 + 50), "ue", "ouverture juste après la fermeture : retour proposé");
assert.equal(decideBackTarget(base, 1000 + BACK_WINDOW_MS), "ue", "pile à la limite : proposé");
assert.equal(decideBackTarget(base, 1000 + BACK_WINDOW_MS + 1), null, "trop tard : pas de retour");
assert.equal(decideBackTarget({ orgAtClose: null, closedAt: 1000 }, 1010), null, "aucune organisation ouverte : pas de retour");
console.log("groupBackLink : 4 vérifications OK");
