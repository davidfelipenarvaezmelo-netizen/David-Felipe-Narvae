# -*- coding: utf-8 -*-
"""Construye src/data/rutasSeguras.js con las geometrías de rutas.json y el
análisis de los informes del Observatorio del Delito de Pasto (2017-2022).

Uso:
    python scripts/rutas/construir_datos.py
"""

import json
import math
import os

from puntos_calientes import HOTSPOTS, nivel_score, percentil, riesgo_punto

HERE = os.path.dirname(os.path.abspath(__file__))
ENTRADA = os.path.join(HERE, "rutas.json")
SALIDA = os.path.abspath(os.path.join(HERE, "..", "..", "src", "data", "rutasSeguras.js"))

CONSEJOS = {
    "R1": "Corredor universitario. De día es estable; después de las 21:00 camina por la Calle 18 y la Avenida de los Estudiantes, nunca por las escaleras o pasajes laterales de Torobajo.",
    "R2": "Tramo corto y vigilado por la actividad comercial y universitaria. El punto sensible es el paso por Las Cuadras y el parque de Palermo: cruza por la Avenida Santander.",
    "R3": "Ruta de viajeros: mantén el equipaje a la vista y evita el tramo Potrerillo–Terminal entre 22:00 y 05:00, cuando se concentran los hurtos con arma blanca.",
    "R4": "La ruta más segura del análisis: corredor institucional y de salud con alta circulación. Úsala como eje de referencia para el oriente de la ciudad.",
    "R5": "Es la ruta más expuesta de noche: atraviesa Nueva Aranda y Corazón de Jesús, donde se concentra el 21% de los homicidios. Si viajas después de las 20:00, hazlo en grupo o en transporte.",
    "R6": "Zona residencial con hurtos a vivienda y lesiones por riñas. Prefiere la Avenida Idema iluminada y evita los pasajes de Mijitayo y Bachué en la madrugada.",
    "R7": "Ruta de eventos: el cruce por Las Américas, Chapal y El Pilar suma hurtos a personas y homicidios de la comuna 5. A la salida del estadio usa la Carrera 9 y no los parques aledaños.",
}

FUENTES = [
    "Informe primer trimestre 2017 — Observatorio del Delito",
    "Informe segundo semestre 2017 — Observatorio del Delito",
    "Informe tercer trimestre 2017 — Observatorio del Delito",
    "Informe cuarto trimestre 2017 — Observatorio del Delito",
    "Informe delitos de impacto, corte 30 de abril de 2018",
    "Informe delitos de impacto, corte 30 de junio de 2018",
    "Informe cuarto trimestre 2018 — Observatorio del Delito",
    "Informe primer trimestre 2019 — Observatorio del Delito",
    "Informe cuarto trimestre 2019 — Observatorio del Delito",
    "Comportamiento delictivo, corte 30 de junio de 2020",
    "Análisis delictivo comparativo 2021–2022",
]

HALLAZGOS = [
    {"titulo": "El hurto a personas es el delito dominante",
     "detalle": "Pasó de 4.174 casos en 2018 a 5.248 en 2022 (+26%), con un salto del 32% solo entre 2021 y 2022.",
     "dato": "5.248 casos (2022)"},
    {"titulo": "El Centro concentra la mayor carga delictiva",
     "detalle": "El 39% de los hurtos a personas de 2019 ocurrió en la comuna 1 y el barrio Centro registró 321 casos solo en el primer semestre de 2018, el mayor registro por barrio de la ciudad.",
     "dato": "39% de los hurtos"},
    {"titulo": "La comuna 10 es la más letal",
     "detalle": "Nueva Aranda, Torres de San Luis y Corazón de Jesús suman el 21% de los homicidios; la comuna 5 (El Pilar, Cantarana) el 17% y la comuna 1 el 13%.",
     "dato": "21% de homicidios"},
    {"titulo": "La noche explica los homicidios",
     "detalle": "El 34% de los homicidios de 2019 ocurrió entre 18:00 y 23:59 y el 30% entre 00:00 y 06:00; el 58% fueron riñas y el 60% uso arma blanca.",
     "dato": "64% entre 18:00 y 06:00"},
    {"titulo": "Los hurtos ocurren a plena luz",
     "detalle": "El 38% de los hurtos a personas de 2019 se registró entre 06:00 y 11:59, y el 23% entre 18:00 y 23:59. El raponazo y el atraco suman más del 60% de las modalidades.",
     "dato": "38% entre 06:00 y 12:00"},
    {"titulo": "Las motos se roban de tarde y de noche",
     "detalle": "El 62% de los hurtos a motocicletas ocurre entre 16:00 y 23:59, principalmente por halado (71%) en vía pública.",
     "dato": "62% entre 16:00 y 24:00"},
    {"titulo": "La vivienda se vulnera al caer la tarde",
     "detalle": "El 28% de los hurtos a residencias ocurre entre 16:00 y 19:59, por factor de oportunidad y violación de cerradura.",
     "dato": "28% entre 16:00 y 20:00"},
]

