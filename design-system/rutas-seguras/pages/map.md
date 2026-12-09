# Mapa — overrides de página

> **PROYECTO:** Rutas Seguras
> **Tipo:** Pantalla operativa en tiempo real
> **Base:** `design-system/rutas-seguras/MASTER.md`
> **Plan:** `docs/PLAN-UI.md` §4.1

## Desviaciones del Master

- **Tema:** oscuro operativo.
- **Patrón:** mapa a sangre + panel contextual; no hay hero ni CTA central.
- **Controles:** flotantes, con fondo translúcido y contraste ≥ 4.5:1.

## Jerarquía

1. Mapa y ubicación del usuario (P0).
2. Banner de alerta/SOS cuando exista (P0).
3. Barra flotante: instrucción de reporte + Rutas + lista + ubicación (P0).
4. Panel derecho (≥ 1024 px): estado (KPIs) → rutas seguras (top 3) →
   últimos reportes → CTA reportar.
5. Leyenda de tramos solo cuando las rutas están activas; incluye texto, no
   solo color.

## Reglas

- Los botones solo-icono llevan `aria-label`.
- La leyenda describe bajo/medio/alto con palabra además del color.
- El panel no debe empujar el mapa a menos de 400 px de ancho útil.
- En móvil, el mapa ocupa el viewport entre header y bottom nav; la hoja de
  rutas se abre sobre el mapa y se cierra con overlay.
- No se muestran tarjetas grandes sobre el mapa.
