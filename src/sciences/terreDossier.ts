// Encyclopédie › Sciences › Sciences de la Terre : les cartes d'accès. La rubrique est en base
// (supabase/sciences/sciences_v1.sql), son identifiant est fixe. Les schémas ne sont chargés qu'au clic.
import { galerieCartes } from "../outilPleinEcran";

export const RUBRIQUE_TERRE = "74657272-0000-4000-8000-000000000000";

const IMAGE_TERRE = `<rect width="300" height="120" rx="8" fill="#101c38"/><path d="M40 120a110 110 0 0 1 220 0z" fill="#8d6748"/><path d="M47 120a103 103 0 0 1 206 0z" fill="#c4482f"/><path d="M93 120a57 57 0 0 1 114 0z" fill="#f0a020"/><path d="M129 120a21 21 0 0 1 42 0z" fill="#ffe27a"/>`;
const IMAGE_ATMO = `<rect width="300" height="120" rx="8" fill="#0b1026"/><path d="M0 30h300v28H0z" fill="#1d2a5c"/><path d="M0 58h300v22H0z" fill="#33579c"/><path d="M0 80h300v20H0z" fill="#6fa8dc"/><path d="M0 100h300v20H0z" fill="#bfe4f8"/><path d="M230 120L150 100l40-20-50-22c10-20 80-30 130-55" fill="none" stroke="#ff6b57" stroke-width="3"/><path d="M60 45q15-25 30 0t30 0 30-6" fill="none" stroke="#56e39f" stroke-width="6"/>`;

const IMAGE_SEISME = `<rect width="300" height="120" rx="8" fill="#cfe5f2"/><path d="M0 42H128L160 120H0z" fill="#c08a4e"/><path d="M134 58H300V120H160z" fill="#d6a566"/><path d="M0 36H125l4 12H0zM132 52H300v10H136z" fill="#6fa95a"/><path d="M0 72H141l5 12H0zM151 90H300v12H156z" fill="#8a5f35"/><path d="M122 30L160 120" stroke="#c0261c" stroke-width="4"/><g fill="none" stroke-width="3"><circle cx="152" cy="98" r="16" stroke="#d9480f"/><circle cx="152" cy="98" r="30" stroke="#d9480f" opacity="0.6"/><circle cx="152" cy="98" r="46" stroke="#1f6fd1" opacity="0.8"/></g><path d="M152 88l3 7 7 1-5 5 1 7-6-4-6 4 1-7-5-5 7-1z" fill="#ff3b2f" stroke="#fff"/><path d="M205 52V30h20v22M240 52V22h16v30" fill="#fff6e6" stroke="#4a3b38" stroke-width="2"/><path d="M8 18h40l4-9 5 20 5-24 5 26 4-16 3 3h22" fill="none" stroke="#1b2447" stroke-width="2"/>`;

const CARTES = [
  { cle: "terre", titre: "Structure interne de la Terre", image: IMAGE_TERRE, texte: "Coupe interactive : croûte, manteau, noyau et discontinuités, avec deux découpages." },
  { cle: "atmosphere", titre: "Structure de l'atmosphère", image: IMAGE_ATMO, texte: "Les cinq couches, la température selon l'altitude et un comparateur." },
  { cle: "seisme", titre: "Comprendre le fonctionnement d'un séisme", image: IMAGE_SEISME, texte: "De la faille aux secousses : schéma en coupe, ondes animées, sismogramme, failles et zones sismiques.", action: "Explorer le schéma interactif" },
] as const;

export function decorerTerre(sectionId: string | null | undefined): void {
  document.getElementById("terre-galerie")?.remove();
  if (sectionId !== RUBRIQUE_TERRE) return;
  galerieCartes(
    "terre-galerie",
    CARTES.map((c) => ({
      action: "Ouvrir le schéma",
      ...c,
      ouvrir: () => (c.cle === "seisme" ? import("../seisme/outil").then((m) => m.ouvrirSeisme()) : import("./outilsTerre").then((m) => m.ouvrirTerre(c.cle))),
    })),
  );
}
