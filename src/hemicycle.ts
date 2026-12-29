// Dessin de l'hémicycle et saisie des partis (chantier « hemicycles »).
import "./hemicycle.css";
import {
  composer,
  controlerSaisie,
  couleurClaire,
  couleurSombre,
  defaultHemicyclePartyRow,
  disposerSieges,
  elusDuGroupe,
  lireMembres,
  pourcentage,
  separerPresidence,
  type HemicycleParty,
  type ListeElus,
} from "./hemicycleModele";
import { confirmerSuppression } from "./confirmerSuppression";

export * from "./hemicycleModele";

const NS = "http://www.w3.org/2000/svg";
const sieges = (n: number) => (n > 1 ? "sièges" : "siège");

// Listes d'élus : chargées à la demande, une seule fois par chambre.
const listes = new Map<string, Promise<ListeElus | null>>();
function chargerListe(cle: string): Promise<ListeElus | null> {
  let p = listes.get(cle);
  if (!p) {
    p = fetch(`${import.meta.env?.BASE_URL ?? "/"}data/hemicycles/${encodeURIComponent(cle)}.json`)
      .then((r) => (r.ok ? (r.json() as Promise<ListeElus>) : null))
      .catch(() => null);
    listes.set(cle, p);
    void p.then((l) => l || listes.delete(cle));
  }
  return p;
}

