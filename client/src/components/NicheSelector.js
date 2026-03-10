import React from 'react';

export default function NicheSelector({ niches, selected, onSelect }) {
  return (
    <section className="niche-section">
      <div className="section-label">Select Your Niche</div>
      <div className="niche-grid">
        {niches.map((niche) => (
          <button
            key={niche.id}
            className={`niche-btn ${selected === niche.id ? 'active' : ''}`}
            onClick={() => onSelect(niche.id)}
          >
            <span className="niche-icon">{niche.icon}</span>
            <span>{niche.label}</span>
          </button>
        ))}
      </div>
    </section>
  );
}
