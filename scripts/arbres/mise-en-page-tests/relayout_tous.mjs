// Recalcule la disposition de CHAQUE arbre (même algorithme et mêmes réglages que le bouton « Organiser par dates »).
// Usage : node relayout_tous.mjs dump.json sortie.json partie(0|1) nbParties
import fs from 'fs';
import {computeLayersLayout} from './layers.mjs';
const [,, inF, outF, part='0', parts='1'] = process.argv;
const d = JSON.parse(fs.readFileSync(inF,'utf8'));
const byTree = new Map();
for (const m of d.members){ if(!byTree.has(m[1])) byTree.set(m[1],[]); byTree.get(m[1]).push(m); }
const keys=[...byTree.keys()].sort().filter((_,i)=>i%+parts===+part);
const out={}; const stats=[];
for (const tid of keys){
  const ms=byTree.get(tid); if(ms.length<2) continue;
  const set=new Set(ms.map(m=>m[0]));
  const rels=d.rels.filter(r=>set.has(r[0])&&set.has(r[1])).map(r=>({a:r[0],b:r[1],type:r[2]}));
  const nodes=ms.map(m=>({id:m[0],birth:m[2],name:m[3]}));
  const budgetMs=Math.min(20000,Math.max(800,ms.length*150));
  const res=computeLayersLayout(nodes,rels,{cardW:300,cardH:340,originYear:1000,pxPerYear:640/33,rowYears:33,gapX:200,spouseGap:190,budgetMs});
  res.pos.forEach((p,id)=>{out[id]=[Math.round(p.x*10)/10,Math.round(p.y*10)/10];});
  stats.push({tid,n:ms.length,st:res.stats});
}
fs.writeFileSync(outF,JSON.stringify({pos:out,stats}));
console.log('fait',stats.length);
