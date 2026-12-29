import assert from "node:assert/strict";
import { mentionDates, modifieeApresCreation } from "../../node_modules/.cache/datesfiche/datesFiche.js";
const f = (iso) => new Date(iso).toLocaleDateString("fr-FR", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" });
const C = "2026-01-12T10:00:00Z";
assert.equal(mentionDates(C, "2026-10-06T08:00:00Z", f), "Fiche créée le 12 janvier 2026 · Modifiée le 6 octobre 2026");
assert.equal(mentionDates(C, C, f), "Fiche créée le 12 janvier 2026");                 // jamais modifiée
assert.equal(mentionDates(C, "2026-01-12T10:00:02Z", f), "Fiche créée le 12 janvier 2026"); // horloges quasi égales
assert.equal(mentionDates(C, "2026-01-12T10:30:00Z", f), "Fiche créée le 12 janvier 2026 · Modifiée le 12 janvier 2026"); // modifiée le même jour : affichée
assert.equal(mentionDates(C, "2025-12-01T00:00:00Z", f), "Fiche créée le 12 janvier 2026"); // modification « avant » la création : donnée incohérente, ignorée
assert.equal(mentionDates(C, null, f), "Fiche créée le 12 janvier 2026");
assert.equal(mentionDates(null, "2026-10-06T08:00:00Z", f), "");
assert.equal(modifieeApresCreation("x", "y"), false);
console.log("datesFiche : OK");
