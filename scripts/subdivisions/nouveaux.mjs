// Sept pays ajoutés le 2026-12-29 (sources : telecharger.sh et docs/sources/carte.md). Appelé par construire.mjs, qui
// fournit ses outils. Rien n'est écrit sans source : découpages officiels récents quand Natural Earth est périmé.
const AR = { "AR-V": "Terre de Feu", "AR-B": "Province de Buenos Aires", "AR-C": "Ville autonome de Buenos Aires" };
const SA = { "SA-01": "Riyad", "SA-02": "La Mecque", "SA-03": "Médine", "SA-04": "Province de l'Est (ach-Charqiya)", "SA-05": "Al-Qassim", "SA-06": "Haïl", "SA-07": "Tabouk", "SA-08": "Frontières du Nord", "SA-09": "Jazan", "SA-10": "Najran", "SA-11": "Al-Baha", "SA-12": "Al-Jawf", "SA-14": "Asir" };
// code du découpage coréen -> [nom, statut]
const KR = {
  11: ["Séoul", "Ville spéciale"], 26: ["Busan", "Ville métropolitaine"], 27: ["Daegu", "Ville métropolitaine"], 28: ["Incheon", "Ville métropolitaine"],
  12: ["Jeonnam-Gwangju", "Ville spéciale unifiée (depuis le 1er juillet 2026)"], 30: ["Daejeon", "Ville métropolitaine"], 31: ["Ulsan", "Ville métropolitaine"],
  36: ["Sejong", "Ville autonome spéciale"], 41: ["Gyeonggi", "Province"], 43: ["Chungcheong du Nord", "Province"], 44: ["Chungcheong du Sud", "Province"],
  47: ["Gyeongsang du Nord", "Province"], 48: ["Gyeongsang du Sud", "Province"], 50: ["Jeju", "Province autonome spéciale"],
  51: ["Gangwon", "Province autonome spéciale"], 52: ["Jeonbuk (Jeolla du Nord)", "Province autonome spéciale"],
};
// Indonésie : nom anglais/indonésien des données OCHA -> nom français
const ID = {
  "Aceh": "Aceh", "Sumatera Utara": "Sumatra du Nord", "Sumatera Barat": "Sumatra occidental", "Riau": "Riau", "Jambi": "Jambi",
  "Sumatera Selatan": "Sumatra du Sud", "Bengkulu": "Bengkulu", "Lampung": "Lampung", "Kepulauan Bangka Belitung": "Îles Bangka Belitung",
  "Kepulauan Riau": "Îles Riau", "Dki Jakarta": "Jakarta", "Jawa Barat": "Java occidental", "Jawa Tengah": "Java central",
  "Daerah Istimewa Yogyakarta": "Yogyakarta", "Jawa Timur": "Java oriental", "Banten": "Banten", "Bali": "Bali",
  "Nusa Tenggara Barat": "Petites îles de la Sonde occidentales", "Nusa Tenggara Timur": "Petites îles de la Sonde orientales",
  "Kalimantan Barat": "Kalimantan occidental", "Kalimantan Tengah": "Kalimantan central", "Kalimantan Selatan": "Kalimantan du Sud",
  "Kalimantan Timur": "Kalimantan oriental", "Kalimantan Utara": "Kalimantan du Nord", "Sulawesi Utara": "Sulawesi du Nord",
  "Sulawesi Tengah": "Sulawesi central", "Sulawesi Selatan": "Sulawesi du Sud", "Sulawesi Tenggara": "Sulawesi du Sud-Est",
  "Gorontalo": "Gorontalo", "Sulawesi Barat": "Sulawesi occidental", "Maluku": "Moluques", "Maluku Utara": "Moluques du Nord",
  "Papua": "Papouasie", "Papua Barat": "Papouasie occidentale", "Papua Selatan": "Papouasie méridionale",
  "Papua Tengah": "Papouasie centrale", "Papua Pegunungan": "Papouasie des hautes terres", "Papua Barat Daya": "Papouasie du Sud-Ouest",
};
// Les quatre provinces créées en 2022 : liste des kabupaten et villes de chacune (lois 14, 15, 16 et 29 de 2022).
const NOUVELLES_ID = {
  "Papua Selatan": ["Merauke", "Boven Digoel", "Mappi", "Asmat"],
  "Papua Tengah": ["Nabire", "Puncak Jaya", "Paniai", "Mimika", "Puncak", "Dogiyai", "Intan Jaya", "Deiyai"],
  "Papua Pegunungan": ["Jayawijaya", "Pegunungan Bintang", "Yahukimo", "Tolikara", "Mamberamo Tengah", "Yalimo", "Lanny Jaya", "Nduga"],
  "Papua Barat Daya": ["Sorong", "Sorong Selatan", "Raja Ampat", "Tambrauw", "Maybrat", "Kota Sorong"],
};
const DK = { DK01: ["Région de la Capitale", "Region Hovedstaden"], DK02: ["Région de Sjælland (Zélande)", "Region Sjælland"], DK03: ["Danemark du Sud", "Region Syddanmark"], DK04: ["Jutland central", "Region Midtjylland"], DK05: ["Jutland du Nord", "Region Nordjylland"], DKEST: ["Danemark de l'Est", "Region Østdanmark"] };
const IE_NOMS = { "South Dublin": "Dublin Sud", "Cork City": "Cork (ville)", "Cork County": "Cork (comté)", "Galway City": "Galway (ville)", "Galway County": "Galway (comté)", "Dublin City": "Dublin (ville)" };
const UNITAIRES_NZ = ["Auckland", "Gisborne", "Marlborough", "Nelson", "Tasman"];

