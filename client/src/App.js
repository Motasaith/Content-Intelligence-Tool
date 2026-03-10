import React, { useState, useEffect, useCallback } from 'react';
import NicheSelector from './components/NicheSelector';
import StatsBar from './components/StatsBar';
import PlatformTabs from './components/PlatformTabs';
import ContentGrid from './components/ContentGrid';
import Header from './components/Header';

const API_BASE = '/api';

function App() {
  const [niches, setNiches] = useState([]);
  const [selectedNiche, setSelectedNiche] = useState(null);
  const [trendingData, setTrendingData] = useState(null);
  const [activePlatform, setActivePlatform] = useState('all');
  const [loading, setLoading] = useState(false);
  const [apiHealth, setApiHealth] = useState(null);
  const [error, setError] = useState(null);

  // Fetch available niches and API health on mount
  useEffect(() => {
    fetch(`${API_BASE}/niches`)
      .then((r) => r.json())
      .then(setNiches)
      .catch(() => {});

    fetch(`${API_BASE}/health`)
      .then((r) => r.json())
      .then(setApiHealth)
      .catch(() => setApiHealth(null));
  }, []);

  // Fetch trending data for selected niche
  const fetchTrending = useCallback(async (nicheId) => {
    setLoading(true);
    setError(null);
    setActivePlatform('all');
    try {
      const res = await fetch(`${API_BASE}/trending/${encodeURIComponent(nicheId)}`);
      if (!res.ok) throw new Error('Failed to fetch trending data');
      const data = await res.json();
      setTrendingData(data);
    } catch (err) {
      setError(err.message);
      setTrendingData(null);
    } finally {
      setLoading(false);
    }
  }, []);

  const handleNicheSelect = (nicheId) => {
    setSelectedNiche(nicheId);
    fetchTrending(nicheId);
  };

  const handleRefresh = () => {
    if (selectedNiche) {
      fetchTrending(selectedNiche);
    }
  };

  // Collect all items across platforms
  const getAllItems = () => {
    if (!trendingData?.results) return [];
    const all = [];
    Object.values(trendingData.results).forEach((platformItems) => {
      if (Array.isArray(platformItems)) {
        all.push(...platformItems);
      }
    });
    return all;
  };

  const getFilteredItems = () => {
    if (activePlatform === 'all') return getAllItems();
    return trendingData?.results?.[activePlatform] || [];
  };

  const getPlatformCounts = () => {
    if (!trendingData?.results) return {};
    const counts = { all: 0 };
    Object.entries(trendingData.results).forEach(([platform, items]) => {
      const count = Array.isArray(items) ? items.length : 0;
      counts[platform] = count;
      counts.all += count;
    });
    return counts;
  };

  return (
    <div className="app">
      <Header
        apiHealth={apiHealth}
        onRefresh={handleRefresh}
        loading={loading}
        hasNiche={!!selectedNiche}
      />

      <main className="main-content">
        <NicheSelector
          niches={niches}
          selected={selectedNiche}
          onSelect={handleNicheSelect}
        />

        {error && (
          <div className="error-banner">
            <span>⚠️</span>
            <span>{error}</span>
          </div>
        )}

        {!selectedNiche && !loading && (
          <div className="empty-state">
            <div className="empty-icon">🔍</div>
            <h2 className="empty-title">Select a Niche to Start</h2>
            <p className="empty-desc">
              Choose a topic above to discover what's trending across Reddit,
              HackerNews, YouTube, Mastodon, and TMDB right now.
            </p>
          </div>
        )}

        {loading && (
          <div className="loading-container">
            <div className="spinner" />
            <span className="loading-text">
              Scanning platforms for trending content...
            </span>
          </div>
        )}

        {trendingData && !loading && (
          <>
            <StatsBar data={trendingData} counts={getPlatformCounts()} />
            <PlatformTabs
              active={activePlatform}
              onSelect={setActivePlatform}
              counts={getPlatformCounts()}
              errors={trendingData.errors}
            />
            <ContentGrid items={getFilteredItems()} />
          </>
        )}
      </main>

      <footer className="footer">
        Content Intelligence Tool &copy; {new Date().getFullYear()} &mdash; Powered
        by Reddit, HackerNews, Mastodon, TMDB &amp; YouTube
      </footer>
    </div>
  );
}

export default App;
