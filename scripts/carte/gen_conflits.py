"""Construit src/conflits.json : lieux des fiches de guerres et batailles (coordonnées GeoNames, fichiers par pays)."""
import json,sys
def gn(cc,name,fclass=None,near=None):
    best=None
    for l in open(f'/tmp/dl/gn/{cc}.txt',encoding='utf-8'):
        c=l.split('\t')
        if c[1]!=name and c[2]!=name: continue
        if fclass and c[6] not in fclass: continue
        lat,lon,pop=float(c[4]),float(c[5]),int(c[14] or 0)
        score=pop if near is None else -((lat-near[1])**2+(lon-near[0])**2)
        if best is None or score>best[0]: best=(score,[round(lon,4),round(lat,4)],c[0],c[7])
    if best is None: raise SystemExit(f'introuvable {cc} {name}')
    return best
R={}
def add(eid,nom,date,lieux,note=None):
    pts=[]; src=[]
    for l in lieux:
        cc,name,label=l[:3]; kw=l[3] if len(l)>3 else {}
        _,xy,gid,code=gn(cc,name,**kw)
        print(nom,'|',name,xy,code,gid)
        pts.append({"nom":label,"lon":xy[0],"lat":xy[1]}); src.append(f"https://www.geonames.org/{gid}")
    R[eid]={"nom":nom,"date":date,"points":pts,"sources":src}
    if note: R[eid]["note"]=note
P={'fclass':'P'}
add("6f87ec71-3941-50d4-8712-ae84ae52bb69","Bataille du Lechfeld","955",[("DE","Augsburg","Plaine du Lech, près d'Augsbourg",P)],"Lieu exact discuté : le point indique Augsbourg.")
add("b863df58-9e89-42fc-b4f4-c73724e64931","Seconde bataille de Taillebourg","1242",[("FR","Taillebourg","Taillebourg",{'fclass':'P','near':(-0.64,45.83)})])
add("eb6efe8b-92a1-428e-b36f-3d42593d548a","Bataille de Mansourah","1250",[("EG","Al Manşūrah","Mansourah",P)])
add("131a1fbd-f668-5a35-859f-7ffc5349f1fe","Bataille d'Hastings","14 octobre 1066",[("GB","Battle","Battle, près d'Hastings",{'fclass':'P','near':(0.48,50.92)})])
add("356837d7-38ab-5e89-abce-2c90eb58753a","Première bataille de St Albans","22 mai 1455",[("GB","St Albans","St Albans",{'fclass':'P','near':(-0.34,51.75)})])
add("c361a2ce-84c8-5e05-8325-b46451327023","Bataille de Barnet","avril 1471",[("GB","Barnet","Barnet",{'fclass':'P','near':(-0.2,51.65)})])
add("03d91cca-b1f9-5be8-98d2-14e846c1d1b3","Bataille de Tewkesbury","mai 1471",[("GB","Tewkesbury","Tewkesbury",P)])
add("0d71d0a4-db53-5abb-8a67-c3e62deb0369","Bataille de Bosworth","22 août 1485",[("GB","Market Bosworth","Environs de Market Bosworth",P)])
add("9dc3b529-f175-5758-aa27-883ed9b602f8","Bataille de Sekigahara","octobre 1600",[("JP","Sekigahara","Sekigahara",{'near':(136.47,35.36),'fclass':'PA'})])
add("270f546c-f43f-52f7-a4d5-fb376fe3a4c2","Défenestration de Prague","23 mai 1618",[("CZ","Prague","Prague",P)])
add("d2c5f925-c1bb-5978-ba47-136b72cd1eff","Siège de Vienne","12 septembre 1683",[("AT","Vienna","Vienne",P)])
add("3c89f818-2277-5365-b279-54ff4c6ee276","Étendard levé à Nottingham (guerre civile anglaise)","22 août 1642",[("GB","Nottingham","Nottingham",P)])
add("c17ec788-3adf-5efa-99ee-952fdd8d1c9e","Bataille d'Edgehill","23 octobre 1642",[("GB","Edge Hill","Edge Hill",{'near':(-1.46,52.13)})])
add("976177a2-13b8-59f3-bd4b-d470eca32227","Bataille de Naseby","juin 1645",[("GB","Naseby","Naseby",P)])
add("0e468c40-19ee-55e8-b3a1-d30beb2aa152","Bataille de Preston","17 août 1648",[("GB","Preston","Preston",P)])
add("d07132be-4d00-5000-899c-5cdbf22894ab","Bataille de Trafalgar","21 octobre 1805",[("ES","Cabo Trafalgar","Au large du cap Trafalgar")],"Bataille navale : le point indique le cap.")
add("b370cdcc-478f-59be-a048-ed1f924385e8","Soulèvement du 2 mai","2 mai 1808",[("ES","Madrid","Madrid",P)])
add("5308a491-e12d-5d1e-a348-65eb8c4e818a","Bataille des Nations","1813",[("DE","Leipzig","Leipzig",P)])
for e in ("18b00bcc-f1f1-51a7-aaff-c64dc40a5023","e065faa3-4ede-5aa6-8748-38ed40cf6f51"):
    add(e,"Bataille de Waterloo","18 juin 1815",[("BE","Waterloo","Waterloo",P)])
