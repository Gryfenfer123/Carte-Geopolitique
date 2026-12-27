// Disposition « famille » de chaque arbre, AVEC les membres venus d'autres arbres (conjoints, parents ou enfants liés
// à un membre local) : ils sont posés à côté de leur proche dans la même grille, et leur position est enregistrée
// pour CET arbre (genealogy_foreign_states).
// Sortie : { local: {id:[x,y]}, foreign: [[tree, member, x, y], ...] } (foreign trié par arbre puis membre, ordre « C »).
import fs from 'fs';
import {computeFamilyLayout, guessFemale} from './fam.mjs';
const [,, inF, outF] = process.argv;
const d=JSON.parse(fs.readFileSync(inF,'utf8'));
const treeOf=new Map(d.members.map(m=>[m[0],m[1]]));
const info=new Map(d.members.map(m=>[m[0],m]));
const byTree=new Map(); for(const m of d.members){(byTree.get(m[1])||byTree.set(m[1],[]).get(m[1])).push(m[0]);}
const rels=d.rels.filter(r=>r[2]==='parent'||r[2]==='spouse');
const local={}, foreign=[]; let nForeign=0;
for(const [tid,ids] of [...byTree].sort((a,b)=>a[0]<b[0]?-1:1)){
  if(ids.length<2) continue;
  const set=new Set(ids); const fset=new Set();
  for(const r of rels){ const a=set.has(r[0]), b=set.has(r[1]); if(a&&!b&&treeOf.has(r[1])) fset.add(r[1]); if(b&&!a&&treeOf.has(r[0])) fset.add(r[0]); }
  const all=new Set([...ids,...fset]);
  const rr=rels.filter(r=>all.has(r[0])&&all.has(r[1])).map(r=>({a:r[0],b:r[1],type:r[2]}));
  const nodes=[...all].map(id=>({id,birth:info.get(id)[2],name:info.get(id)[3],female:guessFemale(info.get(id)[3],null)}));
  const res=computeFamilyLayout(nodes,rr);
  for(const id of ids){const p=res.pos.get(id); local[id]=[Math.round(p.x),Math.round(p.y)];}
  for(const f of fset){const p=res.pos.get(f); foreign.push([tid,f,Math.round(p.x),Math.round(p.y)]);}
}
foreign.sort((a,b)=>a[0]<b[0]?-1:a[0]>b[0]?1:a[1]<b[1]?-1:a[1]>b[1]?1:0);
fs.writeFileSync(outF,JSON.stringify({local,foreign}));
console.log('locaux',Object.keys(local).length,'étrangers',foreign.length);
