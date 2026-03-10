import React from 'react';

export default function Header({ apiHealth, onRefresh, loading, hasNiche }) {
  const connectedCount = apiHealth
    ? Object.values(apiHealth.apis).filter(Boolean).length
    : 0;
  const totalApis = apiHealth ? Object.keys(apiHealth.apis).length : 5;

  return (
    <header className="header">
      <div className="header-inner">
        <div className="logo">
          <div className="logo-icon">📊</div>
          <h1>Content Intelligence</h1>
        </div>

        <div className="header-actions">
          <div className="api-status">
            <span
              className={`status-dot ${apiHealth ? '' : 'offline'}`}
            />
            <span>
              {apiHealth
                ? `${connectedCount}/${totalApis} APIs connected`
                : 'Connecting...'}
            </span>
          </div>

          {hasNiche && (
            <button
              className="refresh-btn"
              onClick={onRefresh}
              disabled={loading}
            >
              {loading ? '⏳ Scanning...' : '🔄 Refresh'}
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
