import React from 'react';

function timeAgo(dateStr) {
  if (!dateStr) return '';
  const seconds = Math.floor((Date.now() - new Date(dateStr).getTime()) / 1000);
  if (seconds < 60) return 'just now';
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

function formatNumber(num) {
  if (num == null) return '';
  if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`;
  if (num >= 1000) return `${(num / 1000).toFixed(1)}K`;
  return num.toString();
}

const PLATFORM_LABELS = {
  reddit: 'Reddit',
  hackernews: 'HackerNews',
  youtube: 'YouTube',
  mastodon: 'Mastodon',
  tmdb: 'TMDB',
  googletrends: 'Google Trends',
  github: 'GitHub',
  news: 'News',
};

export default function ContentCard({ item }) {
  const handleClick = () => {
    if (item.url) {
      window.open(item.url, '_blank', 'noopener,noreferrer');
    }
  };

  return (
    <div className="content-card" onClick={handleClick} role="button" tabIndex={0}>
      <div className="card-header">
        {/* Thumbnail for YouTube & News */}
        {item.thumbnail && (item.platform === 'youtube' || item.platform === 'news') && (
          <img
            className="card-thumbnail"
            src={item.thumbnail}
            alt=""
            loading="lazy"
          />
        )}

        {/* Poster for TMDB */}
        {item.poster && item.platform === 'tmdb' && (
          <img
            className="card-poster"
            src={item.poster}
            alt=""
            loading="lazy"
          />
        )}

        <div>
          <div className="card-title">{item.title}</div>
          {(item.description || item.overview) && (
            <div className="card-description">
              {item.description || item.overview}
            </div>
          )}
        </div>
      </div>

      <div className="card-meta">
        <span className="card-source">
          {PLATFORM_LABELS[item.platform] || item.platform}
        </span>

        {item.score != null && item.platform !== 'tmdb' && item.platform !== 'googletrends' && item.platform !== 'github' && (
          <span className="meta-badge score">
            ▲ {formatNumber(item.score)}
          </span>
        )}

        {item.score != null && item.platform === 'tmdb' && (
          <span className="meta-badge rating">
            ★ {item.score.toFixed(1)}
          </span>
        )}

        {/* Google Trends traffic */}
        {item.traffic && item.platform === 'googletrends' && (
          <span className="meta-badge score">
            🔥 {item.traffic}
          </span>
        )}

        {/* Google Trends related news */}
        {item.relatedNews && item.relatedNews.length > 0 && (
          <span className="meta-badge comments">
            📰 {item.relatedNews[0].source}
          </span>
        )}

        {item.isNicheRelevant && (
          <span className="meta-badge score">✓ Niche Match</span>
        )}

        {/* GitHub stars */}
        {item.platform === 'github' && item.score != null && (
          <span className="meta-badge score">
            ⭐ {formatNumber(item.score)} today
          </span>
        )}

        {item.totalStars != null && (
          <span className="meta-badge">
            ⭐ {formatNumber(item.totalStars)} total
          </span>
        )}

        {item.forks != null && (
          <span className="meta-badge comments">
            🍴 {formatNumber(item.forks)}
          </span>
        )}

        {item.language && (
          <span className="meta-badge channel">
            {item.language}
          </span>
        )}

        {item.comments != null && (
          <span className="meta-badge comments">
            💬 {formatNumber(item.comments)}
          </span>
        )}

        {item.channel && (
          <span className="meta-badge channel">
            📺 {item.channel}
          </span>
        )}

        {item.subreddit && (
          <span className="meta-badge" style={{ color: '#f97316' }}>
            {item.subreddit}
          </span>
        )}

        {/* News source */}
        {item.source && item.platform === 'news' && (
          <span className="meta-badge channel">
            📰 {item.source}
          </span>
        )}

        {item.author && !item.channel && !item.subreddit && (
          <span className="meta-badge">by {item.author}</span>
        )}

        {item.uses != null && (
          <span className="meta-badge comments">
            {formatNumber(item.uses)} uses
          </span>
        )}

        {item.reblogs != null && (
          <span className="meta-badge">
            🔁 {formatNumber(item.reblogs)}
          </span>
        )}

        {item.mediaType && (
          <span className="meta-badge">
            {item.mediaType === 'tv' ? '📺 TV' : '🎬 Movie'}
          </span>
        )}

        <span className="card-time">{timeAgo(item.time || item.releaseDate)}</span>
      </div>
    </div>
  );
}
