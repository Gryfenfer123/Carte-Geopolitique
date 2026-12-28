// ---------------------------------------------------------------------------
// Éditeur d'export : un aperçu en direct où l'on choisit la zone, recadre, déplace titre, légende et
// loupes, règle les paliers et les couleurs, puis télécharge.
// ---------------------------------------------------------------------------

import { frenchCountryName } from "./countryNames";
import { REGIONS } from "./mapRegions";
import { ACCENTS, LOOKS } from "./mapLooks";
import { defaultPalette, PALETTES } from "./mapStyle";
import { createScene, HEIGHT, WIDTH, type Data, type Settings, type Shift } from "./mapScene";
import type { Method } from "./mapLegendModel";

const MAX_INSETS = 6;
const PREFS = "export-carte-v2";

type Prefs = { look?: string; names?: boolean; values?: boolean; accent?: string };
function readPrefs(): Prefs {
  try {
    return JSON.parse(localStorage.getItem(PREFS) || "{}") as Prefs;
  } catch {
    return {};
  }
}

type Attrs = Partial<Record<"class" | "type" | "text" | "placeholder", string>>;
function el<K extends keyof HTMLElementTagNameMap>(tag: K, attrs: Attrs = {}, ...children: Node[]): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) k === "text" ? (node.textContent = v) : node.setAttribute(k, v);
  node.append(...children);
  return node;
}

