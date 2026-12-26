-- arbres_v184 : retire un lien d'image mort (le fichier Commons a été supprimé) pour que la fiche affiche les initiales.
-- Fiche : Jacques de Monaco (8b479f16). Ancien lien conservé ici pour mémoire :
--   https://upload.wikimedia.org/wikipedia/commons/thumb/5/54/S.A.S._le_Prince_h%C3%A9r%C3%A9ditaire_Jacques_de_Monaco.jpg/500px-S.A.S._le_Prince_h%C3%A9r%C3%A9ditaire_Jacques_de_Monaco.jpg
-- Aucune image libre trouvée pour remplacer (Wikidata Q18616043 n'a pas de P18). Ne touche qu'à cette fiche.
update public.genealogy_members
set photo_url = null
where left(id::text,8) = '8b479f16'
  and photo_url like '%S.A.S._le_Prince_h%C3%A9r%C3%A9ditaire_Jacques_de_Monaco.jpg%';
