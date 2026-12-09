import React, { useEffect, useState } from 'react';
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
  ChevronRight,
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

const scoreOf = (ruta, mode) => (mode === 'dia' ? ruta.scoreDia : ruta.scoreNoche);
const levelOf = (ruta, mode) => (mode === 'dia' ? ruta.nivelDia : ruta.nivelNoche);
const destino = (ruta) => ruta.nombre.split('→ ')[1] || ruta.nombre;
const km = (valor) => String(valor).replace('.', ',');

function LevelBadge({ nivel }) {
  return (
    <span className={`route-badge ${nivelClass(nivel)}`}>
      {nivel === 'Segura' ? <ShieldCheck size={12} /> : <ShieldAlert size={12} />}
      {nivel}
    </span>
  );
}

function ScoreBar({ score }) {
  return (
    <span className="route-scorebar" aria-hidden="true">
      <span style={{ width: `${score}%`, background: scoreColor(score) }} />
    </span>
  );
}

function RouteDetail({ ruta, mode, activeRouteId, onSelectRoute }) {
  const score = scoreOf(ruta, mode);
  const nivel = levelOf(ruta, mode);
  const enMapa = activeRouteId === ruta.id;

  return (
    <div className="route-detail">
      <div className="route-detail-top">
        <span className="route-code">{ruta.id}</span>
        <LevelBadge nivel={nivel} />
        <span className="route-detail-score" style={{ color: scoreColor(score) }}>
          {score}
          <small>/100</small>
        </span>
      </div>

      <h4>{destino(ruta)}</h4>
      <p className="route-detail-public">{ruta.publico}</p>

      <ScoreBar score={score} />
      <p className="route-scale">
        0–49 riesgo alto · 50–69 precaución · 70–100 segura
      </p>

      <div className="route-metrics">
        <span>
          <Ruler size={13} /> {km(ruta.distanciaKm)} km
        </span>
        <span>
          <Clock size={13} /> {ruta.minCaminando} min a pie
        </span>
        <span>
          {mode === 'dia' ? <Sun size={13} /> : <Moon size={13} />}
          {mode === 'dia' ? ' Día' : ' Noche'}
        </span>
      </div>

      <div className="route-detail-block">
        <h5>Cómo moverte</h5>
        <p>{ruta.consejo}</p>
      </div>

      {ruta.tramosCriticos.length > 0 && (
        <div className="route-detail-block">
          <h5>Tramos críticos</h5>
          <ul className="route-detail-spots">
            {ruta.tramosCriticos.map((t) => (
              <li key={t.nombre}>
                <span>
                  <strong>{t.nombre}</strong>
                  <small>{t.distanciaM} m del trazado</small>
                </span>
                {t.delitos && <em>{t.delitos}</em>}
              </li>
            ))}
          </ul>
        </div>
      )}

      <button
        className={`route-detail-cta ${enMapa ? 'is-on' : ''}`}
        onClick={() => onSelectRoute?.(ruta.id)}
      >
        <MapPin size={15} />
        {enMapa ? 'Quitar del mapa' : 'Ver en el mapa'}
      </button>
    </div>
  );
}

