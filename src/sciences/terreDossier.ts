// Encyclopédie › Sciences › Sciences de la Terre : les deux cartes d'accès. La rubrique est en base
// (supabase/sciences/sciences_v1.sql), son identifiant est fixe. Les schémas ne sont chargés qu'au clic.
import { galerieCartes } from "../outilPleinEcran";

export const RUBRIQUE_TERRE = "74657272-0000-4000-8000-000000000000";

const IMAGE_TERRE = `<rect width="300" height="120" rx="8" fill="#101c38"/><path d="M40 120a110 110 0 0 1 220 0z" fill="#8d6748"/><path d="M47 120a103 103 0 0 1 206 0z" fill="#c4482f"/><path d="M93 120a57 57 0 0 1 114 0z" fill="#f0a020"/><path d="M129 120a21 21 0 0 1 42 0z" fill="#ffe27a"/>`;
const IMAGE_ATMO = `<rect width="300" height="120" rx="8" fill="#0b1026"/><path d="M0 30h300v28H0z" fill="#1d2a5c"/><path d="M0 58h300v22H0z" fill="#33579c"/><path d="M0 80h300v20H0z" fill="#6fa8dc"/><path d="M0 100h300v20H0z" fill="#bfe4f8"/><path d="M230 120L150 100l40-20-50-22c10-20 80-30 130-55" fill="none" stroke="#ff6b57" stroke-width="3"/><path d="M60 45q15-25 30 0t30 0 30-6" fill="none" stroke="#56e39f" stroke-width="6"/>`;

const CARTES = [
  { cle: "terre", titre: "Structure interne de la Terre", image: IMAGE_TERRE, texte: "Coupe interactive : croûte, manteau, noyau et discontinuités, avec deux découpages." },
  { cle: "atmosphere", titre: "Structure de l'atmosphère", image: IMAGE_ATMO, texte: "Les cinq couches, la température selon l'altitude et un comparateur." },
] as const;

export function decorerTerre(sectionId: string | null | undefined): void {
  document.getElementById("terre-galerie")?.remove();
  if (sectionId !== RUBRIQUE_TERRE) return;
  galerieCartes(
    "terre-galerie",
    CARTES.map((c) => ({ ...c, action: "Ouvrir le schéma", ouvrir: () => import("./outilsTerre").then((m) => m.ouvrirTerre(c.cle)) })),
  );
}
