import { createHash } from "node:crypto";
import { defineConfig, type Plugin } from "vite";
import { echelleTexte } from "./scripts/postcss-echelle-texte.ts";
import { registresSources } from "./scripts/registres-sources.ts";

// Deuxième barrière contre le code injecté (chantier securite). Ajoutée à la construction seulement :
// seuls les fichiers du site, et les petits scripts écrits dans index.html (par leur empreinte), s'exécutent.
function politiqueSecurite(): Plugin {
  return {
    name: "politique-securite",
    apply: "build",
    transformIndexHtml: {
      order: "post",
      handler(html) {
        const empreintes = [...html.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g)].map(
          (m) => `'sha256-${createHash("sha256").update(m[1]).digest("base64")}'`
        );
        const regles = [
          "default-src 'self'",
          `script-src 'self' ${empreintes.join(" ")}`,
          "style-src 'self' 'unsafe-inline'",
          "img-src 'self' https: data: blob:",
          "media-src 'self' https: data: blob:",
          "font-src 'self' data:",
          "connect-src 'self' https: wss: data: blob:",
          "worker-src 'self' blob:",
          "object-src 'none'",
          "base-uri 'self'",
          "form-action 'self'",
        ].join("; ");
        return html.replace(
          /<meta charset=[^>]*>/i,
          (m) => `${m}\n    <meta http-equiv="Content-Security-Policy" content="${regles}" />`
        );
      },
    },
  };
}

// Le site est publié sur GitHub Pages sous un sous-dossier
// (https://<pseudo>.github.io/Carte-Geopolitique/), pas à la racine du
// domaine : sans ce `base`, Vite génère des chemins absolus vers /assets/...
// au lieu de /Carte-Geopolitique/assets/..., d'où la page blanche avec des
// 404 sur le JS/CSS observée après le premier déploiement.
export default defineConfig({
  base: "/Carte-Geopolitique/",
  plugins: [politiqueSecurite(), registresSources()],
  css: { postcss: { plugins: [echelleTexte] } }, // taille du texte réglable (Paramètres → Accessibilité)
  // Bibliothèques dans un fichier à part : après une mise à jour du site, le
  // navigateur ne retélécharge que le code de l'atlas, pas les bibliothèques.
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: { groups: [{ name: "bibliotheques", test: /node_modules[\\/](d3|leaflet|@supabase|topojson)/ }] },
      },
    },
  },
});
