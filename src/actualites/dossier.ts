// Encyclopédie › Relations internationales › Actualités : coller le lien d'un article ou d'un post, choisir les pays.
import "./actualites.css";
import { confirmerSuppression } from "../confirmerSuppression";
import { frenchCountryName } from "../countryNames";
import { refus, sourceDepuis, type Actu, type Saisie } from "./modele";
import { enregistrer, lire, peutModifier, supprimer } from "./stockage";
import { el, ligne } from "./vue";

export type Pays = { iso: string; nom: string };

function champ(libelle: string, controle: HTMLElement): HTMLLabelElement {
  const l = el("label", "actu-champ");
  l.append(el("span", "", libelle), controle);
  return l;
}
function saisie(type: string, exemple = ""): HTMLInputElement {
  const i = el("input");
  i.type = type;
  i.placeholder = exemple;
  return i;
}
function bouton(texte: string, classe: string, agir: () => void): HTMLButtonElement {
  const b = el("button", classe, texte);
  b.type = "button";
  b.addEventListener("click", agir);
  return b;
}

export async function monterActualites(hote: HTMLElement, liste: { isoA3: string; name: string }[]): Promise<void> {
  const pays: Pays[] = liste.map((c) => ({ iso: c.isoA3, nom: frenchCountryName(c.name) })).sort((a, b) => a.nom.localeCompare(b.nom, "fr"));
  const nomDe = (iso: string) => pays.find((p) => p.iso === iso)?.nom ?? iso;
  const [lues, editable] = await Promise.all([lire(), peutModifier().catch(() => false)]);
  if (!lues) {
    hote.replaceChildren(el("p", "actu-vide", "Les actualités n'ont pas pu être chargées. Vérifiez la connexion."));
    return;
  }
  let actus = lues;

  // --- Formulaire (mode édition seulement) ---------------------------------
  let enCours: string | undefined; // actualité en cours de modification
  let choisis: string[] = [];
  const adresse = saisie("url", "https://…");
  const titre = saisie("text");
  const media = saisie("text", "RFI, France 24, Demos…");
  const date = saisie("date");
  const choixPays = saisie("text", "Tapez un pays puis Entrée");
  const propositions = el("datalist");
  propositions.id = "actu-pays";
  propositions.append(...pays.map((p) => new Option(p.nom)));
  choixPays.setAttribute("list", propositions.id);
  const pastilles = el("div", "actu-pastilles");
  const message = el("p", "actu-message");
  message.setAttribute("role", "status");
  const dessinerPastilles = () =>
    pastilles.replaceChildren(
      ...choisis.map((iso) => {
        const b = bouton(`${nomDe(iso)} ✕`, "actu-pastille", () => {
          choisis = choisis.filter((i) => i !== iso);
          dessinerPastilles();
        });
        b.setAttribute("aria-label", `Retirer ${nomDe(iso)}`);
        return b;
      }),
    );
  const sansAccent = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().trim();
  const ajouterPays = () => {
    const p = pays.find((x) => sansAccent(x.nom) === sansAccent(choixPays.value));
    if (!p) return;
    if (!choisis.includes(p.iso)) choisis.push(p.iso);
    choixPays.value = "";
    message.textContent = "";
    dessinerPastilles();
  };
  choixPays.addEventListener("change", ajouterPays);
  choixPays.addEventListener("keydown", (e) => {
    if (e.key !== "Enter") return;
    e.preventDefault();
    ajouterPays();
  });
  let mediaPropose = "";
  adresse.addEventListener("input", () => {
    if (media.value && media.value !== mediaPropose) return;
    mediaPropose = media.value = sourceDepuis(adresse.value);
  });

  const formulaire = el("form", "actu-formulaire edit-control");
  formulaire.noValidate = true;
  const envoyer = el("button", "btn-primary", "Ajouter");
  envoyer.type = "submit";
  const vider = () => {
    formulaire.reset();
    enCours = undefined;
    choisis = [];
    mediaPropose = "";
    envoyer.textContent = "Ajouter";
    annuler.hidden = true;
    message.textContent = "";
    dessinerPastilles();
  };
  const annuler = bouton("Annuler", "btn-small", vider);
  annuler.hidden = true;
  const actions = el("div", "actu-actions");
  actions.append(envoyer, annuler);
  formulaire.append(
    champ("Adresse de l'article ou du post", adresse), champ("Titre", titre), champ("Média", media),
    champ("Date de publication (facultative)", date), champ("Pays concernés", choixPays), propositions, pastilles, message, actions,
  );
  formulaire.addEventListener("submit", (e) => {
    e.preventDefault();
    ajouterPays();
    const s: Saisie = { url: adresse.value.trim(), titre: titre.value.trim(), source: media.value.trim(), publie_le: date.value || null, pays: choisis };
    message.textContent = refus(s);
    if (message.textContent) return;
    envoyer.disabled = true;
    void enregistrer(s, enCours).then(async (echec) => {
      envoyer.disabled = false;
      if (echec) return void (message.textContent = echec);
      actus = (await lire()) ?? actus;
      vider();
      dessiner();
    });
  });

  // --- Liste ----------------------------------------------------------------
  const filtre = el("select", "actu-filtre");
  filtre.setAttribute("aria-label", "Filtrer par pays");
  const ul = el("ul", "actu-liste");
  const vide = el("p", "actu-vide", "Aucun lien pour le moment.");

  const modifier = (a: Actu) => {
    vider();
    enCours = a.id;
    [adresse.value, titre.value, media.value, date.value] = [a.url, a.titre, a.source, a.publie_le ?? ""];
    choisis = [...a.pays];
    envoyer.textContent = "Enregistrer";
    annuler.hidden = false;
    dessinerPastilles();
    formulaire.scrollIntoView({ behavior: "smooth", block: "start" });
  };
  const retirer = async (a: Actu) => {
    if (!(await confirmerSuppression({ titre: `Supprimer le lien « ${a.titre} » ?`, details: "L'article reste en ligne chez son média." }))) return;
    if (!(await supprimer(a.id))) return void window.alert("La suppression n'a pas abouti.");
    actus = actus.filter((x) => x.id !== a.id);
    if (enCours === a.id) vider();
    dessiner();
  };

  function dessiner(): void {
    const presents = [...new Set(actus.flatMap((a) => a.pays))].sort((a, b) => nomDe(a).localeCompare(nomDe(b), "fr"));
    const garde = presents.includes(filtre.value) ? filtre.value : "";
    filtre.replaceChildren(new Option("Tous les pays", ""), ...presents.map((iso) => new Option(nomDe(iso), iso)));
    filtre.value = garde;
    filtre.hidden = presents.length < 2;
    const vues = garde ? actus.filter((a) => a.pays.includes(garde)) : actus;
    ul.replaceChildren(
      ...vues.map((a) => {
        const li = ligne(a);
        li.append(el("span", "actu-meta actu-pays", a.pays.map(nomDe).join(", ")));
        if (editable) {
          const outils = el("div", "actu-actions edit-control");
          outils.append(bouton("Modifier", "btn-small", () => modifier(a)), bouton("Supprimer", "btn-small", () => void retirer(a)));
          li.append(outils);
        }
        return li;
      }),
    );
    vide.hidden = vues.length > 0;
  }
  filtre.addEventListener("change", dessiner);
  hote.replaceChildren(...(editable ? [formulaire] : []), filtre, vide, ul);
  dessiner();
}
