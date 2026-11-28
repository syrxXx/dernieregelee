// Outil interactif : recherche de commune, calcul, calendrier, export agenda.
import { nearest, norm, calendrier, refPrintemps, fmtDoy, toDate, PLANCHER } from "/lib/calc.mjs";
import { renderResult } from "/lib/render.mjs";

const $ = s => document.querySelector(s);
const root = $("#outil");
if (root) init();

async function getJSON(u) { const r = await fetch(u); if (!r.ok) throw new Error(u); return r.json(); }

async function init() {
  const input = $("#commune"), list = $("#suggestions"), out = $("#resultat"), status = $("#statut");
  let communes = null, stations = null, legumes = null, current = null, items = [], active = -1;
  const load = async () => {
    if (communes) return;
    status.textContent = "Chargement de la liste des communes…";
    [communes, stations, legumes] = await Promise.all([
      getJSON("/data/communes.json"), getJSON("/data/stations.json"), getJSON("/data/legumes.json")]);
    communes.forEach(c => c.k = norm(c[0]));
    status.textContent = "";
  };
  // Page de ville : station préchargée
  const pre = root.dataset.lat ? { nom: root.dataset.nom, lat: +root.dataset.lat, lon: +root.dataset.lon } : null;

  input?.addEventListener("focus", load, { once: true });
  input?.addEventListener("input", async () => {
    await load();
    const q = norm(input.value);
    if (q.length < 2) return close();
    const isCp = /^\d{2,5}$/.test(q);
    items = [];
    for (const c of communes) {
      if (isCp ? c[1].startsWith(q) : c.k.startsWith(q)) items.push(c);
      if (items.length >= 8) break;
    }
    if (!isCp && items.length < 8) for (const c of communes) {
      if (!c.k.startsWith(q) && c.k.includes(q)) items.push(c);
      if (items.length >= 8) break;
    }
    active = -1;
    list.innerHTML = items.map((c, i) => `<li role="option" id="opt${i}" aria-selected="false">${c[0]} <small>${c[1]}</small></li>`).join("");
    list.hidden = !items.length;
    input.setAttribute("aria-expanded", String(!!items.length));
    status.textContent = items.length ? `${items.length} communes proposées. Flèches pour choisir, Entrée pour valider.` : "Aucune commune trouvée.";
  });
  input?.addEventListener("keydown", e => {
    if (list.hidden) { if (e.key === "Enter") e.preventDefault(); return; }
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      active = (active + (e.key === "ArrowDown" ? 1 : -1) + items.length) % items.length;
      [...list.children].forEach((li, i) => li.setAttribute("aria-selected", String(i === active)));
      input.setAttribute("aria-activedescendant", "opt" + active);
    } else if (e.key === "Enter") { e.preventDefault(); choose(items[Math.max(0, active)]); }
    else if (e.key === "Escape") close();
  });
  list?.addEventListener("mousedown", e => {
    const li = e.target.closest("li"); if (li) { e.preventDefault(); choose(items[[...list.children].indexOf(li)]); }
  });
  function close() { list.hidden = true; input.setAttribute("aria-expanded", "false"); input.removeAttribute("aria-activedescendant"); }
  function choose(c) {
    if (!c) return;
    input.value = `${c[0]} (${c[1]})`;
    close();
    status.textContent = "";
    current = { nom: `${c[0]} (${c[1]})`, lat: c[2], lon: c[3] };
    history.replaceState(null, "", `?c=${encodeURIComponent(c[0])}&cp=${c[1]}`);
    show(true);
  }
  root.addEventListener("change", e => { if (e.target.name === "risque" || e.target.name === "seuil") show(false); });

  function opts() {
    return { seuil: root.querySelector("[name=seuil]:checked").value, risque: root.querySelector("[name=risque]:checked").value };
  }
  async function show(focus) {
    await load();
    const place = current || pre; if (!place) return;
    const [{ s, d }] = nearest(stations.stations, place.lat, place.lon, 1);
    const o = opts();
    out.innerHTML = renderResult({ lieu: `Résultat pour ${place.nom}`, dist: d, st: s, ...o, legumes: legumes.legumes }) +
      `<p><button type="button" class="btn" id="ics">Ajouter au calendrier de mon téléphone (.ics)</button></p>
       <p class="hint">Le fichier contient un rappel par légume, sans aucune donnée personnelle. Rien n'est envoyé à un serveur.</p>`;
    out.hidden = false;
    $("#ics").addEventListener("click", () => ics(place.nom, s, o));
    if (focus) { const h = $("#resultat-titre"); h.tabIndex = -1; h.focus(); }
  }
  function ics(nom, st, o) {
    const ref = refPrintemps(st, o.seuil, o.risque);
    const now = new Date(), doyNow = Math.floor((now - Date.UTC(now.getFullYear(), 0, 0)) / 864e5);
    const year = now.getFullYear() + (doyNow > 200 ? 1 : 0);
    const d = x => toDate(x, year).toISOString().slice(0, 10).replace(/-/g, "");
    const stamp = now.toISOString().replace(/[-:]/g, "").slice(0, 15) + "Z";
    const ev = [];
    for (const l of legumes.legumes) {
      const c = calendrier(l, ref);
      const add = (t, day, txt) => ev.push(`BEGIN:VEVENT\r\nUID:${l.slug}-${t}-${year}@dernieregelee.fr\r\nDTSTAMP:${stamp}\r\nDTSTART;VALUE=DATE:${d(day)}\r\nSUMMARY:${txt}\r\nDESCRIPTION:Repère calculé pour ${nom} - dernieregelee.fr/legumes/${l.slug}/\r\nEND:VEVENT`);
      if (c.interieur) add("abri", c.interieur[0], `Semer à l'abri : ${l.nom}`);
      add("place", c.place[0], `${l.mode === "semis" ? "Semer dehors" : "Mettre en place"} : ${l.nom}`);
    }
    ev.push(`BEGIN:VEVENT\r\nUID:gel-${year}@dernieregelee.fr\r\nDTSTAMP:${stamp}\r\nDTSTART;VALUE=DATE:${d(Math.max(ref, PLANCHER))}\r\nSUMMARY:Repère dernière gelée (${fmtDoy(Math.max(ref, PLANCHER))})\r\nEND:VEVENT`);
    const body = `BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//dernieregelee.fr//calendrier//FR\r\nCALSCALE:GREGORIAN\r\n${ev.join("\r\n")}\r\nEND:VCALENDAR\r\n`;
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([body], { type: "text/calendar" }));
    a.download = `potager-${year}.ics`; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  }
  // Lien partagé ?c=...&cp=...
  const p = new URLSearchParams(location.search);
  if (p.get("c") && input) {
    await load();
    const k = norm(p.get("c")), cp = p.get("cp") || "";
    const c = communes.find(c => c.k === k && (!cp || c[1] === cp));
    if (c) choose(c);
  } else if (pre) { /* page de ville : le résultat statique est déjà là, on le rend interactif au changement */ }
}
