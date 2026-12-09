# -*- coding: utf-8 -*-
"""Calcula las geometrías de las rutas seguras de Pasto con OSRM y su
exposición a los puntos calientes documentados.

Uso:
    python scripts/rutas/generar_rutas.py

Requiere conexión a internet (servidor público de OSRM). Escribe rutas.json
en esta misma carpeta; luego ejecutar construir_datos.py.
"""

import json
import os
import time
import urllib.request

from puntos_calientes import CORTE_M, HOTSPOTS, haversine, nivel_score, percentil, riesgo_punto

HERE = os.path.dirname(os.path.abspath(__file__))
SALIDA = os.path.join(HERE, "rutas.json")

ORIGEN = {"nombre": "Centro · Plaza de Nariño", "lat": 1.214611, "lng": -77.278288}

RUTAS_BASE = [
    ("R1", "Centro → Universidad de Nariño (Torobajo)",
     "Estudiantes, docentes y personal universitario",
     [(1.21677, -77.28564), (1.23253, -77.29339)]),
    ("R2", "Centro → Universidad Mariana / Pandiaco",
     "Comunidad universitaria y residentes del norte",
     [(1.21866, -77.27934), (1.22108, -77.28360), (1.22370, -77.28319)]),
    ("R3", "Centro → Terminal de Transportes",
     "Viajeros y trabajadores del transporte",
     [(1.19992, -77.27490), (1.19840, -77.26927)]),
    ("R4", "Centro → Hospital Departamental de Nariño",
     "Pacientes, acompañantes y personal de salud",
     [(1.20558, -77.27028), (1.20476, -77.26822)]),
    ("R5", "Centro → Nueva Aranda / Corazón de Jesús",
     "Trabajadores y residentes del nororiente",
     [(1.22302, -77.26921), (1.22868, -77.27016)]),
    ("R6", "Centro → Tamasagra / Mijitayo",
     "Residentes del suroccidente",
     [(1.20434, -77.28528), (1.20376, -77.29273)]),
    ("R7", "Centro → Estadio Libertad / Chapal",
     "Asistentes a eventos deportivos y residentes del sur",
     [(1.19809, -77.27790)]),
]


def osrm(points):
    coords = ";".join(f"{lon},{lat}" for lat, lon in points)
    url = (f"https://router.project-osrm.org/route/v1/driving/{coords}"
           f"?overview=full&geometries=geojson&alternatives=false&steps=false")
    req = urllib.request.Request(url, headers={"User-Agent": "rutas-seguras-app/1.0"})
    with urllib.request.urlopen(req, timeout=60) as r:
        data = json.load(r)
    if data.get("code") != "Ok":
        raise RuntimeError(data)
    return data["routes"][0]


def muestrear(coords, maximo=220):
    pts = [(c[1], c[0]) for c in coords]
    if len(pts) > maximo:
        step = len(pts) / float(maximo)
        idx = sorted({int(i * step) for i in range(maximo)} | {len(pts) - 1})
        pts = [pts[i] for i in idx]
    return pts


def evaluar(coords):
    pts = muestrear(coords)
    rd, rn, contrib = [], [], {}
    for lat, lon in pts:
        d = riesgo_punto(lat, lon, "dia")
        n = riesgo_punto(lat, lon, "noche")
        rd.append(d)
        rn.append(n)
        for nombre, comuna, hlat, hlon, pdia, pnoche, delitos, fuente in HOTSPOTS:
            dist = haversine(lat, lon, hlat, hlon)
            if dist > CORTE_M:
                continue
            aporte = max(pdia, pnoche) * (2.718281828 ** (-0.5 * (dist / 210.0) ** 2))
            if nombre not in contrib or aporte > contrib[nombre]["aporte"]:
                contrib[nombre] = {
                    "nombre": nombre,
                    "distanciaM": round(dist),
                    "aporte": round(aporte),
                    "delitos": delitos,
                    "fuente": fuente,
                }
    return pts, rd, rn, contrib


def segmentar(pts, riesgos):
    segs, actual, nv_actual = [], [pts[0]], None
    from puntos_calientes import nivel_riesgo
    nv_actual = nivel_riesgo(riesgos[0])
    for (lat, lon), r in zip(pts[1:], riesgos[1:]):
        nv = nivel_riesgo(r)
        actual.append((lat, lon))
        if nv != nv_actual:
            segs.append({"nivel": nv_actual, "coords": [[a, b] for a, b in actual]})
            actual, nv_actual = [(lat, lon)], nv
    segs.append({"nivel": nv_actual, "coords": [[a, b] for a, b in actual]})
    return [s for s in segs if len(s["coords"]) > 1]


def main():
    salida = []
    for rid, nombre, publico, vias in RUTAS_BASE:
        route = osrm([(ORIGEN["lat"], ORIGEN["lng"])] + vias)
        time.sleep(0.8)
        dist_km = route["distance"] / 1000.0
        pts, rd, rn, contrib = evaluar(route["geometry"]["coordinates"])
        mean_d, mean_n = sum(rd) / len(rd), sum(rn) / len(rn)
        sd = round(max(5, min(99, 100 - 1.08 * (0.45 * mean_d + 0.55 * percentil(rd, 0.85)))))
        sn = round(max(5, min(99, 100 - 1.15 * (0.45 * mean_n + 0.55 * percentil(rn, 0.85)))))
        criticos = sorted(contrib.values(), key=lambda c: -c["aporte"])[:3]

        salida.append({
            "id": rid,
            "nombre": nombre,
            "publico": publico,
            "origen": ORIGEN,
            "destino": {"nombre": nombre.split("→ ")[1],
                        "lat": round(vias[-1][0], 6), "lng": round(vias[-1][1], 6)},
            "distanciaKm": round(dist_km, 2),
            "minCaminando": round(dist_km / 4.6 * 60),
            "scoreDia": sd,
            "scoreNoche": sn,
            "nivelDia": nivel_score(sd),
            "nivelNoche": nivel_score(sn),
            "riesgoMedioDia": round(mean_d),
            "riesgoMedioNoche": round(mean_n),
            "tramosCriticos": criticos,
            "segmentos": {"dia": segmentar(pts, rd), "noche": segmentar(pts, rn)},
            "coords": [[round(a, 6), round(b, 6)] for a, b in pts],
        })
        print(f"{rid}: {dist_km:.2f} km · día {sd} ({nivel_score(sd)}) · noche {sn} ({nivel_score(sn)})")

    with open(SALIDA, "w", encoding="utf-8") as fh:
        json.dump(salida, fh, ensure_ascii=False, indent=1)
    print("Escrito", SALIDA)


if __name__ == "__main__":
    main()
