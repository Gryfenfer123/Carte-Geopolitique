import fs from 'fs';
import {computeFamilyLayout, guessFemale} from './fam.mjs';
const d=JSON.parse(fs.readFileSync('/tmp/arbres_all.json','utf8'));
const name=process.argv[2];
const tid=d.trees.find(t=>t[1]===name)[0];
const ms=d.members.filter(m=>m[1]===tid); const set=new Set(ms.map(m=>m[0]));
const rels=d.rels.filter(r=>set.has(r[0])&&set.has(r[1])).map(r=>({a:r[0],b:r[1],type:r[2]}));
const nodes=ms.map(m=>({id:m[0],birth:m[2],name:m[3],female:guessFemale(m[3],null)}));
const res=computeFamilyLayout(nodes,rels);
const nm=new Map(ms.map(m=>[m[0],m[3]]));
const rows=new Map(); res.pos.forEach((p,id)=>{const k=p.y; if(!rows.has(k)) rows.set(k,[]); rows.get(k).push([p.x,nm.get(id)]);});
for(const [y,l] of [...rows].sort((a,b)=>a[0]-b[0])){console.log('y='+y+': '+l.sort((a,b)=>a[0]-b[0]).map(x=>x[0]+' '+x[1]).join(' | '));}
console.log(rels.filter(r=>r.type==='parent').map(r=>nm.get(r.a)+'->'+nm.get(r.b)).join('\n'));
