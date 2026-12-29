import type { SupabaseClient } from "@supabase/supabase-js";
import { appliquerPreferences } from "./appliquer";
import { suivreCompte, suivrePreferences } from "./stockage";

/** À appeler une fois au démarrage (main.ts). */
export function initPreferences(supabase: SupabaseClient): void {
  suivreCompte(supabase);
  suivrePreferences(appliquerPreferences);
}
