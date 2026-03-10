import React from 'react';

export default function StatsBar({ data, counts }) {
  const totalItems = counts.all || 0;
  const platformCount = Object.keys(data.results || {}).length;
  const errorCount = data.errors ? Object.keys(data.errors).length : 0;

  // Find highest scored item
  let topScore = 0;
  Object.values(data.results || {}).forEach((items) => {
    if (Array.isArray(items)) {
      items.forEach((item) => {
        if (item.score > topScore) topScore = item.score;
      });
    }
  });

  return (
    <div className="stats-bar">
      <div className="stat-card">
        <div className="stat-label">Trending Items</div>
        <div className="stat-value">{totalItems}</div>
        <div className="stat-sub">across all platforms</div>
      </div>
      <div className="stat-card">
        <div className="stat-label">Active Sources</div>
        <div className="stat-value">{platformCount}</div>
        <div className="stat-sub">
          {errorCount > 0 ? `${errorCount} source(s) unavailable` : 'all sources responding'}
        </div>
      </div>
      <div className="stat-card">
        <div className="stat-label">Top Score</div>
        <div className="stat-value">{topScore.toLocaleString()}</div>
        <div className="stat-sub">highest engagement</div>
      </div>
      <div className="stat-card">
        <div className="stat-label">Last Updated</div>
        <div className="stat-value" style={{ fontSize: '18px' }}>
          {new Date(data.timestamp).toLocaleTimeString()}
        </div>
        <div className="stat-sub">
          {new Date(data.timestamp).toLocaleDateString()}
        </div>
      </div>
    </div>
  );
}