export function buildHemicycleWidget(
  parties: HemicycleParty[],
  totalOverride: number | null | undefined,
  infos: { president?: string; source?: string; elus?: string; dateRef?: string } = {}
): HTMLElement {
  const wrap = document.createElement("div");
  wrap.className = "hemicycle-widget";
  const { groupes, total } = composer(parties, totalOverride);
  if (total <= 0) {
    const hint = document.createElement("div");
    hint.className = "hemicycle-empty-hint";
    hint.textContent = "Ajoutez au moins un parti avec des sièges pour voir l’aperçu.";
    wrap.appendChild(hint);
    return wrap;
  }
  const dispo = disposerSieges(total);
  const svgWrap = document.createElement("div");
  svgWrap.className = "hemicycle-svg-wrap";
  const svg = document.createElementNS(NS, "svg");
  svg.setAttribute("viewBox", "-108 -108 216 116");
  svg.setAttribute("class", "hemicycle-svg");
  svg.setAttribute("role", "img");
  svg.setAttribute("aria-label", "Hémicycle de " + total + " " + sieges(total));
  let idx = 0;
  const points: SVGCircleElement[][] = groupes.map((g, gi) => {
    const liste: SVGCircleElement[] = [];
    for (let k = 0; k < g.seats; k++) {
      const pos = dispo.sieges[idx++];
      const c = document.createElementNS(NS, "circle");
      c.setAttribute("cx", pos.x.toFixed(2));
      c.setAttribute("cy", pos.y.toFixed(2));
      c.setAttribute("r", dispo.rayon.toFixed(2));
      c.setAttribute("fill", g.color);
      c.setAttribute("class", "hemicycle-seat" + (g.vacant ? " vacant" : "") + (couleurClaire(g.color) ? " clair" : ""));
      c.dataset.groupe = String(gi);
      svg.appendChild(c);
      liste.push(c);
    }
    return liste;
  });
  const centre = document.createElementNS(NS, "text");
  centre.setAttribute("class", "hemicycle-total");
  centre.setAttribute("text-anchor", "middle");
  centre.setAttribute("y", "-6");
  centre.textContent = String(total);
  const unite = document.createElementNS(NS, "text");
  unite.setAttribute("class", "hemicycle-total-unite");
  unite.setAttribute("text-anchor", "middle");
  unite.setAttribute("y", "4");
  unite.textContent = sieges(total);
  svg.append(centre, unite);
  svgWrap.appendChild(svg);

  const tip = document.createElement("div");
  tip.className = "hemicycle-tooltip";
  svgWrap.appendChild(tip);

  const legend = document.createElement("div");
  legend.className = "hemicycle-legend";
  const entete = document.createElement("div");
  entete.className = "hemicycle-legend-entete";
  for (const texte of ["", "Groupe", "Sièges", "Part"]) {
    const cellule = document.createElement("span");
    cellule.textContent = texte;
    entete.appendChild(cellule);
  }
  legend.appendChild(entete);
  const lignes: HTMLButtonElement[] = [];

  // Met un parti en avant (les autres s'estompent), ou tout rétablit.
  let choisi: number | null = null;
  const mettreEnAvant = (gi: number | null) => {
    const cible = gi ?? choisi;
    points.forEach((liste, i) => liste.forEach((c) => c.classList.toggle("efface", cible != null && i !== cible)));
    lignes.forEach((l, i) => l.classList.toggle("actif", i === cible));
  };

  groupes.forEach((g, gi) => {
    const row = document.createElement("button");
    row.type = "button";
    row.className = "hemicycle-legend-row";
    const sw = document.createElement("span");
    sw.className = "hl-swatch" + (couleurClaire(g.color) || couleurSombre(g.color) ? " cerne" : "");
    sw.style.background = g.color;
    const name = document.createElement("span");
    name.className = "hl-nom";
    name.textContent = g.name;
    const count = document.createElement("span");
    count.className = "hl-count";
    count.textContent = String(g.seats);
    const part = document.createElement("span");
    part.className = "hl-part";
    part.textContent = pourcentage(g.seats, total);
    row.append(sw, name, count, part);
    lignes.push(row);
    row.addEventListener("click", (e) => {
      e.stopPropagation();
      choisi = choisi === gi ? null : gi;
      mettreEnAvant(null);
    });
    row.addEventListener("mouseenter", () => mettreEnAvant(gi));
    row.addEventListener("mouseleave", () => mettreEnAvant(null));
    legend.appendChild(row);
  });

  // Noms des élus : un par siège de leur groupe (le rang n'est pas la place
  // réelle dans la salle). Sans liste, la bulle n'indique que le parti.
  // Les noms saisis à la main dans la fiche priment sur la liste officielle.
  let elus: string[][] = groupes.map((g) => g.membres || []);
  const noteElus = document.createElement("div");
  noteElus.className = "hemicycle-source";
  if (infos.elus) {
    void chargerListe(infos.elus).then((l) => {
      if (!l) return;
      elus = groupes.map((g) => g.membres || (g.vacant ? [] : elusDuGroupe(l, g.name)));
      if (!elus.some((e) => e.length)) return;
      const date = l.maj.split("-").reverse().join("/");
      noteElus.textContent = `Noms des élus : ${l.source}, au ${date}. Rangés par ordre alphabétique dans chaque groupe (ce n’est pas leur place dans la salle).`;
    });
  }

  // Souris et doigt : l'élu (ou le parti) s'affiche au-dessus du siège désigné.
  const designer = (e: MouseEvent) => {
    const siege = (e.target as Element).closest<SVGCircleElement>(".hemicycle-seat");
    if (!siege) {
      tip.classList.remove("open");
      mettreEnAvant(null);
      return;
    }
    const gi = Number(siege.dataset.groupe);
    const g = groupes[gi];
    const rect = svgWrap.getBoundingClientRect();
    const personne = elus[gi]?.[points[gi].indexOf(siege)];
    const parti = `${g.name} — ${g.seats} ${sieges(g.seats)} (${pourcentage(g.seats, total)})`;
    if (personne) {
      const fort = document.createElement("strong");
      fort.textContent = personne;
      const detail = document.createElement("span");
      detail.textContent = g.name;
      tip.replaceChildren(fort, detail);
    } else tip.textContent = parti;
    tip.style.top = e.clientY - rect.top - 8 + "px";
    tip.classList.add("open");
    // La bulle reste dans le cadre, même près d'un bord.
    const demi = tip.offsetWidth / 2;
    tip.style.left = Math.max(demi, Math.min(rect.width - demi, e.clientX - rect.left)) + "px";
    mettreEnAvant(gi);
  };
  svg.addEventListener("mousemove", designer);
  svg.addEventListener("click", designer);
  svg.addEventListener("mouseleave", () => {
    tip.classList.remove("open");
    mettreEnAvant(null);
  });

  // Présidence : au perchoir, sous l'hémicycle   (la source, elle, est dans la page « Sources »).
  const { president } = separerPresidence(infos);
  if (infos.dateRef) {
    const date = document.createElement("div");
    date.className = "hemicycle-date";
    date.textContent = "Composition : " + infos.dateRef;
    wrap.appendChild(date);
  }
  wrap.appendChild(svgWrap);
  if (president) {
    const bloc = document.createElement("div");
    bloc.className = "hemicycle-presidence";
    const role = document.createElement("span");
    role.className = "hp-role";
    role.textContent = "Présidence de l’assemblée";
    const nom = document.createElement("span");
    nom.className = "hp-personne";
    nom.textContent = president;
    bloc.append(role, nom);
    wrap.appendChild(bloc);
  }
  wrap.appendChild(legend);
  if (infos.elus) wrap.appendChild(noteElus);
  // La source de l'hémicycle n'est plus affichée sous le dessin : elle est dans la page « Sources » (demande de Martin, 2026-12-29).
  return wrap;
}

