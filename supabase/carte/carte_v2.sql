-- carte_v2 (2026-12-29) : les ports sont dessinés par une ancre bleue (demande de Martin).
-- L'ancien jaune était enregistré dans les couleurs du site (app_settings « appearance ») et primait sur le bleu.
-- Idempotent ; ne touche qu'à la couleur des ports, et seulement si elle vaut encore l'ancien jaune. Aucune donnée portuaire.
update app_settings
set value = jsonb_set(value, '{mapColors,port}', '"#1d6fd1"')
where id = 'appearance' and lower(value #>> '{mapColors,port}') = '#ffd166';
