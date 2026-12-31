"""Banquise permanente du globe de l'accueil : étape 1 (grille), à partir du relevé NOAA/NSIDC.
Usage : python3 -I banquise.py DOSSIER_AVEC_LES_DEUX_NC sortie.json   (modules : h5py, numpy)
Source et lien des deux fichiers : docs/sources/accueil.md."""
import json, sys, datetime
import h5py, numpy as np

dossier, sortie = sys.argv[1], sys.argv[2]
res = {}
# Minimum annuel = glace présente toute l'année : septembre au nord, février au sud (convention du NSIDC, période 1981-2010).
for nom, fichier, mois in (("nord", "n.nc", 9), ("sud", "s.nc", 2)):
    f = h5py.File(f"{dossier}/{fichier}")
    dates = [datetime.date(1970, 1, 1) + datetime.timedelta(days=int(j)) for j in f["time"][:]]
    idx = [i for i, d in enumerate(dates) if d.month == mois and 1981 <= d.year <= 2010]
    brut = f["cdr_seaice_conc_monthly"][idx]
    masque = f["cdr_supplementary/surface_type_mask"][idx[-1]]
    glace = ((brut >= 15) & (brut <= 100)).sum(axis=0) * 2 > len(idx)  # médiane : englacée plus d'une année sur deux
    glace |= (masque == 100) & (nom == "nord")  # trou d'observation au pôle : englacé
    terre = (masque == 200) | (masque == 250)
    glace &= ~terre
    # On glisse la glace sous les côtes (les terres sont dessinées par-dessus) : sinon un liseré d'eau resterait le long du rivage.
    for _ in range(3):
        v = np.zeros_like(glace)
        v[1:] |= glace[:-1]; v[:-1] |= glace[1:]; v[:, 1:] |= glace[:, :-1]; v[:, :-1] |= glace[:, 1:]
        glace |= v & terre
    x, y = f["x"][:], f["y"][:]
    res[nom] = {"annees": len(idx), "l": glace.shape[1], "h": glace.shape[0], "x0": float(x[0]), "y0": float(y[0]),
                "pas": float(x[1] - x[0]), "pasy": float(y[1] - y[0]), "v": glace.astype(int).ravel().tolist(),
                "temoin": [[float(x[c]), float(y[r]), float(f["cdr_supplementary/longitude"][r, c]), float(f["cdr_supplementary/latitude"][r, c])] for r, c in ((10, 10), (200, 150))],
                "proj": f["crs"].attrs["proj4text"].decode()}
    print(nom, len(idx), "années", res[nom]["proj"])
json.dump(res, open(sortie, "w"))
