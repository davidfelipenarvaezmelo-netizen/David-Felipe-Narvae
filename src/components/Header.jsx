import React from 'react';
import { AlertTriangle } from 'lucide-react';
import AccountButton from './AccountButton';
import logo from '../Assets/logo.png';

export default function Header({ isConnected, onOpenPanic }) {
  return (
    <header className="app-header">
      <div className="logo-area">
        <div className="logo-icon-wrap">
          <img src={logo} alt="" />
        </div>
        <div>
          <h1 className="brand-title">Rutas Seguras</h1>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span className={`connection-pill ${isConnected ? 'pill-online' : 'pill-offline'}`}>
              <span className="pulse-dot"></span>
              <span className="pill-label">
                {isConnected ? 'Tiempo Real Activo' : 'Modo Seguro (Local)'}
              </span>
            </span>
          </div>
        </div>
      </div>

      <div className="header-actions">
        <AccountButton />

        <button
          className="sos-btn"
          onClick={onOpenPanic}
          title="Activar alerta de pánico SOS"
        >
          <AlertTriangle size={15} />
          <span>S.O.S</span>
        </button>
      </div>
    </header>
  );
}
