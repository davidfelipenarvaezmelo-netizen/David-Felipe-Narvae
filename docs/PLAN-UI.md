# Plan estratégico de interfaz — Rutas Seguras

> Documento de decisión previo al rediseño. Se apoya en el sistema generado con
> **UI UX Pro Max** (`design-system/rutas-seguras/MASTER.md`): estilo
> *Accessible & Ethical*, alto contraste, foco visible, objetivos táctiles de
> 44 px y prohibición de depender solo del color.
>
> La app es una herramienta de **decisión en movimiento**, no una landing page.
> Por eso el patrón «Minimal Single Column» del generador se sustituye por un
> patrón **decisión → comparación → evidencia** documentado en
> `design-system/rutas-seguras/pages/`.

## 1. Usuarios y trabajos por resolver

| Persona | Contexto | Trabajo principal | Dato que decide |
| --- | --- | --- | --- |
| Ciudadano/a de noche | Camina solo, usa el celular | «¿Puedo volver a casa por aquí ahora?» | Riesgo del tramo + hora |
| Estudiante | Entra/sale de universidad | «¿Qué corredor tomo y a qué hora?» | Puntaje día/noche + consejo |
| Viajero | Llega a la terminal con equipaje | «¿Cómo llego al centro sin exponerme?» | Ruta, tramos críticos, distancia |
| Funcionario / veedor | Analiza los informes | «¿Qué evidencia sustenta estas rutas?» | Hallazgos, comunas, serie, fuentes |

Prioridad: **ciudadano en el mapa** > **estudiante en rutas** > **veedor en
evidencia**. La interfaz debe resolver primero, explicar después.

## 2. Inventario de datos y confianza

| Dato | Origen | Actualización | Confianza | Dónde se muestra |
| --- | --- | --- | --- | --- |
| Reportes comunitarios | API + socket | Tiempo real | Media (validaciones) | Mapa, Zonas, panel |
| Alertas / SOS | API + socket | Tiempo real | Alta (evento) | Banner, Alertas |
| Rutas y puntajes | OSRM + modelo de riesgo | Estático (informes 2017–2022) | Media, documentada | Rutas, mapa |
| Puntos calientes | 11 informes del Observatorio | Estático | Alta (fuente oficial) | Mapa (rutas), panel |
| Serie de delitos | Informes | Estático | Alta | Rutas → evidencia |
| Ubicación del usuario | GPS del navegador | Bajo demanda | Baja (permiso) | Mapa |

Regla de transparencia: todo dato estático derivado de informes muestra
**periodo, fuente y advertencia** cerca del dato, no escondido al final.

## 3. Jerarquía global (P0 / P1 / P2)

- **P0 — decidir ahora:** ubicación, riesgo inmediato, ruta recomendada, SOS.
- **P1 — entender:** por qué esa ruta, tramos críticos, franja horaria.
- **P2 — confiar:** hallazgos, comunas, serie, fuentes y nota metodológica.

Nada de P2 puede ocupar el primer viewport de una pantalla operativa.

## 4. Arquitectura por pantalla

### 4.1 Mapa (pantalla principal)

**Pregunta:** «¿qué tan seguro es mi entorno y por dónde me muevo?».

```
┌ Sidebar ─┬───────────── Mapa (P0) ─────────────┬─ Panel contextual ─┐
│ Nav      │ Barra: instrucción + Rutas + lista   │ 1. Estado (4 KPIs) │
│          │ Leyenda de tramos (si rutas activas) │ 2. Rutas seguras   │
│          │ Marcadores de reportes y alertas     │    (top 3 + CTA)   │
│          │                                       │ 3. Últimos reportes│
│          │                                       │ 4. CTA reportar    │
└──────────┴───────────────────────────────────────┴────────────────────┘
```

- El mapa nunca se tapa con tarjetas grandes; los controles son flotantes.
- El panel derecho se lee de arriba a abajo: **estado → rutas → reportes → acción**.
- Se añade un bloque «Rutas seguras» con las 3 mejores rutas del modo activo y
  acceso al análisis completo. Así el mapa no queda aislado del análisis.
