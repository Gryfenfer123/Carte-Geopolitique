// ---------------------------------------------------------------------------
// Éditeur d'export : grand aperçu manipulable à la souris, panneau de réglages, annuler/rétablir,
// téléchargement ou copie de l'image. Les réglages sont retenus sur l'appareil, carte par carte.
// ---------------------------------------------------------------------------

import { lireEchelle } from "../echelleModel";
import { countryAt, countryName, render, type Data, type Frame, type Hit } from "./rendu";
import { defaults, formatOf, isTotal, type Settings } from "./modele";
import { toImage, toMap } from "./geometrie";
import { panels, TABS, type Host, type Tab } from "./panneau";
import { button, check, colorField, el, row, slider, textField, toHex } from "./ui";

const STORE = "export-carte-v3:";

export function openMapEditor(data: Data, showBanner: (text: string) => void) {
  const defaultTitle = data.indicator?.label ?? (data.groups.map((g) => g.title).join(" · ") || "Carte du monde");
  const key = STORE + (data.indicator?.id ?? (data.groups.map((g) => g.title).join("|") || "carte"));
  const fresh = () => defaults(defaultTitle, data.indicator?.category ?? "", !!data.indicator && isTotal(data.indicator));
  const s: Settings = fresh();
  try {
    Object.assign(s, JSON.parse(localStorage.getItem(key) || "{}"));
  } catch {
    /* réglages illisibles : on repart de zéro */
  }
  // L'échelle choisie sur la carte est reprise ici.
  const surCarte = data.indicator ? lireEchelle(data.indicator.id) : null;
  if (surCarte && surCarte !== s.echelleCarte) s.echelle = s.echelleCarte = surCarte;

  const canvas = el("canvas");
  const ctx = canvas.getContext("2d")!;
  const pop = el("div", { class: "ex-pop" });
  pop.hidden = true;
  const hint = el("div", { class: "ex-hint" });
  const stage = el("div", { class: "ex-stage" }, canvas, pop, hint);
  const body = el("div", { class: "ex-body" });
  const tabs = el("div", { class: "ex-tabs" });
  let tab: Tab = "carte";
  let tool: "texte" | "fleche" | null = null;
  let frame: Frame;

  // --- Dessin : au plus un par image d'écran, à la taille réellement affichée --------
  let pending = 0;
  const paint = () => {
    pending = 0;
    const f = formatOf(s.format);
    const bar = 56; // barre d'outils sous l'aperçu
    const fit = Math.min((stage.clientWidth - 32) / f.w, (stage.clientHeight - 24 - bar) / f.h);
    const cssW = Math.max(100, f.w * fit);
    canvas.style.width = cssW + "px";
    canvas.style.height = (cssW * f.h) / f.w + "px";
    const width = Math.min(f.w, Math.round(cssW * (window.devicePixelRatio || 1)));
    const height = Math.round((width * f.h) / f.w);
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
    frame = render(ctx, data, s, width / f.w);
  };
  const redraw = () => void (pending ||= requestAnimationFrame(paint));

  // --- Annuler / rétablir et mémoire ----------------------------------------------
  const past: string[] = [JSON.stringify(s)];
  let future: string[] = [];
  let timer = 0;
  const commit = () => {
    clearTimeout(timer);
    timer = 0;
    const now = JSON.stringify(s);
    if (now === past[past.length - 1]) return;
    past.push(now);
    if (past.length > 80) past.shift();
    future = [];
    try {
      localStorage.setItem(key, now);
    } catch {
      /* les réglages ne seront pas retenus */
    }
    syncHistory();
  };
  const remember = () => {
    clearTimeout(timer);
    timer = window.setTimeout(commit, 350);
  };
  const restore = (state: string) => {
    for (const k of Object.keys(s)) delete (s as Record<string, unknown>)[k];
    Object.assign(s, fresh(), JSON.parse(state));
    try {
      localStorage.setItem(key, state);
    } catch {
      /* idem */
    }
    closePop();
    paint();
    renderPanel();
    syncHistory();
  };
  const undo = () => {
    commit();
    if (past.length < 2) return;
    future.push(past.pop()!);
    restore(past[past.length - 1]);
  };
  const redo = () => {
    const next = future.pop();
    if (!next) return;
    past.push(next);
    restore(next);
  };
  const undoBtn = button("↶ Annuler", undo, "", "Ctrl + Z");
  const redoBtn = button("↷ Rétablir", redo, "", "Ctrl + Y");
  const syncHistory = () => {
    undoBtn.disabled = past.length < 2;
    redoBtn.disabled = !future.length;
  };

  const change = (panel = false) => {
    if (panel) {
      paint(); // le panneau lit les paliers et libellés du dernier dessin
      renderPanel();
    } else redraw();
    remember();
  };

  const host: Host = {
    s,
    data,
    frame: () => frame,
    change,
    tool: (t) => setTool(t),
    openCountry: (iso) => openCountry(iso),
  };
  const renderPanel = () => {
    const top = body.scrollTop;
    tabs.replaceChildren(...TABS.map(([id, label]) => button(label, () => {
      tab = id;
      renderPanel();
      body.scrollTop = 0;
    }, id === tab ? "ex-on" : "")));
    body.replaceChildren(...panels[tab](host));
    body.scrollTop = top;
  };

  const setTool = (t: typeof tool) => {
    tool = t;
    canvas.style.cursor = t ? "crosshair" : "";
    hint.textContent = t === "texte" ? "Clique à l'endroit du texte" : t === "fleche" ? "Glisse du départ vers l'arrivée" : "";
  };

  // --- Petite fiche flottante (pays, texte, flèche) ----------------------------------
  const closePop = () => (pop.hidden = true);
  const openPop = (title: string, at: [number, number] | null, ...children: Node[]) => {
    pop.replaceChildren(el("div", { class: "ex-pop-head" }, el("strong", { text: title }), button("✕", closePop, "", "Fermer")), ...children);
    pop.hidden = false;
    const c = canvas.getBoundingClientRect(), st = stage.getBoundingClientRect();
    const scale = c.width / frame.w;
    const x = at ? c.left - st.left + at[0] * scale + 18 : 16;
    const y = at ? c.top - st.top + at[1] * scale + 18 : 16;
    pop.style.left = Math.max(8, Math.min(x, st.width - pop.offsetWidth - 8)) + "px";
    pop.style.top = Math.max(8, Math.min(y, st.height - pop.offsetHeight - 8)) + "px";
  };

  function openCountry(iso: string, at?: [number, number]) {
    const land = frame.geo.byIso.get(iso);
    if (!land) return;
    const t = (s.countries[iso] ??= {});
    const set = (again = true) => {
      change(true);
      if (again) openCountry(iso, at);
    };
    const auto = s.names === "tous" || (s.names === "colores" && (data.indicator?.entries.has(iso) || data.items.some((i) => i.iso3 === iso)));
    const color = t.color ?? frame.theme?.fills?.get(iso) ?? "#bdbdbd";
    openPop(
      countryName(land),
      at ?? toImage(frame.camera, land.center),
      check("Écrire son nom", t.name ?? auto, (v) => ((t.name = v), set())),
      textField(t.text ?? "", (v) => {
        t.text = v;
        t.name = true;
        change();
      }, "Autre nom à écrire (facultatif)"),
      ...(data.indicator && data.indicator.unit !== "oui/non" ? [check("Écrire sa valeur", t.value ?? s.values, (v) => ((t.value = v), v && (t.name = true), set()))] : []),
      check("Loupe (encadré agrandi)", s.insets.includes(iso), (v) => {
        s.insets = v ? [...s.insets, iso] : s.insets.filter((x) => x !== iso);
        delete s.spots["loupe:" + iso];
        set();
      }),
      row(colorField("Sa couleur", toHex(color), (v) => ((t.color = v), change())), ...(t.color ? [button("Couleur d'origine", () => (delete t.color, set()))] : [])),
      button("Tout remettre par défaut", () => {
        delete s.countries[iso];
        s.insets = s.insets.filter((x) => x !== iso);
        closePop();
        change(true);
      })
    );
  }

  function openNote(id: number, at: [number, number], focus = false) {
    const n = s.notes.find((x) => x.id === id);
    if (!n) return;
    const field = textField(n.text, (v) => ((n.text = v), change()), "Ton texte", 2);
    openPop(
      "Texte",
      at,
      field,
      slider("Taille", n.size, 20, 90, 2, (v) => ((n.size = v), change())),
      row(colorField("Couleur", n.color, (v) => ((n.color = v), change())), check("Gras", n.bold, (v) => ((n.bold = v), change()))),
      button("Supprimer", () => {
        s.notes = s.notes.filter((x) => x !== n);
        closePop();
        change();
      })
    );
    if (focus) {
      field.focus();
      field.select();
    }
  }

  function openArrow(id: number, at: [number, number]) {
    const a = s.arrows.find((x) => x.id === id);
    if (!a) return;
    openPop(
      "Flèche",
      at,
      slider("Épaisseur", a.width, 2, 24, 1, (v) => ((a.width = v), change())),
      row(colorField("Couleur", a.color, (v) => ((a.color = v), change())), check("Pointillés", a.dashed, (v) => ((a.dashed = v), change()))),
      button("Supprimer", () => {
        s.arrows = s.arrows.filter((x) => x !== a);
        closePop();
        change();
      })
    );
  }

  // --- Souris et doigt sur l'aperçu ----------------------------------------------------
  const point = (e: MouseEvent): [number, number] => {
    const r = canvas.getBoundingClientRect();
    return [((e.clientX - r.left) * frame.w) / r.width, ((e.clientY - r.top) * frame.h) / r.height];
  };
  const hitAt = ([x, y]: [number, number]): Hit | undefined => [...frame.hits].reverse().find((h) => x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h);

  type Drag = { start: [number, number]; moved: boolean; move: (p: [number, number], d: [number, number]) => void; click: (p: [number, number]) => void };
  let drag: Drag | null = null;

  function startDrag(p: [number, number]): Omit<Drag, "start" | "moved"> {
    const cam = frame.camera;
    const m = toMap(cam, p);
    const id = () => Date.now();
    if (tool === "fleche") {
      const a = { id: id(), zone: s.region, x1: m[0], y1: m[1], x2: m[0], y2: m[1], color: "#c0392b", width: 8, dashed: false };
      s.arrows.push(a);
      return {
        move: (q) => ([a.x2, a.y2] = toMap(cam, q)),
        click: () => (s.arrows = s.arrows.filter((x) => x !== a)),
      };
    }
    if (tool === "texte") {
      return {
        move: () => {},
        click: (q) => {
          const n = { id: id(), zone: s.region, text: "Texte", x: m[0], y: m[1], size: 36, color: "#111111", bold: true };
          s.notes.push(n);
          setTool(null);
          change();
          paint();
          openNote(n.id, q, true);
        },
      };
    }
    const hit = hitAt(p);
    const [kind, ref, end] = hit?.key.split(":") ?? [];
    if (kind === "titre" || kind === "legende" || kind === "loupe") {
      const dx = p[0] - hit!.x, dy = p[1] - hit!.y;
      return {
        move: (q) => (s.spots[hit!.key] = { fx: (q[0] - dx) / frame.w, fy: (q[1] - dy) / frame.h }),
        click: (q) => {
          if (kind === "loupe") return openCountry(ref, q);
          tab = "textes";
          renderPanel();
        },
      };
    }
    if (kind === "nom") {
      const t = (s.countries[ref] ??= {});
      const dx0 = t.dx ?? 0, dy0 = t.dy ?? 0;
      return { move: (_, d) => ((t.dx = dx0 + d[0] / cam.s), (t.dy = dy0 + d[1] / cam.s)), click: (q) => openCountry(ref, q) };
    }
    if (kind === "note") {
      const n = s.notes.find((x) => x.id === Number(ref))!;
      const x0 = n.x, y0 = n.y;
      return { move: (_, d) => ((n.x = x0 + d[0] / cam.s), (n.y = y0 + d[1] / cam.s)), click: (q) => openNote(n.id, q) };
    }
    if (kind === "fleche") {
      const a = s.arrows.find((x) => x.id === Number(ref))!;
      const o = { ...a };
      return {
        move: (_, d) => {
          const mx = d[0] / cam.s, my = d[1] / cam.s;
          if (end !== "fin") (a.x1 = o.x1 + mx), (a.y1 = o.y1 + my);
          if (end !== "debut") (a.x2 = o.x2 + mx), (a.y2 = o.y2 + my);
        },
        click: (q) => openArrow(a.id, q),
      };
    }
    const view = { ...s.view };
    return {
      move: (_, d) => (s.view = { ...view, dx: view.dx + d[0], dy: view.dy + d[1] }),
      click: (q) => {
        const land = countryAt(frame, ctx, q[0], q[1]);
        if (land) openCountry(land.iso, q);
        else closePop();
      },
    };
  }

  canvas.addEventListener("pointerdown", (e) => {
    if (e.button) return;
    const p = point(e);
    drag = { start: p, moved: false, ...startDrag(p) };
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener("pointermove", (e) => {
    const p = point(e);
    if (!drag) {
      if (!tool) canvas.style.cursor = hitAt(p) ? "move" : "";
      return;
    }
    const d: [number, number] = [p[0] - drag.start[0], p[1] - drag.start[1]];
    if (!drag.moved && Math.hypot(...d) < (6 * frame.w) / canvas.getBoundingClientRect().width) return;
    if (!drag.moved) closePop();
    drag.moved = true;
    drag.move(p, d);
    redraw();
  });
  canvas.addEventListener("pointerup", (e) => {
    if (!drag) return;
    const current = drag;
    drag = null;
    const wasArrow = tool === "fleche";
    if (current.moved) {
      if (wasArrow) setTool(null);
      remember();
    } else current.click(point(e));
  });
  canvas.addEventListener("pointercancel", () => (drag = null));

  const zoom = (factor: number, px = frame.w / 2, py = frame.h / 2) => {
    const k = Math.max(0.6, Math.min(12, s.view.k * factor));
    const f = k / s.view.k;
    if (f === 1) return;
    s.view = { k, dx: (px - frame.w / 2) * (1 - f) + f * s.view.dx, dy: (py - frame.h / 2) * (1 - f) + f * s.view.dy };
    closePop();
    change();
  };
  canvas.addEventListener("wheel", (e) => {
    e.preventDefault();
    // Proportionnel au geste (pavé tactile comme molette), borné pour les molettes à grands crans.
    const delta = Math.max(-100, Math.min(100, e.deltaY * (e.deltaMode === 1 ? 30 : 1)));
    const p = point(e);
    zoom(Math.exp(-delta * (e.ctrlKey ? 0.01 : 0.002)), p[0], p[1]);
  }, { passive: false });

  // --- Image finale ------------------------------------------------------------------------
  let quality = 1;
  const picture = () =>
    new Promise<Blob>((resolve, reject) => {
      const f = formatOf(s.format);
      const out = el("canvas");
      out.width = Math.round(f.w * quality);
      out.height = Math.round(f.h * quality);
      render(out.getContext("2d")!, data, s, quality);
      out.toBlob((b) => (b ? resolve(b) : reject(new Error("image vide"))), "image/png");
    });
  const fileName = () => "carte-" + (s.title || "monde").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60) + ".png";
  const download = () =>
    picture().then((blob) => {
      const a = el("a");
      a.href = URL.createObjectURL(blob);
      a.download = fileName();
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    }).catch((err) => showBanner("Export impossible : " + err.message));
  const copy = () => {
    if (!window.ClipboardItem) return showBanner("Ce navigateur ne sait pas copier une image : utilise « Télécharger ».");
    navigator.clipboard.write([new ClipboardItem({ "image/png": picture() })]).then(
      () => showBanner("Image copiée : colle-la dans ta diapo (Ctrl + V)."),
      () => showBanner("La copie a été refusée : utilise « Télécharger ».")
    );
  };

  // --- Fenêtre ---------------------------------------------------------------------------------
  const quitting = () => {
    commit();
    cancelAnimationFrame(pending);
    observer.disconnect();
    overlay.remove();
    document.removeEventListener("keydown", onKey, true);
  };
  const onKey = (e: KeyboardEvent) => {
    const typing = (e.target as HTMLElement).matches?.("input[type=text], textarea");
    const k = e.key.toLowerCase();
    if (e.key === "Escape") {
      // Échap ferme d'abord la petite fiche ou l'outil en cours, puis l'éditeur.
      e.stopPropagation();
      if (!pop.hidden) closePop();
      else if (tool) setTool(null);
      else quitting();
    } else if ((e.ctrlKey || e.metaKey) && !typing && (k === "z" || k === "y")) {
      e.preventDefault();
      e.stopPropagation();
      k === "y" || e.shiftKey ? redo() : undo();
    }
  };
  document.addEventListener("keydown", onKey, true);

  const tools = el("div", { class: "ex-tools" }, undoBtn, redoBtn,
    button("Zoom −", () => zoom(1 / 1.3)), button("Zoom +", () => zoom(1.3)),
    button("Recadrer", () => {
      s.view = { k: 1, dx: 0, dy: 0 };
      s.spots = {};
      for (const t of Object.values(s.countries)) delete t.dx, delete t.dy;
      change();
    }, "", "Remettre la carte, le titre, la légende et les noms à leur place"),
    button("Tout réinitialiser", () => {
      restore(JSON.stringify(fresh()));
      past.push(JSON.stringify(s));
      syncHistory();
    }, "", "Revenir à la carte d'origine (annulable)"));
  stage.append(tools);

  const size = el("select", {}, new Option("Taille diapo", "1"), new Option("Légère (mail)", "0.6"), new Option("Très grande (impression)", "1.6"));
  size.addEventListener("change", () => (quality = Number(size.value)));
  const side = el("div", { class: "ex-side" },
    el("div", { class: "ex-head" }, el("h2", { text: "Exporter la carte" }), button("Fermer", quitting)),
    tabs, body,
    el("div", { class: "ex-foot" }, size, row(button("Copier", copy), button("Télécharger l'image", download, "ex-primary"))));
  const overlay = el("div", { class: "ex-overlay" }, stage, side);
  document.body.appendChild(overlay);
  const observer = new ResizeObserver(redraw);
  observer.observe(stage);
  paint();
  renderPanel();
  syncHistory();
}
