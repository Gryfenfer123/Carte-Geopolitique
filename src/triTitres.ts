// Classement alphabétique français des titres : « É » se range avec « E », majuscules et minuscules sont égales,
// « 2 » passe avant « 10 ». Logique pure.
const collateur = new Intl.Collator("fr", { sensitivity: "base", numeric: true });
export const comparerTitres = (a: string, b: string): number => collateur.compare(a.trim(), b.trim());
