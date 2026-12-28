// Fonction serveur « connexion » (Supabase Edge Function, Deno). Voir docs/specs/comptes.md.
// Rôle : permettre de se connecter / demander un nouveau mot de passe avec un NOM D'UTILISATEUR ou un MAIL,
// sans jamais renvoyer le mail d'un compte au navigateur. Réponses volontairement identiques pour
// « compte inconnu » et « mauvais mot de passe ».
// Déploiement : verify_jwt = false (la personne n'est pas encore connectée). Aucun secret dans ce fichier :
// SUPABASE_URL, SUPABASE_ANON_KEY et SUPABASE_SERVICE_ROLE_KEY sont fournis par Supabase à la fonction.
import { createClient } from "npm:@supabase/supabase-js@2";

const URL_BASE = Deno.env.get("SUPABASE_URL")!;
const ANON = Deno.env.get("SUPABASE_ANON_KEY")!;
const SERVICE = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const ORIGINES = (Deno.env.get("ORIGINES_AUTORISEES") ??
  "https://gryfenfer123.github.io,http://localhost:5173,http://localhost:4173").split(",").map((s) => s.trim());

function cors(req: Request) {
  const o = req.headers.get("origin") ?? "";
  return {
    "Access-Control-Allow-Origin": ORIGINES.includes(o) ? o : ORIGINES[0],
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Vary": "Origin",
  };
}
const rep = (req: Request, status: number, corps: unknown) =>
  new Response(JSON.stringify(corps), { status, headers: { ...cors(req), "Content-Type": "application/json" } });

async function emailDe(identifiant: string): Promise<string | null> {
  if (identifiant.includes("@")) return identifiant.toLowerCase();
  const service = createClient(URL_BASE, SERVICE, { auth: { persistSession: false } });
  const { data, error } = await service.rpc("email_de_identifiant", { p_nom: identifiant });
  return error || !data ? null : String(data);
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors(req) });
  if (req.method !== "POST") return rep(req, 405, { erreur: "methode" });
  let b: { action?: string; identifiant?: string; motDePasse?: string; redirectTo?: string };
  try { b = await req.json(); } catch { return rep(req, 400, { erreur: "requete" }); }
  const identifiant = String(b.identifiant ?? "").trim();
  if (!identifiant || identifiant.length > 254) return rep(req, 400, { erreur: "requete" });
  const anon = createClient(URL_BASE, ANON, { auth: { persistSession: false, autoRefreshToken: false } });

  if (b.action === "connexion") {
    const mdp = String(b.motDePasse ?? "");
    if (!mdp || mdp.length > 200) return rep(req, 400, { erreur: "requete" });
    const email = await emailDe(identifiant);
    if (email) {
      const { data, error } = await anon.auth.signInWithPassword({ email, password: mdp });
      if (!error && data.session) {
        const s = data.session;
        return rep(req, 200, { session: { access_token: s.access_token, refresh_token: s.refresh_token } });
      }
      if (error && /rate limit|too many|security purposes/i.test(error.message)) return rep(req, 429, { erreur: "trop_de_tentatives" });
    }
    return rep(req, 401, { erreur: "identifiants" });
  }

  if (b.action === "oubli") {
    const email = await emailDe(identifiant);
    if (email) {
      const redirectTo = typeof b.redirectTo === "string" && ORIGINES.some((o) => b.redirectTo!.startsWith(o)) ? b.redirectTo : undefined;
      await anon.auth.resetPasswordForEmail(email, { redirectTo });
    }
    return rep(req, 200, { ok: true }); // même réponse que le compte existe ou non
  }
  return rep(req, 400, { erreur: "action" });
});
