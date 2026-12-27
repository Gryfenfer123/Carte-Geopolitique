import fs from 'fs';
import {computeLayersLayout} from './layers.mjs';
const [,, inF, motif, bud='3000'] = process.argv;
const d = JSON.parse(fs.readFileSync(inF,'utf8'));
const t = d.trees.find(t=>t[1].includes(motif));
const ms = d.members.filter(m=>m[1]===t[0]); const set=new Set(ms.map(m=>m[0]));
const nm=new Map(ms.map(m=>[m[0],m[3]+' '+(m[2]??'?')]));
const rels = d.rels.filter(r=>set.has(r[0])&&set.has(r[1])).map(r=>({a:r[0],b:r[1],type:r[2]}));
const nodes = ms.map(m=>({id:m[0],birth:m[2],name:m[3]}));
const res = computeLayersLayout(nodes, rels, {cardW:300,cardH:340,originYear:1000,pxPerYear:640/33,rowYears:33,gapX:200,spouseGap:190,budgetMs:+bud});
console.log(JSON.stringify(res.stats));
const rows={}; for(const [id,p] of res.pos){(rows[p.y]??=[]).push([p.x,nm.get(id)])}
for(const y of Object.keys(rows).sort((a,b)=>a-b)) console.log(y.padStart(6), rows[y].sort((a,b)=>a[0]-b[0]).map(r=>r[1].slice(0,18)+'@'+Math.round(r[0]/100)).join(' | '));
console.log('RELS'); const rc={}; rels.forEach(r=>rc[r.type]=(rc[r.type]||0)+1); console.log(rc);
rels.filter(r=>r.type!=='parent').forEach(r=>console.log(r.type, nm.get(r.a),'<->',nm.get(r.b)));
