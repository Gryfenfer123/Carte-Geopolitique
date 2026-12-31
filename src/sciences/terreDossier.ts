// Encyclopédie › Sciences › Sciences de la Terre : les cartes d'accès. La rubrique est en base
// (supabase/sciences/sciences_v1.sql), son identifiant est fixe. Les schémas ne sont chargés qu'au clic.
import { galerieCartes } from "../outilPleinEcran";

export const RUBRIQUE_TERRE = "74657272-0000-4000-8000-000000000000";

const IMAGE_TERRE = `<rect width="300" height="120" rx="8" fill="#101c38"/><path d="M40 120a110 110 0 0 1 220 0z" fill="#8d6748"/><path d="M47 120a103 103 0 0 1 206 0z" fill="#c4482f"/><path d="M93 120a57 57 0 0 1 114 0z" fill="#f0a020"/><path d="M129 120a21 21 0 0 1 42 0z" fill="#ffe27a"/>`;
const IMAGE_ATMO = `<rect width="300" height="120" rx="8" fill="#0b1026"/><path d="M0 30h300v28H0z" fill="#1d2a5c"/><path d="M0 58h300v22H0z" fill="#33579c"/><path d="M0 80h300v20H0z" fill="#6fa8dc"/><path d="M0 100h300v20H0z" fill="#bfe4f8"/><path d="M230 120L150 100l40-20-50-22c10-20 80-30 130-55" fill="none" stroke="#ff6b57" stroke-width="3"/><path d="M60 45q15-25 30 0t30 0 30-6" fill="none" stroke="#56e39f" stroke-width="6"/>`;
const IMAGE_VOLCAN = `<rect width="300" height="120" rx="8" fill="#cfe2ea"/><g fill="#8b878d"><circle cx="150" cy="24" r="10"/><circle cx="160" cy="13" r="13"/><circle cx="180" cy="12" r="15"/><circle cx="204" cy="15" r="14"/><circle cx="226" cy="19" r="10"/></g><path d="M0 96h300v24H0z" fill="#8d817a"/><path d="M52 97Q114 88 138 30q12 9 24 0 24 58 86 67z" fill="#a9825a"/><path d="M74 97Q122 86 141 46h18q19 40 67 51z" fill="#6d4c41"/><path d="M96 97Q130 86 144 62h12q14 24 48 35z" fill="#dcc79f"/><path d="M118 97q20-8 28-22h8q8 14 28 22z" fill="#6d4c41"/><path d="M150 112V36" stroke="#ff7a1a" stroke-width="6"/><ellipse cx="150" cy="112" rx="42" ry="8" fill="#ff8a1f" stroke="#a8331d" stroke-width="2"/><path d="M161 34q22 48 82 62" fill="none" stroke="#ff5a1f" stroke-width="5"/>`;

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
    [
      ...CARTES.map((c) => ({
        action: "Ouvrir le schéma",
        ...c,
        ouvrir: () => (c.cle === "seisme" ? import("../seisme/outil").then((m) => m.ouvrirSeisme()) : import("./outilsTerre").then((m) => m.ouvrirTerre(c.cle))),
      })),
      {
        titre: "Structure et fonctionnement d'un volcan",
        image: IMAGE_VOLCAN,
        texte: "Grande coupe interactive, animation, types de volcans et d'éruptions, dangers et questions essentielles.",
        action: "Explorer le volcan",
        ouvrir: () => import("../volcan/outil").then((m) => m.ouvrirVolcan()),
      },
    ],
  );
}
