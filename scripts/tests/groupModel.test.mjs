// Comptages et statuts de l'onglet Groupes (src/groupModel.ts) : un candidat ou un partenaire n'est jamais compté comme membre.
import assert from "node:assert/strict";
import { memberCounts, hoverNote, groupsPartners, publicGroupTags } from "../../node_modules/.cache/groupmodel/groupModel.js";

const m = (label, rank = 0) => ({ label, rank });
const ue = new Map([["FRA", m("Membre")], ["TUR", m("Pays candidat", 1)], ["XXX", m("Hors liste", 99)]]);
assert.deepEqual(memberCounts(ue), { main: "1 membre", extra: "+1 candidat" }, "candidat à part, ligne masquée ignorée");
assert.equal(hoverNote([{ name: "UE", status: ue }], "TUR"), "UE : pays candidat");
const otan = new Map([["FRA", m("Membre")], ["AUT", m("Partenaire pour la paix", 1)], ["ISR", m("Dialogue méditerranéen", 2)]]);
assert.equal(groupsPartners(otan), true, "partenariats réunis");
assert.equal(groupsPartners(ue), false, "un candidat n'est pas un partenaire");
assert.deepEqual(memberCounts(new Map([["ARG", m("Membre (retrait notifié)", 0)], ["FRA", m("Membre élu (2026)", 1)]])), { main: "2 membres", extra: "" });
assert.deepEqual(memberCounts(new Map()), { main: "sans États membres", extra: "" });
assert.deepEqual(publicGroupTags(["Exemple OTAN", "À relire 02/11/2026", "Estimation"]), ["Estimation"]);
console.log("groupModel : 7 vérifications OK");