add("2d33f89c-0935-5e50-960d-59b98c1057f1","Bataille de Sadowa (Königgrätz)","3 juillet 1866",[("CZ","Sadová","Sadová",{'near':(15.72,50.28),'fclass':'P'})])
add("58406c95-5cce-5a9b-bb56-07f558eb9ecf","Fort Sumter","12 avril 1861",[("US","Fort Sumter National Monument","Fort Sumter")])
add("108d5a42-aef5-549a-8b21-549c7b8b04d6","Reddition d'Appomattox","9 avril 1865",[("US","Appomattox","Appomattox",{'fclass':'P','near':(-78.83,37.36)})])
add("ce869ad8-8b27-55d2-a89d-5eba5f99a335","Bataille de la Somme","1er juillet 1916",[("FR","Albert","Secteur d'Albert",{'fclass':'P','near':(2.65,50.0)})],"Un front étendu : le point indique la ville d'Albert.")
add("b6b9860e-892d-5695-8f2f-7f9718449081","Attaque de Pearl Harbor","7 décembre 1941",[("US","Pearl Harbor","Pearl Harbor",{'near':(-157.95,21.36)})])
add("15a20449-cdea-550a-90ea-01930593792e","Débarquement de Normandie","6 juin 1944",[("FR","Sainte-Marie-du-Mont","Utah Beach (Sainte-Marie-du-Mont)",{'fclass':'P','near':(-1.23,49.38)}),("FR","Saint-Laurent-sur-Mer","Omaha Beach (Saint-Laurent-sur-Mer)",{'fclass':'P','near':(-0.88,49.36)}),("FR","Arromanches-les-Bains","Gold Beach (Arromanches)",P),("FR","Courseulles-sur-Mer","Juno Beach (Courseulles)",P),("FR","Ouistreham","Sword Beach (Ouistreham)",P)])
add("962efe33-671a-5320-9312-e411ec71a9a2","Crise de Suez","1956",[("EG","Port Said","Port-Saïd",P)],"Le point indique le débarquement à Port-Saïd, pas toute l'étendue de la crise.")
R["e47712b3-6fe0-5eb8-986d-ed223cd41bd6"]={"nom":"Guerre des Malouines","date":"1982","points":[],"zones":["Falkland Is."],"sources":["https://www.naturalearthdata.com/downloads/50m-cultural-vectors/"],"note":"La zone couvre l'archipel des Malouines."}
PAYS={'DEU': '2d33f89c 6f87ec71 270f546c d2c5f925 5308a491', 'FRA': 'b863df58 eb6efe8b', 'ESP': 'b370cdcc', 'USA': '58406c95 108d5a42 b6b9860e', 'JPN': '9dc3b529'}
for k,v in R.items():
    v["pays"]=next((c for c,l in PAYS.items() if k[:8] in l.split()),"GBR")
    v["categorie"]="428a2e75-c8e3-51a1-b12a-bfe7a4018659"
json.dump(R,open('src/conflits.json','w'),ensure_ascii=False,separators=(',',':'))
print(len(R))
