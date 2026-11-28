#!/usr/bin/env python3
"""Liste compacte des communes de métropole : [nom, code postal, lat, lon, population, code INSEE].
Triée par population décroissante (les grandes villes sortent en premier à la recherche)."""
import json, sys

src, dest = sys.argv[1], sys.argv[2]
out = []
for c in json.load(open(src, encoding="utf-8")):
    if c["code"].startswith("97") or c["code"].startswith("98") or not c.get("centre"):
        continue
    lon, lat = c["centre"]["coordinates"]
    cps = c.get("codesPostaux") or [""]
    out.append([c["nom"], cps[0], round(lat, 4), round(lon, 4), c.get("population") or 0, c["code"]])
out.sort(key=lambda r: -r[4])
json.dump(out, open(dest, "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
print(f"{len(out)} communes", file=sys.stderr)