SERIE = [
    {"delito": "Homicidio", "v2018": 51, "v2019": 53, "v2020s1": 29, "v2021": 51, "v2022": 42},
    {"delito": "Hurto a personas", "v2018": 4174, "v2019": 4316, "v2020s1": 1537, "v2021": 3984, "v2022": 5248},
    {"delito": "Hurto a residencias", "v2018": 520, "v2019": 475, "v2020s1": 146, "v2021": 281, "v2022": 260},
    {"delito": "Hurto a comercio", "v2018": 538, "v2019": 505, "v2020s1": 180, "v2021": 361, "v2022": 356},
    {"delito": "Hurto a automotores", "v2018": 77, "v2019": 73, "v2020s1": 15, "v2021": 74, "v2022": 47},
    {"delito": "Hurto a motocicletas", "v2018": 618, "v2019": 522, "v2020s1": 99, "v2021": 390, "v2022": 429},
    {"delito": "Lesiones personales", "v2018": 2468, "v2019": 1601, "v2020s1": 531, "v2021": 1093, "v2022": 1146},
]

COMUNAS = [
    {"id": "C1", "nombre": "Comuna 1 · Centro", "riesgo": "Muy alto",
     "barrios": "Centro, Las Cuadras, Bomboná, Obrero", "lat": 1.2146, "lng": -77.2783,
     "detalle": "39% de los hurtos a personas de 2019 y 13% de los homicidios."},
    {"id": "C2", "nombre": "Comuna 2 · Las Américas / Fátima", "riesgo": "Alto",
     "barrios": "Las Américas, Fátima, Aire Libre, Las Lunas", "lat": 1.2055, "lng": -77.2790,
     "detalle": "57 hurtos en la avenida y 40 en Fátima (corte jun-2018)."},
    {"id": "C3", "nombre": "Comuna 3 · Villa Flor / Santa Mónica", "riesgo": "Medio",
     "barrios": "Villa Flor, Santa Mónica, Santa Bárbara", "lat": 1.2020, "lng": -77.2580,
     "detalle": "21 hurtos a motocicletas en el corredor suroriental."},
    {"id": "C4", "nombre": "Comuna 4 · Idema / Lorenzo", "riesgo": "Medio",
     "barrios": "Idema, Lorenzo, Miraflores", "lat": 1.2008, "lng": -77.2693,
     "detalle": "2 homicidios y salida hacia el Terminal."},
    {"id": "C5", "nombre": "Comuna 5 · El Pilar / Chapal", "riesgo": "Muy alto",
     "barrios": "El Pilar, Chapal, Potrerillo, Cantarana, Chambú", "lat": 1.1956, "lng": -77.2740,
     "detalle": "17% de los homicidios, 51 hurtos en Potrerillo y 40 en Chapal."},
    {"id": "C6", "nombre": "Comuna 6 · Tamasagra / Mijitayo", "riesgo": "Alto",
     "barrios": "Tamasagra, Mijitayo, Agualongo, Bachué, Caicedo, Quito López", "lat": 1.2030, "lng": -77.2890,
     "detalle": "23% de los hurtos a residencias y lesiones por riñas."},
    {"id": "C7", "nombre": "Comuna 7 · San Ignacio / Anganoy", "riesgo": "Alto",
     "barrios": "San Ignacio, Anganoy, La Aurora", "lat": 1.2160, "lng": -77.2900,
     "detalle": "44 hurtos a personas en San Ignacio y 25 lesiones en Anganoy."},
    {"id": "C9", "nombre": "Comuna 9 · Pandiaco / Palermo", "riesgo": "Alto",
     "barrios": "Pandiaco, Palermo, Maridiaz, Morasurco, La Colina", "lat": 1.2265, "lng": -77.2860,
     "detalle": "13% de hurtos a personas y 14% de hurtos a residencias."},
    {"id": "C10", "nombre": "Comuna 10 · Nueva Aranda / Corazón de Jesús", "riesgo": "Muy alto",
     "barrios": "Nueva Aranda, Torres de San Luis, Corazón de Jesús, San Albano", "lat": 1.2280, "lng": -77.2700,
     "detalle": "21% de los homicidios de la ciudad."},
    {"id": "CR", "nombre": "Corregimientos · Catambuco, Morasurco, Jamondino", "riesgo": "Medio",
     "barrios": "Catambuco, Morasurco, Jamondino, El Rosario", "lat": 1.1900, "lng": -77.2850,
     "detalle": "29 lesiones en Catambuco y 3 homicidios en Jamondino."},
]

