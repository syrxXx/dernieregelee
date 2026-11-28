// Calculs partagés entre la génération des pages et l'outil dans le navigateur.

export const MOIS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet",
  "août", "septembre", "octobre", "novembre", "décembre"];
export const MOIS_C = ["janv.", "févr.", "mars", "avr.", "mai", "juin", "juil.", "août",
  "sept.", "oct.", "nov.", "déc."];
const CUM =[0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334, 365];

// Jour de l'année (1-365, année non bissextile) -> {m (0-11), d}
export function fromDoy(doy) {
  doy = Math.min(365, Math.max(1, Math.round(doy)));
  let m = 0;
  while (doy > CUM[m + 1]) m++;
  return { m, d: doy - CUM[m] };
}
export function fmtDoy(doy, court = false) {
  const { m, d } = fromDoy(doy);
  return `${d === 1 ? "1er" : d} ${(court ? MOIS_C : MOIS)[m]}`;
}
export function toDate(doy, year) {
  const { m, d } = fromDoy(doy);
  return new Date(Date.UTC(year, m, d));
}

// Distance en km
export function km(lat1, lon1, lat2, lon2) {
  const r = Math.PI / 180, a = Math.sin((lat2 - lat1) * r / 2) ** 2 +
    Math.cos(lat1 * r) * Math.cos(lat2 * r) * Math.sin((lon2 - lon1) * r / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(a));
}
export function nearest(stations, lat, lon, n = 3) {
  return stations.map(s => ({ s, d: km(lat, lon, s.lat, s.lon) }))
    .sort((a, b) => a.d - b.d).slice(0, n);
}

// Niveaux de risque : index dans g.s (printemps) et g.a (automne)
export const RISQUES = {
  "1-2": { i: 1 - 1, label: "1 année sur 2", court: "audacieux" },
  "1-5": { i: 1, label: "1 année sur 5", court: "équilibré" },
  "1-10": { i: 2, label: "1 année sur 10", court: "prudent" },
};

// Date de référence de dernière gelée (jour de l'année) ; 0 = pas de gel ce niveau-là
export function refPrintemps(st, seuil = "g0", risque = "1-5") {
  return st[seuil].s[RISQUES[risque].i];
}
export function refAutomne(st, seuil = "g0", risque = "1-5") {
  return st[seuil].a[RISQUES[risque].i];
}

// Plancher pour les climats presque sans gel : on cale le calendrier au 1er février.
export const PLANCHER = 32;

// Calendrier d'un légume à partir de la date de référence
export function calendrier(leg, ref) {
  const base = Math.max(ref || 0, PLANCHER);
  const w = x => base + x * 7;
  const place = [w(leg.place[0]), w(leg.place[1])];
  const out = { place };
  if (leg.interieur) out.interieur = [place[0] - leg.interieur[1] * 7, place[0] - leg.interieur[0] * 7];
  return out;
}

export function slugify(s) {
  return s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase()
    .replace(/œ/g, "oe").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}
export function norm(s) {
  return s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase()
    .replace(/œ/g, "oe").replace(/[-'’]/g, " ").replace(/\bsaint\b/g, "st").replace(/\bsainte\b/g, "ste").replace(/\s+/g, " ").trim();
}

// Texte du résumé printemps
export function phrasePrintemps(g) {
  const [p50, p80, p90] = g.s;
  if (!p50) return "Le gel de printemps est rare : il manque plus d'une année sur deux.";
  return `La dernière gelée tombe en général vers le ${fmtDoy(p50)}. Une année sur cinq, il gèle encore après le ${fmtDoy(p80)} ; une sur dix, après le ${fmtDoy(p90)}.`;
}

export function libelleRef(ref) {
  return ref ? fmtDoy(ref) : "aucune gelée la plupart des années";
}
