// Repérage des noms à transformer en liens dans un texte (logique pure).
// Remplace une expression régulière géante (un « ou » de plus de 10 000 noms),
// reconstruite à chaque texte affiché. Même règle qu'avant : nom entier
// (frontières de mot \b), casse ignorée, le nom le plus long l'emporte.

export type Matcher<T> = { byFirst: Map<string, { key: string; item: T }[]> };
export type Match<T> = { index: number; length: number; item: T };

const WORD = /[\p{L}\p{N}_]/u; // lettres accentuées comprises, sinon « Écosse » ou « États-Unis » ne sont jamais trouvés
const isWord = (c: string | undefined) => c !== undefined && WORD.test(c);
const isBoundary = (s: string, i: number) => isWord(s[i - 1]) !== isWord(s[i]);
// Minuscule caractère par caractère, pour garder les mêmes positions que le texte d'origine.
const lower = (s: string) => {
  const l = s.toLowerCase();
  return l.length === s.length ? l : Array.from(s, (c) => (c.toLowerCase().length === c.length ? c.toLowerCase() : c)).join("");
};

export function buildMatcher<T extends { label: string }>(entries: T[]): Matcher<T> {
  const byFirst: Matcher<T>["byFirst"] = new Map();
  const seen = new Set<string>();
  for (const item of entries) {
    const key = lower(item.label.trim());
    if (key.length < 3 || seen.has(key)) continue;
    seen.add(key);
    const head = key.slice(0, 3);
    const bucket = byFirst.get(head);
    if (bucket) bucket.push({ key, item });
    else byFirst.set(head, [{ key, item }]);
  }
  byFirst.forEach((b) => b.sort((a, z) => z.key.length - a.key.length));
  return { byFirst };
}

export function findMatches<T>(matcher: Matcher<T>, text: string): Match<T>[] {
  const low = lower(text);
  const out: Match<T>[] = [];
  for (let i = 0; i < low.length; ) {
    let found: Match<T> | null = null;
    if (isBoundary(text, i)) {
      for (const c of matcher.byFirst.get(low.slice(i, i + 3)) ?? []) {
        if (low.startsWith(c.key, i) && isBoundary(text, i + c.key.length)) {
          found = { index: i, length: c.key.length, item: c.item };
          break;
        }
      }
    }
    if (found) {
      out.push(found);
      i += found.length;
    } else i++;
  }
  return out;
}