// Lignes de saisie « un parti par ligne » + aperçu en direct.
export function creerEditeurHemicycle(opts: {
  lignes: HTMLElement;
  boutonAjouter: HTMLElement;
  total: HTMLInputElement;
  apercu: HTMLElement;
  president: HTMLInputElement;
  source: HTMLInputElement;
  iconeRetirer: string;
  dateRef: HTMLInputElement;
}) {
  let parties: HemicycleParty[] = [];
  let avecNoms = false; // saisie des membres (organisations)
  const etat = document.createElement("div");
  etat.className = "hemicycle-etat";
  etat.setAttribute("aria-live", "polite");
  opts.apercu.before(etat);

  const totalSaisi = () => {
    const chiffres = opts.total.value.replace(/[^0-9]/g, "");
    if (opts.total.value !== chiffres) opts.total.value = chiffres;
    return chiffres ? parseInt(chiffres, 10) : null;
  };

  function rafraichir() {
    const total = totalSaisi();
    const { somme } = controlerSaisie(parties, total);
    etat.classList.remove("erreur");
    etat.textContent = !somme
      ? ""
      : total == null || total === somme
        ? `${somme} ${sieges(somme)} répartis.`
        : total > somme
          ? `${somme} sièges répartis sur ${total} : ${total - somme} non attribué(s).`
          : `Les partis totalisent ${somme} sièges, plus que le total indiqué (${total}).`;
    if (total != null && total < somme) etat.classList.add("erreur");
    const infos = { president: opts.president.value, source: opts.source.value, dateRef: opts.dateRef.value.trim() };
    opts.apercu.replaceChildren(buildHemicycleWidget(parties, total, infos));
  }

  const bouton = (classe: string, titre: string, html: string, action: () => void) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = classe;
    b.title = titre;
    b.setAttribute("aria-label", titre);
    b.innerHTML = html;
    b.addEventListener("click", action);
    return b;
  };

  function dessinerLignes() {
    opts.lignes.replaceChildren(
      ...parties.map((p, idx) => {
        const row = document.createElement("div");
        row.className = "hemicycle-party-row";
        const nom = document.createElement("input");
        nom.type = "text";
        nom.className = "hp-name";
        nom.placeholder = "Nom du parti / groupe";
        nom.value = p.name || "";
        nom.addEventListener("input", () => {
          p.name = nom.value;
          rafraichir();
        });
        const couleur = document.createElement("input");
        couleur.type = "color";
        couleur.className = "hp-color";
        couleur.value = p.color || "#999999";
        couleur.addEventListener("input", () => {
          p.color = couleur.value;
          rafraichir();
        });
        const nb = document.createElement("input");
        nb.type = "text";
        nb.inputMode = "numeric";
        nb.className = "hp-seats";
        nb.placeholder = "Sièges";
        nb.value = p.seats ? String(p.seats) : "";
        nb.addEventListener("input", () => {
          const chiffres = nb.value.replace(/[^0-9]/g, "");
          if (nb.value !== chiffres) nb.value = chiffres;
          p.seats = chiffres ? parseInt(chiffres, 10) : 0;
          rafraichir();
        });
        // Entrée = parti suivant.
        for (const champ of [nom, nb]) {
          champ.addEventListener("keydown", (e) => {
            if (e.key !== "Enter") return;
            e.preventDefault();
            ajouter();
          });
        }
        const deplacer = (sens: -1 | 1) => () => {
          const autre = idx + sens;
          [parties[idx], parties[autre]] = [parties[autre], parties[idx]];
          dessinerLignes();
          rafraichir();
        };
        const gauche = bouton("hp-move", "Déplacer vers la gauche de l’hémicycle", "&#9664;", deplacer(-1));
        gauche.disabled = idx === 0;
        const droite = bouton("hp-move", "Déplacer vers la droite de l’hémicycle", "&#9654;", deplacer(1));
        droite.disabled = idx === parties.length - 1;
        const retirer = bouton("hp-remove entry-del", "Retirer ce parti", opts.iconeRetirer, async () => {
          if ((p.name || p.seats) && !(await confirmerSuppression({ titre: "Retirer ce parti de l’hémicycle ?", details: p.name || "", retrait: true }))) return;
          parties.splice(parties.indexOf(p), 1);
          dessinerLignes();
          rafraichir();
        });
        row.append(gauche, droite, nom, couleur, nb, retirer);
        if (!avecNoms) return row;
        const membres = document.createElement("textarea");
        membres.className = "hp-membres";
        membres.rows = 1;
        membres.placeholder = "Membres ou représentants (optionnel, un par ligne ou séparés par « ; »)";
        membres.setAttribute("aria-label", "Membres ou représentants");
        membres.value = (p.membres || []).join("; ");
        membres.addEventListener("input", () => {
          p.membres = lireMembres(membres.value);
          rafraichir();
        });
        const bloc = document.createElement("div");
        bloc.append(row, membres);
        return bloc;
      })
    );
  }

  function ajouter() {
    parties.push(defaultHemicyclePartyRow(parties.length));
    dessinerLignes();
    rafraichir();
    Array.from(opts.lignes.querySelectorAll<HTMLInputElement>(".hp-name")).pop()?.focus();
  }

  opts.boutonAjouter.addEventListener("click", ajouter);
  for (const champ of [opts.total, opts.president, opts.source, opts.dateRef]) champ.addEventListener("input", rafraichir);

  return {
    ouvrir(data: { parties?: HemicycleParty[]; totalSeats?: number | null; president?: string; source?: string; dateRef?: string }, organisation = false) {
      avecNoms = organisation;
      opts.dateRef.value = data.dateRef || "";
      const liste = data.parties || [];
      const total = data.totalSeats ?? null;
      const { president, source } = separerPresidence(data);
      opts.president.value = president;
      opts.source.value = source;
      parties = liste.length ? liste.map((p) => ({ ...p })) : [defaultHemicyclePartyRow(0), defaultHemicyclePartyRow(1)];
      opts.total.value = total != null ? String(total) : "";
      dessinerLignes();
      rafraichir();
    },
    // Renvoie la saisie prête à enregistrer, ou null en affichant ce qui manque.
    valider(): { parties: HemicycleParty[]; totalSeats: number | null; president: string; source: string; dateRef?: string } | null {
      const totalSeats = totalSaisi();
      const res = controlerSaisie(parties, totalSeats);
      if (res.erreur) {
        etat.textContent = res.erreur;
        etat.classList.add("erreur");
        etat.scrollIntoView({ block: "nearest" });
        return null;
      }
      const president = opts.president.value.trim();
      return { parties: res.parties, totalSeats, president, source: opts.source.value.trim(), dateRef: opts.dateRef.value.trim() || undefined };
    },
  };
}
