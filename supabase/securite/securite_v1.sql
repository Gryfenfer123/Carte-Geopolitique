-- securite_v1 (2026-12-29) — prérequis : schéma existant avec le dossier de stockage « dossier-photos ».
-- Limite les fichiers envoyés : 5 Mo maximum, images matricielles seulement. Les fichiers déjà en ligne ne sont pas touchés.
-- Retour arrière : update storage.buckets set file_size_limit = null, allowed_mime_types = null where id = 'dossier-photos';
update storage.buckets
set file_size_limit = 5242880,
    allowed_mime_types = array['image/jpeg','image/png','image/webp','image/gif','image/avif']
where id = 'dossier-photos';
