#!/usr/bin/env python3
"""Calcule les statistiques de gel par station Météo-France.

Entrée : fichiers QUOT_departement_XX_periode_*_RR-T-Vent.csv.gz (data.gouv.fr)
Sortie : site/data/stations.json (résumé) et site/data/hist/<id>.json (séries annuelles)

Définitions :
- Dernière gelée de printemps de l'année Y : dernier jour du 1er janv. au 31 juil.
  avec TN <= seuil. Année sans gel → "aucune" (comptée comme la plus précoce).
- Première gelée d'automne : premier jour du 1er août au 31 déc. avec TN <= seuil.
  Année sans gel → "aucune" (comptée comme la plus tardive).
- Une saison est valide si au plus 5 % des jours de sa fenêtre manquent.
- Station retenue si >= MIN_YEARS saisons de printemps valides sur la période.
Seuils : 0 °C (gel sous abri, définition standard) et 2 °C (gelée au sol probable).
"""
import csv, gzip, json, math, os, re, sys
from datetime import date
from collections import defaultdict

Y0, Y1 = int(os.environ.get("Y0", 1996)), int(os.environ.get("Y1", 2025))
MIN_YEARS = int(os.environ.get("MIN_YEARS", 20))
THRESHOLDS = (0.0, 2.0)
MAX_MISSING = 0.05
SPRING_DAYS = 212  # 1 janv. -> 31 juil. (année non bissextile)
AUTUMN_DAYS = 153  # 1 août -> 31 déc.


def doy(m, d):
    """Jour de l'année sur un calendrier non bissextile (29 févr. -> 59)."""
    if m == 2 and d == 29:
        d = 28
    return date(2025, m, d).timetuple().tm_yday


def quantile(vals, q):
    """Quantile empirique (interpolation linéaire). vals triées."""
    if not vals:
        return None
    pos = (len(vals) - 1) * q
    lo, hi = math.floor(pos), math.ceil(pos)
    return vals[lo] + (vals[hi] - vals[lo]) * (pos - lo)


def read_files(paths):
    """Renvoie meta{id:(nom,lat,lon,alt)} et tn{id:{(y,m,d):tn}}."""
    meta, tn = {}, defaultdict(dict)
    for p in paths:
        with gzip.open(p, "rt", encoding="utf-8", errors="replace", newline="") as f:
            r = csv.reader(f, delimiter=";")
            head = [h.strip().upper() for h in next(r)]
            ix = {h: i for i, h in enumerate(head)}
            need = ["NUM_POSTE", "NOM_USUEL", "LAT", "LON", "ALTI", "AAAAMMJJ", "TN"]
            if any(k not in ix for k in need):
                print(f"colonnes manquantes dans {p}: {head[:12]}", file=sys.stderr)
                continue
            for row in r:
                try:
                    ymd = row[ix["AAAAMMJJ"]].strip()
                    y = int(ymd[:4])
                    if y < Y0 or y > Y1:
                        continue
                    v = row[ix["TN"]].strip()
                    if not v:
                        continue
                    sid = row[ix["NUM_POSTE"]].strip()
                    tn[sid][(y, int(ymd[4:6]), int(ymd[6:8]))] = float(v.replace(",", "."))
                    if sid not in meta:
                        meta[sid] = (
                            row[ix["NOM_USUEL"]].strip(),
                            float(row[ix["LAT"]].replace(",", ".")),
                            float(row[ix["LON"]].replace(",", ".")),
                            float(row[ix["ALTI"]].replace(",", ".") or 0),
                        )
                except (ValueError, IndexError):
                    continue
    return meta, tn


def season_stats(series):
    """series: {(y,m,d): tn} -> par seuil, listes annuelles printemps/automne."""
    by_year = defaultdict(dict)
    for (y, m, d), v in series.items():
        by_year[y][doy(m, d)] = v
    out = {}
    for t in THRESHOLDS:
        spring, autumn = {}, {}
        for y in range(Y0, Y1 + 1):
            days = by_year.get(y, {})
            sp = [k for k in days if k <= SPRING_DAYS]
            if len(sp) >= SPRING_DAYS * (1 - MAX_MISSING):
                frosts = [k for k in sp if days[k] <= t]
                spring[y] = max(frosts) if frosts else 0  # 0 = aucune gelée
            au = [k for k in days if k > SPRING_DAYS]
            if len(au) >= AUTUMN_DAYS * (1 - MAX_MISSING):
                frosts = [k for k in au if days[k] <= t]
                autumn[y] = min(frosts) if frosts else 999  # 999 = aucune gelée
        out[t] = (spring, autumn)
    return out


def summarize(spring, autumn):
    sv = sorted(spring.values())
    av = sorted(autumn.values())
    r = lambda x: None if x is None else round(x)
    return {
        "n": len(sv),
        # printemps : médiane, 1 an sur 5 plus tard (80 %), 1 an sur 10 (90 %)
        "s": [r(quantile(sv, .5)), r(quantile(sv, .8)), r(quantile(sv, .9)), max(sv) if sv else None],
        "na": len(av),
        # automne : médiane, 1 an sur 5 plus tôt (20 %), 1 an sur 10 (10 %)
        "a": [r(quantile(av, .5)), r(quantile(av, .2)), r(quantile(av, .1)), min(av) if av else None],
    }


def main(raw_dir, out_dir):
    paths = sorted(os.path.join(raw_dir, f) for f in os.listdir(raw_dir) if f.endswith(".csv.gz"))
    print(f"{len(paths)} fichiers", file=sys.stderr)
    os.makedirs(os.path.join(out_dir, "hist"), exist_ok=True)
    stations, total = [], 0
    # Traitement département par département pour limiter la mémoire
    groups = defaultdict(list)
    for p in paths:
        m = re.search(r"(?:departement_|Q_)([0-9AB]{2,3})_", os.path.basename(p))
        groups[m.group(1) if m else p].append(p)
    for dep, files in sorted(groups.items()):
        meta, tn = read_files(files)
        total += len(tn)
        stations += process(meta, tn, out_dir)
        print(f"dép. {dep}: {len(tn)} stations lues", file=sys.stderr)
    stations.sort(key=lambda s: s["id"])
    with open(os.path.join(out_dir, "stations.json"), "w") as f:
        json.dump({"periode": [Y0, Y1], "seuils": list(THRESHOLDS), "stations": stations},
                  f, separators=(",", ":"), ensure_ascii=False)
    print(f"{len(stations)} stations retenues sur {total}", file=sys.stderr)


def process(meta, tn, out_dir):
    stations = []
    for sid, series in tn.items():
        st = season_stats(series)
        s0, a0 = st[0.0]
        if len(s0) < MIN_YEARS:
            continue
        nom, lat, lon, alt = meta[sid]
        rec = {"id": sid, "nom": nom, "lat": round(lat, 4), "lon": round(lon, 4), "alt": round(alt)}
        hist = {"id": sid, "periode": [Y0, Y1]}
        for t in THRESHOLDS:
            sp, au = st[t]
            key = "g0" if t == 0 else "g2"
            rec[key] = summarize(sp, au)
            hist[key] = {"s": {str(y): v for y, v in sorted(sp.items())},
                         "a": {str(y): v for y, v in sorted(au.items())}}
        stations.append(rec)
        with open(os.path.join(out_dir, "hist", f"{sid}.json"), "w") as f:
            json.dump(hist, f, separators=(",", ":"))
    return stations


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
