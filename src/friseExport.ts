// Fenêtre « Exporter en PDF » des frises : choix du format, chargement de la police et des photos,
// téléchargement. La frise affichée et ses données ne sont jamais modifiées.
import { PdfVectoriel, lirePolice, type ImagePdf, type Police } from "./pdfVectoriel";
import { composerFrise, type FriseAExporter, type ModeExport } from "./friseExportModel";
import "./friseExport.css";
import { exportPdfAutorise, REFUS_EXPORT_PDF } from "./droitExport";

export type DonneesExport = Omit<FriseAExporter, "evenements"> & {
  evenements: (Omit<FriseAExporter["evenements"][number], "image"> & { photo: string | null })[];
};

let polices: [Police, Police] | null = null;

async function chargerPolices(): Promise<[Police, Police]> {
  if (polices) return polices;
  const lire = async (nom: string) => {
    const r = await fetch(`${import.meta.env.BASE_URL}fonts/${nom}.ttf`);
    if (!r.ok) throw new Error("police introuvable");
    return lirePolice(new Uint8Array(await r.arrayBuffer()));
  };
  polices = [await lire("BricolageGrotesque-Regular"), await lire("BricolageGrotesque-Bold")];
  return polices;
}

/** Photo convertie en JPEG (900 px au plus), pour rester nette sans alourdir le fichier. */
async function chargerImage(url: string): Promise<ImagePdf> {
  const r = await fetch(url, { signal: AbortSignal.timeout(20000) });
  if (!r.ok) throw new Error("image introuvable");
  const source = URL.createObjectURL(await r.blob());
  try {
    const img = new Image();
    img.src = source;
    await img.decode();
    const W = img.naturalWidth || 600, H = img.naturalHeight || 400;
    const k = Math.min(1, 900 / Math.max(W, H));
    const c = document.createElement("canvas");
    c.width = Math.max(1, Math.round(W * k));
    c.height = Math.max(1, Math.round(H * k));
    const ctx = c.getContext("2d")!;
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.drawImage(img, 0, 0, c.width, c.height);
    const blob = await new Promise<Blob | null>((ok) => c.toBlob(ok, "image/jpeg", 0.92));
    if (!blob) throw new Error("image illisible");
    return { jpeg: new Uint8Array(await blob.arrayBuffer()), largeur: c.width, hauteur: c.height };
  } finally {
    URL.revokeObjectURL(source);
  }
}

export async function genererPdf(d: DonneesExport, mode: ModeExport): Promise<{ pdf: Uint8Array; pages: number; manquantes: number }> {
  const images: ImagePdf[] = [];
  let manquantes = 0;
  const parUrl = new Map<string, number | null>();
  for (const url of new Set(d.evenements.map((e) => e.photo).filter((u): u is string => !!u))) {
    try {
      parUrl.set(url, images.push(await chargerImage(url)) - 1);
    } catch {
      parUrl.set(url, null);
      manquantes++;
    }
  }
  const doc = new PdfVectoriel(await chargerPolices(), images);
  const evenements = d.evenements.map(({ photo, ...e }) => {
    const i = photo ? parUrl.get(photo) : null;
    return { ...e, image: i == null ? null : { i, largeur: images[i].largeur, hauteur: images[i].hauteur } };
  });
  composerFrise(doc, { ...d, evenements }, mode);
  return { pdf: doc.sortie(), pages: doc.nombreDePages, manquantes };
}

function telecharger(octets: Uint8Array, titre: string) {
  if (!exportPdfAutorise()) throw new Error(REFUS_EXPORT_PDF); // le mode ou le compte a pu changer fenêtre ouverte
  const nom = titre.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-zA-Z0-9]+/g, "-").replace(/^-|-$/g, "").toLowerCase() || "frise";
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([octets as BlobPart], { type: "application/pdf" }));
  a.download = `frise-${nom}.pdf`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 60000);
}

export function ouvrirExportPdf(donnees: DonneesExport, filtre: boolean) {
  document.getElementById("frise-export-voile")?.remove();
  const voile = document.createElement("div");
  voile.id = "frise-export-voile";
  voile.innerHTML = `
    <div class="frise-export" role="dialog" aria-modal="true" aria-label="Exporter en PDF">
      <h3>Exporter en PDF</h3>
      <button type="button" data-mode="une"><strong>Une seule grande page</strong><span>Toute la frise d'un coup, à consulter et agrandir à l'écran.</span></button>
      <button type="button" data-mode="pages"><strong>Plusieurs pages à imprimer</strong><span>Pages A4 en paysage, avec des repères d'une page à l'autre.</span></button>
      <p class="frise-export-note"></p>
      <button type="button" class="frise-export-fermer">Fermer</button>
    </div>`;
  const note = voile.querySelector<HTMLElement>(".frise-export-note")!;
  if (filtre) note.textContent = "Les catégories masquées dans la légende ne seront pas exportées.";
  const fermer = () => {
    voile.remove();
    window.removeEventListener("keydown", touche, true);
  };
  const touche = (e: KeyboardEvent) => {
    e.stopPropagation(); // les raccourcis de la frise restent inactifs tant que la fenêtre est ouverte
    if (e.key === "Escape") fermer();
  };
  window.addEventListener("keydown", touche, true);
  voile.addEventListener("click", (e) => {
    if (e.target === voile) fermer();
  });
  voile.querySelector(".frise-export-fermer")!.addEventListener("click", fermer);
  const boutons = [...voile.querySelectorAll<HTMLButtonElement>("[data-mode]")];
  for (const b of boutons) {
    b.addEventListener("click", async () => {
      boutons.forEach((x) => (x.disabled = true));
      note.textContent = "Préparation du PDF…";
      try {
        const r = await genererPdf(donnees, b.dataset.mode as ModeExport);
        telecharger(r.pdf, donnees.titre);
        note.textContent = `PDF téléchargé (${r.pages} page${r.pages > 1 ? "s" : ""}).` + (r.manquantes ? ` ${r.manquantes} photo(s) n'ont pas pu être récupérées.` : "");
      } catch (e) {
        note.textContent = "Échec de l'export : " + (e instanceof Error ? e.message : "erreur inconnue.");
      }
      boutons.forEach((x) => (x.disabled = false));
    });
  }
  document.body.appendChild(voile);
  boutons[0].focus();
}
