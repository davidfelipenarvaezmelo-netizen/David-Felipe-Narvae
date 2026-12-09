import React, { useState } from 'react';
import {
  Route as RouteIcon,
  ShieldCheck,
  ShieldAlert,
  Clock,
  Ruler,
  Moon,
  Sun,
  MapPin,
  ChevronDown,
  ChevronUp,
  FileText,
  Info,
  X,
} from 'lucide-react';
import { CIUDAD, RUTAS, HALLAZGOS, FUENTES, NOTA, PERFIL_HORARIO, COMUNAS, SERIE } from '../data/rutasSeguras';

const nivelClass = (nivel) =>
  nivel === 'Segura' ? 'safe' : nivel === 'Precaución' ? 'warn' : 'risk';

const hourClass = (nivel) =>
  nivel === 'Riesgo alto' ? 'risk' : nivel === 'Riesgo medio' ? 'warn' : 'safe';

const scoreColor = (score) =>
  score >= 70 ? '#22c55e' : score >= 50 ? '#f59e0b' : '#ef4444';

export default function SafeRoutesPanel({
  mode = 'dia',
  onModeChange,
  activeRouteId,
  onSelectRoute,
  onClose,
  variant = 'panel',
}) {
  const [showAllFindings, setShowAllFindings] = useState(false);
  const [showSources, setShowSources] = useState(false);
  const [showComunas, setShowComunas] = useState(false);
  const [showSerie, setShowSerie] = useState(false);

  const hallazgos = showAllFindings ? HALLAZGOS : HALLAZGOS.slice(0, 3);
  const promedio = Math.round(
    RUTAS.reduce((acc, r) => acc + (mode === 'dia' ? r.scoreDia : r.scoreNoche), 0) / RUTAS.length
  );

  return (
    <div className={`safe-routes ${variant === 'sheet' ? 'safe-routes--sheet' : ''}`}>
      <header className="safe-routes-head">
        <div>
          <span className="safe-routes-eyebrow">
            <RouteIcon size={14} /> Análisis documental
          </span>
          <h3>Rutas seguras de {CIUDAD.nombre}</h3>
          <p>
            {RUTAS.length} corredores trazados sobre vía principal y puntuados con {FUENTES.length}{' '}
            informes del Observatorio del Delito ({CIUDAD.periodo}).
          </p>
        </div>
        {onClose && (
          <button className="safe-routes-close" onClick={onClose} aria-label="Cerrar">
            <X size={18} />
          </button>
        )}
      </header>

      <div className="safe-routes-controls">
        <div className="route-mode-toggle" role="group" aria-label="Franja horaria">
          <button
            className={mode === 'dia' ? 'active' : ''}
            onClick={() => onModeChange?.('dia')}
          >
            <Sun size={15} /> Día
          </button>
          <button
            className={mode === 'noche' ? 'active' : ''}
            onClick={() => onModeChange?.('noche')}
          >
            <Moon size={15} /> Noche
          </button>
        </div>
        <div className="safe-routes-avg">
          <strong style={{ color: scoreColor(promedio) }}>{promedio}</strong>
          <span>promedio</span>
        </div>
      </div>

      <div className="safe-routes-hours">
        <h4>
          <Clock size={15} /> Franjas horarias críticas
        </h4>
        <div className="hours-grid">
          {PERFIL_HORARIO.map((h) => (
            <div
              key={h.franja}
              className={`hour-cell ${hourClass(h.nivel)}`}
              title={h.detalle}
            >
              <strong>{h.franja}</strong>
              <span>{h.nivel}</span>
              <p>{h.detalle}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="safe-routes-list">
        {RUTAS.map((ruta) => {
          const score = mode === 'dia' ? ruta.scoreDia : ruta.scoreNoche;
          const nivel = mode === 'dia' ? ruta.nivelDia : ruta.nivelNoche;
          const activa = ruta.id === activeRouteId;

          return (
            <article key={ruta.id} className={`route-card ${activa ? 'is-active' : ''}`}>
              <div className="route-card-top">
                <span className="route-code">{ruta.id}</span>
                <h4>{ruta.nombre}</h4>
                <span className={`route-badge ${nivelClass(nivel)}`}>
                  {nivel === 'Segura' ? <ShieldCheck size={12} /> : <ShieldAlert size={12} />}
                  {nivel}
                </span>
              </div>

              <div className="route-metrics">
                <span>
                  <Ruler size={13} /> {ruta.distanciaKm} km
                </span>
                <span>
                  <Clock size={13} /> {ruta.minCaminando} min a pie
                </span>
                <span>
                  <ShieldCheck size={13} /> {score}/100
                </span>
              </div>

              <div className="route-scorebar">
                <span style={{ width: `${score}%`, background: scoreColor(score) }} />
              </div>

              <p className="route-consejo">{ruta.consejo}</p>

              {ruta.tramosCriticos.length > 0 && (
                <div className="route-chips">
                  {ruta.tramosCriticos.map((t) => (
                    <span key={t.nombre} className="route-chip" title={t.delitos || ''}>
                      {t.nombre} · {t.distanciaM} m
                    </span>
                  ))}
                </div>
              )}

              <div className="route-card-foot">
                <span className="route-public">{ruta.publico}</span>
                <button onClick={() => onSelectRoute?.(ruta.id)}>
                  <MapPin size={14} /> Ver en el mapa
                </button>
              </div>
            </article>
          );
        })}
      </div>

      <section className="safe-routes-findings">
        <h4>
          <Info size={15} /> Hallazgos que sustentan las rutas
        </h4>
        {hallazgos.map((h) => (
          <div key={h.titulo} className="finding-row">
            <strong>{h.dato}</strong>
            <div>
              <span>{h.titulo}</span>
              <p>{h.detalle}</p>
            </div>
          </div>
        ))}
        <button
          className="link-btn"
          onClick={() => setShowAllFindings((v) => !v)}
        >
          {showAllFindings ? 'Ver menos' : `Ver los ${HALLAZGOS.length} hallazgos`}
          {showAllFindings ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
        </button>
      </section>

      <section className="safe-routes-comunas">
        <button className="link-btn" onClick={() => setShowComunas((v) => !v)}>
          <ShieldAlert size={14} /> Comunas priorizadas ({COMUNAS.length})
          {showComunas ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
        </button>
        {showComunas && (
          <div className="comuna-list">
            {COMUNAS.map((c) => (
              <div key={c.id} className="comuna-row">
                <span className={`route-badge ${c.riesgo === 'Muy alto' ? 'risk' : c.riesgo === 'Alto' ? 'warn' : 'safe'}`}>
                  {c.riesgo}
                </span>
                <div>
                  <strong>{c.nombre}</strong>
                  <p>{c.detalle}</p>
                  <span className="comuna-barrios">{c.barrios}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="safe-routes-serie">
        <button className="link-btn" onClick={() => setShowSerie((v) => !v)}>
          <FileText size={14} /> Serie de delitos 2018–2022
          {showSerie ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
        </button>
        {showSerie && (
          <div className="serie-table-wrap">
            <table className="serie-table">
              <thead>
                <tr>
                  <th>Delito</th>
                  <th>2018</th>
                  <th>2019</th>
                  <th>2020*</th>
                  <th>2021</th>
                  <th>2022</th>
                </tr>
              </thead>
              <tbody>
                {SERIE.map((s) => (
                  <tr key={s.delito}>
                    <td>{s.delito}</td>
                    <td>{s.v2018.toLocaleString('es-CO')}</td>
                    <td>{s.v2019.toLocaleString('es-CO')}</td>
                    <td>{s.v2020s1.toLocaleString('es-CO')}</td>
                    <td>{s.v2021.toLocaleString('es-CO')}</td>
                    <td>{s.v2022.toLocaleString('es-CO')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="serie-nota">* 2020 corresponde solo al primer semestre (enero–junio), por el corte del informe.</p>
          </div>
        )}
      </section>

      <section className="safe-routes-sources">
        <button className="link-btn" onClick={() => setShowSources((v) => !v)}>
          <FileText size={14} /> Fuentes documentales ({FUENTES.length})
          {showSources ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
        </button>
        {showSources && (
          <ul>
            {FUENTES.map((f) => (
              <li key={f}>{f}</li>
            ))}
          </ul>
        )}
        <p className="safe-routes-note">{NOTA}</p>
      </section>
    </div>
  );
}

