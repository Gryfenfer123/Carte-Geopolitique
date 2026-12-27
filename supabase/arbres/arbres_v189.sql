-- arbres_v189 : trois ponts ottomans — Théodora Cantacuzène (Orhan), Olivera Lazarević (Bayezid Ier), Mara Branković (Mourad II).
-- Chaque femme est créée dans l'arbre de sa dynastie d'origine (qui a régné sur un pays) et reliée à son époux ottoman : elle apparaît dans l'arbre ottoman comme membre étranger.
-- Sources dans la fiche de chacune et dans docs/sources/arbres-completude.md. Dates de naissance/mort non saisies (incertaines). Ajouts uniquement, idempotent.

do $$ declare adm constant uuid := '96d2f891-6b9e-4967-89ed-18f83270ef28'; r record; w uuid; hus uuid; f uuid; m uuid; ent text; begin
  for r in select * from (values
('979d929f-8127-5374-a34f-ae3af00f7f94','Théodora Cantacuzène','Cantacuzène (Byzance)','Princesse byzantine, épouse du sultan Orhan Ier (Ottomans)','Fille de l''empereur Jean VI Cantacuzène ; mariée à Orhan à Sélymbrie en 1346 (été ou mai selon les auteurs). Sources : Belleten 88/312 (2024), « Daily Life Encounters between the Byzantines and the Ottomans » (https://belleten.gov.tr/tam-metin/3769/eng) ; Cambridge, Byzantine and Modern Greek Studies, « The court of women in early Palaiologan Byzantium » ; Greeks and Turks (Springer, https://link.springer.com/chapter/10.1007/978-1-349-05123-6_6). Naissance et mort non saisies (incertaines).','b3fbbb92',18440,10240,'44bd33d8','7bbef145',''),
('b80c9493-50e9-5058-a649-7f34f90523b8','Olivera Lazarević (Despina Hatun)','Lazarević','Princesse de Serbie, épouse du sultan Bayezid Ier (Ottomans)','Sœur de Stefan Lazarević, mariée à Bayezid Ier après Kosovo (1389 ou peu après ; date discutée). Sources : TDV İslâm Ansiklopedisi, article « Bayezid I » (https://islamansiklopedisi.org.tr/bayezid-i) ; medieval-history-atlas.com, « Stefan Lazarević » (https://medieval-history-atlas.com/people/stefan-lazarevic/) ; know-your-history.com, « Bayezid I » (fille de Lazar Hrebeljanović). Naissance et mort non saisies (incertaines).','945ce32a',1330,727,'95cba0fc','e59e539f','93c2b2ba'),
('acc7d364-604f-5b99-b191-32d2cfd33484','Mara Branković (Despina Hatun)','Branković','Princesse de Serbie, épouse du sultan Mourad II (Ottomans)','Fille du despote Đurađ Branković et d''Irène Cantacuzène ; mariée à Mourad II (accord en 1433, noces à Edirne en 1435 selon Sphrantzès). Sources : TDV İslâm Ansiklopedisi, article « Murad II » (https://islamansiklopedisi.org.tr/murad-ii), qui date l''envoi à Edirne de 1433 ; Sanidopoulos (d''après Sphrantzès), https://www.johnsanidopoulos.com/2018/05/how-marriage-could-have-prevented-fall.html. Naissance et mort non saisies (incertaines).','7b6e6a0b',1700,1746,'4daa3092','f1ad8e78','870b75fa')
  ) as v(wid,nm,dy,ttl,bio,tr,px,py,h8,f8,m8) loop
    select owner_id into ent from public.genealogy_members where left(owner_id,8)=r.tr limit 1;
    if ent is null then raise exception 'Arbre % introuvable', r.tr; end if;
    select id into hus from public.genealogy_members where left(id::text,8)=r.h8;
    select id into f from public.genealogy_members where left(id::text,8)=r.f8 and owner_id=ent;
    if hus is null or f is null then raise exception 'Époux ou père introuvable pour %', r.nm; end if;
    w := r.wid::uuid;
    if not exists (select 1 from public.genealogy_members where id=w) then
      insert into public.genealogy_members (id,owner_type,owner_id,name,photo_url,birth_year,death_year,title,dynasty,bio,pos_x,pos_y,created_by,is_leader)
      values (w,'entry',ent,r.nm,null,null,null,r.ttl,r.dy,r.bio,r.px,r.py,adm,false);
    end if;
    if not exists (select 1 from public.genealogy_relations where relation_type='spouse' and member_a_id=hus and member_b_id=w) then
      insert into public.genealogy_relations (member_a_id,member_b_id,relation_type,created_by) values (hus,w,'spouse',adm);
    end if;
    if not exists (select 1 from public.genealogy_relations where relation_type='parent' and member_a_id=f and member_b_id=w) then
      insert into public.genealogy_relations (member_a_id,member_b_id,relation_type,created_by) values (f,w,'parent',adm);
    end if;
    if r.m8 <> '' then
      select id into m from public.genealogy_members where left(id::text,8)=r.m8 and owner_id=ent;
      if m is null then raise exception 'Mère introuvable pour %', r.nm; end if;
      if not exists (select 1 from public.genealogy_relations where relation_type='parent' and member_a_id=m and member_b_id=w) then
        insert into public.genealogy_relations (member_a_id,member_b_id,relation_type,created_by) values (m,w,'parent',adm);
      end if;
    end if;
  end loop;
end $$;
