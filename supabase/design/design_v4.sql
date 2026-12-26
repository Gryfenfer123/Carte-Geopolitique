-- design_v4 — retire les langues non officielles qui ne sont pas extrêmement présentes (demande de Martin, 2026-12-26).
-- Garde-fou : une ligne n'est modifiée que si son texte actuel est exactement celui de design_v2. Ne supprime aucune ligne.
update public.countries as c
   set key_info = v.nouveau
  from (values
    ('AND', '33197d84702adf8e13c3c8f04add3efc', E'Monnaie : Euro\nFête nationale : 8 septembre \nLangue(s) parlée(s) : Catalan'),
    ('EST', '5bcf7c68a118c986f578b1d40294fa07', E'Monnaie : Euro\nFête nationale : 24 février \nLangue(s) parlées : Estonien'),
    ('LVA', '2d0c16ca00c4fe07aa8046763d4fcea0', E'Monnaie : Euro\nFête nationale : 18 novembre \nLangue(s) parlée(s) : Letton'),
    ('MNE', 'fdfd9c3a1910dc1c9ee87786fb6d7a4a', E'Monnaie : Euro\nFête nationale : 13 juillet \nLangue(s) parlée(s) : Monténégrin'),
    ('LUX', 'f6d431f5a86002bc289989d309b83b0f', E'Monnaie : Euro\nFête nationale : 23 juin \nLangue(s) parlée(s) : Luxembourgeois, Français, Allemand'),
    ('AGO', 'ab6876256210991198fb2e359952f03d', E'Monnaie : Kwanza\nFête nationale : 11 novembre\nLangue(s) parlée(s) : Portugais'),
    ('BEN', '8f9954c151b44d2cc6c019b72653cbad', E'Monnaie : Franc CFA (BCEAO)\nFête nationale : 1er août\nLangue(s) parlée(s) : Français'),
    ('BFA', '1d7a3de4eb764dc267267bdce9c047b3', E'Monnaie : Franc CFA (BCEAO)\nFête nationale : 11 décembre\nLangue(s) parlée(s) : Français'),
    ('COG', '0237bd2e6235760822f4bc9c7744cbcc', E'Monnaie : Franc CFA (BEAC)\nFête nationale : 15 août\nLangue(s) parlée(s) : Français'),
    ('DJI', '55eafbc06c468e64843945e2ce2ddb3d', E'Monnaie : Franc djiboutien\nFête nationale : 27 juin\nLangue(s) parlée(s) : Français, Arabe'),
    ('GAB', '049ba87772ca87e197c1677b4129e11c', E'Monnaie : Franc CFA (BEAC)\nFête nationale : 17 août\nLangue(s) parlée(s) : Français'),
    ('IDN', '8de0f416d144799226798a20b370c894', E'Monnaie : Roupie indonésienne\nFête nationale : 17 août\nLangue(s) parlée(s) : Indonésien'),
    ('IRN', '911a82e513bab4a44553e84e8430421b', E'Monnaie : Riyal iranien\nFête nationale : 11 février\nLangue(s) parlée(s) : Persan'),
    ('MOZ', '310d96a86c583415b9653bb52f70f896', E'Monnaie : Metical\nFête nationale : 25 juin\nLangue(s) parlée(s) : Portugais'),
    ('ZMB', 'cd5808c46dd573dda09e0da5b03c289c', E'Monnaie : Kwacha zambien\nFête nationale : 24 octobre\nLangue(s) parlée(s) : Anglais'),
    ('BLZ', 'e89e01152aa78f61a51444a3e3539c89', E'Monnaie : Dollar bélizéen\nFête nationale : 21 septembre\nLangue(s) parlée(s) : Anglais, Espagnol'),
    ('BTN', '39f12201893aa94165e6dbbfd304bd82', E'Monnaie : Ngultrum, Roupie indienne\nFête nationale : 17 décembre\nLangue(s) parlée(s) : Dzongkha'),
    ('MYS', 'bba94f16d94972cc76e56e3017d3f136', E'Monnaie : Ringgit\nFête nationale : 31 août\nLangue(s) parlée(s) : Malais'),
    ('PAK', '11b8a316c3889262661f3cf16a5639dc', E'Monnaie : Roupie pakistanaise\nFête nationale : 23 mars\nLangue(s) parlée(s) : Ourdou, Anglais'),
    ('UGA', 'fa05b65c49f7c2ab2b5c03f33e4dd7f7', E'Monnaie : Shilling ougandais\nFête nationale : 9 octobre\nLangue(s) parlée(s) : Anglais, Swahili'),
    ('QAT', '0447e179050cc0efe7cf0f0facc4448a', E'Monnaie : Riyal qatari\nFête nationale : 18 décembre\nLangue(s) parlée(s) : Arabe'),
    ('SSD', '178517d525a39b6bbef5cd29545d56c9', E'Monnaie : Livre sud-soudanaise\nFête nationale : 9 juillet\nLangue(s) parlée(s) : Anglais'),
    ('MDV', '22b130698ee2e71b4a7d27741cf6a4f7', E'Monnaie : Rufiyaa\nFête nationale : 26 juillet\nLangue(s) parlée(s) : Maldivien'),
    ('IND', 'bf32c526387d0be5316925585fa013cf', E'Monnaie : Roupie indienne\nFête nationale : 26 janvier\nLangue(s) parlée(s) : Hindi, Anglais')
  ) as v(id, empreinte, nouveau)
 where c.id = v.id and md5(c.key_info) = v.empreinte;