PERFIL_HORARIO = [
    {"franja": "00:00 – 06:00", "nivel": "Riesgo alto", "detalle": "30% de los homicidios; hurtos con arma y lesiones por riñas."},
    {"franja": "06:00 – 12:00", "nivel": "Riesgo alto", "detalle": "38% de los hurtos a personas: raponazo y atraco en paradas y comercio."},
    {"franja": "12:00 – 18:00", "nivel": "Riesgo medio", "detalle": "27% de lesiones y hurtos a comercio por factor de oportunidad."},
    {"franja": "18:00 – 24:00", "nivel": "Riesgo alto", "detalle": "34% de homicidios, 62% de hurtos a motos y 32% de hurtos a viviendas."},
]

NOTA = ("Rutas trazadas sobre la red vial principal de Pasto con el motor de ruteo OSRM y puntuadas "
        "con los puntos calientes de los 11 informes del Observatorio del Delito (2017–2022). "
        "El puntaje 0–100 combina la exposición media al riesgo y el percentil 85 de los tramos; "
        "no reemplaza el criterio de la autoridad ni los reportes en vivo de la comunidad.")


def rdp(points, eps=0.00009):
    """Simplificación Douglas-Peucker con epsilon en grados (~10 m)."""
    if len(points) < 3:
        return points
    lat1, lon1 = points[0]
    lat2, lon2 = points[-1]
    dmax, idx = 0.0, 0
    for i in range(1, len(points) - 1):
        lat, lon = points[i]
        if lat2 == lat1 and lon2 == lon1:
            d = 0.0
        else:
            ky, kx = 111320.0, 111320.0 * math.cos(math.radians(lat1))
            px, py = (lon - lon1) * kx, (lat - lat1) * ky
            vx, vy = (lon2 - lon1) * kx, (lat2 - lat1) * ky
            t = max(0.0, min(1.0, (px * vx + py * vy) / (vx * vx + vy * vy)))
            d = math.hypot(px - t * vx, py - t * vy)
        if d > dmax:
            dmax, idx = d, i
    if dmax > eps:
        return rdp(points[: idx + 1], eps)[:-1] + rdp(points[idx:], eps)
    return [points[0], points[-1]]


def segmentar(pts, riesgos):
    segs, actual = [], [pts[0]]
    from puntos_calientes import nivel_riesgo
    nv_actual = nivel_riesgo(riesgos[0])
    for (lat, lon), r in zip(pts[1:], riesgos[1:]):
        nv = nivel_riesgo(r)
        actual.append((lat, lon))
        if nv != nv_actual:
            segs.append({"nivel": nv_actual, "coords": [[round(a, 6), round(b, 6)] for a, b in actual]})
            actual, nv_actual = [(lat, lon)], nv
    segs.append({"nivel": nv_actual, "coords": [[round(a, 6), round(b, 6)] for a, b in actual]})
    return [s for s in segs if len(s["coords"]) > 1]


