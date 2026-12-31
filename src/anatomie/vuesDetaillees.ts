// Atlas d'anatomie : dessins des vues détaillées (organes absents ou trop petits dans le modèle 3D).
// Schémas simplifiés, sans échelle. Chaque partie a sa couleur ; l'étape en cours met la sienne en avant.

/** [couleur, nom, tracé]. Le tracé utilise « currentColor », remplacé par la couleur de la partie. */
type Partie = [string, string, string];

const plein = (d: string): string => `<path d="${d}" fill="currentColor"/>`;
const trait = (d: string, l: number): string => `<path d="${d}" fill="none" stroke="currentColor" stroke-width="${l}" stroke-linecap="round" stroke-linejoin="round"/>`;

const VUES: Record<string, Partie[]> = {
  // Vue de face : le côté droit du cœur est à gauche de l'image.
  coeur: [
    ["#3567b5", "Oreillette droite", plein("M30 45q25-18 48 0v30H32q-8-14-2-30z")],
    ["#2a9d8f", "Ventricule droit", plein("M32 82h46v48q-34-8-46-48z")],
    ["#e76f51", "Oreillette gauche", plein("M86 45q25-18 50 0q6 16-2 30H86z")],
    ["#c0392b", "Ventricule gauche", plein("M86 82h48q-6 46-48 62z")],
    ["#e9c46a", "Valves", trait("M36 78l18 5 20-5M90 78l20 6 22-6M66 36h14M90 36h14", 5)],
    ["#8e44ad", "Conduction", trait("M40 48L78 76M78 78L82 130M82 130l-24-16M82 130l26-20", 3) + `<circle cx="40" cy="48" r="6" fill="currentColor"/><circle cx="78" cy="77" r="5" fill="currentColor"/>`],
  ],
  // Coupe de profil, l'avant de l'œil à gauche.
  oeil: [
    ["#4cc9f0", "Cornée", trait("M42 50Q14 78 42 106", 6)],
    ["#8d6e63", "Iris et pupille", trait("M46 50v18M46 88v18", 7)],
    ["#90caf9", "Cristallin", `<ellipse cx="60" cy="78" rx="9" ry="20" fill="currentColor"/>`],
    ["#e76f51", "Rétine", trait("M70 26Q140 24 140 78T70 130", 6)],
    ["#f4b400", "Nerf optique", trait("M139 84q14 4 26 14", 9)],
    ["#b0bec5", "Sclère (enveloppe)", trait("M42 50Q56 20 92 20Q148 22 148 78T92 136Q56 136 42 106", 3)],
  ],
  oreille: [
    ["#d9a07e", "Pavillon", trait("M36 30Q6 40 12 82T40 124Q48 100 34 92", 9)],
    ["#8d6e63", "Conduit auditif", trait("M38 82h42", 12)],
    ["#e9c46a", "Tympan", trait("M84 68l-6 28", 5)],
    ["#e76f51", "Osselets", trait("M86 80l8-14 10 8 8 6", 6)],
    ["#8e44ad", "Cochlée", trait("M128 94a22 22 0 1 1 22-22a15 15 0 1 1-28 2a9 9 0 1 1 15 6", 5)],
    ["#2a9d8f", "Canaux semi-circulaires", trait("M112 66q-8-34 14-34t6 30M126 44q30-14 24 12", 4)],
    ["#f4b400", "Nerf auditif", trait("M146 92q10 16 18 40", 7)],
  ],
  // Coupe de face, sans échelle.
  feminin: [
    ["#e76f51", "Ovaires", `<ellipse cx="22" cy="72" rx="13" ry="9" fill="currentColor"/><ellipse cx="148" cy="72" rx="13" ry="9" fill="currentColor"/>`],
    ["#f4a261", "Trompes", trait("M62 46Q30 24 22 56M108 46q32-22 40 10M22 56l-6 8M22 56l6 8M148 56l-6 8M148 56l6 8", 5)],
    ["#c0392b", "Utérus (muscle)", trait("M60 46q25-18 50 0q-4 36-17 50H77Q64 82 60 46z", 8)],
    ["#f28cb1", "Endomètre", plein("M72 52q13-8 26 0q-4 24-11 36h-4q-7-12-11-36z")],
    ["#8e44ad", "Col de l'utérus", trait("M78 98v12M92 98v12", 7)],
    ["#2a9d8f", "Vagin", trait("M74 112v36M96 112v36", 6)],
  ],
  thyroide: [
    ["#b0bec5", "Larynx et trachée", trait("M70 12h34v30H70zM76 50h22M76 64h22M76 78h22M76 122h22M76 136h22M76 50v96M98 50v96", 3)],
    ["#e76f51", "Thyroïde", plein("M38 50q26-6 34 36h30q8-42 34-36q14 36-12 62q-14 10-26-12q-11-6-22 0q-12 22-26 12q-26-26-12-62z")],
    ["#f4b400", "Parathyroïdes (arrière)", `<g fill="none" stroke="currentColor" stroke-width="4" stroke-dasharray="3 2"><circle cx="54" cy="68" r="6"/><circle cx="56" cy="98" r="6"/><circle cx="120" cy="68" r="6"/><circle cx="118" cy="98" r="6"/></g>`],
  ],
  lymphe: [
    ["#2a9d8f", "Vaisseaux lymphatiques", trait("M60 150V92L84 72V40M108 150V100L84 72M28 60l26 8 30 4M140 60l-26 6-30 6", 4)],
    ["#e9c46a", "Nœuds lymphatiques", [[76, 30], [94, 30], [42, 64], [126, 63], [62, 120], [106, 122]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="8" ry="6" fill="currentColor"/>`).join("")],
    ["#8e44ad", "Chylifères (intestin)", trait("M20 140v-22M30 140v-26M40 140v-22M20 140h40", 4)],
  ],
  peau: [
    ["#d9a07e", "Épiderme", plein("M10 34q20-12 40 0t40 0 40 0 30 0v20q-20 10-40 0t-40 0-40 0-30 0z")],
    ["#e76f51", "Derme", `<rect x="10" y="56" width="150" height="52" fill="currentColor"/>`],
    ["#f4d35e", "Hypoderme", [30, 62, 94, 126].map((x) => `<circle cx="${x}" cy="128" r="17" fill="currentColor"/>`).join("")],
    ["#5d4037", "Poil et follicule", trait("M46 12l18 82", 4) + `<circle cx="65" cy="96" r="6" fill="currentColor"/>`],
    ["#4cc9f0", "Glande sudorale", trait("M112 40v48q-10 6 0 10t-8 4q-6-10 8-8", 3)],
  ],
};

const dessin = (vue: Partie[], actif: number): string =>
  vue.map(([couleur, , forme], i) => `<g color="${couleur}" opacity="${i === actif ? 1 : 0.35}">${forme}</g>`).join("") +
  vue
    .map(([couleur, nom], i) => {
      const y = 16 + i * 18;
      return `<circle cx="174" cy="${y - 3}" r="4" fill="${couleur}"/><text x="182" y="${y}" class="an-legende an-petit" opacity="${i === actif ? 1 : 0.6}" ${i === actif ? 'text-decoration="underline"' : ""}>${nom}</text>`;
    })
    .join("");

export const DETAILS: Record<string, string> = Object.fromEntries(Object.entries(VUES).flatMap(([cle, vue]) => vue.map((_, i) => [`${cle}-${i}`, dessin(vue, i)])));
