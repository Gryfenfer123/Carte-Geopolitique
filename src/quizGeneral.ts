// Quiz général (demande de Martin, 2027-01-02) : réglages, questions une à une avec drapeau, silhouette
// ou photo, correction expliquée, bilan. Rien n'est enregistré ni modifié. Comme partout hors de la page
// « Sources », aucune référence n'est affichée ici. Habillage : design/quiz.css.

import { geoAzimuthalEqualArea, geoCentroid, geoPath } from "d3";
import { flagSvgSpan } from "./countryNames";
import type { Difficulte } from "./quizModel";
import { construireQuizGeneral, THEMES, type ChoixG, type QuestionG, type ThemeId } from "./quizGeneralModel";
import { chargerDonneesQuiz, type DepsQuizGeneral, type DonneesQuiz } from "./quizGeneralDonnees";

type Reponse = { question: QuestionG; choisie: number };

const NOMBRES = [10, 20, 30];
const NIVEAUX: [Difficulte, string, string][] = [
  ["facile", "Facile", "3 réponses au choix, les pays les plus connus, des dates bien distinctes."],
  ["moyen", "Moyen", "4 réponses au choix, tous les pays."],
  ["difficile", "Difficile", "4 réponses au choix, des pays moins connus et des réponses proches."],
];
// Gardés d'un quiz à l'autre, le temps de la visite.
const reglages = { nombre: 10, difficulte: "moyen" as Difficulte, tout: true, themes: new Set<ThemeId>() };

let donnees: Promise<DonneesQuiz> | null = null;
let fermerOuvert: (() => void) | null = null;

function el<K extends keyof HTMLElementTagNameMap>(tag: K, classe = "", texte = ""): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  if (classe) e.className = classe;
  if (texte) e.textContent = texte;
  return e;
}
function bouton(texte: string, classe: string, action: () => void): HTMLButtonElement {
  const b = el("button", "quiz-btn " + classe, texte);
  b.type = "button";
  b.addEventListener("click", action);
  return b;
}
const pluriel = (n: number, mot: string, motPluriel = mot + "s") => `${n} ${n > 1 ? motPluriel : mot}`;

function option(type: "radio" | "checkbox", nom: string, texte: string, coche: boolean, action: (coche: boolean) => void): HTMLLabelElement {
  const l = el("label", "quiz-option");
  const i = el("input");
  i.type = type;
  i.name = nom;
  i.checked = coche;
  i.addEventListener("change", () => action(i.checked));
  l.append(i, el("span", "", texte));
  return l;
}

function drapeau(d: DonneesQuiz, iso: string): HTMLElement {
  const c = d.cartes.get(iso);
  return (c && flagSvgSpan(c.slug, c.iso2)) || el("span", "", "Drapeau indisponible");
}

function forme(d: DonneesQuiz, iso: string): SVGSVGElement {
  const geo = d.formes.get(iso)!;
  const [lon, lat] = geoCentroid(geo);
  const projection = geoAzimuthalEqualArea().rotate([-lon, -lat]).fitExtent([[4, 4], [316, 236]], geo);
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", "0 0 320 240");
  svg.setAttribute("role", "img");
  svg.setAttribute("aria-label", "Silhouette d'un pays");
  const trace = document.createElementNS("http://www.w3.org/2000/svg", "path");
  trace.setAttribute("d", geoPath(projection)(geo) ?? "");
  svg.append(trace);
  return svg;
}

function visuel(d: DonneesQuiz, q: QuestionG): HTMLElement | null {
  const v = q.visuel;
  if (!v) return null;
  const boite = el("div", "quiz-visuel quiz-visuel-" + v.type);
  if (v.type !== "photo") boite.append(v.type === "forme" ? forme(d, v.iso) : drapeau(d, v.iso));
  else {
    const img = el("img");
    img.src = v.url;
    img.alt = "Photo du site";
    img.addEventListener("error", () => boite.replaceChildren(el("p", "quiz-aide", "La photo n'a pas pu être chargée.")));
    boite.append(img);
  }
  return boite;
}

// Le texte d'un choix dans le bilan (un drapeau seul est redessiné, avec le nom du pays).
function rappel(d: DonneesQuiz, classe: string, titre: string, c: ChoixG): HTMLElement {
  const p = el("p", "quiz-verdict " + classe, `${titre} : `);
  if (c.drapeauSeul) p.append(drapeau(d, c.iso!), " ");
  p.append(c.texte);
  return p;
}

export function fermerQuizGeneral(): void {
  fermerOuvert?.();
}

