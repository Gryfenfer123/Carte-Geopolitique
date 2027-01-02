// Salaire minimum légal annuel, monnaie du pays, 2025 (OCDE, base des salaires minimaux, flux MW_CURP,
// prix courants, relevé le 2027-01-02). Un pays absent n'a pas de chiffre dans cette base.
// TVA : taux normal des 27 pays de l'Union européenne, base TEDB de la Commission européenne (interrogée ici).
// Voir docs/sources/comparateur.md.
//   node scripts/comparateur/moyens.mjs
import { writeFileSync } from "node:fs";

const SMIC = "AUS:48461 BEL:25301.27 BGR:6608.04 BRA:18216 CAN:34465.6 CHL:6232000 COL:19929000 CRI:4772411.28 CZE:249600 DEU:25932 ESP:16576 EST:10632 FRA:21621.6 GBR:24996 GRC:12145.02 HRV:11640 HUN:3489600 IRL:28080 ISR:73869.09 JPN:2228720 KOR:25155240 LTU:12456 LUX:32181.92 LVA:8880 MEX:72488 MLT:11532.56 NLD:28880 NZL:48698 PER:13560 POL:55992 PRT:12180 ROU:48600 RUS:269280 SVK:9792 SVN:15332.64 TUR:312066 USA:15080";

const smic = Object.fromEntries(SMIC.split(" ").map((x) => [x.split(":")[0], Number(x.split(":")[1])]));
// TEDB écrit la Grèce « EL ».
const UE = "AT:AUT BE:BEL BG:BGR CY:CYP CZ:CZE DE:DEU DK:DNK EE:EST EL:GRC ES:ESP FI:FIN FR:FRA HR:HRV HU:HUN IE:IRL IT:ITA LT:LTU LU:LUX LV:LVA MT:MLT NL:NLD PL:POL PT:PRT RO:ROU SE:SWE SI:SVN SK:SVK";
const iso3 = new Map(UE.split(" ").map((x) => x.split(":")));
const date = "2027-01-02";
const ns = "urn:ec.europa.eu:taxud:tedb:services:v1:";
const corps = `<s:Envelope xmlns:s="http://schemas.xmlsoap.org/soap/envelope/" xmlns:u="${ns}IVatRetrievalService" xmlns:t="${ns}IVatRetrievalService:types"><s:Body><u:retrieveVatRatesReqMsg><t:memberStates>${[...iso3.keys()].map((c) => `<t:isoCode>${c}</t:isoCode>`).join("")}</t:memberStates><t:situationOn>${date}</t:situationOn></u:retrieveVatRatesReqMsg></s:Body></s:Envelope>`;
const reponse = await fetch("https://ec.europa.eu/taxation_customs/tedb/ws/", {
  method: "POST",
  headers: { "Content-Type": "text/xml;charset=UTF-8", SOAPAction: `${ns}VatRetrievalService/RetrieveVatRates` },
  body: corps,
});
if (!reponse.ok) throw new Error(`TEDB : ${reponse.status}`);
const tva = {};
for (const [, bloc] of (await reponse.text()).matchAll(/<vatRateResults>(.*?)<\/vatRateResults>/gs)) {
  const etat = iso3.get(bloc.match(/<memberState>(\w+)/)[1]);
  const taux = bloc.match(/<type>STANDARD<\/type><rate><type>DEFAULT<\/type><value>([\d.]+)/);
  // Un territoire à part (Canaries) a son propre taux, plus bas : on garde celui du continent, le plus haut.
  if (etat && taux) tva[etat] = Math.max(tva[etat] ?? 0, Number(taux[1]));
}
if (Object.keys(tva).length !== 27) throw new Error(`TVA : ${Object.keys(tva).length} pays au lieu de 27`);

writeFileSync(new URL("../../public/data/comparateur/moyens.json", import.meta.url), JSON.stringify({ releve: date, annees: { smic: 2025 }, smic, tva }));
console.log(`${Object.keys(smic).length} salaires minimaux et ${Object.keys(tva).length} taux de TVA écrits.`);
