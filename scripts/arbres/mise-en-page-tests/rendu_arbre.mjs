// Calcule la disposition d'UN arbre (membres + membres venus d'ailleurs) et écrit un JSON pour dessin (rendu_arbre.py).
// Usage : node rendu_arbre.mjs /tmp/arbres_all.json "<morceau du nom>" /tmp/un_arbre_out.json [module.mjs]
import fs from 'fs';
const [,, inF, nom, outF, mod] = process.argv;
const M0=await import(mod ? mod : './fam.mjs'); const {guessFemale, FAMILY_DEFAULTS}=M0; const computeFamilyLayout=(n,r)=>(M0.computeLayeredLayout?M0.computeLayeredLayout(n,r,FAMILY_DEFAULTS):M0.computeFamilyLayout(n,r));
const d=JSON.parse(fs.readFileSync(inF,'utf8'));
const tree=nom.startsWith('#')?d.trees.find(t=>t[0].startsWith(nom.slice(1))):nom.startsWith('=')?d.trees.find(t=>t[1]===nom.slice(1)):d.trees.find(t=>t[1].toLowerCase().includes(nom.toLowerCase()));
const info=new Map(d.members.map(m=>[m[0],m]));
const ids=d.members.filter(m=>m[1]===tree[0]).map(m=>m[0]);
const set=new Set(ids), all=new Set(ids);
const rels=d.rels.filter(r=>r[2]==='parent'||r[2]==='spouse');
for(const r of rels){const a=set.has(r[0]),b=set.has(r[1]);if(a&&!b&&info.has(r[1]))all.add(r[1]);if(b&&!a&&info.has(r[0]))all.add(r[0]);}
const rr=rels.filter(r=>all.has(r[0])&&all.has(r[1])).map(r=>({a:r[0],b:r[1],type:r[2]}));
const nodes=[...all].map(id=>({id,birth:info.get(id)[2],name:info.get(id)[3],female:guessFemale(info.get(id)[3],null)}));
const res=computeFamilyLayout(nodes,rr);
fs.writeFileSync(outF,JSON.stringify({tree:tree[1],nodes:nodes.map(n=>({id:n.id,name:n.name,birth:n.birth,local:set.has(n.id),x:res.pos.get(n.id).x,y:res.pos.get(n.id).y})),rels:rr}));
console.log(tree[1],nodes.length,'dont étrangers',nodes.length-ids.length);
