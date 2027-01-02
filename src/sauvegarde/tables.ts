// Tables copiées par la sauvegarde. Une nouvelle table doit être ajoutée ici (scripts/securite/test-sauvegarde.mjs le vérifie).
export const TABLES = [
  "actualites", "app_settings", "astro_fiches", "carte_fiches", "carte_notes", "consentements", "contributions", "countries", "country_leaders", "country_links",
  "demandes_contributeur", "demandes_retrait", "devises", "devises_etat", "dossier_categories", "dossier_entries", "dossier_sections",
  "favorite_boards", "fiches_elements", "genealogy_foreign_states", "genealogy_legend_items", "genealogy_member_statuses",
  "genealogy_members", "genealogy_relations", "group_categories", "group_members", "groups", "historical_territory_links",
  "indicator_categories", "indicator_values", "indicators", "journal_modifications", "map_features", "profiles", "role_changes",
  "signalements", "site_sources", "sources_images", "taux_devises", "timeline_categories", "timeline_event_fiches", "timeline_events", "timeline_items",
  "timeline_placements", "timeline_reigns", "versions_contenu",
];

// Anciennes copies de travail faites par des migrations : volontairement hors sauvegarde.
export const IGNOREES = /^(arbres_v\d+_sauvegarde_|dossiers_v\d+_sauvegarde$|.*_pos_v\d+$|images_remplacees$|tentatives_connexion$)/;
