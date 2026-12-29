// Nettoie un collage venu d'ailleurs (Word, Google Docs, page web) : on garde la structure (titres, paragraphes,
// listes, tableaux, gras, italique, liens) et on jette l'habillage d'origine (couleurs, polices, tailles).
// Le résultat passe ensuite, obligatoirement, par sanitizeDossierHTML().

const A_JETER = "script,style,meta,link,title,noscript,template,iframe,object,svg,button,input,select,textarea";
const BLOCS = "p,div,h1,h2,h3,h4,h5,h6,ul,ol,li,table,blockquote,pre,hr,section,article";
const TITRES: Record<string, string> = { H1: "h2", H4: "h3", H5: "h3", H6: "h3" };

function remplacer(el: Element, balise: string): void {
  const n = el.ownerDocument.createElement(balise);
  n.append(...Array.from(el.childNodes));
  el.replaceWith(n);
}

function entourer(el: Element, balise: string): void {
  const n = el.ownerDocument.createElement(balise);
  n.append(...Array.from(el.childNodes));
  el.appendChild(n);
}

export function nettoyerCollage(html: string): string {
  // DOMParser : document inerte, rien n'est chargé ni exécuté.
  const doc = new DOMParser().parseFromString(html, "text/html");
  doc.querySelectorAll(A_JETER).forEach((e) => e.remove());

  // Gras et italique écrits en style (Google Docs, Word) → vraies balises.
  doc.body.querySelectorAll<HTMLElement>("span,font").forEach((e) => {
    const gras = /^(bold|bolder|[6-9]00)$/.test(e.style.fontWeight);
    if (e.style.fontStyle === "italic") entourer(e, "em");
    if (gras) entourer(e, "strong");
  });
  // Google Docs entoure tout d'un <b> qui n'est pas en gras.
  doc.body.querySelectorAll<HTMLElement>("b").forEach((e) => {
    if (/^(normal|400)$/.test(e.style.fontWeight)) e.replaceWith(...Array.from(e.childNodes));
  });
  // L'habillage d'origine disparaît (les classes du site sont gardées).
  doc.body.querySelectorAll("*").forEach((e) => {
    if (e.tagName !== "FIGURE") e.removeAttribute("style");
    if (!/^(rt|img)-/.test(e.getAttribute("class") ?? "")) e.removeAttribute("class");
  });
  // Du plus profond au moins profond : titres ramenés aux niveaux du site, <div> sans bloc → paragraphe.
  Array.from(doc.body.querySelectorAll("*"))
    .reverse()
    .forEach((e) => {
      if (TITRES[e.tagName]) remplacer(e, TITRES[e.tagName]);
      else if (/^(DIV|SECTION|ARTICLE)$/.test(e.tagName) && !e.querySelector(BLOCS) && e.textContent?.trim()) remplacer(e, "p");
    });
  return doc.body.innerHTML;
}