- Móvil: mapa a pantalla completa; la hoja de rutas repite la misma jerarquía.

### 4.2 Rutas seguras (pantalla de análisis)

**Pregunta:** «¿qué ruta tomo, qué tan riesgosa es y por qué?».

```
Encabezado: título + fuente + periodo
Barra de decisión: [Día|Noche]  Promedio  N seguras · N precaución · N riesgo alto
┌ Ranking (P0/P1) ───────────────┬ Detalle de la ruta (P1) ──────────┐
│ R1 · nombre · público          │ Puntaje grande + nivel             │
│ 3,99 km · 52 min · 62/100      │ Barra de puntaje                   │
│ [Precaución]  [Ver detalle]    │ Consejo operativo                  │
│ ...                            │ Tramos críticos con delitos/fuente │
│                                │ [Ver en el mapa]                   │
└────────────────────────────────┴────────────────────────────────────┘
Evidencia (P2): franjas horarias · hallazgos · comunas · serie · fuentes
```

- **Un solo objeto de decisión:** la fila seleccionada. El detalle no repite la
  lista; la complementa.
- El ranking se ordena por puntaje del modo activo (descendente) y muestra el
  nivel con icono + texto, nunca solo color.
- En móvil, el detalle se expande dentro de la fila (acordeón) para no perder
  el contexto.
- La evidencia queda en acordeones cerrados por defecto; el usuario que confía
  en la ruta no paga el costo cognitivo.

### 4.3 Zonas de riesgo

**Pregunta:** «¿qué zonas debo evitar?».

- Barra: total, filtros por severidad y orden (recientes / más confirmadas).
- Rejilla de tarjetas (3 columnas ≥ 1024 px, 1 columna móvil): severidad,
  título, categoría, dirección, confirmaciones, tiempo relativo.
- Estados: carga, vacío, error de red y «sin resultados para el filtro».

### 4.4 Alertas

**Pregunta:** «¿qué está pasando ahora?».

- SOS fijado arriba con icono y texto, no solo color.
- Agrupación por día; hora visible; severidad como etiqueta.
- En escritorio, rejilla de 2 columnas; en móvil, lista.

## 5. Patrón de interacción y estados

| Elemento | Estado normal | Hover | Focus | Seleccionado |
| --- | --- | --- | --- | --- |
| Fila de ruta | superficie | borde acento | anillo 3 px | borde + fondo acento suave + `aria-current` |
| Pestaña Día/Noche | texto muted | texto principal | anillo | fondo acento, `aria-pressed` |
| Botón «Ver en el mapa» | acento | acento oscuro | anillo | — |
| Acordeón | cerrado | — | anillo | abierto + `aria-expanded` |

- Transiciones 150–200 ms; se desactivan con `prefers-reduced-motion`.
- Objetivos táctiles ≥ 44×44 px reales (incluye padding).
- Ningún texto esencial se trunca sin ruta accesible al valor completo.

## 6. Responsive

| Ancho | Shell | Rutas | Mapa |
| --- | --- | --- | --- |
| 375 px | móvil, bottom nav | hoja inferior, ranking apilado | mapa completo, hoja |
| 768 px | móvil/tablet, sin sidebar | 1 columna, detalle inline | mapa + hoja |
| 1024 px | sidebar 232 px | ranking + detalle (2 col.) | mapa + panel 390 px |
| 1440 px | sidebar + panel | ranking 1.4fr + detalle 1fr | mapa amplio |

Sin scroll horizontal; la única excepción es la tabla de serie, dentro de un
contenedor con scroll propio y encabezado fijo.

## 7. Accesibilidad y confianza

- Contraste mínimo 4.5:1 en texto normal y 3:1 en texto grande/indicadores.
- El nivel de riesgo siempre lleva **icono + palabra**; el color es refuerzo.
- `aria-label` en botones solo-icono; `aria-pressed` en toggles; `aria-current`
  en la ruta seleccionada; `aria-expanded` en acordeones.
