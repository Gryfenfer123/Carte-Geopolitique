// Comptes : appels à la fonction serveur « connexion » (supabase/functions/connexion). Voir docs/specs/comptes.md.
import { avecDelai } from "../inscription";

const BASE = (import.meta.env.VITE_SUPABASE_URL as string | undefined) ?? "";
const CLE = (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined) ?? "";

export type ReponseServeur =
  | { ok: true; session?: { access_token: string; refresh_token: string } }
  | { ok: false; code: string };

async function appeler(corps: Record<string, unknown>): Promise<ReponseServeur> {
  try {
    const r = await avecDelai(
      fetch(`${BASE}/functions/v1/connexion`, {
        method: "POST",
        headers: { "Content-Type": "application/json", apikey: CLE, Authorization: `Bearer ${CLE}` },
        body: JSON.stringify(corps),
      }),
      20000,
    );
    const d = (await r.json().catch(() => ({}))) as { erreur?: string; session?: { access_token: string; refresh_token: string } };
    if (r.ok) return { ok: true, session: d.session };
    return { ok: false, code: d.erreur ?? "serveur" };
  } catch {
    return { ok: false, code: "reseau" };
  }
}

export const connexionServeur = (identifiant: string, motDePasse: string) =>
  appeler({ action: "connexion", identifiant, motDePasse });

export const oubliServeur = (identifiant: string, redirectTo: string) =>
  appeler({ action: "oubli", identifiant, redirectTo });
