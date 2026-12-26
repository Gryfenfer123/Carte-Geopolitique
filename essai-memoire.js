"use strict";
var MR = (() => {
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);
  var memoireRequetes_exports = {};
  __export(memoireRequetes_exports, {
    repondre: () => repondre
  });
  function decouper(texte) {
    const morceaux = [];
    let courant = "", profondeur = 0, guillemets = false;
    for (let i = 0; i < texte.length; i++) {
      const c = texte[i];
      if (guillemets && c === "\\") {
        courant += c + (texte[++i] ?? "");
        continue;
      }
      if (c === '"') guillemets = !guillemets;
      else if (!guillemets && c === "(") profondeur++;
      else if (!guillemets && c === ")") profondeur--;
      if (c === "," && !guillemets && profondeur === 0) {
        morceaux.push(courant);
        courant = "";
      } else courant += c;
    }
    morceaux.push(courant);
    return morceaux;
  }
  const sansGuillemets = (v) => v.length > 1 && v.startsWith('"') && v.endsWith('"') ? v.slice(1, -1).replace(/\\(.)/g, "$1") : v;
  const texteDe = (v) => typeof v === "string" || typeof v === "number" || typeof v === "boolean" ? String(v) : null;
  function condition(colonne, expression, colonnes) {
    if (!colonnes.has(colonne)) return null;
    const point = expression.indexOf(".");
    const op = expression.slice(0, point), valeur = expression.slice(point + 1);
    if (op === "eq") return (l) => texteDe(l[colonne]) === valeur;
    if (op === "neq") return (l) => l[colonne] !== null && texteDe(l[colonne]) !== valeur;
    if (op === "is") {
      if (valeur === "null") return (l) => l[colonne] === null;
      if (valeur === "true" || valeur === "false") return (l) => l[colonne] === (valeur === "true");
      return null;
    }
    if (op === "in" && valeur.startsWith("(") && valeur.endsWith(")")) {
      const ensemble = new Set(decouper(valeur.slice(1, -1)).map(sansGuillemets));
      return (l) => {
        const t = texteDe(l[colonne]);
        return t !== null && ensemble.has(t);
      };
    }
    return null;
  }
  const DATE_ISO = /^\d{4}-\d{2}-\d{2}([T ][\d:.]+([+-]\d{2}(:\d{2})?|Z)?)?$/;
  function trier(lignes, ordre) {
    const cles = ordre.split(",").map((morceau) => {
      const [colonne, ...options] = morceau.split(".");
      const sens = options.includes("desc") ? -1 : 1;
      const nullsAvant = options.includes("nullsfirst") || sens === -1 && !options.includes("nullslast");
      return { colonne, sens, nullsAvant };
    });
    for (const { colonne } of cles)
      for (const l of lignes) {
        const v = l[colonne];
        if (v === void 0 || v !== null && typeof v !== "number" && typeof v !== "boolean" && !(typeof v === "string" && DATE_ISO.test(v))) return null;
      }
    return [...lignes].sort((a, b) => {
      for (const { colonne, sens, nullsAvant } of cles) {
        const x = a[colonne], y = b[colonne];
        if (x === y) continue;
        if (x === null) return nullsAvant ? -1 : 1;
        if (y === null) return nullsAvant ? 1 : -1;
        return (x < y ? -1 : 1) * sens;
      }
      return 0;
    });
  }
  function repondre(table, params) {
    if (!table.length) return null;
    const colonnes = new Set(Object.keys(table[0]));
    const tests = [];
    let select = null, ordre = "", debut = 0, limite = null;
    for (const [nom, valeur] of params) {
      if (nom === "select") {
        if (valeur === "*") continue;
        select = valeur.split(",").map((c) => c.trim());
        if (!select.every((c) => colonnes.has(c))) return null;
      } else if (nom === "order") {
        if (ordre) return null;
        ordre = valeur;
      } else if (nom === "offset" || nom === "limit") {
        if (!/^\d+$/.test(valeur)) return null;
        if (nom === "offset") debut = Number(valeur);
        else limite = Number(valeur);
      } else if (nom === "or") {
        if (!valeur.startsWith("(") || !valeur.endsWith(")")) return null;
        const choix = [];
        for (const part of decouper(valeur.slice(1, -1))) {
          const point = part.indexOf(".");
          const test = condition(part.slice(0, point), part.slice(point + 1), colonnes);
          if (!test) return null;
          choix.push(test);
        }
        tests.push((l) => choix.some((t) => t(l)));
      } else {
        const test = condition(nom, valeur, colonnes);
        if (!test) return null;
        tests.push(test);
      }
    }
    let lignes = table.filter((l) => tests.every((t) => t(l)));
    if (ordre) lignes = trier(lignes, ordre);
    if (!lignes) return null;
    lignes = lignes.slice(debut, limite === null ? void 0 : debut + limite);
    if (lignes.length > 1e3) return null;
    return select ? lignes.map((l) => Object.fromEntries(select.map((c) => [c, l[c]]))) : lignes;
  }
  return __toCommonJS(memoireRequetes_exports);
})();
