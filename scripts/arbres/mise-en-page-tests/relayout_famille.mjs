// Calcule la disposition « famille » de chaque arbre (>= 2 membres) et écrit les positions (JSON : id -> [x,y]).
import fs from 'fs';
import {computeFamilyLayout, guessFemale} from './fam.mjs';
const [,, inF, outF] = process.argv;
const d=JSON.parse(fs.readFileSync(inF,'utf8'));
const byTree=new Map(); for(const m of d.members){(byTree.get(m[1])||byTree.set(m[1],[]).get(m[1])).push(m);}
const out={};
for(const [tid,ms] of byTree){ if(ms.length<2) continue;
  const set=new Set(ms.map(m=>m[0]));
  const rels=d.rels.filter(r=>set.has(r[0])&&set.has(r[1])).map(r=>({a:r[0],b:r[1],type:r[2]}));
  const nodes=ms.map(m=>({id:m[0],birth:m[2],name:m[3],female:guessFemale(m[3],null)}));
  computeFamilyLayout(nodes,rels).pos.forEach((p,id)=>{out[id]=[Math.round(p.x),Math.round(p.y)];});
}
fs.writeFileSync(outF,JSON.stringify(out)); console.log(Object.keys(out).length);