def main():
    rutas = json.load(open(ENTRADA, encoding="utf-8"))
    detalle = {h[0]: {"delitos": h[6], "fuente": h[7]} for h in HOTSPOTS}
    salida = []

    for r in rutas:
        coords = [(p[0], p[1]) for p in r["coords"]]
        rd = [riesgo_punto(a, b, "dia") for a, b in coords]
        rn = [riesgo_punto(a, b, "noche") for a, b in coords]
        md, mn = sum(rd) / len(rd), sum(rn) / len(rn)
        sd = round(max(5, min(99, 100 - 1.08 * (0.45 * md + 0.55 * percentil(rd, 0.85)))))
        sn = round(max(5, min(99, 100 - 1.15 * (0.45 * mn + 0.55 * percentil(rn, 0.85)))))

        simple = rdp(coords)
        tramos = []
        for t in r["tramosCriticos"]:
            extra = detalle.get(t["nombre"], {})
            tramos.append({**t, "delitos": extra.get("delitos", ""), "fuente": extra.get("fuente", "")})

        salida.append({
            "id": r["id"],
            "nombre": r["nombre"],
            "publico": r["publico"],
            "origen": r["origen"],
            "destino": r["destino"],
            "distanciaKm": r["distanciaKm"],
            "minCaminando": r["minCaminando"],
            "scoreDia": sd,
            "scoreNoche": sn,
            "nivelDia": nivel_score(sd),
            "nivelNoche": nivel_score(sn),
            "riesgoMedioDia": round(md),
            "riesgoMedioNoche": round(mn),
            "tramosCriticos": tramos,
            "consejo": CONSEJOS.get(r["id"], ""),
            "coords": [[round(a, 6), round(b, 6)] for a, b in simple],
            "segmentos": {
                "dia": segmentar(simple, [riesgo_punto(a, b, "dia") for a, b in simple]),
                "noche": segmentar(simple, [riesgo_punto(a, b, "noche") for a, b in simple]),
            },
        })
        print(f"{r['id']}: día {sd} ({nivel_score(sd)}) · noche {sn} ({nivel_score(sn)})")

    data = {
        "CIUDAD": {
            "nombre": "San Juan de Pasto",
            "departamento": "Nariño",
            "centro": [1.214611, -77.278288],
            "zoom": 14,
            "entidad": "Observatorio del Delito — Secretaría de Gobierno de Pasto",
            "periodo": "2017 – 2022",
        },
        "HALLAZGOS": HALLAZGOS,
        "SERIE": SERIE,
        "COMUNAS": COMUNAS,
        "PERFIL_HORARIO": PERFIL_HORARIO,
        "HOTSPOTS": [
            {"nombre": n, "comuna": c, "lat": la, "lng": lo, "pesoDia": pd, "pesoNoche": pn,
             "delitos": d, "fuente": f}
            for n, c, la, lo, pd, pn, d, f in HOTSPOTS
        ],
        "RUTAS": salida,
        "FUENTES": FUENTES,
        "NOTA": NOTA,
    }

    js = "// Generado a partir de los informes del Observatorio del Delito de Pasto (2017-2022)\n"
    js += "// y de las geometrias viales de OSRM. No editar a mano: ver scripts/rutas/README.md\n\n"
    for key, value in data.items():
        if key == "RUTAS":
            js += f"export const {key} = {json.dumps(value, ensure_ascii=False, separators=(',', ':'))};\n\n"
        else:
            js += f"export const {key} = {json.dumps(value, ensure_ascii=False, indent=2)};\n\n"

    with open(SALIDA, "w", encoding="utf-8") as fh:
        fh.write(js)
    print("Escrito", SALIDA, len(js), "bytes")


if __name__ == "__main__":
    main()
