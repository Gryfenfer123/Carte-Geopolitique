// Sept pays ajoutés le 2026-12-30 : Afrique du Sud, Nigeria, Égypte, Maroc, Tchéquie, Iran, Algérie (sources : telecharger.sh
// et docs/sources/carte.md). Appelé par construire.mjs, qui fournit ses outils. Rien n'est écrit sans source :
// capitale = chef-lieu fixé par les textes officiels ; population et superficie restent vides (aucune source officielle retenue).
const trait = (properties, geometry) => ({ type: "Feature", properties, geometry });

// [id Natural Earth, nom français, nom d'origine, capitale] — l'ordre est celui du texte de la demande.
const ZA = [
  ["ZA-WC", "Cap-Occidental", "Western Cape", "Le Cap"], ["ZA-EC", "Cap-Oriental", "Eastern Cape", "Bhisho"],
  ["ZA-NC", "Cap-Nord", "Northern Cape", "Kimberley"], ["ZA-FS", "État-Libre", "Free State", "Bloemfontein"],
  ["ZA-GT", "Gauteng", "Gauteng", "Johannesburg"], ["ZA-NL", "KwaZulu-Natal", "KwaZulu-Natal", "Pietermaritzburg"],
  ["ZA-LP", "Limpopo", "Limpopo", "Polokwane"], ["ZA-MP", "Mpumalanga", "Mpumalanga", "Mbombela"],
  ["ZA-NW", "Nord-Ouest", "North West", "Mahikeng"],
];
const NG = [
  ["NG-AB", "Abia", "Umuahia"], ["NG-AD", "Adamawa", "Yola"], ["NG-AK", "Akwa Ibom", "Uyo"], ["NG-AN", "Anambra", "Awka"],
  ["NG-BA", "Bauchi", "Bauchi"], ["NG-BY", "Bayelsa", "Yenagoa"], ["NG-BE", "Benue", "Makurdi"], ["NG-BO", "Borno", "Maiduguri"],
  ["NG-CR", "Cross River", "Calabar"], ["NG-DE", "Delta", "Asaba"], ["NG-EB", "Ebonyi", "Abakaliki"], ["NG-ED", "Edo", "Benin City"],
  ["NG-EK", "Ekiti", "Ado Ekiti"], ["NG-EN", "Enugu", "Enugu"], ["NG-GO", "Gombe", "Gombe"], ["NG-IM", "Imo", "Owerri"],
  ["NG-JI", "Jigawa", "Dutse"], ["NG-KD", "Kaduna", "Kaduna"], ["NG-KN", "Kano", "Kano"], ["NG-KT", "Katsina", "Katsina"],
  ["NG-KE", "Kebbi", "Birnin Kebbi"], ["NG-KO", "Kogi", "Lokoja"], ["NG-KW", "Kwara", "Ilorin"], ["NG-LA", "Lagos", "Ikeja"],
  ["NG-NA", "Nasarawa", "Lafia"], ["NG-NI", "Niger", "Minna"], ["NG-OG", "Ogun", "Abeokuta"], ["NG-ON", "Ondo", "Akure"],
  ["NG-OS", "Osun", "Osogbo"], ["NG-OY", "Oyo", "Ibadan"], ["NG-PL", "Plateau", "Jos"], ["NG-RI", "Rivers", "Port Harcourt"],
  ["NG-SO", "Sokoto", "Sokoto"], ["NG-TA", "Taraba", "Jalingo"], ["NG-YO", "Yobe", "Damaturu"], ["NG-ZA", "Zamfara", "Gusau"],
];
// [id Natural Earth, nom français, nom arabe, capitale]
const EG = [
  ["EG-C", "Le Caire", "القاهرة", "Le Caire"], ["EG-ALX", "Alexandrie", "الإسكندرية", "Alexandrie"], ["EG-GZ", "Gizeh", "الجيزة", "Gizeh"],
  ["EG-KB", "Qalyubiya", "القليوبية", "Banha"], ["EG-PTS", "Port-Saïd", "بورسعيد", "Port-Saïd"], ["EG-SUZ", "Suez", "السويس", "Suez"],
  ["EG-DT", "Damiette", "دمياط", "Damiette"], ["EG-DK", "Daqahliya", "الدقهلية", "Mansoura"], ["EG-SHR", "Charqiya", "الشرقية", "Zagazig"],
  ["EG-GH", "Gharbiya", "الغربية", "Tanta"], ["EG-MNF", "Menoufia", "المنوفية", "Chibîn el-Kôm"], ["EG-BH", "Béhéra", "البحيرة", "Damanhour"],
  ["EG-KFS", "Kafr el-Cheikh", "كفر الشيخ", "Kafr el-Cheikh"], ["EG-IS", "Ismaïlia", "الإسماعيلية", "Ismaïlia"], ["EG-FYM", "Fayoum", "الفيوم", "Fayoum"],
  ["EG-BNS", "Béni Souef", "بني سويف", "Béni Souef"], ["EG-MN", "Minya", "المنيا", "Minya"], ["EG-AST", "Assiout", "أسيوط", "Assiout"],
  ["EG-SHG", "Sohag", "سوهاج", "Sohag"], ["EG-KN", "Qena", "قنا", "Qena"], ["EG-ASN", "Assouan", "أسوان", "Assouan"],
  ["EG-LX", "Louxor", "الأقصر", "Louxor"], ["EG-BA", "Mer Rouge", "البحر الأحمر", "Hurghada"], ["EG-WAD", "Nouvelle-Vallée", "الوادي الجديد", "Kharga"],
  ["EG-MT", "Matrouh", "مطروح", "Marsa Matrouh"], ["EG-SIN", "Sinaï du Nord", "شمال سيناء", "El-Arich"], ["EG-JS", "Sinaï du Sud", "جنوب سيناء", "Tor"],
];
// [id, nom français, nom tchèque, capitale (siège)]
const CZ = [
  ["CZ-PR", "Prague", "Hlavní město Praha", "Prague"], ["CZ-ST", "Bohême-Centrale", "Středočeský kraj", "Prague (siège hors de la région)"],
  ["CZ-JC", "Bohême-du-Sud", "Jihočeský kraj", "České Budějovice"], ["CZ-PL", "Plzeň", "Plzeňský kraj", "Plzeň"],
  ["CZ-KA", "Karlovy Vary", "Karlovarský kraj", "Karlovy Vary"], ["CZ-US", "Ústí nad Labem", "Ústecký kraj", "Ústí nad Labem"],
  ["CZ-LI", "Liberec", "Liberecký kraj", "Liberec"], ["CZ-KR", "Hradec Králové", "Královéhradecký kraj", "Hradec Králové"],
  ["CZ-PA", "Pardubice", "Pardubický kraj", "Pardubice"], ["CZ-VY", "Vysočina", "Kraj Vysočina", "Jihlava"],
  ["CZ-JM", "Moravie-du-Sud", "Jihomoravský kraj", "Brno"], ["CZ-OL", "Olomouc", "Olomoucký kraj", "Olomouc"],
  ["CZ-ZL", "Zlín", "Zlínský kraj", "Zlín"], ["CZ-MO", "Moravie-Silésie", "Moravskoslezský kraj", "Ostrava"],
];
// [id Natural Earth ou identifiant propre, nom français, nom persan, capitale]
const IR = {
  "IR-01": ["Azerbaïdjan oriental", "آذربایجان شرقی", "Tabriz"], "IR-02": ["Azerbaïdjan occidental", "آذربایجان غربی", "Ourmia"],
  "IR-03": ["Ardabil", "اردبیل", "Ardabil"], "IR-04": ["Ispahan", "اصفهان", "Ispahan"], "IR-05": ["Ilam", "ایلام", "Ilam"],
  "IR-06": ["Bouchehr", "بوشهر", "Bouchehr"], "IR-07": ["Téhéran", "تهران", "Téhéran"], "IR-08": ["Tchaharmahal-et-Bakhtiari", "چهارمحال و بختیاری", "Chahr-e Kord"],
  "IR-10": ["Khouzistan", "خوزستان", "Ahvaz"], "IR-11": ["Zandjan", "زنجان", "Zandjan"], "IR-12": ["Semnan", "سمنان", "Semnan"],
  "IR-13": ["Sistan-et-Baloutchistan", "سیستان و بلوچستان", "Zahedan"], "IR-14": ["Fars", "فارس", "Chiraz"], "IR-15": ["Kerman", "کرمان", "Kerman"],
  "IR-16": ["Kurdistan", "کردستان", "Sanandaj"], "IR-17": ["Kermanchah", "کرمانشاه", "Kermanchah"],
  "IR-18": ["Kohguilouyeh-et-Bouyer-Ahmad", "کهگیلویه و بویراحمد", "Yasuj"], "IR-19": ["Guilan", "گیلان", "Racht"], "IR-20": ["Lorestan", "لرستان", "Khorramabad"],
  "IR-21": ["Mazandéran", "مازندران", "Sari"], "IR-22": ["Markazi", "مرکزی", "Arak"], "IR-23": ["Hormozgan", "هرمزگان", "Bandar Abbas"],
  "IR-24": ["Hamedan", "همدان", "Hamedan"], "IR-25": ["Yazd", "یزد", "Yazd"], "IR-26": ["Qom", "قم", "Qom"], "IR-27": ["Golestan", "گلستان", "Gorgan"],
  "IR-28": ["Qazvin", "قزوین", "Qazvin"], "IR-29": ["Khorassan du Sud", "خراسان جنوبی", "Birjand"], "IR-30": ["Khorassan Razavi", "خراسان رضوی", "Mechhed"],
  "IR-31": ["Khorassan du Nord", "خراسان شمالی", "Bojnord"], "IR-ALB": ["Alborz", "البرز", "Karaj"],
};
// Natural Earth écrit des codes anciens pour l'Iran : on repère chaque province par son nom anglais (name).
const IR_NE = {
  "East Azarbaijan": "IR-01", "West Azarbaijan": "IR-02", Ardebil: "IR-03", Esfahan: "IR-04", Ilam: "IR-05", Bushehr: "IR-06", Tehran: "IR-07",
  "Chahar Mahall and Bakhtiari": "IR-08", Khuzestan: "IR-10", Zanjan: "IR-11", Semnan: "IR-12", "Sistan and Baluchestan": "IR-13", Fars: "IR-14",
  Kerman: "IR-15", Kordestan: "IR-16", Kermanshah: "IR-17", "Kohgiluyeh and Buyer Ahmad": "IR-18", Gilan: "IR-19", Lorestan: "IR-20",
  Mazandaran: "IR-21", Markazi: "IR-22", Hormozgan: "IR-23", Hamadan: "IR-24", Yazd: "IR-25", Qom: "IR-26", Golestan: "IR-27", Qazvin: "IR-28",
  "South Khorasan": "IR-29", "Razavi Khorasan": "IR-30", "North Khorasan": "IR-31", Alborz: "IR-ALB",
};
// Maroc : id geoBoundaries (ISO 3166-2) -> [nom français, nom arabe, chef-lieu, mention particulière]
const SAHARA = "Région administrée par le Maroc, située ";
const MA = {
  "MA-01": ["Tanger-Tétouan-Al Hoceïma", "طنجة-تطوان-الحسيمة", "Tanger"], "MA-02": ["L'Oriental", "الشرق", "Oujda"],
  "MA-03": ["Fès-Meknès", "فاس-مكناس", "Fès"], "MA-04": ["Rabat-Salé-Kénitra", "الرباط-سلا-القنيطرة", "Rabat"],
  "MA-05": ["Béni Mellal-Khénifra", "بني ملال-خنيفرة", "Béni Mellal"], "MA-06": ["Casablanca-Settat", "الدار البيضاء-سطات", "Casablanca"],
  "MA-07": ["Marrakech-Safi", "مراكش-آسفي", "Marrakech"], "MA-08": ["Drâa-Tafilalet", "درعة-تافيلالت", "Errachidia"],
  "MA-09": ["Souss-Massa", "سوس-ماسة", "Agadir"], "MA-10": ["Guelmim-Oued Noun", "كلميم-واد نون", "Guelmim"],
  "MA-11": ["Laâyoune-Sakia El Hamra", "العيون-الساقية الحمراء", "Laâyoune", SAHARA + "en grande partie au Sahara occidental (statut du territoire non réglé)"],
  "MA-12": ["Dakhla-Oued Ed-Dahab", "الداخلة-وادي الذهب", "Dakhla", SAHARA + "au Sahara occidental (statut du territoire non réglé)"],
};
// Algérie : numéro de wilaya -> [identifiant OpenStreetMap de la relation, nom français, nom arabe]
const DZ = {
  1: [1258650, "Adrar", "أدرار"],
  2: [1283740, "Chlef", "الشلف"],
  3: [1280081, "Laghouat", "الأغواط"],
  4: [1278749, "Oum El Bouaghi", "أم البواقي"],
  5: [1278748, "Batna", "باتنة"],
  6: [1278765, "Béjaïa", "بجاية"],
  7: [1280072, "Biskra", "بسكرة"],
  8: [1258647, "Béchar", "بشار"],
  9: [1283683, "Blida", "البليدة"],
  10: [1283093, "Bouira", "البويرة"],
  11: [1279667, "Tamanrasset", "تامنغست"],
  12: [1280465, "Tébessa", "تبسة"],
  13: [1280702, "Tlemcen", "تلمسان"],
  14: [1281404, "Tiaret", "تيارت"],
  15: [1283601, "Tizi Ouzou", "تيزي وزو"],
  16: [157062, "Alger", "الجزائر"],
  17: [1280073, "Djelfa", "الجلفة"],
  18: [1278746, "Jijel", "جيجل"],
  19: [1278747, "Sétif", "سطيف"],
  20: [1281260, "Saïda", "سعيدة"],
  21: [1273552, "Skikda", "سكيكدة"],
  22: [1259189, "Sidi Bel Abbès", "سيدي بلعباس"],
  23: [1455599, "Annaba", "عنابة"],
  24: [1273369, "Guelma", "قالمة"],
  25: [1273368, "Constantine", "قسنطينة"],
  26: [1282111, "Médéa", "المدية"],
  27: [1259191, "Mostaganem", "مستغانم"],
  28: [1278767, "M'Sila", "المسيلة"],
  29: [1259190, "Mascara", "معسكر"],
  30: [1279811, "Ouargla", "ورقلة"],
  31: [1259187, "Oran", "وهران"],
  32: [1258649, "El Bayadh", "البيض"],
  33: [1279816, "Illizi", "إيليزي"],
  34: [1278766, "Bordj Bou Arreridj", "برج بوعريريج"],
  35: [1283608, "Boumerdès", "بومرداس"],
  36: [1455600, "El Tarf", "الطارف"],
  37: [1258651, "Tindouf", "تندوف"],
  38: [1282090, "Tissemsilt", "تيسمسيلت"],
  39: [1280071, "El Oued", "الوادي"],
  40: [1280466, "Khenchela", "خنشلة"],
  41: [1283457, "Souk Ahras", "سوق أهراس"],
  42: [1286213, "Tipaza", "تيبازة"],
  43: [1273544, "Mila", "ميلة"],
  44: [1283678, "Aïn Defla", "عين الدفلى"],
  45: [1258648, "Naâma", "النعامة"],
  46: [1259188, "Aïn Témouchent", "عين تموشنت"],
  47: [1279666, "Ghardaïa", "غرداية"],
  48: [1282091, "Relizane", "غليزان"],
  49: [6528164, "Timimoun", "تيميمون"],
  50: [6528163, "Bordj Badji Mokhtar", "برج باجي مختار"],
  51: [10489092, "Ouled Djellal", "أولاد جلال"],
  52: [6824843, "Béni Abbès", "بني عباس"],
  53: [6824900, "In Salah", "إن صالح"],
  54: [6825881, "In Guezzam", "إن قزام"],
  55: [6822397, "Touggourt", "توقرت"],
  56: [6825876, "Djanet", "جانت"],
  57: [6825874, "El M'Ghair", "المغير"],
  58: [6825901, "El Meniaa", "المنيعة"],
  59: [20442307, "Aflou", "آفلو"],
  60: [20419608, "Barika", "بريكة"],
  61: [20420206, "El Kantara", "القنطرة"],
  62: [20421910, "Bir El Ater", "بئر العاتر"],
  63: [20815946, "El Aricha", "العريشة"],
  64: [20442362, "Ksar Chellala", "قصر الشلالة"],
  65: [20442406, "Aïn Oussara", "عين وسارة"],
  66: [20812604, "Messaad", "مسعد"],
  67: [20953792, "Ksar El Boukhari", "قصر البخاري"],
  68: [20819318, "Bou Saâda", "بوسعادة"],
  69: [20816671, "El Abiodh Sidi Cheikh", "الأبيض سيدي الشيخ"],
};
// Wilayas nouvelles (59 à 69) et « wilayas mères » dont elles sont tirées : OpenStreetMap n'a pas encore retiré les premières des secondes.
// Identifiants OpenStreetMap des 69 wilayas (utilisés par telecharger.sh).
export const RELATIONS_OSM_DZ = Object.values(DZ).map((w) => w[0]);
const MERES = { 69: 32, 68: 28, 66: 17, 63: 13, 67: 26 };