function RouteCard({ ruta, mode, activeRouteId, onSelectRoute, expanded, onToggle }) {
  const score = scoreOf(ruta, mode);
  const nivel = levelOf(ruta, mode);

  return (
    <article className={`route-card ${activeRouteId === ruta.id ? 'is-active' : ''}`}>
      <button
        className="route-card-head"
        onClick={onToggle}
        aria-expanded={expanded}
      >
        <span className="route-code">{ruta.id}</span>
        <span className="route-card-title">
          <strong>{destino(ruta)}</strong>
          <small>{ruta.publico}</small>
        </span>
        <span className="route-card-score" style={{ color: scoreColor(score) }}>
          {score}
        </span>
        {expanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
      </button>

      <div className="route-metrics">
        <span>
          <Ruler size={13} /> {km(ruta.distanciaKm)} km
        </span>
        <span>
          <Clock size={13} /> {ruta.minCaminando} min a pie
        </span>
        <LevelBadge nivel={nivel} />
      </div>

      <ScoreBar score={score} />

      {expanded && (
        <>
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
        </>
      )}

      <div className="route-card-foot">
        <button onClick={() => onSelectRoute?.(ruta.id)}>
          <MapPin size={14} /> Ver en el mapa
        </button>
      </div>
    </article>
  );
}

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
  const [selectedId, setSelectedId] = useState(activeRouteId || RUTAS[0].id);
  const [expandedId, setExpandedId] = useState(null);

  useEffect(() => {
    if (activeRouteId) setSelectedId(activeRouteId);
  }, [activeRouteId]);

  const isSheet = variant === 'sheet';
  const ordered = [...RUTAS].sort((a, b) => scoreOf(b, mode) - scoreOf(a, mode));
  const selected = ordered.find((r) => r.id === selectedId) || ordered[0];

  const promedio = Math.round(
    ordered.reduce((acc, r) => acc + scoreOf(r, mode), 0) / ordered.length
  );
  const seguras = ordered.filter((r) => levelOf(r, mode) === 'Segura').length;
  const precaucion = ordered.filter((r) => levelOf(r, mode) === 'Precaución').length;
  const riesgo = ordered.filter((r) => levelOf(r, mode) === 'Riesgo alto').length;

  const hallazgos = showAllFindings ? HALLAZGOS : HALLAZGOS.slice(0, 3);

  const evidence = (
    <div className="routes-evidence">
      <section className="safe-routes-hours">
        <h4>
          <Clock size={15} /> Franjas horarias críticas
        </h4>
        <div className="hours-grid">
          {PERFIL_HORARIO.map((h) => (
            <div key={h.franja} className={`hour-cell ${hourClass(h.nivel)}`}>
              <strong>{h.franja}</strong>
              <span>{h.nivel}</span>
              <p>{h.detalle}</p>
            </div>
          ))}
        </div>
      </section>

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
        <button className="link-btn" onClick={() => setShowAllFindings((v) => !v)}>
          {showAllFindings ? 'Ver menos' : `Ver los ${HALLAZGOS.length} hallazgos`}
          {showAllFindings ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
        </button>
      </section>

      <section className="safe-routes-comunas">
        <button
          className="link-btn"
          onClick={() => setShowComunas((v) => !v)}
          aria-expanded={showComunas}
        >
          <ShieldAlert size={14} /> Comunas priorizadas ({COMUNAS.length})
          {showComunas ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
        </button>
        {showComunas && (
          <div className="comuna-list">
            {COMUNAS.map((c) => (
              <div key={c.id} className="comuna-row">
                <span
                  className={`route-badge ${
                    c.riesgo === 'Muy alto' ? 'risk' : c.riesgo === 'Alto' ? 'warn' : 'safe'
                  }`}
                >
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
        <button
          className="link-btn"
          onClick={() => setShowSerie((v) => !v)}
          aria-expanded={showSerie}
        >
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
            <p className="serie-nota">
              * 2020 corresponde solo al primer semestre (enero–junio), por el corte del informe.
            </p>
          </div>
        )}
      </section>

      <section className="safe-routes-sources">
        <button
          className="link-btn"
          onClick={() => setShowSources((v) => !v)}
          aria-expanded={showSources}
        >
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

  return (
    <div className={`safe-routes ${isSheet ? 'safe-routes--sheet' : ''}`}>
      <header className="safe-routes-head">
        <div>
          <span className="safe-routes-eyebrow">
            <RouteIcon size={14} /> Análisis documental · {CIUDAD.periodo}
          </span>
          <h3>Rutas seguras de {CIUDAD.nombre}</h3>
          <p>
            {RUTAS.length} corredores sobre vía principal, puntuados con {FUENTES.length}{' '}
            informes del Observatorio del Delito.
          </p>
        </div>
        {onClose && (
          <button className="safe-routes-close" onClick={onClose} aria-label="Cerrar">
            <X size={18} />
          </button>
        )}
      </header>

      <div className="routes-decision">
        <div className="route-mode-toggle" role="group" aria-label="Franja horaria">
          <button
            className={mode === 'dia' ? 'active' : ''}
            onClick={() => onModeChange?.('dia')}
            aria-pressed={mode === 'dia'}
          >
            <Sun size={15} /> Día
          </button>
          <button
            className={mode === 'noche' ? 'active' : ''}
            onClick={() => onModeChange?.('noche')}
            aria-pressed={mode === 'noche'}
          >
            <Moon size={15} /> Noche
          </button>
        </div>

        <div className="routes-kpis">
          <div className="route-kpi route-kpi--avg">
            <strong style={{ color: scoreColor(promedio) }}>{promedio}</strong>
            <span>promedio</span>
          </div>
          <div className="route-kpi">
            <strong>{seguras}</strong>
            <span>seguras</span>
          </div>
          <div className="route-kpi">
            <strong>{precaucion}</strong>
            <span>precaución</span>
          </div>
          <div className="route-kpi">
            <strong>{riesgo}</strong>
            <span>riesgo alto</span>
          </div>
        </div>
      </div>

      {isSheet ? (
        <>
          <div className="route-card-list">
            {ordered.map((ruta) => (
              <RouteCard
                key={ruta.id}
                ruta={ruta}
                mode={mode}
                activeRouteId={activeRouteId}
                onSelectRoute={onSelectRoute}
                expanded={expandedId === ruta.id}
                onToggle={() => setExpandedId((id) => (id === ruta.id ? null : ruta.id))}
              />
            ))}
          </div>
          {evidence}
        </>
      ) : (
        <>
          <div className="routes-workbench">
            <section className="routes-ranking" aria-label="Ranking de rutas por puntaje">
              <div className="routes-ranking-head">
                <div>
                  <h4>Ranking de rutas</h4>
                  <p>Ordenadas de menor a mayor exposición en el horario activo.</p>
                </div>
                <span className="routes-ranking-count">{ordered.length} corredores</span>
              </div>

              <div className="route-row-list">
                {ordered.map((ruta) => {
                  const score = scoreOf(ruta, mode);
                  const nivel = levelOf(ruta, mode);
                  const isSelected = ruta.id === selected.id;
                  const isOnMap = ruta.id === activeRouteId;

                  return (
                    <button
                      key={ruta.id}
                      className={`route-row ${isSelected ? 'is-selected' : ''} ${
                        isOnMap ? 'is-on-map' : ''
                      }`}
                      onClick={() => setSelectedId(ruta.id)}
                      aria-current={isSelected ? 'true' : undefined}
                      title={ruta.nombre}
                    >
                      <span className="route-row-code">{ruta.id}</span>
                      <span className="route-row-main">
                        <strong>{destino(ruta)}</strong>
                        <small>{ruta.publico}</small>
                      </span>
                      <span className="route-row-metrics">
                        {km(ruta.distanciaKm)} km · {ruta.minCaminando} min
                      </span>
                      <span className="route-row-score">
                        <strong style={{ color: scoreColor(score) }}>{score}</strong>
                        <span className="route-row-bar" aria-hidden="true">
                          <span style={{ width: `${score}%`, background: scoreColor(score) }} />
                        </span>
                      </span>
                      <LevelBadge nivel={nivel} />
                      {isOnMap && <span className="route-row-map">En el mapa</span>}
                      <ChevronRight size={15} className="route-row-chevron" />
                    </button>
                  );
                })}
              </div>
            </section>

            <aside className="routes-detail-pane" aria-label="Detalle de la ruta seleccionada">
              <RouteDetail
                ruta={selected}
                mode={mode}
                activeRouteId={activeRouteId}
                onSelectRoute={onSelectRoute}
              />
            </aside>
          </div>

          {evidence}
        </>
      )}
    </div>
  );
}
