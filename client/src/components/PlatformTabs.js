import React from 'react';

const PLATFORMS = [
  { id: 'all', label: 'All', icon: '🌐' },
  { id: 'googletrends', label: 'Google Trends', icon: '📈' },
  { id: 'reddit', label: 'Reddit', icon: '🟠' },
  { id: 'news', label: 'News', icon: '📰' },
  { id: 'youtube', label: 'YouTube', icon: '🔴' },
  { id: 'hackernews', label: 'HackerNews', icon: '🟧' },
  { id: 'github', label: 'GitHub', icon: '🐙' },
  { id: 'mastodon', label: 'Mastodon', icon: '🐘' },
  { id: 'tmdb', label: 'TMDB', icon: '🎬' },
];

export default function PlatformTabs({ active, onSelect, counts, errors }) {
  return (
    <div className="platform-tabs">
      {PLATFORMS.map((p) => {
        const count = counts[p.id] || 0;
        const hasError = errors && errors[p.id];
        const isActive = active === p.id;

        return (
          <button
            key={p.id}
            className={`platform-tab ${isActive ? 'active' : ''}`}
            onClick={() => onSelect(p.id)}
          >
            <span>{p.icon}</span>
            <span>{p.label}</span>
            {p.id !== 'all' || count > 0 ? (
              <span className="tab-count">{count}</span>
            ) : null}
            {hasError && !isActive && (
              <span className="tab-error" title={errors[p.id]}>⚠</span>
            )}
          </button>
        );
      })}
    </div>
  );
}
