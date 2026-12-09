import React, { useEffect } from 'react';
import { Polyline, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import { RUTAS } from '../data/rutasSeguras';

const SEGMENT_COLORS = {
  bajo: '#22c55e',
  medio: '#f59e0b',
  alto: '#ef4444',
};

const SEGMENT_LABELS = {
  bajo: 'Tramo con bajo registro delictivo',
  medio: 'Tramo con riesgo medio',
  alto: 'Tramo con alta concentración de delitos',
};

const scoreColor = (score) =>
  score >= 70 ? '#22c55e' : score >= 50 ? '#f59e0b' : '#ef4444';

const routeBadgeIcon = (ruta, mode) => {
  const score = mode === 'dia' ? ruta.scoreDia : ruta.scoreNoche;
  const color = scoreColor(score);
  return L.divIcon({
    className: 'route-badge-marker',
    html: `<div style="
        background: rgba(9,13,22,0.94);
        border: 2px solid ${color};
        color: #fff;
        font-family: 'Atkinson Hyperlegible', sans-serif;
        font-weight: 700;
        font-size: 11px;
        padding: 2px 7px;
        border-radius: 999px;
        white-space: nowrap;
        box-shadow: 0 3px 10px rgba(0,0,0,0.55);
        display: flex;
        align-items: center;
        gap: 4px;
      ">
        <span style="width:8px;height:8px;border-radius:50%;background:${color};display:inline-block"></span>
        ${ruta.id} · ${score}
      </div>`,
    iconSize: [64, 22],
    iconAnchor: [32, 11],
  });
};

const originIcon = L.divIcon({
  className: 'route-origin-marker',
  html: `<div style="
      width: 16px; height: 16px; border-radius: 50%;
      background: #0ea5e9; border: 3px solid #fff;
      box-shadow: 0 0 0 4px rgba(14,165,233,0.25);
    "></div>`,
  iconSize: [16, 16],
  iconAnchor: [8, 8],
});

const destinationIcon = L.divIcon({
  className: 'route-destination-marker',
  html: `<div style="
      width: 14px; height: 14px; border-radius: 4px;
      background: #f8fafc; border: 3px solid #0f172a;
      box-shadow: 0 0 0 2px rgba(248,250,252,0.5);
    "></div>`,
  iconSize: [14, 14],
  iconAnchor: [7, 7],
});

function FitActiveRoute({ ruta }) {
  const map = useMap();

  useEffect(() => {
    if (!ruta) return;
    const pts = ruta.segmentos.dia.flatMap((s) => s.coords);
    if (pts.length === 0) return;
    map.fitBounds(L.latLngBounds(pts), { padding: [60, 60], maxZoom: 16 });
  }, [ruta, map]);

  return null;
}

export default function SafeRoutesLayer({
  showRoutes,
  mode = 'dia',
  activeRouteId,
  onSelectRoute,
}) {
  if (!showRoutes) return null;

  const activa = RUTAS.find((r) => r.id === activeRouteId) || null;
  const segmentos = mode === 'noche' ? 'noche' : 'dia';

  return (
    <>
      <FitActiveRoute ruta={activa} />

      {RUTAS.map((ruta) => {
        const esActiva = ruta.id === activeRouteId;
        const atenuada = activeRouteId && !esActiva;

        return (
          <React.Fragment key={ruta.id}>
            {ruta.segmentos[segmentos].map((seg, idx) => (
              <Polyline
                key={`${ruta.id}-${seg.nivel}-${idx}`}
                positions={seg.coords}
                pathOptions={{
                  color: SEGMENT_COLORS[seg.nivel] || '#64748b',
                  weight: esActiva ? 7 : 5,
                  opacity: atenuada ? 0.25 : esActiva ? 0.95 : 0.6,
                  lineCap: 'round',
                  lineJoin: 'round',
                }}
                bubblingMouseEvents={false}
                eventHandlers={{ click: () => onSelectRoute?.(ruta.id) }}
              >
                <Popup>
                  <div style={{ color: '#0f172a', maxWidth: '230px' }}>
                    <strong style={{ fontSize: '13px' }}>{ruta.nombre}</strong>
                    <p style={{ margin: '4px 0', fontSize: '12px', color: '#475569' }}>
                      {SEGMENT_LABELS[seg.nivel]}
                    </p>
                    <span style={{ fontSize: '11px', color: '#64748b' }}>
                      {ruta.distanciaKm} km · {ruta.minCaminando} min a pie
                    </span>
                  </div>
                </Popup>
              </Polyline>
            ))}

            {!atenuada && (
              <Marker
                position={[
                  ruta.coords[Math.floor(ruta.coords.length / 2)][0],
                  ruta.coords[Math.floor(ruta.coords.length / 2)][1],
                ]}
                icon={routeBadgeIcon(ruta, mode)}
                bubblingMouseEvents={false}
                eventHandlers={{ click: () => onSelectRoute?.(ruta.id) }}
              >
                <Popup>
                  <div style={{ color: '#0f172a', maxWidth: '230px' }}>
                    <strong>{ruta.nombre}</strong>
                    <p style={{ margin: '4px 0', fontSize: '12px', color: '#475569' }}>
                      {mode === 'dia' ? 'Puntaje de día' : 'Puntaje de noche'}:{' '}
                      {mode === 'dia' ? ruta.scoreDia : ruta.scoreNoche}/100 ·{' '}
                      {mode === 'dia' ? ruta.nivelDia : ruta.nivelNoche}
                    </p>
                    <span style={{ fontSize: '11px', color: '#64748b' }}>
                      Toca la línea para resaltar la ruta
                    </span>
                  </div>
                </Popup>
              </Marker>
            )}
          </React.Fragment>
        );
      })}

      {/* Origen común y destinos */}
      <Marker position={[RUTAS[0].origen.lat, RUTAS[0].origen.lng]} icon={originIcon}>
        <Popup>
          <strong style={{ color: '#0f172a' }}>Punto de partida</strong>
          <p style={{ margin: '2px 0 0', color: '#475569', fontSize: '12px' }}>
            {RUTAS[0].origen.nombre}
          </p>
        </Popup>
      </Marker>

      {RUTAS.map((ruta) => (
        <Marker
          key={`dest-${ruta.id}`}
          position={[ruta.destino.lat, ruta.destino.lng]}
          icon={destinationIcon}
          bubblingMouseEvents={false}
        >
          <Popup>
            <strong style={{ color: '#0f172a' }}>{ruta.destino.nombre}</strong>
            <p style={{ margin: '2px 0 0', color: '#475569', fontSize: '12px' }}>
              Llegada de la ruta {ruta.id}
            </p>
          </Popup>
        </Marker>
      ))}
    </>
  );
}
