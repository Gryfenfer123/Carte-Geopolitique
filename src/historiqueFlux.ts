// Suivre un curseur qu'on fait glisser sans attendre qu'il s'arrête : un seul dessin à la fois, et quand il est fini on passe
// directement à la dernière année demandée (les années intermédiaires sont sautées). Sans DOM.

const prochaineImage = () => new Promise<void>((r) => requestAnimationFrame(() => r()));

/** `respirer` laisse l'écran afficher l'image avant de commencer la suivante. */
export function unALaFois<T>(executer: (valeur: T) => Promise<void>, respirer: () => Promise<void> = prochaineImage): (valeur: T) => void {
  let occupe = false;
  let attente: { valeur: T } | null = null;
  return function demander(valeur: T): void {
    if (occupe) {
      attente = { valeur };
      return;
    }
    occupe = true;
    void executer(valeur)
      .catch((e) => console.error(e))
      .then(respirer)
      .then(() => {
        occupe = false;
        const suite = attente;
        attente = null;
        if (suite) demander(suite.valeur);
      });
  };
}
