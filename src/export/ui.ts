// Petites briques d'interface de l'éditeur d'export (aucune logique de carte).

type Attrs = Partial<Record<"class" | "type" | "text" | "placeholder" | "title" | "value" | "min" | "max" | "step" | "rows", string>>;
export function el<K extends keyof HTMLElementTagNameMap>(tag: K, attrs: Attrs = {}, ...children: Node[]): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) k === "text" ? (node.textContent = v) : node.setAttribute(k, v);
  node.append(...children);
  return node;
}

export function button(text: string, onClick: () => void, cls = "", title = "") {
  const b = el("button", { type: "button", text, class: cls, ...(title ? { title } : {}) });
  b.addEventListener("click", onClick);
  return b;
}

export const section = (label: string, ...children: Node[]) => el("section", {}, el("h3", { text: label }), ...children);
export const row = (...children: Node[]) => el("div", { class: "ex-row" }, ...children);
export const help = (text: string) => el("p", { class: "ex-help", text });

/** Rangée de boutons dont un seul est actif. */
export function choices(options: [string, string][], value: string, onPick: (v: string) => void, cls = "") {
  const box = el("div", { class: "ex-row " + cls });
  for (const [v, label] of options) {
    box.append(
      button(label, () => {
        for (const b of box.children) b.classList.remove("ex-on");
        (box.children[options.findIndex((o) => o[0] === v)] as HTMLElement).classList.add("ex-on");
        onPick(v);
      }, v === value ? "ex-on" : "")
    );
  }
  return box;
}

export function select(options: [string, string][], value: string, onPick: (v: string) => void) {
  const s = el("select", {}, ...options.map(([v, label]) => new Option(label, v)));
  s.value = value;
  s.addEventListener("change", () => onPick(s.value));
  return s;
}

export function check(label: string, value: boolean, onToggle: (v: boolean) => void) {
  const box = el("input", { type: "checkbox" });
  box.checked = value;
  box.addEventListener("change", () => onToggle(box.checked));
  return el("label", { class: "ex-check" }, box, document.createTextNode(label));
}

export function textField(value: string, onType: (v: string) => void, placeholder = "", lines = 1) {
  const input = lines > 1 ? el("textarea", { rows: String(lines), placeholder }) : el("input", { type: "text", placeholder });
  input.value = value;
  input.addEventListener("input", () => onType(input.value));
  return input;
}

export function colorField(label: string, value: string, onPick: (v: string) => void) {
  const input = el("input", { type: "color" });
  input.value = /^#[0-9a-f]{6}$/i.test(value) ? value : toHex(value);
  input.addEventListener("input", () => onPick(input.value));
  return el("label", { class: "ex-color" }, input, document.createTextNode(label));
}

/** « rgb(1, 2, 3) » (couleurs de d3) vers « #010203 » (seul format accepté par le sélecteur). */
export function toHex(color: string): string {
  const m = color.match(/\d+/g);
  if (color.startsWith("#")) return color;
  return "#" + (m ?? ["0", "0", "0"]).slice(0, 3).map((n) => Number(n).toString(16).padStart(2, "0")).join("");
}

export function slider(label: string, value: number, min: number, max: number, step: number, onSlide: (v: number) => void) {
  const input = el("input", { type: "range", min: String(min), max: String(max), step: String(step) });
  input.value = String(value);
  input.addEventListener("input", () => onSlide(Number(input.value)));
  return el("label", { class: "ex-slider" }, el("span", { text: label }), input);
}
