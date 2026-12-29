// Formulaire d'hémicycle dans le dossier d'une organisation internationale :
// même éditeur que pour les pays, avec un vocabulaire qui ne suppose pas des
// partis nationaux (délégations d'États, groupes régionaux…).
const $ = (id: string) => document.getElementById(id)!;
const champ = (id: string) => $(id) as HTMLInputElement;

export function adapterFormulaireHemicycle(organisation: boolean): void {
  champ("dossier-hemicycle-title").placeholder = organisation
    ? "Nom de l’assemblée ou de l’instance (ex. Parlement européen)"
    : "Titre (ex. Assemblée nationale — composition 2024)";
  $("dossier-hemicycle-add-party").textContent = organisation ? "+ Groupe ou délégation" : "+ Parti";
  champ("dossier-hemicycle-source").placeholder = organisation ? "Source (où vérifier la composition)" : "Source / date (optionnel)";
  champ("dossier-hemicycle-date").hidden = !organisation;
  const aide = $("dossier-hemicycle-form").querySelector(".hemicycle-order-hint")!;
  aide.textContent =
    (organisation ? "Une ligne par groupe, délégation ou État membre. " : "") +
    `L’ordre des ${organisation ? "lignes" : "partis"} ci-dessous correspond à leur position de gauche à droite dans l’hémicycle ` +
    "(le premier de la liste = le plus à gauche). Utilisez les flèches ◀ ▶ pour les réordonner.";
}
