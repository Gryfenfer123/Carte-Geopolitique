// Affichage de PLUSIEURS pays à la fois (zones économiques exclusives, subdivisions) : logique pure, sans écran.
// - libellé du bouton unique de masquage (un seul pays → son nom ; plusieurs → intitulé global) ;
// - qui « possède » chaque tracé : un tracé commun à deux pays (zone revendiquée par deux États) n'est dessiné qu'une fois
//   et ne disparaît que lorsque plus aucun des pays qui le montrent n'est affiché.

/** Texte du bouton de masquage ; `null` quand rien n'est affiché (le bouton n'existe pas). */
export function libelleMasquage(pays: string[], singulier: string, global: string): string | null {
  const uniques = [...new Set(pays)];
  if (uniques.length === 0) return null;
  return `${uniques.length === 1 ? `${singulier} · ${uniques[0]}` : global} ×`;
}

export class Proprietaires {
  private parCle = new Map<string, Set<string>>();

  /** Vrai si le tracé n'existait pas encore (il faut le dessiner) ; faux s'il est déjà à l'écran (on note seulement ce pays). */
  ajouter(cle: string, proprietaire: string): boolean {
    let s = this.parCle.get(cle);
    const neuf = !s;
    if (!s) this.parCle.set(cle, (s = new Set()));
    s.add(proprietaire);
    return neuf;
  }

  /** Retire un pays ; rend les tracés devenus orphelins (à effacer de la carte). */
  retirer(proprietaire: string): string[] {
    const orphelins: string[] = [];
    for (const [cle, s] of this.parCle) {
      if (!s.delete(proprietaire)) continue;
      if (s.size === 0) {
        this.parCle.delete(cle);
        orphelins.push(cle);
      }
    }
    return orphelins;
  }

  /** Efface tout ; rend tous les tracés à retirer. */
  vider(): string[] {
    const toutes = [...this.parCle.keys()];
    this.parCle.clear();
    return toutes;
  }

  possede(cle: string): boolean {
    return this.parCle.has(cle);
  }
  get taille(): number {
    return this.parCle.size;
  }
}
