import fs from 'fs';
import {computeLayersLayout} from './layers.mjs';
const [,, inF, motif, bud='25000'] = process.argv;
const d = JSON.parse(fs.readFileSync(inF,'utf8'));
const t = d.trees.find(t=>t[1].includes(motif)); console.log(t);
const ms = d.members.filter(m=>m[1]===t[0]); const set=new Set(ms.map(m=>m[0]));
const rels = d.rels.filter(r=>set.has(r[0])&&set.has(r[1])).map(r=>({a:r[0],b:r[1],type:r[2]}));
const nodes = ms.map(m=>({id:m[0],birth:m[2],name:m[3]}));
for (const b of [1500, +bud]) {
  const t0=Date.now();
  const res = computeLayersLayout(nodes, rels, {cardW:300,cardH:340,originYear:1000,pxPerYear:640/33,rowYears:33,gapX:200,spouseGap:190,budgetMs:b});
  console.log('budget',b,'ms',Date.now()-t0, JSON.stringify(res.stats), 'longues', res.longEdgeIds.length);
}
const rc = {}; rels.forEach(r=>rc[r.type]=(rc[r.type]||0)+1); console.log(rc);
