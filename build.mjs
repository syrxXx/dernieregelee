// Générateur du site statique : node build.mjs  ->  dist/
import fs from "node:fs";
import path from "node:path";
import { fmtDoy, nearest, slugify, PLANCHER, calendrier } from "./lib/calc.mjs";
import { renderResult, controls, chart, histTable, esc } from "./lib/render.mjs";

const SITE = "https://dernieregelee.fr";
const OUT = "dist";
const BUILD_DATE = new Date().toISOString().slice(0, 10);
const read = p => JSON.parse(fs.readFileSync(p, "utf8"));
const write = (p, s) => { const f = path.join(OUT, p); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, s); };

fs.rmSync(OUT, { recursive: true, force: true });
const data = read("site/data/stations.json");
const stations = data.stations;
const communes = read("site/data/communes.json");
const L = read("content/legumes.json");
const legumes = L.legumes;
const pages = []; // pour le sitemap

const LOGO = `<svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="15" fill="#2f6b3f"/><path d="M16 6v20M7.3 11l17.4 10M7.3 21l17.4-10" stroke="#e6f0f7" stroke-width="2.2" stroke-linecap="round"/><path d="M16 26c-3-2-4-5-3-8 2 1 3 4 3 8z" fill="#8fd19e"/></svg>`;
const NAV = [["/", "Outil"], ["/villes/", "Villes"], ["/legumes/", "Légumes"], ["/methode/", "Méthode"]];

