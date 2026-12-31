// ---------------------------------------------------------------------------
// Panneau de réglages : quatre onglets (Carte, Couleurs, Textes, Pays). Il ne dessine rien : il modifie les
// réglages puis demande un redessin.
// ---------------------------------------------------------------------------

import { ECHELLES, logPossible, type Echelle } from "../echelleModel";
import { REGIONS } from "../mapRegions";
import type { Method } from "../mapLegendModel";
import { countryName, type Data, type Frame } from "./rendu";
import { ACCENTS, FORMATS, isTotal, LOOKS, lookOf, PALETTES, type NamesMode, type Settings } from "./modele";
import { button, check, choices, colorField, el, help, row, section, select, slider, textField } from "./ui";

export type Tab = "carte" | "couleurs" | "textes" | "pays";
export const TABS: [Tab, string][] = [["carte", "Carte"], ["couleurs", "Couleurs"], ["textes", "Textes"], ["pays", "Pays"]];

export type Host = {
  s: Settings;
  data: Data;
  frame: () => Frame;
  /** Redessine ; `panel` : les réglages affichés changent aussi. */
  change: (panel?: boolean) => void;
  tool: (t: "texte" | "fleche" | null) => void;
  openCountry: (iso: string) => void;
};

function carte(h: Host): Node[] {
  const { s, data } = h;
  const ind = data.indicator;
  const pickRegion = (id: string) => {
    s.region = id;
    s.view = { k: 1, dx: 0, dy: 0 };
    for (const t of Object.values(s.countries)) delete t.dx, delete t.dy;
    for (const key of Object.keys(s.spots)) if (key.startsWith("loupe:")) delete s.spots[key];
    h.change(true);
  };
  const out: Node[] = [
    section("Zone", choices(REGIONS.map((r) => [r.id, r.label]), s.region, pickRegion)),
    section("Format de l'image", choices(FORMATS.map((f) => [f.id, f.label]), s.format, (v) => {
      s.format = v;
      s.view = { k: 1, dx: 0, dy: 0 };
      h.change();
    })),
  ];
  if (ind && isTotal(ind)) {
    out.push(section("Représentation", choices([["couleurs", "Pays coloriés"], ["ronds", "Ronds proportionnels"]], s.mode, (v) => {
      s.mode = v as Settings["mode"];
      h.change(true);
    }), help("Les ronds évitent qu'un grand pays paraisse peser plus lourd parce qu'il est grand.")));
  }
  const look = lookOf(s);
  const color = (label: string, key: "sea" | "land" | "outside" | "border") => colorField(label, look[key], (v) => {
    s.colors[key] = v;
    h.change();
  });
  out.push(
    section("Fond de carte", choices(LOOKS.map((l) => [l.id, l.label]), s.look, (v) => {
      s.look = v;
      s.colors = {};
      h.change(true);
    }), row(color("Mer", "sea"), color("Pays", "land"), color("Hors zone", "outside"), color("Frontières", "border")),
      slider("Épaisseur des frontières", s.borderWidth, 0, 5, 0.5, (v) => ((s.borderWidth = v), h.change())))
  );
  return out;
}

function couleurs(h: Host): Node[] {
  const { s, data } = h;
  const ind = data.indicator;
  const out: Node[] = [];
  const theme = h.frame().theme;
  if (ind && ind.unit !== "oui/non" && s.mode === "couleurs") {
    out.push(
      section("Palette", select(PALETTES.map((p) => [p.id, p.label]), s.palette, (v) => {
        s.palette = v;
        s.classColors = {};
        h.change(true);
      }), check("Inverser les couleurs", s.reverse, (v) => ((s.reverse = v), (s.classColors = {}), h.change(true)))),
      section("Échelle de couleurs", select(ECHELLES.filter(([e]) => e !== "log" || logPossible(Array.from(ind.entries.values(), (x) => x.v))), s.echelle, (v) => {
        s.echelle = v as Echelle;
        h.change(true);
      }))
    );
    if (s.echelle === "classes") out.push(
      section(
        "Paliers",
        select([["quantiles", "Autant de pays par palier"], ["egaux", "Paliers de même largeur"], ["progressif", "Adaptés aux grands écarts"], ["manuel", "Mes propres seuils"]], s.method, (v) => {
          if (v === "manuel") s.thresholds = [...(theme?.breaks ?? [])];
          s.method = v as Method | "manuel";
          s.classColors = {};
          h.change(true);
        }),
        s.method === "manuel"
          ? row(...s.thresholds.map((t, i) => {
              const input = el("input", { type: "text", class: "ex-num", title: "Seuil " + (i + 1) });
              input.value = String(t).replace(".", ",");
              input.addEventListener("change", () => {
                const n = Number(input.value.replace(/\s/g, "").replace(",", "."));
                if (input.value.trim() && Number.isFinite(n)) s.thresholds[i] = n;
                else s.thresholds.splice(i, 1);
                h.change(true);
              });
              return input;
            }), button("+ seuil", () => {
              s.thresholds.push((s.thresholds.at(-1) ?? 0) * 2 || 1);
              h.change(true);
            }))
          : select(["3", "4", "5", "6", "7"].map((n) => [n, n + " paliers"]), String(s.count), (v) => {
              s.count = Number(v);
              s.classColors = {};
              h.change(true);
            })
      )
    );
    const rows = theme?.block.rows.filter((r) => !r.hatch) ?? [];
    if (s.echelle === "classes") out.push(section("Couleur de chaque palier", ...rows.map((r, i) => colorField(r.label, r.color, (v) => ((s.classColors[i] = v), h.change())))));
  }
  if (data.groups.length === 1 || ind?.unit === "oui/non") {
    out.push(section("Couleur des pays mis en avant", row(
      ...ACCENTS.map((a) => {
        const b = button("", () => ((s.accent = a), h.change(true)), "ex-dot" + (a === s.accent ? " ex-on" : ""), a);
        b.style.background = a;
        return b;
      }),
      colorField("Autre", s.accent, (v) => ((s.accent = v), h.change()))
    )));
  }
  if (ind) out.push(section("Pays sans chiffre", check("Les hachurer « Pas de donnée »", s.noDataRow, (v) => ((s.noDataRow = v), h.change()))));
  out.push(help("Pour changer la couleur d'un seul pays, clique sur lui dans l'aperçu."));
  return out;
}

