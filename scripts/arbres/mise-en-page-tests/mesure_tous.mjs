// Mesure la qualité des arbres : positions enregistrées en base vs disposition recalculée.
// Usage : node mesure_tous.mjs /tmp/arbres_all.json sortie.json [budgetMs]
import fs from 'fs';
import {computeLayersLayout} from './layers.mjs';
const [,, inF, outF, bud='1500'] = process.argv;
const d = JSON.parse(fs.readFileSync(inF,'utf8'));
const CW=300, CH=340;
const trees = new Map(d.trees.map(t=>[t[0], t[1]]));
const byTree = new Map();
for (const m of d.members){ if(!byTree.has(m[1])) byTree.set(m[1],[]); byTree.get(m[1]).push(m); }
const idsOf = new Map(); for (const m of d.members) idsOf.set(m[0], m[1]);
function segInter(a,b,c,e){ // segments ab, ce (points {x,y}) ; intersection stricte
  const o=(p,q,r)=>(q.x-p.x)*(r.y-p.y)-(q.y-p.y)*(r.x-p.x);
  const d1=o(a,b,c), d2=o(a,b,e), d3=o(c,e,a), d4=o(c,e,b);
  return d1*d2<0 && d3*d4<0;
}
function metrics(ids, rels, pos){
  const ctr = id=>({x:pos.get(id).x+CW/2, y:pos.get(id).y+CH/2});
  const edges = rels.filter(r=>r.type==='parent'&&pos.has(r.a)&&pos.has(r.b)).map(r=>[ctr(r.a),ctr(r.b),r.a,r.b]);
  let cross=0;
  for(let i=0;i<edges.length;i++)for(let j=i+1;j<edges.length;j++){
    const [a,b,a1,b1]=edges[i],[c,e,c1,e1]=edges[j];
    if(a1===c1||a1===e1||b1===c1||b1===e1) continue;
    if(segInter(a,b,c,e)) cross++;
  }
  const ps=ids.map(id=>pos.get(id)).filter(Boolean); let ov=0;
  for(let i=0;i<ps.length;i++)for(let j=i+1;j<ps.length;j++){ if(Math.abs(ps[i].x-ps[j].x)<CW && Math.abs(ps[i].y-ps[j].y)<CH) ov++; }
  const xs=ps.map(p=>p.x), ys=ps.map(p=>p.y);
  return {cross, overlaps:ov, w:Math.round(Math.max(...xs)-Math.min(...xs)+CW), h:Math.round(Math.max(...ys)-Math.min(...ys)+CH), edges:edges.length};
}
const out=[];
for (const [tid, ms] of byTree){
  if (ms.length<4) continue;
  const ids = ms.map(m=>m[0]); const set=new Set(ids);
  const rels = d.rels.filter(r=>set.has(r[0])&&set.has(r[1])).map(r=>({a:r[0],b:r[1],type:r[2]}));
  const nodes = ms.map(m=>({id:m[0],birth:m[2],name:m[3]}));
  const stored = new Map(ms.map(m=>[m[0],{x:m[4]??0,y:m[5]??0}]));
  const t=Date.now();
  const res = computeLayersLayout(nodes, rels, {cardW:CW,cardH:CH,originYear:1000,pxPerYear:640/33,rowYears:33,gapX:200,spouseGap:190,budgetMs:+bud});
  out.push({tree:tid, titre:trees.get(tid)||'?', n:ms.length, ms:Date.now()-t, stored:metrics(ids,rels,stored), calc:metrics(ids,rels,res.pos), st:res.stats});
}
fs.writeFileSync(outF, JSON.stringify(out));
console.log('arbres mesurés', out.length);
