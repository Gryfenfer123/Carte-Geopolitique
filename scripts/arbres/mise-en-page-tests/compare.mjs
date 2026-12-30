// Compare deux dispositions sur tous les arbres : largeur, longueur des traits parent→enfant, mariages à travers une carte, chevauchements.
import fs from 'fs';
const [,, inF, modA, modB] = process.argv;
const d=JSON.parse(fs.readFileSync(inF,'utf8'));
const info=new Map(d.members.map(m=>[m[0],m]));
const byTree=new Map(); for(const m of d.members){(byTree.get(m[1])||byTree.set(m[1],[]).get(m[1])).push(m[0]);}
const rels=d.rels.filter(r=>r[2]==='parent'||r[2]==='spouse');
const W=300,H=340;
async function load(p){const M=await import(p);return {run:(n,r)=>M.computeLayeredLayout?M.computeLayeredLayout(n,r,M.FAMILY_DEFAULTS):M.computeFamilyLayout(n,r),M}}
function measure(res,nodes,rr,arcs){
  const P=res.pos; const arcSet=new Set((arcs||[]).map(a=>a[0]+'|'+a[1]+'')); 
  let sumdx=0,nE=0,maxdx=0,over=0,spCross=0,spN=0,multi=0;
  const boxes=[...P.entries()].map(([id,p])=>({id,x:p.x,y:p.y}));
  const parents=new Map(); for(const r of rr) if(r.type==='parent'){(parents.get(r.b)||parents.set(r.b,[]).get(r.b)).push(r.a);}
  for(const [c,ps] of parents){ if(!P.has(c))continue; const cx=P.get(c).x+W/2; const pxs=ps.filter(p=>P.has(p)).map(p=>P.get(p).x+W/2); if(!pxs.length)continue; const mid=pxs.reduce((a,b)=>a+b,0)/pxs.length; const dx=Math.abs(cx-mid); sumdx+=dx; nE++; maxdx=Math.max(maxdx,dx);
    const pp=ps.filter(p=>P.has(p)); const sx=pp.length?pp.reduce((a,p)=>a+P.get(p).x+W/2,0)/pp.length:0; for(const p of pp){ const gap=(P.get(c).y-P.get(p).y)/640; if(gap>1.5){ let hit=false; for(const q of boxes){ if(q.y>P.get(p).y&&q.y<P.get(c).y&&sx>q.x&&sx<q.x+W){hit=true;break;} } if(hit)multi++; } } }
  for(const r of rr) if(r.type==='spouse'&&P.has(r.a)&&P.has(r.b)){ spN++; const a=P.get(r.a),b=P.get(r.b); if(a.y!==b.y){spCross++;continue;} const lo=Math.min(a.x,b.x),hi=Math.max(a.x,b.x); if(arcSet.has(r.a+'|'+r.b)||arcSet.has(r.b+'|'+r.a))continue; for(const q of boxes){ if(q.id===r.a||q.id===r.b||q.y!==a.y)continue; if(q.x>lo&&q.x<hi){spCross++;break;} } }
  const sorted=boxes.slice().sort((a,b)=>a.y-b.y||a.x-b.x); for(let i=1;i<sorted.length;i++){const a=sorted[i-1],b=sorted[i]; if(a.y===b.y&&b.x<a.x+W)over++;}
  const xs=boxes.map(b=>b.x); const width=Math.max(...xs)-Math.min(...xs)+W;
  return {avgdx:nE?sumdx/nE:0,maxdx,spCross,spN,over,width,multi};
}
const A=await load(modA), B=await load(modB);
const tot={A:{avgdx:0,maxdx:0,spCross:0,over:0,width:0,multi:0,n:0},B:{avgdx:0,maxdx:0,spCross:0,over:0,width:0,multi:0,n:0}};
const rows=[];
for(const [tid,ids] of byTree){ if(ids.length<8)continue;
  const set=new Set(ids),all=new Set(ids);
  for(const r of rels){const a=set.has(r[0]),b=set.has(r[1]);if(a&&!b&&info.has(r[1]))all.add(r[1]);if(b&&!a&&info.has(r[0]))all.add(r[0]);}
  const rr=rels.filter(r=>all.has(r[0])&&all.has(r[1])).map(r=>({a:r[0],b:r[1],type:r[2]}));
  const nodes=[...all].map(id=>({id,birth:info.get(id)[2],name:info.get(id)[3],female:A.M.guessFemale(info.get(id)[3],null)}));
  const ra=A.run(nodes,rr), rb=B.run(nodes,rr);
  const ma=measure(ra,nodes,rr,ra.arcs), mb=measure(rb,nodes,rr,rb.arcs);
  for(const [k,m] of [['A',ma],['B',mb]]){const t=tot[k]; t.avgdx+=m.avgdx;t.maxdx=Math.max(t.maxdx,m.maxdx);t.spCross+=m.spCross;t.over+=m.over;t.width=Math.max(t.width,m.width);t.multi+=m.multi;t.n++;}
  rows.push([tid.slice(0,8),ids.length,Math.round(ma.avgdx),Math.round(mb.avgdx),ma.spCross,mb.spCross,Math.round(ma.width/1000),Math.round(mb.width/1000)]);
}
for(const k of ['A','B']){const t=tot[k];console.log(k,'trees',t.n,'moy.dx',Math.round(t.avgdx/t.n),'max dx',Math.round(t.maxdx),'mariages sur carte',t.spCross,'chevauch.',t.over,'largeur max',Math.round(t.width),'liens longs qui traversent une carte',t.multi);}
console.log('id,n,dxA,dxB,crossA,crossB,largA(k),largB(k)');rows.sort((a,b)=>b[1]-a[1]).slice(0,12).forEach(r=>console.log(r.join(',')));