export function septPays({ json, de, soustraire }) {
  const ne = (iso3) => de(iso3).filter((f) => f.properties.name);
  const parCode = (iso3) => new Map(ne(iso3).map((f) => [f.properties.iso_3166_2, f]));

  const afriqueDuSud = () => {
    const m = parCode("ZAF");
    return ZA.map(([id, nom, local, capitale]) => trait({ id, nom, local, statut: "Province", capitale }, m.get(id).geometry));
  };
  const nigeria = () => {
    const m = parCode("NGA");
    const etats = NG.map(([id, nom, capitale]) => trait({ id, nom, local: nom, statut: "État", capitale }, m.get(id).geometry));
    return [...etats, trait({ id: "NG-FC", nom: "Territoire de la capitale fédérale", local: "Federal Capital Territory", statut: "Territoire de la capitale fédérale (n'est pas un État)", capitale: "Abuja" }, m.get("NG-FC").geometry)];
  };
  const egypte = () => {
    const m = parCode("EGY");
    return EG.map(([id, nom, local, capitale]) => trait({ id, nom, local, statut: "Gouvernorat", capitale }, m.get(id).geometry));
  };
  const tchequie = () => {
    const m = parCode("CZE");
    return CZ.map(([id, nom, local, capitale]) => trait({ id, nom, local, statut: id === "CZ-PR" ? "Capitale ayant statut de région (kraj)" : "Région (kraj)", capitale }, m.get(id).geometry));
  };
  const iran = () => {
    const m = new Map(ne("IRN").map((f) => [IR_NE[f.properties.name], f]));
    return Object.entries(IR).map(([id, [nom, local, capitale]]) => {
      if (!m.get(id)) throw new Error("Province iranienne absente : " + id);
      return trait({ id, nom, local, statut: "Province (ostān)", capitale }, m.get(id).geometry);
    });
  };
  const maroc = () => {
    const m = new Map(json("mar_adm1.json").features.map((f) => [f.properties.shapeISO, f]));
    return Object.entries(MA).map(([id, [nom, local, capitale, mention]]) => {
      if (!m.get(id)) throw new Error("Région marocaine absente : " + id);
      return trait({ id, nom, local, statut: mention ?? "Région", capitale }, m.get(id).geometry);
    });
  };
  const algerie = () => {
    const osm = new Map(json("dza_osm.json").features.map((f) => [f.properties.osm_id, f.geometry]));
    const geom = (n) => { const g = osm.get(DZ[n][0]); if (!g) throw new Error("Wilaya absente : " + n); return g; };
    return Object.entries(DZ).map(([n, [, nom, local]]) => {
      const num = Number(n);
      const mere = Object.entries(MERES).find(([, m]) => m === num);
      const geometry = mere ? soustraire(geom(num), geom(Number(mere[0]))) : geom(num);
      const statut = num >= 59 ? "Wilaya (créée en 2026 : loi n° 26-06 du 4 avril 2026)" : "Wilaya";
      return trait({ id: "DZ-" + String(num).padStart(2, "0"), nom, local, statut, capitale: nom }, geometry);
    });
  };

  return { ZAF: afriqueDuSud, NGA: nigeria, EGY: egypte, MAR: maroc, CZE: tchequie, IRN: iran, DZA: algerie };
}
