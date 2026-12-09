# Rutas seguras — generación de datos

Esta carpeta genera `src/data/rutasSeguras.js`, la única fuente de verdad del
análisis documental y de las rutas seguras de San Juan de Pasto que usan el
mapa (`SafeRoutesLayer`), el panel de escritorio (`SafeRoutesPanel`) y la hoja
móvil (`SafeRoutesSheet`).

## Requisitos

- Python 3.10 o superior (solo biblioteca estándar).
- Conexión a internet para consultar el servidor público de OSRM
  (`router.project-osrm.org`).

## Flujo

```bash
cd scripts/rutas
python generar_rutas.py      # consulta OSRM y escribe rutas.json
python construir_datos.py    # escribe ../../src/data/rutasSeguras.js
```

`generar_rutas.py` tarda alrededor de un minuto porque respeta el uso justo de
OSRM (0,8 s entre consultas). Si no hay internet, usa el `rutas.json` ya
versionado y ejecuta solo `construir_datos.py`.

## De dónde salen los datos

- **Puntos calientes** (`puntos_calientes.py`): 23 sectores con casos por barrio
  del informe con corte a 30 de junio de 2018, los porcentajes por comuna de
  2019 y las series 2017–2022 del Observatorio del Delito de Pasto. Cada punto
  tiene un peso de día y otro de noche.
- **Riesgo en un punto**: suma de los pesos de los puntos calientes a menos de
  650 m, atenuados con un núcleo gaussiano de σ = 210 m. El resultado se acota
  a 0–100 y se clasifica en bajo (< 35), medio (35–60) y alto (≥ 60).
- **Puntaje de una ruta**: `100 − k · (0,45 · media + 0,55 · percentil 85)` con
  `k = 1,08` de día y `1,15` de noche. Se redondea y se acota a 5–99.
  `≥ 70` es «Segura», `50–69` «Precaución» y `< 50` «Riesgo alto».
- **Geometrías**: OSRM sobre la red vial principal, simplificadas con
  Douglas-Peucker (ε ≈ 10 m) para reducir el peso del bundle.

Los segmentos de color del mapa se calculan punto a punto con el mismo modelo,
así que una ruta puede tener tramos verdes, ámbar y rojos aunque su puntaje
global sea alto.

## Archivos

| Archivo | Rol |
| --- | --- |
| `puntos_calientes.py` | Puntos calientes, modelo de riesgo y utilidades |
| `generar_rutas.py` | Consulta OSRM, evalúa y escribe `rutas.json` |
| `construir_datos.py` | Añade análisis, consejos y fuentes; emite el módulo JS |
| `rutas.json` | Geometrías y métricas crudas (intermedio versionado) |

## Actualizar el análisis

1. Edita `HOTSPOTS`, `SERIE`, `COMUNAS`, `HALLAZGOS` o `PERFIL_HORARIO` con los
   datos del informe más reciente.
2. Ejecuta los dos scripts en orden.
3. Verifica `npm run build` y revisa el mapa y el panel.

El puntaje es una herramienta de priorización, no un dictamen de seguridad:
no reemplaza el criterio de la autoridad ni los reportes en vivo de la app.
