// ---------------------------------------------------------------------------
// Légende des organisations surlignées sur la carte : qui est quelle couleur, et ce que veut dire
// « teinte pleine » / « teinte claire pointillée » (pays candidats, partenaires…).
// Indispensable avec l'aspect Drapeaux, où la couleur de l'organisation n'est plus que le contour.
// ---------------------------------------------------------------------------

import type { MemberStatus } from "./groupModel";
import { groupsPartners, isFullMember, usedStatuses } from "./groupModel";

export type LegendOrg = { id: string; name: string; color: string; members: Map<string, MemberStatus> };

/** Lignes de légende d'une organisation : un statut = une ligne (rang 0 = plein ; rang >0 = clair pointillé ; rang ≥2 = plus clair encore). Pure. */
export function legendRows(members: Map<string, MemberStatus>): MemberStatus[] {
  const rows = usedStatuses(members);
  if (!groupsPartners(members)) return rows;
  // OTAN : les différents partenariats partagent une teinte, donc une seule ligne (le détail est au survol).
  return [...rows.filter(isFullMember), { label: "Partenaires (détail au survol)", rank: 1 }];
}

/** Chapeau de légende quand plusieurs organisations sont superposées. */
function superposedHead(count: number, overlap: boolean, onClear?: () => void): HTMLElement {
  const head = document.createElement("div");
  head.className = "gl-head";
  const title = document.createElement("strong");
  title.textContent = count + " organisations superposées";
  head.appendChild(title);
  if (overlap) {
    const hint = document.createElement("span");
    // L'aspect « Drapeaux » n'a pas de rayures : chaque organisation ajoute un contour.
    hint.textContent = document.body.dataset.groupStyle === "drapeaux" ? "Plusieurs contours : pays présent dans plusieurs." : "Pays rayé : présent dans plusieurs.";
    head.appendChild(hint);
  }
  if (onClear) {
    const all = document.createElement("button");
    all.type = "button";
    all.textContent = "Tout retirer";
    all.addEventListener("click", onClear);
    head.appendChild(all);
  }
  return head;
}

/** `onRemove` : bouton × à côté du nom, pour retirer l'organisation directement depuis la carte. */
export function createGroupLegend(host: HTMLElement, onRemove?: (id: string) => void, onClear?: () => void) {
  function render(orgs: LegendOrg[], overlap = false) {
    host.innerHTML = "";
    host.hidden = orgs.length === 0;
    if (orgs.length > 1) host.appendChild(superposedHead(orgs.length, overlap, onClear));
    orgs.forEach((o) => {
      const block = document.createElement("div");
      block.className = "gl-org";
      const title = document.createElement("div");
      title.className = "gl-title";
      const dot = document.createElement("i");
      dot.className = "gl-dot";
      dot.style.background = o.color;
      title.append(dot, document.createTextNode(o.name));
      if (onRemove) {
        const x = document.createElement("button");
        x.type = "button";
        x.className = "couche-x";
        x.textContent = "×";
        x.title = x.ariaLabel = `Retirer ${o.name} de la carte`;
        x.addEventListener("click", () => onRemove(o.id));
        title.appendChild(x);
      }
      block.appendChild(title);
      legendRows(o.members).forEach((st) => {
        const row = document.createElement("div");
        row.className = "gl-row";
        const sw = document.createElement("span");
        sw.className = "gl-swatch" + (st.rank > 0 ? " near" : "") + (st.rank > 1 ? " near2" : "");
        sw.style.setProperty("--gc", o.color);
        row.appendChild(sw);
        row.appendChild(document.createTextNode(st.label));
        block.appendChild(row);
      });
      host.appendChild(block);
    });
  }
  return { render };
}
