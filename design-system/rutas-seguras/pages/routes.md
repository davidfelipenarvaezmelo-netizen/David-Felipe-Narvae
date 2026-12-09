# Rutas seguras — overrides de página

> **PROYECTO:** Rutas Seguras
> **Tipo:** Dashboard de decisión (no landing)
> **Base:** `design-system/rutas-seguras/MASTER.md`
> **Plan:** `docs/PLAN-UI.md` §4.2

## Desviaciones del Master

- **Patrón:** se descarta «Minimal Single Column» (es un patrón de landing).
  Se usa **Decisión → Comparación → Evidencia**.
- **Tema:** oscuro operativo (uso nocturno). Roles adaptados:
  `--bg-dark #0b1220`, `--bg-card #121c31`, `--text-muted #a3b3cc`,
  `--primary #1d4ed8`, `--ring #60a5fa`.
- **Densidad:** alta, pero el primer viewport solo contiene P0/P1.
- **Tipografía:** Plus Jakarta Sans (ya cargada). Atkinson Hyperlegible queda
  como alternativa documentada.

## Estructura obligatoria

1. Encabezado con fuente y periodo.
2. Barra de decisión: Día/Noche + promedio + conteo por nivel.
3. Workbench de dos columnas (≥ 1024 px):
   - ranking de rutas ordenado por puntaje del modo activo;
   - detalle de la ruta seleccionada con consejo, tramos críticos y CTA al mapa.
4. Evidencia en acordeones: franjas horarias, hallazgos, comunas, serie, fuentes.

## Reglas de interacción

- La fila seleccionada es el único objeto de decisión; el detalle no repite la
  lista completa.
- Nivel con icono + texto; el color solo refuerza.
- `aria-pressed` en el toggle, `aria-current` en la fila activa,
  `aria-expanded` en acordeones.
- En móvil el detalle se expande dentro de la fila.
- La ruta marcada en el mapa se indica con una etiqueta «En el mapa».

## Anti-patrones específicos

- No mostrar los 7 consejos largos simultáneamente en escritorio.
- No usar el promedio como único resumen: se acompaña del conteo por nivel.
- No ocultar la fuente ni la advertencia metodológica.
- No truncar nombres de ruta sin acceso al nombre completo (`title`).
