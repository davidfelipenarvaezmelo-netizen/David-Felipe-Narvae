# -*- coding: utf-8 -*-
"""Puntos calientes y modelo de riesgo para las rutas seguras de Pasto.

Los pesos se derivan de los 11 informes del Observatorio del Delito de Pasto
(2017-2022): casos por barrio del corte a 30 de junio de 2018, porcentajes por
comuna de 2019 y distribución horaria de cada delito.
"""

import math

SIGMA = 210.0      # metros: ancho del area de influencia de un punto caliente
CORTE_M = 650.0    # metros: máxima distancia para considerar aporte

# (nombre, comuna, lat, lng, peso_dia, peso_noche, delitos, fuente)
HOTSPOTS = [
    ("Centro", "Comuna 1", 1.21461, -77.27829, 100, 100,
     "321 hurtos a personas, 91 lesiones y 71 hurtos a comercio (corte 30-jun-2018); 39% de los hurtos de 2019",
     "Informe corte 30-jun-2018 · Informe 2019"),
    ("Las Cuadras", "Comuna 1", 1.21866, -77.27934, 46, 42,
     "47 hurtos a personas, 7 a comercio y 5 a residencias", "Informe corte 30-jun-2018"),
    ("Bomboná / Obrero", "Comuna 1", 1.21400, -77.28550, 52, 60,
     "Corredor de mayor hurto a personas de la comuna 1 (39% del total 2019)", "Informe 2019"),
    ("San Ignacio", "Comuna 7", 1.21677, -77.28564, 40, 34,
     "44 hurtos a personas", "Informe corte 30-jun-2018"),
    ("Capusigra", "Comuna 1", 1.21050, -77.28100, 24, 22,
     "22 hurtos a entidades comerciales", "Informe corte 30-jun-2018"),
    ("Parque Bolívar", "Comuna 2", 1.20558, -77.27028, 22, 20,
     "6 hurtos a comercio en el corredor comercial del oriente", "Informe corte 30-jun-2018"),
    ("Fátima / Aire Libre", "Comuna 2", 1.20500, -77.27900, 44, 40,
     "40 hurtos a personas, 21 lesiones y 10 hurtos a comercio", "Informe corte 30-jun-2018"),
    ("Las Américas", "Comuna 2", 1.20772, -77.28075, 45, 38,
     "57 hurtos a personas sobre la avenida", "Informe corte 30-jun-2018"),
    ("Potrerillo", "Comuna 5", 1.19601, -77.27051, 70, 72,
     "51 hurtos a personas, 27 lesiones, 7 a comercio y 2 homicidios", "Informe corte 30-jun-2018"),
    ("Chapal", "Comuna 5", 1.19565, -77.27790, 48, 52,
     "40 hurtos a personas y 6 hurtos a motocicletas", "Informe corte 30-jun-2018"),
    ("El Pilar", "Comuna 5", 1.19483, -77.27618, 46, 58,
     "20 lesiones, 6 hurtos a comercio, 6 a motos y 5 a residencias", "Informe corte 30-jun-2018"),
    ("Chambú / Cantarana", "Comuna 5", 1.19200, -77.27140, 34, 44,
     "Comuna 5: 17% de los homicidios (El Pilar, Cantarana)", "Informe 2019"),
    ("Tamasagra", "Comuna 6", 1.20376, -77.29273, 40, 36,
     "20 lesiones; la comuna 6 concentra el 23% de hurtos a residencias", "Informe corte 30-jun-2018 · Informe 2019"),
    ("Mijitayo / Agualongo / Bachué", "Comuna 6", 1.20300, -77.28800, 36, 32,
     "Comuna 6: 23% de hurtos a residencias (Mijitayo, Agualongo, Bachué)", "Informe 2019"),
    ("Pandiaco / Palermo / Maridiaz", "Comuna 9", 1.22650, -77.28600, 38, 34,
     "Comuna 9: 13-14% de hurtos a personas y residencias", "Informe 2019"),
    ("Morasurco / La Colina", "Comuna 9", 1.23229, -77.28517, 26, 24,
     "Comuna 9: 14% de hurtos a residencias en el corredor noroccidental", "Informe 2019"),
    ("Nueva Aranda / Torres de San Luis", "Comuna 10", 1.22800, -77.27050, 62, 74,
     "Comuna 10: 21% de los homicidios (Nueva Aranda, Torres de San Luis, Corazón de Jesús)", "Informe 2019"),
    ("Corazón de Jesús / San Albano", "Comuna 10", 1.22302, -77.26921, 40, 52,
     "31 lesiones; la comuna 10 concentra el 21% de los homicidios", "Informe corte 30-jun-2018 · Informe 2019"),
    ("Villa Flor / Santa Mónica", "Comuna 3", 1.20200, -77.25620, 26, 22,
     "13 hurtos a motos en Villa Flor I y 8 en Santa Mónica", "Informe corte 30-jun-2018"),
    ("Catambuco", "Corregimiento", 1.16637, -77.29930, 30, 26,
     "29 lesiones y 6 hurtos a comercio", "Informe corte 30-jun-2018"),
    ("Anganoy", "Comuna 7", 1.21391, -77.30287, 28, 26,
     "25 lesiones personales", "Informe corte 30-jun-2018"),
    ("Jamondino / El Rosario", "Corregimiento", 1.18600, -77.26270, 30, 34,
     "3 homicidios en Jamondino y 6 hurtos a motos en El Rosario", "Informe corte 30-jun-2018"),
    ("Idema", "Comuna 4", 1.20082, -77.26929, 26, 30,
     "2 homicidios en el corredor suroriental", "Informe corte 30-jun-2018"),
]


def haversine(lat1, lon1, lat2, lon2):
    r = 6371000.0
    p1, p2 = math.radians(lat1), math.radians(lat2)
    dp, dl = p2 - p1, math.radians(lon2 - lon1)
    a = math.sin(dp / 2) ** 2 + math.cos(p1) * math.cos(p2) * math.sin(dl / 2) ** 2
    return 2 * r * math.asin(math.sqrt(a))


def riesgo_punto(lat, lon, modo="dia"):
    """Riesgo local 0-100: suma de pesos atenuados por distancia."""
    total = 0.0
    for _, _, hlat, hlon, pdia, pnoche, _, _ in HOTSPOTS:
        d = haversine(lat, lon, hlat, hlon)
        if d > CORTE_M:
            continue
        peso = pdia if modo == "dia" else pnoche
        total += peso * math.exp(-0.5 * (d / SIGMA) ** 2)
    return min(total, 100.0)


def nivel_riesgo(r):
    if r >= 60:
        return "alto"
    if r >= 35:
        return "medio"
    return "bajo"


def nivel_score(score):
    if score >= 70:
        return "Segura"
    if score >= 50:
        return "Precaución"
    return "Riesgo alto"


def percentil(vals, p):
    s = sorted(vals)
    k = (len(s) - 1) * p
    f, c = math.floor(k), math.ceil(k)
    if f == c:
        return s[f]
    return s[f] * (c - k) + s[c] * (k - f)