export function openMapEditor(data: Data, showBanner: (text: string) => void) {
  const defaultTitle = data.indicator?.label ?? (data.groups.map((g) => g.title).join(" · ") || "Carte du monde");
  const prefs = readPrefs();
  const settings: Settings = {
    region: REGIONS[0],
    look: LOOKS.find((l) => l.id === prefs.look) ?? LOOKS[0],
    names: prefs.names ?? false,
    accent: ACCENTS.find((a) => a.id === prefs.accent)?.id ?? ACCENTS[0].id,
    values: prefs.values ?? false,
    title: defaultTitle,
    subtitle: null,
    insets: [],
    view: { k: 1, dx: 0, dy: 0 },
    moved: new Map(),
    count: 6,
    method: "quantiles",
    palette: defaultPalette(data.indicator?.category ?? ""),
  };
  const scene = createScene(data);
  const canvas = el("canvas");
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  const ctx = canvas.getContext("2d")!;
  const side = el("div", { class: "me-side" });
  const notice = el("p", { class: "me-notice" });
  const overlay = el("div", { class: "me-overlay" }, el("div", { class: "me-stage" }, canvas), side);

  // Au plus un redessin par image d'écran : molette et souris envoient bien plus d'événements que cela.
  let frame = 0;
  let pending: Shift | undefined;
  let stale = false; // le fond doit être recalculé
  const paintNow = () => {
    frame = 0;
    if (stale) {
      stale = false;
      scene.update(settings);
      const out = scene.outOfFrame();
      notice.textContent = out.length ? "Hors de la zone ou du cadre, pas de loupe : " + out.join(", ") : "";
      subtitle.placeholder = scene.subtitle();
    }
    scene.draw(ctx, pending);
  };
  const schedule = (shift?: Shift) => {
    pending = shift;
    frame ||= requestAnimationFrame(paintNow);
  };
  const render = () => {
    stale = true;
    schedule();
  };
  // Pendant la frappe, on attend une courte pause avant de recalculer.
  let timer = 0;
  const renderSoon = (delay = 180) => {
    clearTimeout(timer);
    timer = window.setTimeout(render, delay);
  };

  // --- Panneau de réglages ---------------------------------------------------
  const button = (text: string, onClick: () => void, cls = "") => {
    const b = el("button", { type: "button", text, class: cls });
    b.addEventListener("click", onClick);
    return b;
  };
  const section = (label: string, ...children: Node[]) => el("section", {}, el("h3", { text: label }), ...children);
  const select = (options: [string, string][], value: string, onChange: (v: string) => void) => {
    const s = el("select", {}, ...options.map(([v, label]) => new Option(label, v)));
    s.value = value;
    s.addEventListener("change", () => {
      onChange(s.value);
      render();
    });
    return s;
  };

  const zones = el("div", { class: "me-row" });
  const regions = el("div", { class: "me-row" });
  let showRegions = false;
  const renderZones = () => {
    const choose = (id: string) => {
      settings.region = REGIONS.find((r) => r.id === id)!;
      settings.view = { k: 1, dx: 0, dy: 0 };
      settings.moved.clear();
      renderZones();
      render();
    };
    const inRegions = showRegions || settings.region.id !== "monde";
    zones.replaceChildren(
      button("Monde", () => {
        showRegions = false;
        choose("monde");
      }, inRegions ? "" : "me-on"),
      button("Régions", () => {
        showRegions = true;
        renderZones();
      }, inRegions ? "me-on" : "")
    );
    regions.hidden = !inRegions;
    regions.replaceChildren(...REGIONS.slice(1).map((r) => button(r.label, () => choose(r.id), r === settings.region ? "me-on" : "")));
  };

  const title = el("input", { type: "text" });
  title.value = settings.title;
  const subtitle = el("input", { type: "text" });
  title.addEventListener("input", () => {
    settings.title = title.value;
    renderSoon();
  });
  subtitle.addEventListener("input", () => {
    settings.subtitle = subtitle.value || null;
    renderSoon();
  });

  // Zoom autour d'un point de l'image : l'ancien fond est agrandi tout de suite, redessiné net à la pause.
  let preview: Shift = { k: 1, x: 0, y: 0 };
  const zoom = (factor: number, px = WIDTH / 2, py = HEIGHT / 2) => {
    const k = Math.max(0.6, Math.min(8, settings.view.k * factor));
    const f = k / settings.view.k;
    if (f === 1) return;
    settings.view = { k, dx: (px - WIDTH / 2) * (1 - f) + f * settings.view.dx, dy: (py - HEIGHT / 2) * (1 - f) + f * settings.view.dy };
    preview = { k: preview.k * f, x: px + f * (preview.x - px), y: py + f * (preview.y - py) };
    schedule(preview);
    clearTimeout(timer);
    timer = window.setTimeout(() => {
      preview = { k: 1, x: 0, y: 0 };
      render();
    }, 200);
  };

  const names = data.lands.map((f) => ({ iso: f.properties.iso_a3, name: frenchCountryName(f.properties.name) }));
  const list = el("datalist", {}, ...names.map((n) => n.name).sort((a, b) => a.localeCompare(b, "fr")).map((n) => new Option(n)));
  list.id = "me-countries";
  const country = el("input", { type: "text", placeholder: "Ajouter un pays…" });
  country.setAttribute("list", list.id);
  const chips = el("div", { class: "me-row" });
  const renderChips = () => {
    country.disabled = settings.insets.length >= MAX_INSETS;
    chips.replaceChildren(
      ...settings.insets.map((iso) =>
        button((names.find((n) => n.iso === iso)?.name ?? iso) + " ✕", () => {
          settings.insets = settings.insets.filter((x) => x !== iso);
          settings.moved.delete("inset:" + iso);
          renderChips();
          render();
        })
      )
    );
  };
  country.addEventListener("input", () => {
    const hit = names.find((n) => n.name.toLocaleLowerCase("fr") === country.value.trim().toLocaleLowerCase("fr"));
    if (!hit || settings.insets.includes(hit.iso)) return;
    settings.insets.push(hit.iso);
    country.value = "";
    renderChips();
    render();
  });

  const close = () => {
    clearTimeout(timer);
    cancelAnimationFrame(frame);
    overlay.remove();
    document.removeEventListener("keydown", onKey);
  };
  const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
  document.addEventListener("keydown", onKey);

  const download = () => {
    // L'image doit correspondre aux derniers réglages, même si l'aperçu n'a pas encore suivi.
    clearTimeout(timer);
    cancelAnimationFrame(frame);
    preview = { k: 1, x: 0, y: 0 };
    pending = undefined;
    stale = true;
    paintNow();
    canvas.toBlob((blob) => {
      if (!blob) return showBanner("Export impossible : image vide");
      const url = URL.createObjectURL(blob);
      const a = el("a");
      a.href = url;
      a.download = `carte-${settings.region.id}.png`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 2000);
    }, "image/png");
  };

  const ind = data.indicator;
  const classing = ind && !scene.symbols() && ind.entries.size && ind.unit !== "oui/non";
  const save = () => {
    try {
      localStorage.setItem(PREFS, JSON.stringify({ look: settings.look.id, names: settings.names, values: settings.values, accent: settings.accent }));
    } catch {
      /* le choix du fond n'est alors pas retenu */
    }
  };
  const looks = el("div", { class: "me-looks" });
  const renderLooks = () =>
    looks.replaceChildren(
      ...LOOKS.map((l) => {
        const swatch = el("span", { class: "me-swatch" });
        swatch.style.background = `linear-gradient(135deg, ${l.sea} 50%, ${l.land} 50%)`;
        const b = button(l.label, () => {
          settings.look = l;
          save();
          renderLooks();
          render();
        }, l === settings.look ? "me-on" : "");
        b.prepend(swatch);
        return b;
      })
    );
  const check = (label: string, key: "names" | "values") => {
    const box = el("input", { type: "checkbox" });
    box.checked = settings[key];
    box.addEventListener("change", () => {
      settings[key] = box.checked;
      save();
      render();
    });
    return el("label", { class: "me-check" }, box, document.createTextNode(label));
  };
  renderLooks();
  // La couleur ne se choisit que s'il y a des pays « mis en avant » : une organisation, ou membre / non membre.
  const accents = el("div", { class: "me-row" });
  const renderAccents = () =>
    accents.replaceChildren(
      ...ACCENTS.map((a) => {
        const b = button("", () => {
          settings.accent = a.id;
          save();
          renderAccents();
          render();
        }, "me-accent" + (a.id === settings.accent ? " me-on" : ""));
        b.style.background = a.id;
        b.title = a.label;
        b.setAttribute("aria-label", a.label);
        return b;
      })
    );
  renderAccents();
  const oneGroup = data.groups.length === 1 || data.indicator?.unit === "oui/non";

  side.append(
    el("div", { class: "me-head" }, el("h2", { text: "Exporter en image" }), button("Fermer", close)),
    section("Zone", zones, regions),
    section("Fond de carte", looks, check(data.groups.length || data.indicator ? "Noms des pays mis en avant" : "Noms des pays", "names"), ...(ind && ind.unit !== "oui/non" ? [check("Valeur sous chaque pays", "values")] : [])),
    ...(oneGroup ? [section("Couleur des pays mis en avant", accents)] : []),
    section("Titre", title, subtitle),
    ...(classing
      ? [
          section(
            "Paliers et couleurs",
            select(["4", "5", "6", "7"].map((n) => [n, n + " paliers"]), "6", (v) => (settings.count = Number(v))),
            select([["quantiles", "Autant de pays par palier"], ["egaux", "Paliers de même largeur"]], settings.method, (v) => (settings.method = v as Method)),
            select(PALETTES.map((p) => [p.id, p.label]), settings.palette, (v) => (settings.palette = v))
          ),
        ]
      : []),
    section("Loupes", country, list, chips, notice),
    section(
      "Cadrage",
      el("div", { class: "me-row" }, button("Zoom +", () => zoom(1.25)), button("Zoom −", () => zoom(1 / 1.25)), button("Tout remettre en place", () => {
        settings.view = { k: 1, dx: 0, dy: 0 };
        settings.moved.clear();
        render();
      })),
      el("p", { text: "Glisse la carte pour recadrer, molette pour zoomer. Glisse le titre, la légende ou une loupe pour les déplacer." })
    ),
    el("div", { class: "me-foot" }, button("Télécharger l'image", download, "me-primary"))
  );

  // --- Glisser sur l'aperçu --------------------------------------------------
  let drag: { key: string | null; x: number; y: number; dx: number; dy: number } | null = null;
  const point = (e: PointerEvent | WheelEvent) => {
    const r = canvas.getBoundingClientRect();
    return { x: ((e.clientX - r.left) * WIDTH) / r.width, y: ((e.clientY - r.top) * HEIGHT) / r.height };
  };
  canvas.addEventListener("pointerdown", (e) => {
    const p = point(e);
    // Le dernier dessiné est au-dessus : on cherche à l'envers (titre, légende, puis loupes).
    const hit = ["title", "legend", ...Array.from(scene.boxes.keys()).filter((k) => k.startsWith("inset:")).reverse()].find((k) => {
      const r = scene.boxes.get(k);
      return r && p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h;
    });
    const r = hit ? scene.boxes.get(hit)! : null;
    drag = { key: hit ?? null, x: p.x, y: p.y, dx: r ? p.x - r.x : 0, dy: r ? p.y - r.y : 0 };
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener("pointermove", (e) => {
    if (!drag) return;
    const p = point(e);
    if (drag.key) {
      const r = scene.boxes.get(drag.key)!;
      r.x = Math.max(0, Math.min(p.x - drag.dx, WIDTH - r.w));
      r.y = Math.max(0, Math.min(p.y - drag.dy, HEIGHT - r.h));
      settings.moved.set(drag.key, { x: r.x, y: r.y });
      schedule();
    } else schedule({ k: 1, x: p.x - drag.x, y: p.y - drag.y });
  });
  canvas.addEventListener("pointerup", (e) => {
    const p = point(e);
    if (drag && !drag.key && (p.x !== drag.x || p.y !== drag.y)) {
      settings.view.dx += p.x - drag.x;
      settings.view.dy += p.y - drag.y;
      render();
    } else if (drag?.key) render(); // les noms se réorganisent autour du cartouche déplacé
    drag = null;
  });
  canvas.addEventListener("pointercancel", () => (drag = null));
  canvas.addEventListener("wheel", (e) => {
    e.preventDefault();
    // Proportionnel au geste (pavé tactile comme molette), borné pour les molettes à grands crans.
    const delta = Math.max(-100, Math.min(100, e.deltaY * (e.deltaMode === 1 ? 30 : 1)));
    const p = point(e);
    zoom(Math.exp(-delta * (e.ctrlKey ? 0.01 : 0.002)), p.x, p.y);
  }, { passive: false });

  renderZones();
  renderChips();
  document.body.appendChild(overlay);
  render();
}
