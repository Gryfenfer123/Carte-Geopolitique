// Lecture COMPLÈTE d'une grande table (optimisation du 2026-12-25).
// Supabase ne renvoie que 1 000 lignes par demande, sans erreur : au-delà, la
// recherche et les liens automatiques ignoraient silencieusement le reste.
// On lit par pages, plusieurs à la fois. La requête doit avoir un ordre stable.

export const PAGE_SIZE = 1000;
const PARALLEL = 4;

type PageResult = { data: unknown; error: unknown };

export async function fetchAll<T>(
  page: (from: number, to: number) => PromiseLike<PageResult>
): Promise<{ data: T[]; error: unknown }> {
  const out: T[] = [];
  for (let start = 0; ; start += PARALLEL * PAGE_SIZE) {
    const results = await Promise.all(
      Array.from({ length: PARALLEL }, (_, i) => {
        const from = start + i * PAGE_SIZE;
        return page(from, from + PAGE_SIZE - 1);
      })
    );
    for (const r of results) {
      if (r.error) return { data: out, error: r.error };
      const rows = (r.data || []) as T[];
      out.push(...rows);
      if (rows.length < PAGE_SIZE) return { data: out, error: null };
    }
  }
}