export function nouveauxPays({ json, u, de, fondre, capitale, popE, aireE, nuts }) {
  const trait = (properties, geometry) => ({ type: "Feature", properties, geometry });
  const avecCapitale = (props, geom, iso3) => { const c = capitale(geom, iso3); if (c) props.capitale = c; return trait(props, geom); };

  // La couche Tailte Éireann écrit « Thiobraid Árannraid Árann » (coquille) : nom correct d'après gov.ie.
  const irlande = () => {
    const parts = [0, 1, 2, 3, 4].flatMap((i) => json(`irl_${i}.json`).features);
    const irlandais = new Map(parts.map((f) => [f.properties.ENG_NAME_VALUE, f.properties.GLE_NAME_VALUE]));
    return fondre(parts, (p) => p.ENG_NAME_VALUE).map((f) => {
      const cle = f.properties.cle;
      const conseil = cle.match(/^(.*?) (CITY AND COUNTY|CITY|COUNTY) COUNCIL$/);
      if (!conseil) throw new Error("Conseil irlandais inconnu : " + cle);
      const titre = conseil[1].toLowerCase().replace(/(^|[\s-])(\p{L})/gu, (_m, a, b) => a + b.toUpperCase()).replace(/^Dun /, "Dún ");
      const type = conseil[2];
      const long = ["Cork", "Galway", "Dublin"].includes(titre) ? `${titre} ${type === "CITY" ? "City" : "County"}` : titre;
      const statut = type === "CITY" ? "Ville (city council)" : type === "COUNTY" ? "Comté (county council)" : "Ville-comté (city and county council)";
      return trait({ id: "IE-" + cle, nom: IE_NOMS[long] ?? titre, local: irlandais.get(cle).replace("Árannraid Árann", "Árann"), statut }, f.geometry);
    });
  };

  const nz = (fichier, champ) => json(fichier).features.filter((f) => !/^Area Outside/.test(f.properties[champ + "_NAME"]));
  const nzRegions = () => nz("nzr.json", "REGC2025_V1_00").map((f) => {
    const local = f.properties.REGC2025_V1_00_NAME, nom = local.replace(/ Region$/, "");
    const unitaire = UNITAIRES_NZ.includes(nom);
    return avecCapitale({ id: "NZ-R" + f.properties.REGC2025_V1_00, nom, local, statut: unitaire ? "Région dirigée par une autorité unitaire" : "Région (conseil régional)", superficie: Math.round(f.properties.LAND_AREA_SQ_KM) }, f.geometry, "NZL");
  });
  const nzTerritoires = () => nz("nzt.json", "TA2026_V1_00").map((f) => {
    const local = f.properties.TA2026_V1_00_NAME;
    const nom = local.replace(/ (District|City|Territory)$/, "");
    const statut = /^Chatham/.test(local) ? "Territoire des îles Chatham (conseil propre)"
      : UNITAIRES_NZ.includes(nom) ? "Autorité unitaire (compétences régionales et locales)"
      : / City$/.test(local) ? "Ville (city council)" : "District (district council)";
    return trait({ id: "NZ-T" + f.properties.TA2026_V1_00, nom, local, statut, superficie: Math.round(f.properties.LAND_AREA_SQ_KM) }, f.geometry);
  });

  const coree = () => fondre(json("kor/ver20261001/HangJeongDong_ver20261001.geojson").features, (p) => p.sido + "|" + p.sidonm).map((f) => {
    const [code, local] = f.properties.cle.split("|");
    const [nom, statut] = KR[code];
    // Pas de chef-lieu pour une ville (elle est son propre centre), ni pour la nouvelle ville unifiée (non tranché dans nos sources).
    const props = { id: "KR-" + code, nom, local, statut };
    return /^Province/.test(statut) ? avecCapitale(props, f.geometry, "KOR") : trait(props, f.geometry);
  });

  const indonesie = () => {
    const kabupaten = json("idn/idn_admin2.geojson").features;
    const province = (p) => (/^Papua/.test(p.adm1_name) && Object.keys(NOUVELLES_ID).find((n) => NOUVELLES_ID[n].includes(p.adm2_name))) || p.adm1_name;
    for (const [n, liste] of Object.entries(NOUVELLES_ID)) {
      const trouves = kabupaten.filter((f) => province(f.properties) === n).length;
      if (trouves !== liste.length) throw new Error(`${n} : ${trouves} kabupaten au lieu de ${liste.length}`);
    }
    return fondre(kabupaten, province).map((f) => {
      const local = f.properties.cle;
      if (!ID[local]) throw new Error("Province indonésienne inconnue : " + local);
      const statut = local === "Aceh" || /^Papua/.test(local) ? "Province à autonomie spéciale" : local === "Daerah Istimewa Yogyakarta" ? "Région spéciale" : local === "Dki Jakarta" ? "Région spéciale de la capitale" : "Province";
      const props = { id: "ID-" + local, nom: ID[local], local: local === "Dki Jakarta" ? "Daerah Khusus Jakarta" : local, statut };
      return local === "Dki Jakarta" ? trait(props, f.geometry) : avecCapitale(props, f.geometry, "IDN");
    });
  };

  const regionDk = (code, geometry) => {
    const [nom, local] = DK[code];
    const codes = code === "DKEST" ? ["DK01", "DK02"] : [code];
    const props = { id: code, nom, local, statut: "Région administrative" };
    if (codes.every((c) => popE[c])) Object.assign(props, { population: codes.reduce((s, c) => s + popE[c], 0), anneePop: 2024 });
    if (codes.every((c) => aireE[c])) props.superficie = Math.round(codes.reduce((s, c) => s + aireE[c], 0));
    return trait(props, geometry);
  };
  const nutsDk = () => nuts.filter((f) => f.properties.CNTR_CODE === "DK" && f.properties.LEVL_CODE === 2);

  return {
    ARG: () => u("ARG", "AR", null, (p) => (p.iso_3166_2 === "AR-C" ? "Ville autonome" : "Province")).map((f) => {
      f.properties.nom = AR[f.properties.id] ?? f.properties.local;
      if (f.properties.id === "AR-C") delete f.properties.capitale;
      return f;
    }),
    SAU: () => {
      const arabe = new Map(de("SAU").map((f) => [f.properties.iso_3166_2, f.properties.name_ar]));
      return u("SAU", "SA", null, "Région").map((f) => {
        Object.assign(f.properties, { nom: SA[f.properties.id], local: arabe.get(f.properties.id) ?? f.properties.local });
        return f;
      });
    },
    KOR: coree,
    IDN: indonesie,
    IRL: irlande,
    "NZL-regions": nzRegions,
    "NZL-territoires": nzTerritoires,
    DNK: () => nutsDk().map((f) => regionDk(f.properties.NUTS_ID, f.geometry)),
    "DNK-2027": () => {
      const est = fondre(nutsDk(), (p) => (["DK01", "DK02"].includes(p.NUTS_ID) ? "DKEST" : p.NUTS_ID));
      return est.map((f) => regionDk(f.properties.cle, f.geometry));
    },
  };
}
