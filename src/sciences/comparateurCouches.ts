// Comparateur de deux couches de l'atmosphère : valeurs approximatives (mêmes sources que les fiches).
type Couche = { nom: string; altitude: string; temperature: string; phenomenes: string };
const COUCHES: Record<string, Couche> = {
  troposphere: { nom: "Troposphère", altitude: "0 à environ 12 km (6 à 20 km selon la latitude)", temperature: "Baisse en montant (moyenne : 17 °C au sol, -51 °C en haut)", phenomenes: "Météo, nuages, pluie, orages" },
  stratosphere: { nom: "Stratosphère", altitude: "Environ 12 à 50 km", temperature: "Monte avec l'altitude (environ -51 à -15 °C)", phenomenes: "Couche d'ozone, très peu de nuages" },
  mesosphere: { nom: "Mésosphère", altitude: "Environ 50 à 80-85 km", temperature: "Baisse en montant (jusqu'à -85 à -90 °C)", phenomenes: "Météores, nuages noctulescents" },
  thermosphere: { nom: "Thermosphère", altitude: "Environ 80-85 à 600-700 km", temperature: "Monte en altitude (jusqu'à environ 2 000 °C, air très rare)", phenomenes: "Aurores, ionosphère, Station spatiale internationale" },
  exosphere: { nom: "Exosphère", altitude: "Environ 600-700 à 10 000 km", temperature: "Non comparable : les particules sont trop rares", phenomenes: "Satellites, gaz qui s'échappent vers l'espace" },
};

export function comparateurCouches(): HTMLElement {
  const bloc = document.createElement("section");
  bloc.className = "sci-comparateur";
  bloc.innerHTML = `<h2>Comparer deux couches</h2>`;
  const choix = ["Première couche", "Seconde couche"].map((libelle, i) => {
    const l = document.createElement("label");
    l.textContent = libelle;
    const s = document.createElement("select");
    for (const [cle, c] of Object.entries(COUCHES)) s.add(new Option(c.nom, cle));
    s.value = i ? "stratosphere" : "troposphere";
    s.addEventListener("change", () => dessiner());
    l.append(s);
    bloc.append(l);
    return s;
  });
  const sortie = document.createElement("div");
  sortie.className = "sci-table";
  bloc.append(sortie);
  const dessiner = (): void => {
    const [a, b] = choix.map((s) => COUCHES[s.value]);
    // Toutes les cellules sont des constantes de ce fichier.
    const ligne = (nom: string, k: keyof Couche): string => `<tr><th scope="row">${nom}</th><td>${a[k]}</td><td>${b[k]}</td></tr>`;
    sortie.innerHTML = `<table><thead><tr><td></td><th scope="col">${a.nom}</th><th scope="col">${b.nom}</th></tr></thead><tbody>${ligne("Altitude", "altitude")}${ligne("Température", "temperature")}${ligne("Ce qu'on y trouve", "phenomenes")}</tbody></table>`;
  };
  dessiner();
  return bloc;
}
