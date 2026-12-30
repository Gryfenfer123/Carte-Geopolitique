# Dessine un arbre calculé par rendu_arbre.mjs : cartes, traits de mariage (rouge s'ils passent sur une carte), filiations.
import json,sys
import matplotlib; matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib.patches import Rectangle
d=json.load(open(sys.argv[1])); out=sys.argv[2]
x0,y0,x1,y1=[float(v) for v in sys.argv[3:7]] if len(sys.argv)>=7 else (None,)*4
W,H=300,340
P={n['id']:n for n in d['nodes']}
fig,ax=plt.subplots(figsize=(16,10),dpi=110)
def cross(a,b,skip):
    # un trait horizontal/oblique a→b traverse-t-il une autre carte ?
    ax_,ay=P[a]['x']+W/2,P[a]['y']+H/2; bx,by=P[b]['x']+W/2,P[b]['y']+H/2
    for k,n in P.items():
        if k in skip: continue
        for t in [i/40 for i in range(1,40)]:
            px,py=ax_+(bx-ax_)*t,ay+(by-ay)*t
            if n['x']<px<n['x']+W and n['y']<py<n['y']+H: return True
    return False
for n in d['nodes']:
    ax.add_patch(Rectangle((n['x'],n['y']),W,H,fc='#fff8e0' if n['local'] else '#e8e8e8',ec='#555',lw=.4))
    if x0 is not None: ax.text(n['x']+8,n['y']+30,(n['name'] or '')[:22],fontsize=4)
par={}
for r in d['rels']:
    if r['type']=='parent': par.setdefault(r['b'],[]).append(r['a'])
for r in d['rels']:
    a,b=r['a'],r['b']
    if a not in P or b not in P: continue
    if r['type']=='spouse':
        bad=cross(a,b,{a,b})
        ax.plot([P[a]['x']+W/2,P[b]['x']+W/2],[P[a]['y']+H/2,P[b]['y']+H/2],color='red' if bad else 'green',lw=1.2 if bad else .7)
    else:
        ax.plot([P[a]['x']+W/2,P[b]['x']+W/2],[P[a]['y']+H,P[b]['y']],color='#888',lw=.35)
xs=[n['x'] for n in P.values()]+[n['x']+W for n in P.values()]; ys=[n['y'] for n in P.values()]+[n['y']+H for n in P.values()]
ax.set_xlim(x0 if x0 is not None else min(xs),x1 if x0 is not None else max(xs)); ax.set_ylim(y1 if x0 is not None else max(ys),y0 if x0 is not None else min(ys))
ax.set_aspect('equal'); ax.axis('off'); ax.set_title(d['tree']); fig.savefig(out,bbox_inches='tight'); print('ok')
