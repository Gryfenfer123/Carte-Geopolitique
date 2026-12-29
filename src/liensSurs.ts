// Une adresse enregistrée en base n'est suivie que si c'est une page web (http ou https).
// « www.… » saisi sans préfixe est complété en https. Tout le reste (« javascript: », « data: »…) devient un lien sans effet.
export function lienSur(adresse: string | null | undefined): string {
  const a = String(adresse ?? "").trim();
  if (/^www\./i.test(a)) return `https://${a}`;
  return /^https?:\/\//i.test(a) ? a : "#";
}
