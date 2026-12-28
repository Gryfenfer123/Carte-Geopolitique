// Site mis à jour pendant qu'une page était ouverte : les fichiers chargés « à la demande » (export d'image, fiches…) ont
// changé de nom, l'ancienne page ne les trouve plus (« Failed to fetch dynamically imported module »). On recharge alors la
// page une seule fois, avec un paramètre qui évite l'ancienne copie en cache ; si cela échoue encore, on dit quoi faire.
const CLE = "carte.maj.rechargee";

export const estErreurMiseAJour = (e: unknown): boolean =>
  /dynamically imported module|Importing a module script failed|error loading dynamically imported module/i.test(e instanceof Error ? e.message : String(e));

/** Recharge la page (une fois par minute au plus). Renvoie false si on vient déjà de le faire : l'appelant affiche alors un message. */
export function rechargerPourMiseAJour(): boolean {
  try {
    const dernier = Number(sessionStorage.getItem(CLE) || 0);
    if (Date.now() - dernier < 60_000) return false;
    sessionStorage.setItem(CLE, String(Date.now()));
  } catch {
    /* sessionStorage indisponible : on tente quand même, une seule fois grâce au paramètre d'adresse */
    if (location.search.includes("maj=")) return false;
  }
  const url = new URL(location.href);
  url.searchParams.set("maj", String(Date.now()));
  location.replace(url.toString());
  return true;
}

/** Les chargements à la demande qui échouent (hors export) rechargent aussi la page. */
export function surveillerMiseAJour(): void {
  window.addEventListener("vite:preloadError", (ev) => {
    if (rechargerPourMiseAJour()) ev.preventDefault();
  });
}