export function ouvrirQuizGeneral(deps: DepsQuizGeneral): void {
  fermerQuizGeneral();
  const avant = document.activeElement as HTMLElement | null;

  const racine = el("div", "quiz");
  racine.id = "quiz-general";
  racine.setAttribute("role", "dialog");
  racine.setAttribute("aria-modal", "true");
  racine.setAttribute("aria-label", "Quiz");
  const fermer = el("button", "close-x", "×");
  fermer.type = "button";
  fermer.title = "Fermer le quiz";
  fermer.setAttribute("aria-label", "Fermer le quiz");
  const tete = el("div", "quiz-tete");
  tete.append(el("h2", "quiz-titre", "Quiz"), fermer);
  const corps = el("div", "quiz-corps");
  const page = el("div", "quiz-page");
  corps.append(page);
  racine.append(tete, corps);
  document.body.append(racine);

  let tour = 0; // une préparation abandonnée (fermeture) ne doit plus rien afficher
  let clavier: (e: KeyboardEvent) => void = () => {};
  const surTouche = (e: KeyboardEvent) => {
    if (e.key === "Escape") {
      e.stopPropagation();
      quitter();
    } else clavier(e);
  };
  const quitter = () => {
    tour++;
    racine.remove();
    document.removeEventListener("keydown", surTouche, true);
    fermerOuvert = null;
    avant?.focus();
  };
  fermerOuvert = quitter;
  fermer.addEventListener("click", quitter);
  document.addEventListener("keydown", surTouche, true);
  fermer.focus();

  function afficher(...enfants: Node[]): void {
    clavier = () => {};
    page.replaceChildren(...enfants);
    corps.scrollTop = 0;
  }

  function ecranReglages(message = ""): void {
    tour++;
    const commencer = bouton("Commencer le quiz", "quiz-plein", () => void preparer());
    const liste = el("div", "quiz-themes");
    const maj = () => {
      liste.hidden = reglages.tout;
      commencer.disabled = !reglages.tout && !reglages.themes.size;
    };
    liste.append(...THEMES.map((t) => option("checkbox", "quiz-theme", t.nom, reglages.themes.has(t.id), (coche) => {
      if (coche) reglages.themes.add(t.id);
      else reglages.themes.delete(t.id);
      maj();
    })));

    const quoi = el("fieldset", "quiz-bloc");
    quoi.append(
      el("legend", "", "Thèmes"),
      option("radio", "quiz-quoi", "Un mélange de tout", reglages.tout, () => { reglages.tout = true; maj(); }),
      option("radio", "quiz-quoi", "Choisir mes thèmes", !reglages.tout, () => { reglages.tout = false; maj(); }),
      liste,
    );

    const nombre = el("fieldset", "quiz-bloc");
    const rangNombre = el("div", "quiz-rang");
    rangNombre.append(...NOMBRES.map((n) => option("radio", "quiz-nombre", String(n), reglages.nombre === n, () => (reglages.nombre = n))));
    nombre.append(el("legend", "", "Nombre de questions"), rangNombre);

    const niveau = el("fieldset", "quiz-bloc");
    const rangNiveau = el("div", "quiz-rang");
    const aide = el("p", "quiz-aide");
    const majAide = () => (aide.textContent = NIVEAUX.find((n) => n[0] === reglages.difficulte)![2]);
    rangNiveau.append(...NIVEAUX.map(([cle, nom]) => option("radio", "quiz-niveau", nom, reglages.difficulte === cle, () => { reglages.difficulte = cle; majAide(); })));
    majAide();
    niveau.append(el("legend", "", "Difficulté"), rangNiveau, aide);

    const actions = el("div", "quiz-actions");
    actions.append(commencer);
    const alerte = el("p", "quiz-alerte", message);
    alerte.setAttribute("role", "alert");
    alerte.hidden = !message;
    maj();
    afficher(alerte, quoi, nombre, niveau, actions);
  }

  async function preparer(): Promise<void> {
    const moi = ++tour;
    const attente = el("p", "quiz-aide", "Préparation des questions…");
    attente.setAttribute("role", "status");
    afficher(attente);
    let d: DonneesQuiz;
    try {
      donnees ??= chargerDonneesQuiz(deps);
      d = await donnees;
    } catch (erreur) {
      donnees = null;
      console.error(erreur);
      if (moi === tour) ecranReglages("Impossible de lire les données du site pour le moment. Réessayez dans un instant.");
      return;
    }
    if (moi === tour) lancer(d);
  }

  function lancer(d: DonneesQuiz): void {
    const themes = reglages.tout ? [] : [...reglages.themes];
    const questions = construireQuizGeneral(d, { nombre: reglages.nombre, difficulte: reglages.difficulte, themes });
    if (!questions.length) {
      ecranReglages("Aucune question ne peut être tirée de ce choix. Essayez un autre thème ou un autre niveau.");
      return;
    }
    ecranQuestion(d, questions, 0, []);
  }

  function ecranQuestion(d: DonneesQuiz, questions: QuestionG[], n: number, reponses: Reponse[]): void {
    const q = questions[n];
    const drapeaux = q.choix.some((c) => c.drapeauSeul);
    const avancement = el("p", "quiz-avancement", `Question ${n + 1} sur ${questions.length}`);
    if (n === 0 && questions.length < reglages.nombre) avancement.textContent += ` (${pluriel(questions.length, "question possible", "questions possibles")} avec ce choix)`;
    const barre = el("progress", "quiz-barre");
    barre.max = questions.length;
    barre.value = n;
    let choisie = -1;
    let corrigee = false;

    const liste = el("div", "quiz-choix" + (drapeaux ? " quiz-drapeaux" : ""));
    liste.setAttribute("role", "radiogroup");
    const suite = el("div", "quiz-retour");
    suite.setAttribute("aria-live", "polite");
    const boutons = q.choix.map((c, i) => {
      const b = bouton("", "quiz-reponse", () => choisir(i));
      b.setAttribute("role", "radio");
      b.setAttribute("aria-checked", "false");
      if (c.drapeauSeul) b.setAttribute("aria-label", `Drapeau ${"ABCD"[i]}`);
      b.append(el("span", "quiz-lettre", "ABCD"[i]), c.drapeauSeul ? drapeau(d, c.iso!) : el("span", "", c.texte));
      return b;
    });
    liste.append(...boutons);

    const principal = bouton("Valider", "quiz-plein", () => (corrigee ? continuer() : corriger()));
    principal.disabled = true;
    const actions = el("div", "quiz-actions");
    actions.append(principal);

    function choisir(i: number): void {
      if (corrigee || i < 0 || i >= boutons.length) return;
      choisie = i;
      boutons.forEach((b, j) => b.setAttribute("aria-checked", String(i === j)));
      principal.disabled = false;
    }
    function corriger(): void {
      if (choisie < 0) return;
      corrigee = true;
      const juste = choisie === q.bonne;
      reponses.push({ question: q, choisie });
      boutons.forEach((b, j) => {
        b.disabled = true;
        if (drapeaux) {
          b.removeAttribute("aria-label");
          b.append(el("span", "quiz-nom", q.choix[j].texte));
        }
        if (j === q.bonne) b.classList.add("juste");
        else if (j === choisie) b.classList.add("faux");
        if (j === q.bonne || j === choisie) b.append(el("span", "quiz-marque", j === q.bonne ? "✓" : "✗"));
      });
      barre.value = n + 1;
      suite.append(
        el("p", "quiz-verdict " + (juste ? "juste" : "faux"), juste ? "Bonne réponse." : `Mauvaise réponse. La bonne réponse est ${"ABCD"[q.bonne]}.`),
        el("p", "quiz-explication", q.explication),
      );
      principal.textContent = n + 1 < questions.length ? "Question suivante" : "Voir le bilan";
      principal.focus({ preventScroll: true });
      actions.scrollIntoView({ block: "nearest" });
    }
    function continuer(): void {
      if (n + 1 < questions.length) ecranQuestion(d, questions, n + 1, reponses);
      else ecranBilan(d, reponses);
    }

    const theme = el("p", "quiz-ou", THEMES.find((t) => t.id === q.theme)!.nom);
    const image = visuel(d, q);
    afficher(avancement, barre, theme, el("h3", "quiz-question", q.question), ...(image ? [image] : []), liste, suite, actions);
    clavier = (e) => {
      const i = ["1", "2", "3", "4"].indexOf(e.key);
      if (i >= 0) choisir(i);
      else if (e.key === "Enter" && !(e.target instanceof HTMLButtonElement)) corrigee ? continuer() : corriger();
    };
    boutons[0].focus({ preventScroll: true });
  }

  function ecranBilan(d: DonneesQuiz, reponses: Reponse[]): void {
    const ratees = reponses.filter((r) => r.choisie !== r.question.bonne);
    const bonnes = reponses.length - ratees.length;
    const score = el("div", "quiz-score");
    score.append(
      el("strong", "", `${bonnes} / ${reponses.length}`),
      el("span", "", `Score final : ${Math.round((100 * bonnes) / reponses.length)} %`),
      el("p", "", `${pluriel(bonnes, "bonne réponse", "bonnes réponses")} · ${pluriel(ratees.length, "mauvaise réponse", "mauvaises réponses")}`),
    );
    const actions = el("div", "quiz-actions");
    actions.append(bouton("Rejouer", "quiz-plein", () => lancer(d)), bouton("Changer les réglages", "", () => ecranReglages()), bouton("Fermer", "", quitter));
    const blocs: Node[] = [el("h3", "quiz-question", "Bilan"), score, actions];
    if (ratees.length) {
      blocs.push(el("h4", "", "À revoir"));
      for (const { question, choisie } of ratees) {
        const a = el("article", "quiz-revoir");
        const image = visuel(d, question);
        a.append(
          el("h3", "quiz-question", question.question),
          ...(image ? [image] : []),
          rappel(d, "faux", "Votre réponse", question.choix[choisie]),
          rappel(d, "juste", "Bonne réponse", question.choix[question.bonne]),
        );
        if (!question.choix[0].drapeauSeul) a.append(el("p", "quiz-explication", question.explication));
        blocs.push(a);
      }
    }
    afficher(...blocs);
  }

  ecranReglages();
}
