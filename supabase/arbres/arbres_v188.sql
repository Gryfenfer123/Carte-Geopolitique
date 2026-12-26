-- arbres_v188 : arbre des Ottomans — les 20 mères de sultans connues (19 femmes de la liste « Vâlide Sultan » de l'encyclopédie TDV + Handan), reliées à leur fils et à leur époux.
-- Source de référence : TDV İslâm Ansiklopedisi, article « Vâlide Sultan » (liste des 23 mères de sultans), plus les articles individuels cités dans la fiche de chaque femme.
-- Dates : seules celles écrites dans une source lue sont saisies (naissances estimées laissées vides). Identité des mères des 5 premiers sultans : discutée, voir bio.
-- Ajouts uniquement, idempotent (rejouable sans doublon). Rien n'est supprimé.

do $$ declare adm constant uuid := '96d2f891-6b9e-4967-89ed-18f83270ef28'; ent constant text := 'f4f752a8-3d2c-516d-bf05-4a116772abca'; r record; h uuid; hx int; hy int; s uuid; s8 text; k int; begin
  for r in select * from (values
('49efac64-8898-50d1-a1a1-ead934a46f1c','Mal Hatun',null,'Mère d''Orhan Ier','Source : TDV İslâm Ansiklopedisi, article « Vâlide Sultan » (https://islamansiklopedisi.org.tr/valide-sultan). Identité des mères des premiers sultans discutée par les historiens ; nous suivons la liste de l''encyclopédie TDV.','fbfb55f4','44bd33d8'),
('6a550a24-fce6-5ea9-8601-5abfd8a7fe50','Nilüfer Hatun',null,'Mère de Mourad Ier','Source : TDV İslâm Ansiklopedisi, article « Vâlide Sultan » (https://islamansiklopedisi.org.tr/valide-sultan). Identité discutée ; suit la liste TDV.','44bd33d8','46db7c56'),
('f80deee0-63f9-5f4a-a0c9-101fcaf6fdcf','Devlet Hatun',null,'Mère de Mehmed Ier','Source : TDV İslâm Ansiklopedisi, article « Vâlide Sultan » (https://islamansiklopedisi.org.tr/valide-sultan). Identité discutée ; suit la liste TDV.','95cba0fc','cf3813ae'),
('b80eff1d-a2ab-58e3-aa70-e2f64b064b90','Hümâ Hatun',null,'Mère de Mehmed II le Conquérant','Source : TDV İslâm Ansiklopedisi, article « Vâlide Sultan » (https://islamansiklopedisi.org.tr/valide-sultan). Identité discutée ; suit la liste TDV.','4daa3092','eef84b46'),
('464a1c46-aa22-5aac-9e73-f84149e984ea','Gülbahar Hatun',null,'Mère de Bayezid II','Source : TDV İslâm Ansiklopedisi, article « Vâlide Sultan » (https://islamansiklopedisi.org.tr/valide-sultan). Identité discutée (Gülbahar ou Mükrime selon les auteurs) ; suit la liste TDV.','eef84b46','82e03574'),
('08d87ee0-0aa6-537d-9080-8b60d3694d3c','Ayşe Hafsa Sultan',1534,'Mère de Soliman Ier le Magnifique, vâlide sultan','Source : TDV İslâm Ansiklopedisi, article « Vâlide Sultan » (https://islamansiklopedisi.org.tr/valide-sultan). TDV, article « Hafsa Sultan » : morte le 19 mars 1534 ; naissance non donnée.','8ce3b7ed','b94a1745'),
('e53b61c3-7b14-5942-8194-7cae3cd4a53e','Safiye Sultan',1619,'Épouse de Mourad III, mère de Mehmed III, vâlide sultan','Source : TDV İslâm Ansiklopedisi, article « Vâlide Sultan » (https://islamansiklopedisi.org.tr/valide-sultan). TDV, article « Safiye Sultan » : morte en janvier 1619 ; naissance vers 1550 (estimation) non saisie.','7bc5f8ea','9b78c578'),
('3d170f90-ac9c-5178-93c0-ff015b877a9c','Handan Sultan',1605,'Épouse de Mehmed III, mère d''Ahmed Ier, vâlide sultan','Source : TDV İslâm Ansiklopedisi, article « Vâlide Sultan » (https://islamansiklopedisi.org.tr/valide-sultan). Mort en 1605 : Börekçi, « A Queen-Mother at Work: On Handan Sultan… » (https://dergipark.org.tr/en/download/article-file/1733853).','9b78c578','45d0c580'),
('1df6a877-9956-56a1-b07d-f0ca95080263','Mahfirûz Hatice Sultan',null,'Mère d''Osman II','Source : TDV İslâm Ansiklopedisi, article « Vâlide Sultan » (https://islamansiklopedisi.org.tr/valide-sultan). Liste TDV.','45d0c580','30d3053a'),
('edf3b075-4726-501c-864c-8c9dfa998d90','Hatice Turhan Sultan',1683,'Épouse d''Ibrahim Ier, mère de Mehmed IV, vâlide sultan, régente','Source : TDV İslâm Ansiklopedisi, article « Vâlide Sultan » (https://islamansiklopedisi.org.tr/valide-sultan). TDV, article « Turhan Sultan » : morte en 1683 (Edirne) ; naissance 1627 « dit-on », non saisie.','be64783e','30304cc6'),
('a86c43e8-c7f1-5fab-913e-7a7702573329','Sâliha Dilâşûb Sultan',null,'Épouse d''Ibrahim Ier, mère de Soliman II','Source : TDV İslâm Ansiklopedisi, article « Vâlide Sultan » (https://islamansiklopedisi.org.tr/valide-sultan). Liste TDV.','be64783e','672b0838'),
('a2a7c05e-01e7-5433-a9e8-9a575924b684','Râbia Gülnûş Emetullah Sultan',1715,'Épouse de Mehmed IV, mère de Mustafa II et d''Ahmed III, vâlide sultan','Source : TDV İslâm Ansiklopedisi, article « Vâlide Sultan » (https://islamansiklopedisi.org.tr/valide-sultan). Morte en 1715 : TDV, article « Atik Vâlide Sultan Külliyesi » (https://islamansiklopedisi.org.tr/atik-valide-sultan-kulliyesi).','30304cc6','5dbefe08,2f877346'),
('a632d858-8437-58b8-a10c-06237a439517','Sâliha Sultan',1739,'Épouse de Mustafa II, mère de Mahmud Ier, vâlide sultan','Source : TDV İslâm Ansiklopedisi, article « Vâlide Sultan » (https://islamansiklopedisi.org.tr/valide-sultan). TDV, article « Sâliha Sultan » : morte le 21 septembre 1739.','5dbefe08','c9fe0838'),
('687c490c-d109-5d45-b067-03b226ebf83d','Şehsuvar Sultan',null,'Épouse de Mustafa II, mère d''Osman III','Source : TDV İslâm Ansiklopedisi, article « Vâlide Sultan » (https://islamansiklopedisi.org.tr/valide-sultan). Liste TDV.','5dbefe08','71056714'),
('2cd3e2c5-5c09-5821-b0d3-53abef309b1f','Mihrişah Sultan (mère de Selim III)',null,'Épouse de Mustafa III, mère de Selim III, vâlide sultan','Source : TDV İslâm Ansiklopedisi, article « Vâlide Sultan » (https://islamansiklopedisi.org.tr/valide-sultan). Liste TDV.','d1fcf9e8','6b8f7878'),
('da85a49d-92d1-5a4d-b84e-1e6ec6810d73','Ayşe Sîneperver Sultan',null,'Épouse d''Abdülhamid Ier, mère de Mustafa IV','Source : TDV İslâm Ansiklopedisi, article « Vâlide Sultan » (https://islamansiklopedisi.org.tr/valide-sultan). Liste TDV.','1bfc8c10','cb563f38'),
('3ee2ae34-b0ae-5371-933a-d3f0565281b5','Nakşidil Sultan',1817,'Épouse d''Abdülhamid Ier, mère de Mahmud II, vâlide sultan','Source : TDV İslâm Ansiklopedisi, article « Vâlide Sultan » (https://islamansiklopedisi.org.tr/valide-sultan). TDV, article « Nakşidil Sultan » : morte le 6 septembre 1817 ; naissance non donnée.','1bfc8c10','0af31369'),
('80f76762-e256-5bf7-8326-b99cab745a97','Bezmiâlem Sultan',1853,'Épouse de Mahmud II, mère d''Abdülmecid Ier, vâlide sultan','Source : TDV İslâm Ansiklopedisi, article « Vâlide Sultan » (https://islamansiklopedisi.org.tr/valide-sultan). TDV, article « Bezmiâlem Vâlide Sultan » : morte en 1853 (palais de Beşiktaş) ; naissance inconnue.','0af31369','fd96c722'),
('987768ec-63bb-56d3-b013-9022a8701fd6','Pertevniyal Sultan',1884,'Épouse de Mahmud II, mère d''Abdülaziz, vâlide sultan','Source : TDV İslâm Ansiklopedisi, article « Vâlide Sultan » (https://islamansiklopedisi.org.tr/valide-sultan). TDV, article « Pertevniyal Vâlide Sultan » : morte le 26 janvier 1884 (d''autres sources donnent 1883 : à revoir).','0af31369','251cb877'),
('4a60c278-33b3-5431-8b76-04c65f815800','Şevkiefser Sultan',null,'Épouse d''Abdülmecid Ier, mère de Mourad V, vâlide sultan','Source : TDV İslâm Ansiklopedisi, article « Vâlide Sultan » (https://islamansiklopedisi.org.tr/valide-sultan). Liste TDV.','fd96c722','a8278c4a')
  ) as v(wid,nm,dth,ttl,bio,h8,sons) loop
    select id,pos_x,pos_y into h,hx,hy from public.genealogy_members where owner_id=ent and left(id::text,8)=r.h8;
    if h is null then raise exception 'Époux % introuvable', r.h8; end if;
    select count(*) into k from public.genealogy_relations where relation_type='spouse' and (member_a_id=h or member_b_id=h);
    if not exists (select 1 from public.genealogy_members where id=r.wid::uuid) then
      insert into public.genealogy_members (id,owner_type,owner_id,name,photo_url,birth_year,death_year,title,dynasty,bio,pos_x,pos_y,created_by,is_leader)
      values (r.wid::uuid,'entry',ent,r.nm,null,null,r.dth,r.ttl,'Ottomans',r.bio,hx+490*(1-2*(k%2)),hy,adm,false);
    end if;
    if not exists (select 1 from public.genealogy_relations where relation_type='spouse' and member_a_id=h and member_b_id=r.wid::uuid) then
      insert into public.genealogy_relations (member_a_id,member_b_id,relation_type,created_by) values (h,r.wid::uuid,'spouse',adm);
    end if;
    foreach s8 in array string_to_array(r.sons,',') loop
      select id into s from public.genealogy_members where owner_id=ent and left(id::text,8)=s8;
      if s is null then raise exception 'Fils % introuvable', s8; end if;
      if not exists (select 1 from public.genealogy_relations where relation_type='parent' and member_a_id=r.wid::uuid and member_b_id=s) then
        insert into public.genealogy_relations (member_a_id,member_b_id,relation_type,created_by) values (r.wid::uuid,s,'parent',adm);
      end if;
    end loop;
  end loop;
end $$;
