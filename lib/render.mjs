// Rendu HTML partagé (pages générées + outil interactif).
import { fmtDoy, RISQUES, calendrier, refPrintemps, refAutomne, PLANCHER } from "./calc.mjs";

export const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const titre = s => s.toLowerCase().replace(/(^|[\s\-'])(\p{L})/gu, (m, a, b) => a + b.toUpperCase());

export const SEUILS = {
  g0: "Gel sous abri (0 °C)",
  g2: "Gelée au sol possible (≤ 2 °C sous abri)",
};

function plage(a, b) {
  return a === b ? fmtDoy(a, true) : `${fmtDoy(a, true)} – ${fmtDoy(b, true)}`;
}

export function controls(seuil = "g0", risque = "1-5", idp = "") {
  const r = Object.entries(RISQUES).map(([k, v]) =>
    `<label><input type="radio" name="risque${idp}" value="${k}"${k === risque ? " checked" : ""}> ${v.label} <span class="hint">(${v.court})</span></label>`).join("");
  const s = Object.entries(SEUILS).map(([k, v]) =>
    `<label><input type="radio" name="seuil${idp}" value="${k}"${k === seuil ? " checked" : ""}> ${v}</label>`).join("");
  return `<fieldset><legend>Risque accepté : il gèlera encore après la date…</legend><div class="radios">${r}</div></fieldset>
<fieldset><legend>Type de gelée</legend><div class="radios">${s}</div>
<p class="hint">Par nuit claire, le sol gèle souvent alors que l'abri météo affiche encore +1 ou +2 °C. Pour les plants fragiles (tomates, courgettes), le second choix est plus sûr.</p></fieldset>`;
}

export function renderResult({ lieu, dist, st, seuil = "g0", risque = "1-5", legumes, hTag = "h2" }) {
  const g = st[seuil];
  const ref = refPrintemps(st, seuil, risque);
  const aut = refAutomne(st, seuil, risque);
  const rl = RISQUES[risque].label;
  const springTxt = ref ? fmtDoy(ref) : "pas de gelée";
  const autTxt = aut && aut < 999 ? fmtDoy(aut) : "pas de gelée";
  const saison = ref && aut && aut < 999 ? Math.round(aut - ref) : null;
  const warn = [];
  if (dist > 25) warn.push(`La station la plus proche est à ${Math.round(dist)} km : le résultat est indicatif.`);
  if (g.n < 25) warn.push(`Seulement ${g.n} printemps complets mesurés sur 30 : prudence.`);
  warn.push(`Station à ${st.alt} m d'altitude : en fond de vallée ou plus haut, il gèle souvent plus tard ; en ville ou près de la mer, plus tôt.`);
  const rows = legumes.map(l => ({ l, c: calendrier(l, ref) }))
    .sort((a, b) => a.c.place[0] - b.c.place[0])
    .map(({ l, c }) => `<tr><th scope="row"><a href="/legumes/${l.slug}/">${esc(l.nom)}</a></th>
<td>${c.interieur ? plage(c.interieur[0], c.interieur[1]) : "—"}</td>
<td>${plage(c.place[0], c.place[1])} <span class="tag">${l.mode === "plant" ? "plants" : l.mode === "semis" ? "semis en place" : l.mode === "tubercule" ? "plantation" : "plants ou semis"}</span></td></tr>`).join("");
  return `<${hTag} id="resultat-titre">${esc(lieu)}</${hTag}>
<div class="big" role="list">
<div class="stat main" role="listitem"><span class="k">Dernière gelée de printemps (${rl})</span><span class="v">${springTxt}</span></div>
<div class="stat" role="listitem"><span class="k">Date habituelle (1 année sur 2)</span><span class="v">${g.s[0] ? fmtDoy(g.s[0]) : "pas de gelée"}</span></div>
<div class="stat" role="listitem"><span class="k">Première gelée d'automne (${rl})</span><span class="v">${autTxt}</span></div>
${saison ? `<div class="stat" role="listitem"><span class="k">Saison sans gel</span><span class="v">${saison} jours</span></div>` : ""}
</div>
<p class="hint">Calcul sur les printemps ${1996}–${2025} à la station Météo-France <strong>${esc(titre(st.nom))}</strong> (${st.alt} m)${dist != null ? `, à ${dist < 1 ? "moins de 1" : Math.round(dist)} km` : ""}. Plus tardive observée : ${g.s[3] ? fmtDoy(g.s[3]) : "—"}.</p>
<div class="note"><p style="margin:0">${warn.map(esc).join("<br>")}</p></div>
<h3>Votre calendrier de semis et de plantation</h3>
<p class="hint">Calé sur le ${ref ? fmtDoy(Math.max(ref, PLANCHER)) : `${fmtDoy(PLANCHER)} (gel rare chez vous : date repère)`}. Dates indicatives : surveillez la météo des jours suivants.</p>
<div class="tbl"><table><caption class="skip">Calendrier par légume</caption>
<thead><tr><th scope="col">Légume</th><th scope="col">Semis à l'abri</th><th scope="col">Mise en place dehors</th></tr></thead>
<tbody>${rows}</tbody></table></div>`;
}

// Graphique SVG : date de dernière gelée de chaque printemps
export function chart(hist, seuil = "g0", med) {
  const s = hist[seuil].s, years = Object.keys(s).map(Number);
  const y0 = hist.periode[0], y1 = hist.periode[1];
  const W = 640, H = 260, L = 52, R = 10, T = 12, B = 28;
  const vals = Object.values(s).filter(v => v > 0);
  const lo = Math.max(1, Math.min(...vals, med || 999) - 10), hi = Math.max(...vals, med || 0) + 10;
  const x = y => L + (y - y0) / (y1 - y0) * (W - L - R);
  const yv = v => H - B - (v - lo) / (hi - lo) * (H - T - B);
  const months = [32, 60, 91, 121, 152, 182].filter(v => v > lo && v < hi);
  const lab = { 32: "1er févr.", 60: "1er mars", 91: "1er avr.", 121: "1er mai", 152: "1er juin", 182: "1er juil." };
  let g = months.map(v => `<line class="grid" x1="${L}" x2="${W - R}" y1="${yv(v)}" y2="${yv(v)}"/><text x="${L - 4}" y="${yv(v) + 4}" text-anchor="end">${lab[v]}</text>`).join("");
  for (let y = y0; y <= y1; y += 5) g += `<text x="${x(y)}" y="${H - 8}" text-anchor="middle">${y}</text>`;
  if (med) g += `<line class="med" x1="${L}" x2="${W - R}" y1="${yv(med)}" y2="${yv(med)}"/>`;
  g += years.map(y => s[y] > 0 ? `<circle class="pt" cx="${x(y)}" cy="${yv(s[y])}" r="4.5"/>` : `<circle class="nf" cx="${x(y)}" cy="${H - B - 3}" r="4"/>`).join("");
  return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Date de la dernière gelée de chaque printemps de ${y0} à ${y1}. Le détail est dans le tableau qui suit.">${g}</svg>`;
}

export function histTable(hist, seuil = "g0") {
  const s = hist[seuil].s, a = hist[seuil].a;
  const ys = [...new Set([...Object.keys(s), ...Object.keys(a)])].sort().reverse();
  return `<div class="tbl"><table><thead><tr><th scope="col">Année</th><th scope="col">Dernière gelée de printemps</th><th scope="col">Première gelée d'automne</th></tr></thead><tbody>${ys.map(y =>
    `<tr><th scope="row">${y}</th><td>${s[y] == null ? "donnée incomplète" : s[y] === 0 ? "aucune" : fmtDoy(s[y])}</td><td>${a[y] == null ? "donnée incomplète" : a[y] === 999 ? "aucune" : fmtDoy(a[y])}</td></tr>`).join("")}</tbody></table></div>`;
}
