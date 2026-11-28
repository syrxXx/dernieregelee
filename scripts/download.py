#!/usr/bin/env python3
"""Télécharge les fichiers quotidiens RR-T-Vent de métropole (data.gouv.fr)
et la liste des communes (geo.api.gouv.fr). Exécuté dans GitHub Actions."""
import json, os, re, sys, urllib.request

DATASET = "6569b51ae64326786e4e8e1a"  # Données climatologiques de base - quotidiennes
API = f"https://www.data.gouv.fr/api/2/datasets/{DATASET}/resources/?page_size=1000&type=main"
DEPTS = {f"{i:02d}" for i in range(1, 96) if i != 20} | {"2A", "2B", "20"}
Y0, Y1 = int(os.environ.get("Y0", 1996)), int(os.environ.get("Y1", 2025))


def get(url):
    req = urllib.request.Request(url, headers={"User-Agent": "dernieregelee.fr data pipeline"})
    with urllib.request.urlopen(req, timeout=300) as r:
        return r.read()


def main(raw_dir):
    os.makedirs(raw_dir, exist_ok=True)
    res, url = [], API
    while url:
        page = json.loads(get(url))
        res += page.get("data", [])
        url = page.get("next_page")
    keep = []
    for r in res:
        name = (r.get("title") or "") + " " + (r.get("url") or "")
        if "RR-T-Vent" not in name:
            continue
        m = re.search(r"departement_([0-9AB]{2,3})_", name) or re.search(r"Q_([0-9AB]{2,3})_", name)
        if not m or m.group(1) not in DEPTS:
            continue
        years = [int(y) for y in re.findall(r"(?<!\d)(1[89]\d\d|20\d\d)(?!\d)", name)]
        if "previous" in name and not years:
            continue
        if years and (max(years) < Y0 or min(years) > Y1 + 1):
            continue
        keep.append(r)
    print(f"{len(res)} ressources, {len(keep)} retenues", file=sys.stderr)
    for r in keep:
        fn = os.path.basename(r["url"].split("?")[0])
        if not fn.endswith(".gz"):
            fn += ".csv.gz"
        dest = os.path.join(raw_dir, fn)
        if not os.path.exists(dest):
            with open(dest, "wb") as f:
                f.write(get(r["url"]))
        print(fn, file=sys.stderr)
    # Communes de métropole : nom, code INSEE, codes postaux, centre, population
    comm = json.loads(get("https://geo.api.gouv.fr/communes?fields=nom,code,codesPostaux,centre,population&format=json"))
    with open(os.path.join(raw_dir, "communes.json"), "w") as f:
        json.dump(comm, f, ensure_ascii=False)
    print(f"{len(comm)} communes", file=sys.stderr)


if __name__ == "__main__":
    main(sys.argv[1])
