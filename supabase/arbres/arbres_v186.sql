-- arbres_v186 : 1 photo libre (Stefan Uroš III Dečanski), page Wikipédia italienne, relue, déjà cadrée.
-- Ligne = id(8 car.)|fichier Commons (* = original, image plus petite que 500 px)|licence|Wikidata|cadrage (c = image entière, sinon % vertical).
-- Ne remplit que les fiches sans photo. Aucune suppression. Sources : docs/sources/arbres-photos.md.
with raw as (select split_part(l,'|',1) i, split_part(l,'|',2) f, split_part(l,'|',3) lic, split_part(l,'|',4) q, split_part(l,'|',5) k from unnest(string_to_array($r$a5c822ee|Stefan_Uroš_III.jpg|CC BY 4.0|wp:it|15$r$, E'\n')) as t(l) where l<>''),
e as (select raw.*, case when left(f,1)='*' then substr(f,2) else f end fn, left(f,1)='*' o from raw),
h as (select e.*, md5(fn) m, (select string_agg(case when c ~ '^[A-Za-z0-9_.~-]$' then c else (select string_agg('%'||lpad(upper(to_hex(get_byte(b,n))),2,'0'),'' order by n) from (select convert_to(c,'UTF8') b) x, generate_series(0,octet_length(convert_to(c,'UTF8'))-1) n) end,'' order by ord) from regexp_split_to_table(fn,'') with ordinality as t(c,ord)) enc from e)
update public.genealogy_members g set photo_url = 'https://upload.wikimedia.org/wikipedia/commons/' || case when h.o then left(h.m,1)||'/'||left(h.m,2)||'/'||h.enc else 'thumb/'||left(h.m,1)||'/'||left(h.m,2)||'/'||h.enc||'/500px-'||h.enc end || '#cadre=' || case when h.k='c' then 'contain' else '50,'||h.k end
from h where left(g.id::text,8)=h.i and g.photo_url is null;
