// Comparateur de parenté : lequel de deux groupes est le plus proche d'un troisième ?
import type { Fiche } from "../outilScientifique";
import { ancetreCommun, lignee, toutes } from "./arbreModel";

export function comparateurParente(fiches: Record<string, Fiche>): { element: HTMLElement; redessiner: () => void } {
  const element = document.createElement("section");
  element.className = "sci-comparateur";
  element.innerHTML = `<h2>Qui est le plus proche de qui ?</h2>`;
  const nom = (c: string): string => fiches[c]?.titre ?? c;
  const choix = (
    [["Ce groupe", "champignons"], ["est-il plus proche de", "animaux"], ["ou de", "plantes-terrestres"]] as const
  ).map(([libelle, depart]) => {
    const l = document.createElement("label");
    l.textContent = libelle;
    const s = document.createElement("select");
    for (const c of toutes().slice(1)) s.add(new Option(nom(c), c));
    s.value = depart;
    s.addEventListener("change", () => redessiner());
    l.append(s);
    element.append(l);
    return s;
  });
  const sortie = document.createElement("div");
  sortie.setAttribute("role", "status");
  element.append(sortie);
  function redessiner(): void {
    for (const s of choix) for (const o of s.options) o.text = nom(o.value);
    const [a, b, c] = choix.map((s) => s.value);
    const ab = ancetreCommun(a, b);
    const ac = ancetreCommun(a, c);
    // Deux ancêtres communs différents sont sur la lignée de A : le plus éloigné du tronc désigne le plus proche parent.
    const emboite = (x: string, y: string): boolean => lignee(x).includes(y) || lignee(y).includes(x);
    let phrase: string;
    if (a === b || a === c || b === c) phrase = "Choisissez trois groupes différents.";
    else if (emboite(a, b) || emboite(a, c) || emboite(b, c)) phrase = "L'un de ces groupes en contient un autre : choisissez trois groupes séparés.";
    else if (ab.cle === ac.cle) phrase = `Ni l'un ni l'autre : « ${nom(a)} » est aussi proche des deux.`;
    else phrase = `« ${nom(a)} » : parenté plus proche avec « ${nom(ab.profondeur > ac.profondeur ? b : c)} ».`;
    const details = [
      [b, ab.cle],
      [c, ac.cle],
    ].map(([autre, commun]) => `Plus petit ensemble commun avec « ${nom(autre)} » : ${nom(commun)}.`);
    sortie.replaceChildren(
      ...[phrase, ...details].map((t, i) => {
        const p = document.createElement("p");
        p.className = i ? "" : "sci-resultat";
        p.textContent = t;
        return p;
      }),
    );
  }
  redessiner();
  return { element, redessiner };
}
