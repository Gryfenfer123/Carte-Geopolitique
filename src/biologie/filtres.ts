// Cycle du carbone : isoler un réservoir, masquer des catégories d'échanges, afficher les valeurs.
export function brancherFiltres(scene: HTMLElement, categories: [string, string, string][], reservoirs: [string, string][]): HTMLElement {
  const barre = document.createElement("div");
  barre.className = "bio-filtres";
  const masquees = new Set<string>();

  const choix = document.createElement("select");
  choix.setAttribute("aria-label", "Mettre en évidence un réservoir");
  choix.add(new Option("Tout le cycle", ""));
  for (const [cle, nom] of reservoirs) choix.add(new Option(nom, cle));

  const appliquer = (): void => {
    const r = choix.value;
    const lies = new Set<string>([r]);
    for (const f of scene.querySelectorAll<SVGElement>(".bio-echange")) {
      const lie = !r || f.dataset.de === r || f.dataset.vers === r;
      f.style.display = lie && !masquees.has(f.dataset.cat!) ? "" : "none";
      if (lie && r) lies.add(f.dataset.de!).add(f.dataset.vers!);
    }
    for (const z of scene.querySelectorAll<SVGElement>(".bio-reservoir")) z.style.opacity = !r || lies.has(z.dataset.res!) ? "" : "0.2";
  };
  choix.addEventListener("change", appliquer);

  const coche = (nom: string, coche: boolean, change: (oui: boolean) => void, couleur?: string): HTMLLabelElement => {
    const l = document.createElement("label");
    const c = document.createElement("input");
    c.type = "checkbox";
    c.checked = coche;
    c.addEventListener("change", () => change(c.checked));
    l.append(c);
    if (couleur) {
      const puce = document.createElement("span");
      puce.className = "bio-puce";
      puce.style.background = couleur;
      l.append(puce);
    }
    l.append(nom);
    return l;
  };
  barre.append(choix);
  for (const [cle, nom, couleur] of categories)
    barre.append(coche(nom, true, (oui) => (oui ? masquees.delete(cle) : masquees.add(cle), appliquer()), couleur));
  scene.classList.add("bio-sans-valeurs");
  barre.append(coche("Valeurs", false, (oui) => scene.classList.toggle("bio-sans-valeurs", !oui)));
  const note = document.createElement("small");
  note.textContent =
    "Valeurs en milliards de tonnes de carbone (GtC) par an. 10,3 : année 2024 ; 1,4 : moyenne 2015-2024 (Global Carbon Budget 2025). ≈ : GIEC 2021, ordres de grandeur ; * respiration, vie des sols et feux réunis. L'épaisseur des flèches n'indique pas les quantités.";
  barre.append(note);
  return barre;
}
