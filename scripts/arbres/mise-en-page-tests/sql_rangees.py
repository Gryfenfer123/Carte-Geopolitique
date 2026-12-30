# Écrit supabase/arbres/arbres_vN.sql (positions des membres + positions « étrangères ») à partir de /tmp/rangees.json.
# Usage : python3 sql_rangees.py <N> /tmp/arbres_frais.json /tmp/rangees.json
import json,sys
N,inF,layF=sys.argv[1],sys.argv[2],sys.argv[3]
d=json.load(open(inF)); lay=json.load(open(layF))
ids=[m[0] for m in d['members']]; assert ids==sorted(ids)
rn={i:k+1 for k,i in enumerate(ids)}
rep={}
for m in d['members']: rep.setdefault(m[1],rn[m[0]])
cells=[]
for i in ids:
    p=lay['local'].get(i); cells.append('n' if p is None else '%d,%d'%(p[0],p[1]))
def chunks(items,limit=11500):
    cur=[];ln=0
    for it in items:
        if ln+len(it)+1>limit and cur: yield cur; cur=[];ln=0
        cur.append(it); ln+=len(it)+1
    if cur: yield cur
out=[]
hdr=f"""-- arbres_v{N} : nouvelle disposition « par rangées » de TOUS les arbres (src/genealogyLayered.ts), demande n°6 de Martin (« reprendre en profondeur »).
-- Pourquoi : la disposition v191/v192 ne tenait compte que d'un parent par bloc : mariages entre cousins = très longs traits,
-- arbres jusqu'à 50 000 px de large. Ici tous les liens parent→enfant comptent ; familles liées voisines.
-- Effets : pos_x/pos_y des membres et positions des membres venus d'autres arbres (genealogy_foreign_states).
-- Aucune suppression. Sauvegarde AVANT : tables arbres_v{N}_sauvegarde_pos (membres) et arbres_v{N}_sauvegarde_foreign (positions étrangères).
-- Idempotente. Générée par scripts/arbres/mise-en-page-tests/relayout_rangees.mjs + sql_rangees.py.
create table if not exists public.arbres_v{N}_sauvegarde_pos as select id, pos_x, pos_y from public.genealogy_members where owner_type='entry';
create table if not exists public.arbres_v{N}_sauvegarde_foreign as select * from public.genealogy_foreign_states;
"""
out.append(('backup',hdr))
off=0
for k,c in enumerate(chunks(cells)):
    data=';'.join(c)
    q=f"with ids as (select id, row_number() over (order by id) rn from public.genealogy_members where owner_type='entry'), v as (select {off}+o as rn, t from unnest(string_to_array('{data}', ';')) with ordinality as u(t,o)) update public.genealogy_members m set pos_x = split_part(v.t,',',1)::double precision, pos_y = split_part(v.t,',',2)::double precision from ids join v on v.rn = ids.rn where m.id = ids.id and v.t <> 'n';"
    out.append((f'L{k}',q)); off+=len(c)
fc=[f"{rn[m]},{rep[t]},{x},{y}" for t,m,x,y in lay['foreign']]
for k,c in enumerate(chunks(fc,11000)):
    data=';'.join(c)
    q=f"with ids as (select id, owner_id, row_number() over (order by id) rn from public.genealogy_members where owner_type='entry'), v as (select string_to_array(t,',') a from unnest(string_to_array('{data}', ';')) t) insert into public.genealogy_foreign_states (member_id, owner_type, owner_id, pos_x, pos_y) select mi.id, 'entry', ti.owner_id, v.a[3]::double precision, v.a[4]::double precision from v join ids mi on mi.rn=v.a[1]::int join ids ti on ti.rn=v.a[2]::int on conflict (member_id, owner_type, owner_id) do update set pos_x=excluded.pos_x, pos_y=excluded.pos_y;"
    out.append((f'F{k}',q))
with open(f'/home/claude/carte-geopolitique/supabase/arbres/arbres_v{N}.sql','w') as f:
    for name,q in out:
        f.write(q if name=='backup' else f'-- morceau {name}\n{q}\n')
    f.write(f"\n-- Exécutée en {len(out)-1} morceaux ({', '.join(n for n,_ in out[1:])}).\n")
for name,q in out: open(f'/tmp/v{N}_{name}.sql','w').write(q)
print([ (n,len(q)) for n,q in out])