- Foco visible global (`:focus-visible`, anillo de 3 px) y enlace «saltar al
  contenido» en escritorio.
- Cada pantalla declara su fuente y periodo; la nota metodológica está a un
  clic y nunca se elimina.
- Los puntajes se presentan como **priorización**, no como garantía.

## 8. Tokens y componentes

Se mantiene el modo oscuro (uso nocturno) y se adoptan los roles del sistema
generado, adaptados a superficies oscuras:

| Rol | Valor | Uso |
| --- | --- | --- |
| `--bg-dark` | `#0b1220` | fondo de app |
| `--bg-card` | `#121c31` | tarjetas y panel |
| `--text-main` | `#eef4ff` | texto principal |
| `--text-muted` | `#a3b3cc` | texto secundario (≥ 4.5:1) |
| `--border-color` | `#24324d` | bordes |
| `--primary` | `#1d4ed8` | CTA (blanco encima ≥ 4.5:1) |
| `--primary-hover` | `#1e40af` | hover CTA |
| `--accent-soft` | `rgba(37, 99, 235, .16)` | selección |
| `--ring` | `#60a5fa` | foco visible |
| `--danger` | `#dc2626` | SOS/errores |
| `--warning` | `#f59e0b` | precaución (siempre con icono) |
| `--success` | `#22c55e` | seguro (siempre con icono) |

Tipografía: **Plus Jakarta Sans** se conserva (ya cargada, métricas estables);
Atkinson Hyperlegible queda documentada como alternativa de máxima
legibilidad. Tamaños: 12/13 px solo para metadatos, 14–16 px para cuerpo,
20–30 px para títulos; interlineado 1.45–1.6.

## 9. Fases y criterios de aceptación

1. **Estructura** — reordenar Rutas en decisión/comparación/evidencia; añadir
   bloque de rutas al panel del mapa. Criterio: el primer viewport de Rutas
   muestra toggle, KPIs, ranking y detalle; la evidencia no aparece antes.
2. **Tokens y contraste** — aplicar roles, foco visible, tamaños táctiles.
   Criterio: Impeccable sin hallazgos primarios de contraste/foco.
3. **Estados y semántica** — `aria-*`, estados vacío/error, icono+texto.
   Criterio: navegación completa con teclado y lector sin pérdida de contexto.
4. **Verificación** — capturas 375/1024/1440, build y auditoría ESLint del
   backend.

## 10. Fuera de alcance

- Rehacer el backend o el modelo de riesgo.
- Nuevos datos en vivo de criminalidad: la app no los tiene ni puede
  presentarlos como tales.
- Tema claro completo: se documenta como deuda, no se implementa ahora.

## 11. Registro de auditorías

### Impeccable (frontend)

- Comando: 
px impeccable detect http://localhost:5199 (página renderizada).
- Estado inicial: 37 anti-patrones (contraste, texto funcional < 11 px,
  brillos cromáticos, texto con degradado, franja lateral en tarjetas,
  tipografía plana).
- Correcciones aplicadas: tokens de contraste (--primary #1d4ed8,
  --danger #dc2626), piso de 12 px en texto funcional, foco visible de 3 px,
  sombras neutras, jerarquía tipográfica con escalón 1.25:1, sin
  ackground-clip: text, badges de alerta sobre #dc2626.
- Estado final: **0 anti-patrones, 0 advertencias** (exit 0).

### ESLint (backend)

- Configuración: flat config eslint.config.mjs (CommonJS, globals.node),
  script 
pm run lint.
- Hallazgos iniciales: 1 error (prefer-const en 
eportController.js) y 2
  advertencias (
ext sin usar en pp.js y errorHandler.js).
- Correcciones: const query, renombrar el cuarto argumento a _next
  conservando la firma de middleware de Express.
- Estado final: **0 problemas** (exit 0) y 
ode --check correcto.
