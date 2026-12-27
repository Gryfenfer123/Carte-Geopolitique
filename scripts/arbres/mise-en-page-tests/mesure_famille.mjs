// Compare, sur tous les arbres, les positions enregistrées (ancienne disposition) à la disposition « famille ».
import fs from 'fs';
import {computeFamilyLayout, guessFemale} from './fam.mjs';
const d=JSON.parse(fs.readFileSync('/tmp/arbres_all.json','utf8'));
const CW=300,CH=340;
const byTree=new Map(); for(const m of d.members){(byTree.get(m[1])||byTree.set(m[1],[]).get(m[1])).push(m);}
const trees=new Map(d.trees);
function metrics(ms,rels,pos){
  // chaque lien parent->enfant : bas du parent, barre horizontale juste au-dessus de l'enfant, haut de l'enfant
  const segs=[]; let hlen=0, spouseFar=0, spouseN=0, longE=0;
  const parOf=new Map(); const sp=new Set();
  for(const r of rels){ if(r.type==='parent'){ if(!parOf.has(r.b)) parOf.set(r.b,[]); parOf.get(r.b).push(r.a);} if(r.type==='spouse') sp.add(r.a+'|'+r.b), sp.add(r.b+'|'+r.a); }
  for(const r of rels){
    const a=pos.get(r.a), b=pos.get(r.b); if(!a||!b) continue;
    if(r.type==='spouse'){spouseN++; const gap=Math.abs(a.x-b.x)-CW; if(gap>400||Math.abs(a.y-b.y)>5) spouseFar++; continue;}
  }
  for(const [c,ps] of parOf){ if(ps.length===2) sp.add(ps[0]+'|'+ps[1]), sp.add(ps[1]+'|'+ps[0]);
  }
  for(const [c,ps] of parOf){
    const b=pos.get(c); if(!b) continue;
    const pp=ps.filter(p=>pos.has(p)); if(!pp.length) continue;
    const key=pp.slice().sort().join('+');
    let x1,y1;
    if(pp.length===2&&sp.has(pp[0]+'|'+pp[1])){const A=pos.get(pp[0]),B=pos.get(pp[1]); x1=(A.x+B.x)/2+CW/2; y1=(A.y+B.y)/2+CH/2;}
    else {const A=pos.get(pp[0]); x1=A.x+CW/2; y1=A.y+CH;}
    const x2=b.x+CW/2,y2=b.y,yb=y2-70;
    hlen+=Math.abs(x1-x2); if(Math.abs(x1-x2)>2000||y2-y1>1400) longE++;
    segs.push({k:key,v:[[x1,y1,x1,yb],[x1,yb,x2,yb],[x2,yb,x2,y2]]});
  }
  let cross=0;
  const inter=(s,t)=>{const [x1,y1,x2,y2]=s,[x3,y3,x4,y4]=t;
    if(x1===x2&&x3===x4) return x1===x3&&Math.max(Math.min(y1,y2),Math.min(y3,y4))<Math.min(Math.max(y1,y2),Math.max(y3,y4));
    if(y1===y2&&y3===y4) return y1===y3&&Math.max(Math.min(x1,x2),Math.min(x3,x4))<Math.min(Math.max(x1,x2),Math.max(x3,x4));
    const [h,v]=y1===y2?[s,t]:[t,s]; // h horizontal, v vertical
    return v[0]>Math.min(h[0],h[2])&&v[0]<Math.max(h[0],h[2])&&h[1]>Math.min(v[1],v[3])&&h[1]<Math.max(v[1],v[3]);};
  if(segs.length<=900) for(let i=0;i<segs.length;i++)for(let j=i+1;j<segs.length;j++){ if(segs[i].k===segs[j].k) continue;
    outer: for(const s of segs[i].v)for(const t of segs[j].v){ if(inter(s,t)){cross++; if(globalThis.DBG) globalThis.DBG.push([segs[i].k,segs[j].k,s,t]); break outer;} } }
  const ps=[...pos.values()]; let ov=0; for(let i=0;i<ps.length;i++)for(let j=i+1;j<ps.length;j++) if(Math.abs(ps[i].x-ps[j].x)<CW&&Math.abs(ps[i].y-ps[j].y)<CH) ov++;
  const xs=ps.map(p=>p.x), ys=ps.map(p=>p.y);
  return {cross,ov,spouseFar,spouseN,longE,hlen:Math.round(hlen),w:Math.round(Math.max(...xs)-Math.min(...xs)+CW),h:Math.round(Math.max(...ys)-Math.min(...ys)+CH)};
}
const ONLY=process.env.ONLY; const out=[]; const tot={old:{cross:0,ov:0,spouseFar:0,longE:0},nw:{cross:0,ov:0,spouseFar:0,longE:0}};
for(const [tid,ms] of byTree){ if(ms.length<4) continue; if(ONLY&&trees.get(tid)!==ONLY) continue;
  const set=new Set(ms.map(m=>m[0]));
  const rels=d.rels.filter(r=>set.has(r[0])&&set.has(r[1])).map(r=>({a:r[0],b:r[1],type:r[2]}));
  const nodes=ms.map(m=>({id:m[0],birth:m[2],name:m[3],female:guessFemale(m[3],null)}));
  const old=new Map(ms.map(m=>[m[0],{x:m[4]??0,y:m[5]??0}]));
  const t=Date.now(); const res=computeFamilyLayout(nodes,rels); const ms2=Date.now()-t;
  const mo=metrics(ms,rels,old), mn=metrics(ms,rels,res.pos);
  for(const k of Object.keys(tot.old)){tot.old[k]+=mo[k];tot.nw[k]+=mn[k];}
  out.push({titre:trees.get(tid),n:ms.length,old:mo,nw:mn,st:res.stats,ms:ms2});
}
console.log('TOTAL ancien',JSON.stringify(tot.old),'nouveau',JSON.stringify(tot.nw));
out.sort((a,b)=>b.nw.cross-a.nw.cross);
for(const r of out.slice(0,10)) console.log(r.titre,r.n,'ancien',JSON.stringify(r.old),'\n   nouveau',JSON.stringify(r.nw),JSON.stringify(r.st));
fs.writeFileSync('/tmp/fam_mesure.json',JSON.stringify(out));

if(process.env.ONLY){const nm=new Map(d.members.map(m=>[m[0],m[3]])); for(const [k1,k2,s,t2] of globalThis.DBG||[]) console.log(k1.split('+').map(i=>nm.get(i)).join(' & '),' X ',k2.split('+').map(i=>nm.get(i)).join(' & '),JSON.stringify(s),JSON.stringify(t2));}