function layout({ title, desc, url, body, jsonld = [], crumbs = null, app = false }) {
  pages.push(url);
  const nav = NAV.map(([h, t]) => `<li><a href="${h}"${h === url ? ' aria-current="page"' : ""}>${t}</a></li>`).join("");
  const bc = crumbs ? `<nav class="crumbs" aria-label="Fil d'Ariane"><ol>${crumbs.map(([h, t], i) => i === crumbs.length - 1 ? `<li aria-current="page">${esc(t)}</li>` : `<li><a href="${h}">${esc(t)}</a></li>`).join("")}</ol></nav>` : "";
  if (crumbs) jsonld.push({ "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: crumbs.map(([h, t], i) => ({ "@type": "ListItem", position: i + 1, name: t, item: SITE + h })) });
  return `<!doctype html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${SITE}${url}">
<meta property="og:type" content="website"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${SITE}${url}"><meta property="og:locale" content="fr_FR">
<meta name="theme-color" content="#2f6b3f">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="/assets/style.css">
${app ? `<link rel="modulepreload" href="/lib/calc.mjs"><link rel="modulepreload" href="/lib/render.mjs"><script type="module" src="/assets/app.js"></script>` : ""}
${jsonld.map(j => `<script type="application/ld+json">${JSON.stringify(j)}</script>`).join("\n")}
</head>
<body>
<a class="skip" href="#contenu">Aller au contenu</a>
<header class="site"><div class="wrap"><a class="logo" href="/">${LOGO}Dernière gelée</a><nav class="main" aria-label="Menu principal"><ul>${nav}</ul></nav></div></header>
<main id="contenu" class="wrap">${bc}
${body}
</main>
<footer class="site"><div class="wrap">
<p>Données : Météo-France (données climatologiques de base quotidiennes, data.gouv.fr, Licence Ouverte), traitées par Dernière gelée. Textes et calculs rédigés avec l'aide d'une IA (Claude), vérifiés et sourcés — voir <a href="/methode/">la méthode</a>.</p>
<ul><li><a href="/a-propos/">À propos</a></li><li><a href="/mentions-legales/">Mentions légales</a></li><li><a href="/confidentialite/">Confidentialité</a></li><li><a href="/plan-du-site/">Plan du site</a></li></ul>
</div></footer>
</body></html>`;
}

const TOOL = (extra = "") => `<div id="outil" ${extra}>
<div class="card">
<label for="commune">Votre commune ou code postal</label>
<div class="combo"><input id="commune" type="search" autocomplete="off" role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="suggestions" placeholder="ex. Tours, 69003, Saint-Malo">
<ul id="suggestions" role="listbox" aria-label="Communes proposées" hidden></ul></div>
<p class="hint" id="statut" role="status" aria-live="polite"></p>
${controls()}
</div>
<section id="resultat" aria-live="polite" hidden></section>
</div>`;

// ---------- Villes : la commune la plus peuplée de chaque département ----------
const byDep = new Map();
for (const c of communes) {
  const dep = c[5].startsWith("97") ? null : c[5].slice(0, 2);
  if (dep && !byDep.has(dep)) byDep.set(dep, c);
}
const villes = [...byDep.values()].map(c => {
  const [{ s, d }] = nearest(stations, c[2], c[3], 1);
  return { nom: c[0], cp: c[1], lat: c[2], lon: c[3], pop: c[4], dep: c[5].slice(0, 2), slug: slugify(c[0]), st: s, dist: d };
}).sort((a, b) => a.nom.localeCompare(b.nom, "fr"));

// ---------- Accueil ----------
const exemples = ["Lille", "Strasbourg", "Paris", "Rennes", "Lyon", "Bordeaux", "Clermont-Ferrand", "Toulouse", "Marseille"]
  .map(n => villes.find(v => v.nom === n)).filter(Boolean);
write("index.html", layout({
  url: "/", app: true,
  title: "Date des dernières gelées dans votre commune et calendrier de semis",
  desc: "Quand sortir les tomates ? La date de dernière gelée de votre commune, calculée sur 30 ans de mesures Météo-France, et un calendrier de semis personnalisé.",
  jsonld: [{ "@context": "https://schema.org", "@type": "WebApplication", name: "Dernière gelée", url: SITE + "/", applicationCategory: "UtilitiesApplication", operatingSystem: "Tous", inLanguage: "fr", offers: { "@type": "Offer", price: "0", priceCurrency: "EUR" } }],
  body: `<h1>Quand gèle-t-il pour la dernière fois chez vous ?</h1>
<p class="lead">Tapez votre commune : vous obtenez la date des dernières gelées calculée sur 30 ans de mesures Météo-France (${data.periode[0]}–${data.periode[1]}), et le calendrier de semis qui va avec.</p>
${TOOL()}
<h2>Repères dans quelques villes</h2>
<div class="tbl"><table><thead><tr><th scope="col">Ville</th><th scope="col">Dernière gelée habituelle</th><th scope="col">1 année sur 5, encore après le</th></tr></thead><tbody>
${exemples.map(v => `<tr><th scope="row"><a href="/ville/${v.slug}/">${esc(v.nom)}</a></th><td>${v.st.g0.s[0] ? fmtDoy(v.st.g0.s[0]) : "gel rare"}</td><td>${v.st.g0.s[1] ? fmtDoy(v.st.g0.s[1]) : "—"}</td></tr>`).join("")}
</tbody></table></div>
<p><a href="/villes/">Toutes les villes</a></p>
<h2>Pourquoi pas simplement les Saints de glace ?</h2>
<p>Le dicton des 11, 12 et 13 mai vaut une date unique pour toute la France. Or la dernière gelée varie de plus de deux mois selon l'endroit, et elle a reculé de plusieurs semaines depuis les années 1980. Ici, la date vient des mesures réelles de la station la plus proche de chez vous, sur les 30 derniers printemps.</p>
<h2>Comment lire le résultat</h2>
<ul>
<li><strong>Date habituelle</strong> : une année sur deux, la dernière gelée tombe avant, une sur deux après.</li>
<li><strong>1 année sur 5</strong> (réglage par défaut) : la date après laquelle il n'a gelé qu'un printemps sur cinq. Un bon compromis pour les légumes fragiles.</li>
<li><strong>Type de gelée</strong> : la mesure officielle est prise sous abri, à 1,50 m. Au ras du sol, il fait souvent 2 à 3 °C de moins par nuit claire.</li>
</ul>
<p>Détails et limites : <a href="/methode/">la méthode</a>.</p>`
}));

// ---------- Pages de villes ----------
for (const v of villes) {
  const hist = read(`site/data/hist/${v.st.id}.json`);
  const g = v.st.g0;
  const voisines = villes.filter(o => o !== v).map(o => ({ o, d: Math.hypot(o.lat - v.lat, (o.lon - v.lon) * Math.cos(v.lat * Math.PI / 180)) }))
    .sort((a, b) => a.d - b.d).slice(0, 4).map(({ o }) => `<li><a href="/ville/${o.slug}/">${esc(o.nom)}</a></li>`).join("");
  const lead = g.s[0]
    ? `À ${v.nom}, la dernière gelée de printemps tombe en général vers le ${fmtDoy(g.s[0])}. Une année sur cinq, il gèle encore après le ${fmtDoy(g.s[1])}.`
    : `À ${v.nom}, les gelées de printemps sont rares : il n'en survient pas une année sur deux.`;
  write(`ville/${v.slug}/index.html`, layout({
    url: `/ville/${v.slug}/`, app: true,
    title: `Dernières gelées à ${v.nom} : dates et calendrier de semis`,
    desc: `${lead} Calcul sur ${g.n} printemps de mesures Météo-France, avec calendrier de semis.`.slice(0, 300),
    crumbs: [["/", "Accueil"], ["/villes/", "Villes"], [`/ville/${v.slug}/`, v.nom]],
    jsonld: [{ "@context": "https://schema.org", "@type": "Dataset", name: `Dates de gelée à ${v.nom} (${data.periode[0]}–${data.periode[1]})`, description: lead, url: `${SITE}/ville/${v.slug}/`, temporalCoverage: `${data.periode[0]}/${data.periode[1]}`, spatialCoverage: { "@type": "Place", name: v.nom, geo: { "@type": "GeoCoordinates", latitude: v.lat, longitude: v.lon } }, isBasedOn: "https://www.data.gouv.fr/datasets/donnees-climatologiques-de-base-quotidiennes", license: "https://www.etalab.gouv.fr/licence-ouverte-open-licence/", creator: { "@type": "Organization", name: "Dernière gelée" } }],
    body: `<h1>Dernières gelées à ${esc(v.nom)}</h1>
<p class="lead">${esc(lead)}</p>
<div id="outil" data-nom="${esc(v.nom)}" data-lat="${v.lat}" data-lon="${v.lon}">
<div class="card">${controls()}</div>
<section id="resultat" aria-live="polite">${renderResult({ lieu: `Résultat pour ${v.nom}`, dist: v.dist, st: v.st, legumes })}</section>
</div>
<h2>Les 30 derniers printemps à ${esc(v.nom)}</h2>
<p>Chaque point est la date de la dernière gelée sous abri d'un printemps. Plus le point est haut, plus le gel a été tardif. Ligne pointillée : date habituelle. Cercle vide en bas : printemps sans gelée.</p>
${chart(hist, "g0", g.s[0] || null)}
<details><summary>Voir les données année par année</summary>${histTable(hist, "g0")}</details>
<p>Autre commune ? <a href="/">Utilisez l'outil</a>.</p>
<h2>Villes proches</h2><ul>${voisines}</ul>`
  }));
}
write("villes/index.html", layout({
  url: "/villes/", title: "Dernières gelées par ville : la préfecture de chaque département",
  desc: "Date habituelle de la dernière gelée de printemps dans la plus grande ville de chaque département, calculée sur 30 ans de mesures Météo-France.",
  crumbs: [["/", "Accueil"], ["/villes/", "Villes"]],
  body: `<h1>Dernières gelées par ville</h1><p class="lead">La plus grande ville de chaque département. Pour une autre commune, <a href="/">utilisez l'outil</a>.</p>
<div class="tbl"><table><thead><tr><th scope="col">Ville</th><th scope="col">Dép.</th><th scope="col">Date habituelle</th><th scope="col">1 année sur 5</th></tr></thead><tbody>
${villes.map(v => `<tr><th scope="row"><a href="/ville/${v.slug}/">${esc(v.nom)}</a></th><td>${v.dep}</td><td>${v.st.g0.s[0] ? fmtDoy(v.st.g0.s[0], true) : "gel rare"}</td><td>${v.st.g0.s[1] ? fmtDoy(v.st.g0.s[1], true) : "—"}</td></tr>`).join("")}
</tbody></table></div>`
}));

// ---------- Légumes ----------
const GR = { "rustique": "Rustique", "demi-rustique": "Demi-rustique", "sensible": "Sensible au gel", "tres-sensible": "Très sensible au froid" };
const SRC = { unh: ["University of New Hampshire Extension, « When to plant your vegetable garden »", L.sources.unh], purdue: ["Purdue University Extension, HO-186-W « Indiana Vegetable Planting Calendar »", L.sources.purdue] };
const repV = ["Lille", "Strasbourg", "Lyon", "Bordeaux", "Marseille"].map(n => villes.find(v => v.nom === n)).filter(Boolean);
const weeks = ([a, b], after) => {
  const f = x => Math.abs(x);
  if (a === 0 && b === 0) return "à la date de dernière gelée";
  const n = a === b ? `${f(a)} semaine${f(a) > 1 ? "s" : ""}` : `${f(Math.min(Math.abs(a), Math.abs(b)))} à ${f(Math.max(Math.abs(a), Math.abs(b)))} semaines`;
  if (a < 0 && b <= 0) return `${n} avant la dernière gelée`;
  if (a >= 0) return a === 0 ? `de la date de dernière gelée à ${f(b)} semaine${b > 1 ? "s" : ""} après` : `${n} après la dernière gelée`;
  return `entre ${f(a)} semaines avant et ${b} après la dernière gelée`;
};
for (const l of legumes) {
  const ex = repV.map(v => { const c = calendrier(l, v.st.g0.s[1]); return `<tr><th scope="row"><a href="/ville/${v.slug}/">${esc(v.nom)}</a></th><td>${c.interieur ? `${fmtDoy(c.interieur[0], true)} – ${fmtDoy(c.interieur[1], true)}` : "—"}</td><td>${fmtDoy(c.place[0], true)} – ${fmtDoy(c.place[1], true)}</td></tr>`; }).join("");
  const [st, su] = SRC[l.src];
  write(`legumes/${l.slug}/index.html`, layout({
    url: `/legumes/${l.slug}/`, title: `${l.nom} : quand semer et planter selon les dernières gelées`,
    desc: `${l.nom} : ${GR[l.groupe].toLowerCase()}. Mise en place ${weeks(l.place)}${l.interieur ? `, semis à l'abri ${l.interieur[0]} à ${l.interieur[1]} semaines avant` : ""}. Dates calculées pour votre commune.`,
    crumbs: [["/", "Accueil"], ["/legumes/", "Légumes"], [`/legumes/${l.slug}/`, l.nom]],
    body: `<h1>${esc(l.nom)} : quand semer et planter ?</h1>
<p class="lead"><span class="tag">${GR[l.groupe]}</span> ${esc(L.groupes[l.groupe])}</p>
<ul>
${l.interieur ? `<li><strong>Semis à l'abri</strong> : ${l.interieur[0]} à ${l.interieur[1]} semaines avant la mise en place.</li>` : `<li><strong>Pas de semis à l'abri</strong> : ${l.mode === "tubercule" ? "se plante directement." : "se sème directement en place."}</li>`}
<li><strong>Mise en place dehors</strong> : ${weeks(l.place)}.</li>
${l.note ? `<li>${esc(l.note)}</li>` : ""}
</ul>
<h2>Exemples de dates (risque 1 année sur 5)</h2>
<div class="tbl"><table><thead><tr><th scope="col">Ville</th><th scope="col">Semis à l'abri</th><th scope="col">Mise en place</th></tr></thead><tbody>${ex}</tbody></table></div>
<p><a class="btn" href="/">Calculer pour ma commune</a></p>
<h2>Source</h2><p>Décalages issus de : <a href="${su}">${esc(st)}</a>. Ces durées relatives (semaines avant ou après la dernière gelée) dépendent de la plante, pas du pays ; nous les appliquons aux dates de gel françaises. Variétés, exposition et sol peuvent décaler les dates de quelques jours.</p>`
  }));
}
write("legumes/index.html", layout({
  url: "/legumes/", title: "Quand semer et planter : 31 légumes du potager",
  desc: "Pour chaque légume, le moment du semis et de la plantation par rapport à la dernière gelée, avec des exemples de dates en France.",
  crumbs: [["/", "Accueil"], ["/legumes/", "Légumes"]],
  body: `<h1>Légumes : quand semer, quand planter</h1><p class="lead">Classés du plus rustique au plus frileux.</p>
${["rustique", "demi-rustique", "sensible", "tres-sensible"].map(g => `<h2>${GR[g]}</h2><p>${esc(L.groupes[g])}</p><ul class="cols">${legumes.filter(l => l.groupe === g).map(l => `<li><a href="/legumes/${l.slug}/">${esc(l.nom)}</a></li>`).join("")}</ul>`).join("")}`
}));

// ---------- Pages éditoriales ----------
for (const f of fs.readdirSync("content/pages")) {
  const src = fs.readFileSync(`content/pages/${f}`, "utf8");
  const meta = JSON.parse(src.match(/^<!--(.*?)-->/s)[1]);
  const body = src.replace(/^<!--.*?-->/s, "")
    .replaceAll("{{STATIONS}}", stations.length).replaceAll("{{P0}}", data.periode[0]).replaceAll("{{P1}}", data.periode[1]).replaceAll("{{DATE}}", BUILD_DATE);
  write(`${meta.slug}/index.html`, layout({ url: `/${meta.slug}/`, title: meta.title, desc: meta.desc, crumbs: [["/", "Accueil"], [`/${meta.slug}/`, meta.h]], body }));
}
write("plan-du-site/index.html", layout({
  url: "/plan-du-site/", title: "Plan du site", desc: "Toutes les pages de Dernière gelée.", crumbs: [["/", "Accueil"], ["/plan-du-site/", "Plan du site"]],
  body: `<h1>Plan du site</h1><ul><li><a href="/">Outil</a></li><li><a href="/methode/">Méthode</a></li><li><a href="/a-propos/">À propos</a></li><li><a href="/mentions-legales/">Mentions légales</a></li><li><a href="/confidentialite/">Confidentialité</a></li></ul>
<h2>Villes</h2><ul class="cols">${villes.map(v => `<li><a href="/ville/${v.slug}/">${esc(v.nom)}</a></li>`).join("")}</ul>
<h2>Légumes</h2><ul class="cols">${legumes.map(l => `<li><a href="/legumes/${l.slug}/">${esc(l.nom)}</a></li>`).join("")}</ul>`
}));
const p404 = layout({ url: "/404", title: "Page introuvable", desc: "Cette page n'existe pas.", body: `<h1>Page introuvable</h1><p>Cette page n'existe pas ou a changé d'adresse.</p><p><a class="btn" href="/">Chercher ma commune</a></p>` });
write("404.html", p404); pages.pop();

// ---------- Fichiers techniques ----------
write("sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${[...new Set(pages)].map(u => `<url><loc>${SITE}${u}</loc><lastmod>${BUILD_DATE}</lastmod></url>`).join("\n")}\n</urlset>\n`);
write("robots.txt", `User-agent: *\nAllow: /\nSitemap: ${SITE}/sitemap.xml\n`);
write("favicon.svg", LOGO.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" '));
write("_headers", `/*
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: geolocation=(), camera=(), microphone=()
  X-Frame-Options: DENY
  Strict-Transport-Security: max-age=31536000
  Content-Security-Policy: default-src 'self'; script-src 'self' https://static.cloudflareinsights.com; connect-src 'self' https://cloudflareinsights.com; img-src 'self' data:; style-src 'self' 'unsafe-inline'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'
/data/*
  Cache-Control: public, max-age=86400
/assets/*
  Cache-Control: public, max-age=3600
/lib/*
  Cache-Control: public, max-age=3600
`);
for (const d of ["assets", "lib"]) fs.cpSync(d, path.join(OUT, d), { recursive: true });
fs.mkdirSync(path.join(OUT, "data"), { recursive: true });
fs.copyFileSync("site/data/stations.json", path.join(OUT, "data/stations.json"));
fs.copyFileSync("site/data/communes.json", path.join(OUT, "data/communes.json"));
fs.copyFileSync("content/legumes.json", path.join(OUT, "data/legumes.json"));
console.log(`${pages.length} pages, ${villes.length} villes, ${legumes.length} légumes, ${stations.length} stations`);