function textes(h: Host): Node[] {
  const { s } = h;
  const f = h.frame();
  const labels = [...new Set(f.legendLabels)];
  return [
    section(
      "Titre",
      check("Afficher", s.showTitle, (v) => ((s.showTitle = v), h.change())),
      textField(s.title, (v) => ((s.title = v), h.change()), "Titre (Entrée : à la ligne)", 2),
      textField(s.subtitle ?? "", (v) => ((s.subtitle = v || null), h.change()), f.subtitle || "Sous-titre"),
      slider("Taille", s.titleSize, 0.5, 1.8, 0.05, (v) => ((s.titleSize = v), h.change())),
      check("Sur un encadré", s.titlePanel, (v) => ((s.titlePanel = v), h.change()))
    ),
    section(
      "Légende",
      check("Afficher", s.showLegend, (v) => ((s.showLegend = v), h.change())),
      textField(s.legendTitle ?? "", (v) => ((s.legendTitle = v || null), h.change()), f.legendTitle || "Titre de la légende"),
      ...labels.map((label) => textField(s.legendLabels[label] ?? "", (v) => {
        if (v) s.legendLabels[label] = v;
        else delete s.legendLabels[label];
        h.change();
      }, label)),
      ...(h.data.indicator ? [textField(s.legendSource ?? f.legendSource, (v) => ((s.legendSource = v), h.change()), "Source", 3)] : []),
      slider("Taille", s.legendSize, 0.5, 1.8, 0.05, (v) => ((s.legendSize = v), h.change())),
      check("En bandeau horizontal", s.legendFlat, (v) => ((s.legendFlat = v), delete s.spots.legende, h.change())),
      check("Sur un encadré", s.legendPanel, (v) => ((s.legendPanel = v), h.change()))
    ),
    section("Ajouter sur la carte", row(button("+ Texte", () => h.tool("texte")), button("+ Flèche", () => h.tool("fleche"))),
      help("Texte : clique à l'endroit voulu. Flèche : glisse du départ vers l'arrivée. Clique ensuite dessus pour modifier ou supprimer.")),
  ];
}

function pays(h: Host): Node[] {
  const { s } = h;
  const geo = h.frame().geo;
  const names = geo.lands.map((l) => [l.iso, countryName(l)] as const).sort((a, b) => a[1].localeCompare(b[1], "fr"));
  const list = el("datalist", {}, ...names.map(([, n]) => new Option(n)));
  list.id = "ex-countries";
  const input = el("input", { type: "text", placeholder: "Chercher un pays…" });
  input.setAttribute("list", list.id);
  input.addEventListener("input", () => {
    const q = input.value.trim().toLocaleLowerCase("fr");
    const hit = names.find(([, n]) => n.toLocaleLowerCase("fr") === q);
    if (hit) h.openCountry(hit[0]);
  });
  const touched = [...new Set([...Object.keys(s.countries).filter((k) => Object.keys(s.countries[k]).length), ...s.insets])];
  return [
    section(
      "Noms sur la carte",
      choices([["aucun", "Aucun"], ["choisis", "Ceux que je choisis"], ["colores", "Pays coloriés"], ["tous", "Tous"]], s.names, (v) => {
        s.names = v as NamesMode;
        // « Aucun » et « Ceux que je choisis » repartent sans les exceptions contraires.
        for (const t of Object.values(s.countries)) if (v === "aucun" || (v === "choisis" && t.name === false)) delete t.name;
        h.change(true);
      }),
      check("Écrire la valeur sous les noms", s.values, (v) => ((s.values = v), h.change())),
      slider("Taille", s.nameSize, 0.6, 1.8, 0.05, (v) => ((s.nameSize = v), h.change()))
    ),
    section("Un pays en particulier", input, list, help("Ou clique sur le pays dans l'aperçu : son nom, sa valeur, sa couleur, une loupe. Les noms se déplacent à la souris.")),
    ...(touched.length
      ? [section("Pays réglés à la main", row(...touched.map((iso) => {
          const land = geo.byIso.get(iso);
          return button(land ? countryName(land) : iso, () => h.openCountry(iso));
        })), button("Tout oublier", () => {
          s.countries = {};
          s.insets = [];
          h.change(true);
        }))]
      : []),
  ];
}

export const panels: Record<Tab, (h: Host) => Node[]> = { carte, couleurs, textes, pays };
